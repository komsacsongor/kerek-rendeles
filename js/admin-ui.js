async function refreshAll() {
  const btn = document.getElementById('btn-refresh-all');
  if (btn) { btn.textContent = '⏳'; btn.disabled = true; }
  try {
    await loadAllData();
    const activeView = document.querySelector('.view.active')?.id?.replace('view-','');
    if (activeView && RENDERS[activeView]) RENDERS[activeView]();
    updateMsgBadge();
    updatePendingBadge();
    toast('✅ Minden frissítve!');
  } catch(e) {
    toast('⚠️ Frissítés sikertelen: ' + e.message, true);
  } finally {
    if (btn) { btn.textContent = '🔄 Frissítés'; btn.disabled = false; }
  }
}

// ===== NAVIGATION =====
const VIEW_TITLES = {
  dashboard:'Dashboard', messages:'Üzenetek', baking:'Sütési lista',
  orders:'Rendelések összesítő', catalog:'Termékek', clients:'Kliensek',
  'client-detail':'Kliens adatlap', reports:'Kimutatások', categories:'Kategória bontás', settings:'Beállítások', 'audit-log':'Napló',
  export:'Adatok exportálása', 'data-audit':'🔍 Adat-állapot audit', push:'📢 Push üzenet', 'admin-help':'Súgó', 'baking-plan':'🗓️ Sütési tervezés'
};
// Egyetlen globális render térkép – új nézetnél csak itt kell bővíteni
// v2.53.57: az auto-render (30s polling + realtime) NE törölje a kitöltés alatti űrlapot.
// A push egy compose-nézet → sosem renderelünk rá automatikusan; más nézetnél ha
// épp egy beviteli mezőben vagy (focus), kihagyjuk ezt a ciklust.
function shouldSkipAutoRender(activeView){
  if (activeView === 'push') return true;
  const view = document.querySelector('.view.active');
  const ae = document.activeElement;
  if (view && ae && view.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return true;
  // v2.53.62: az Üzenetek nézetben ha nyitva van egy szál (olvasás/válasz közben),
  // ne rajzoljuk újra — különben becsukódik ("visszaáll az eredeti állapotba").
  if (activeView === 'messages'){
    const anyOpen = [...document.querySelectorAll('[id^="msg-body-"]')]
      .some(el => el.style.display !== 'none' && getComputedStyle(el).display !== 'none');
    if (anyOpen) return true;
  }
  return false;
}
if (typeof window !== 'undefined') window.shouldSkipAutoRender = shouldSkipAutoRender;

const RENDERS = {
  dashboard:()=>renderDashboard(),'admin-help':()=>renderAdminHelp(), messages:()=>renderMessages(), baking:()=>renderBaking(),
  orders:()=>renderOrders(), catalog:()=>renderCatalog(), clients:()=>renderClients(),
  reports:()=>renderReports(), categories:()=>renderCategories(), settings:()=>renderSettings(), 'audit-log':()=>renderAuditLog(),
  export:()=>initExportView(), 'client-detail':()=>{ if(clientDetailId) renderClientDetail(); },
  push:()=>renderPushBroadcast(),
  'data-audit':()=>{ if(typeof renderDataAudit==='function') renderDataAudit(); },
  'baking-plan':()=>{ if(typeof renderBakingPlan==='function') renderBakingPlan(); }
};
function updatePendingBadge() {
  var pendingClients = 0;
  (D.clients || []).forEach(function(cl) {
    if (cl.name && cl.name.indexOf('[PENDING]') === 0) pendingClients++;
  });
  var pb = document.getElementById('pending-badge');
  if (!pb) {
    var navEls = document.querySelectorAll('.nav-item');
    var clientNav = null;
    // v2.36.0 fix: use data-action (M7 refactor broke onclick lookup)
    navEls.forEach(function(el) {
      var act = el.getAttribute('onclick') || '';
      var dataAct = el.getAttribute('data-action') || '';
      var dataArg = el.getAttribute('data-arg1') || '';
      if (act.indexOf('clients') > -1 || (dataAct === 'nav' && dataArg === 'clients')) clientNav = el;
    });
    if (clientNav) {
      pb = document.createElement('span');
      pb.id = 'pending-badge';
      pb.style.cssText = 'background:var(--gold);color:var(--teal-dark);border-radius:10px;font-size:0.65rem;font-weight:700;padding:1px 6px;margin-left:4px;vertical-align:middle';
      clientNav.appendChild(pb);
    }
  }
  if (pb) { pb.textContent = pendingClients; pb.style.display = pendingClients > 0 ? 'inline' : 'none'; }

  var pendingOrders = 0;
  var curM = new Date().getMonth(); var curY = new Date().getFullYear();
  // v2.44.4: státusz nélküli = pending. v2.53.x FIX: ne csak az aktuális hónapot,
  // hanem MINDEN aktuális+jövőbeli hónapot számoljunk (a múltbeli pending már moot).
  // A kulcs felépítése: clientId-year-month-day → az utolsó 3 tag a dátum (clientId kötőjelei nem zavarnak).
  Object.keys(D.orders || {}).forEach(function(k) {
    var parts = k.split('-');
    var oM = parseInt(parts[parts.length - 2], 10);
    var oY = parseInt(parts[parts.length - 3], 10);
    if (isNaN(oY) || isNaN(oM)) return;
    if (oY < curY || (oY === curY && oM < curM)) return; // múltbeli hónap kihagyása
    var ords = D.orders[k] || {};
    var totalQty = 0;
    Object.values(ords).forEach(function(q){ totalQty += (Number(q) || 0); });
    if (totalQty === 0) return; // 0-mennyiségű rendelés nem számít
    var status = (D.orderStatus && D.orderStatus[k] && D.orderStatus[k].status) || 'pending';
    if (status === 'pending') pendingOrders++;
  });
  var ob = document.getElementById('orders-badge');
  if (!ob) {
    var navEls2 = document.querySelectorAll('.nav-item');
    var bakingNav = null;
    // v2.36.0 fix #6: use data-action (M7 refactor broke the onclick lookup → badge never created!)
    navEls2.forEach(function(el) {
      var act = el.getAttribute('onclick') || '';
      var dataAct = el.getAttribute('data-action') || '';
      var dataArg = el.getAttribute('data-arg1') || '';
      if (act.indexOf('baking') > -1 || (dataAct === 'nav' && dataArg === 'baking')) bakingNav = el;
    });
    if (bakingNav) {
      ob = document.createElement('span');
      ob.id = 'orders-badge';
      ob.style.cssText = 'background:var(--gold);color:var(--teal-dark);border-radius:10px;font-size:0.65rem;font-weight:700;padding:1px 6px;margin-left:4px;vertical-align:middle';
      bakingNav.appendChild(ob);
    }
  }
  if (ob) { ob.textContent = pendingOrders; ob.style.display = pendingOrders > 0 ? 'inline' : 'none'; }
}

function nav(id){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('view-'+id).classList.add('active');
  // v2.36.0 fix: use data-action (M7 refactor) — works with both old onclick and new data-action
  const hid = ['categories','export','data-audit'].includes(id) ? 'reports' : id;
  document.querySelectorAll('.nav-item').forEach(n=>{
    var act = n.getAttribute('onclick') || '';
    var dataAct = n.getAttribute('data-action') || '';
    var dataArg = n.getAttribute('data-arg1') || '';
    if (act.includes(`'${hid}'`) || (dataAct === 'nav' && dataArg === hid)) n.classList.add('active');
  });
  const _av = document.getElementById('app-version'); if(_av && typeof APP_VERSION!=='undefined') _av.textContent = APP_VERSION;
  document.getElementById('topbar-title').textContent = VIEW_TITLES[id]||id;
  // Hide month bar for views with own selector or no months needed
  const HAS_OWN_MONTHS = ['catalog','baking','orders','reports','cat-breakdown','export','baking-plan'];
  const HIDE_MONTHS = ['clients','client-detail','settings','admin-help','push','data-audit'];
  const monthBar = document.getElementById('month-bar');
  if(monthBar) monthBar.style.display = (HAS_OWN_MONTHS.includes(id)||HIDE_MONTHS.includes(id)) ? 'none' : 'flex';
  document.getElementById('topbar-sub').textContent = new Date().toLocaleDateString('hu-HU',{year:'numeric',month:'long',day:'numeric'});
  currentView = id;
  // Olvasott jelölés csak kártya kinyitásakor (toggleMsgCard)
  RENDERS[id]?.();
}

// ===== HELPERS =====
function mk(y,m){return `${y}-${m}`;}
function ok(cid,y,m,d){return `${cid}-${y}-${m}-${d}`;}
function getActiveProds(y,m){ const ids=D.monthlyActiveProducts[mk(y,m)]||[]; return D.products.filter(p=>ids.includes(p.id) && !p.deleted_at); }
// M2: getDays removed (deduped to kerek-constants.js)
function getBakingDays(y,m){
  const key=`${y}-${m}`;
  const cal=D.bakingCalendar?.[key]||{extra:[],removed:[]};
  const defaultDays=D.bakingDaysDefault||[2,5];
  const days=getDays(y,m);
  const result=[];
  days.forEach(d=>{
    const dateStr=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const isDefault=defaultDays.includes(d.getDay());
    const isExtra=cal.extra.includes(dateStr);
    const isRemoved=cal.removed.includes(dateStr);
    if((isDefault||isExtra)&&!isRemoved) result.push(d);
  });
  return result;
}
function getMonthOrders(y,m){
  const res={};
  D.clients.forEach(c=>{
    getDays(y,m).forEach(d=>{
      const day=d.getDate(), key=ok(c.id,y,m,day);
      if(D.orders[key]){
        const _st=getOrderStatus(c.id,y,m,day);
        if(_st && _st.status==='cancelled') return; // visszautasított rendelés NEM számít az összesítésekbe (sütés/levain/forgalom)
        if(!res[day])res[day]={}; Object.entries(D.orders[key]).forEach(([pid,qty])=>{ res[day][pid]=(res[day][pid]||0)+qty; });
      }
    });
  });
  return res;
}
function getRevenue(orders,y,m){
  let r=0;
  Object.entries(orders).forEach(([day,prods])=>{ Object.entries(prods).forEach(([pid,qty])=>{ const p=D.products.find(p=>p.id==pid); if(p)r+=p.price*qty; }); });
  return r;
}
function getTotalQty(orders){ let q=0; Object.values(orders).forEach(day=>Object.values(day).forEach(v=>q+=v)); return q; }

function buildTopbarMonths(){
  const el=document.getElementById('topbar-month');
  el.innerHTML = yearStepperHtml(selYear,'adminYearStep') + MONTHS.map((mo,i)=>`<button class="month-btn ${i===selMonth?'active':''}" data-month="${i}" onclick="selectMonth(${i})">${mo}</button>`).join('')
    + (selMonth===11 ? `<button class="month-btn" style="border-color:var(--gold);color:var(--gold-dark,#B78029)" onclick="adminNextJanuary()">Jan ${selYear+1} →</button>` : ''); updateMonthBadges();
}
function selectMonth(m){ selMonth=m; buildTopbarMonths(); RENDERS[currentView]?.(); }
// v2.56.8: közös év minden admin nézetben (eddig fixen az aktuális év — a következő év nem volt elérhető)
function adminYearStep(d){ selYear += d; buildTopbarMonths(); RENDERS[currentView]?.(); }
function adminNextJanuary(){ selYear += 1; selMonth = 0; buildTopbarMonths(); RENDERS[currentView]?.(); }
if(typeof window!=='undefined') Object.assign(window, { adminYearStep, adminNextJanuary });

// ===== DASHBOARD =====
function renderDashboard(){
  const y=selYear,m=selMonth;
  const mo=getMonthOrders(y,m);
  const rev=getRevenue(mo,y,m);
  const qty=getTotalQty(mo);
  const bdays=getBakingDays(y,m);
  const msgCount = typeof getUnreadCount === "function" ? getUnreadCount() : (() => { let n=0; Object.values(D.messages).forEach(a=>n+=a.length); return n; })();

  document.getElementById('dash-stats').innerHTML=[
    {val:D.clients.length,label:'Aktív vevő',icon:'👥',sub:''},
    {val:qty+' db',label:`Rendelés (${MONTHS[m]})`,icon:'📦',gold:false},
    {val:rev+' lej',label:'Becsült forgalom',icon:'💰',gold:true},
    {val:msgCount,label:'Olvasatlan üzenet',icon:'💬',gold:false},
  ].map(s=>`<div class="stat-box"><div class="stat-val ${s.gold?'gold':''}">${s.val}</div><div class="stat-label">${s.icon} ${s.label}</div></div>`).join('');

  // Weekly finance
  const now=new Date(); const weekStart=new Date(now); weekStart.setDate(now.getDate()-now.getDay()+1);
  let weekRev=0, weekQty=0;
  for(let i=0;i<7;i++){
    const d=new Date(weekStart); d.setDate(weekStart.getDate()+i);
    if(d.getMonth()!==m) continue;
    const dayOrders=mo[d.getDate()]||{};
    weekQty+=Object.values(dayOrders).reduce((a,b)=>a+b,0);
    Object.entries(dayOrders).forEach(([pid,qty])=>{ const p=D.products.find(p=>p.id==pid); if(p)weekRev+=p.price*qty; });
  }
  document.getElementById('weekly-finance').innerHTML=`
    <div class="flex justify-between" style="margin-bottom:14px">
      <div class="stat-box" style="flex:1;margin-right:12px"><div class="stat-val">${weekQty} db</div><div class="stat-label">🛒 Heti rendelés</div></div>
      <div class="stat-box" style="flex:1"><div class="stat-val gold">${weekRev} lej</div><div class="stat-label">💰 Heti forgalom</div></div>
    </div>
    <div style="font-size:0.8rem;color:var(--text-soft)">Hét: ${weekStart.toLocaleDateString('hu-HU',{month:'short',day:'numeric'})} – ${new Date(weekStart.getTime()+6*864e5).toLocaleDateString('hu-HU',{month:'short',day:'numeric'})}</div>`;

  // Monthly chart
  const months=[]; for(let i=5;i>=0;i--){ const d=new Date(y,m-i,1); months.push({m:d.getMonth(),y:d.getFullYear()}); }
  const vals=months.map(x=>getRevenue(getMonthOrders(x.y,x.m),x.y,x.m));
  const maxV=Math.max(...vals,1);
  document.getElementById('monthly-chart').innerHTML=vals.map((v,i)=>`<div class="bar-col"><div class="bar-v">${v>0?v:''}</div><div class="bar" style="height:${Math.max(v/maxV*90,3)}px;background:${i===5?'var(--gold)':'var(--teal-light)'}"></div></div>`).join('');
  document.getElementById('monthly-chart-labels').innerHTML=months.map((x,i)=>`<div style="flex:1;text-align:center;font-size:0.68rem;color:var(--text-soft);font-weight:${i===5?700:400}">${MONTHS_SHORT[x.m]}</div>`).join('');

  // Next baking + U6: levain calculation per day
  const upcoming=bdays.filter(d=>d>=now).slice(0,8);
  document.getElementById('next-baking').innerHTML=upcoming.map(d=>{
    const day=d.getDate(); const dayO=mo[day]||{}; const q=Object.values(dayO).reduce((a,b)=>a+b,0);

    // U6: Calculate levain needed for this day
    let levainG = 0;
    if (q > 0 && typeof D.recipes !== 'undefined' && D.recipes) {
      Object.entries(dayO).forEach(([pid, qty]) => {
        const recipe = D.recipes.find(r => r.product_id == pid);
        if (!recipe || !recipe.levain_amount) return;
        const basePortion = recipe.base_portion || 1000;
        const unitWeight = recipe.unit_weight || basePortion;
        const scale = (qty * unitWeight) / basePortion;
        levainG += Math.round(recipe.levain_amount * scale);
      });
    }

    const levainBadge = levainG > 0
      ? `<span style="font-size:0.72rem;color:var(--teal-dark);background:var(--teal-pale);border-radius:6px;padding:1px 7px;margin-top:3px;display:inline-block">🧫 ${levainG.toLocaleString()}g levain</span>`
      : '';

    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border)">
      <div>
        <div style="font-weight:600;font-size:0.88rem">${DAYS_HU[d.getDay()]}, ${MONTHS[m]} ${day}.</div>
        <div class="text-xs text-soft">${q>0?q+' db rendelés':'Még nincs rendelés'}</div>
        ${levainBadge}
      </div>
      <span class="badge ${q>0?'badge-green':'badge-gray'}">${q>0?q+' db':'üres'}</span></div>`;
  }).join('')||'<p class="text-sm text-soft">Nincs több sütési nap ebben a hónapban.</p>';

  // Recent messages
  const recentMsgs=[];
  Object.entries(D.messages).forEach(([key,msgs])=>{
    const [cid,...rest]=key.split('-'); const client=D.clients.find(c=>c.id===cid);
    msgs.forEach(msg=>recentMsgs.push({client:client?.name||cid,text:msg.text,ts:msg.ts}));
  });
  recentMsgs.sort((a,b)=>new Date(b.ts)-new Date(a.ts));
  document.getElementById('recent-messages').innerHTML=recentMsgs.slice(0,6).map(m=>`
    <div style="padding:8px 0;border-bottom:1px solid var(--border)">
      <div style="font-size:0.72rem;color:var(--teal-mid);font-weight:600">${m.client}</div>
      <div style="font-size:0.82rem;color:var(--text);margin-top:2px">${esc(m.text).slice(0,80)}${m.text.length>80?'…':''}</div>
    </div>`).join('')||'<p class="text-sm text-soft">Nincsenek üzenetek.</p>';
  if(typeof renderAdminProdSummary==='function') renderAdminProdSummary();
}

// v2.53.112: ADMIN gyártás-vezérlőpult (keresztmodul: sütés × rendelés × árrés) — az aktuális hónapra.
async function renderAdminProdSummary(){
  const box=document.getElementById('admin-prod-summary'); if(!box) return;
  const now=new Date(); const y=now.getFullYear(), m=now.getMonth();
  const from=`${y}-${String(m+1).padStart(2,'0')}-01`;
  const to=`${y}-${String(m+1).padStart(2,'0')}-31`;
  let logs=[];
  try { logs=await kData.query('production_logs',{filter:`date=gte.${from}&date=lte.${to}`,limit:5000})||[]; }
  catch(e){ box.innerHTML='<p class="text-soft text-sm">Gyártási adat nem elérhető.</p>'; return; }
  const recipeOf=id=>(D.recipes||[]).find(r=>r.id===id);
  const priceForRecipe=rid=>{ const r=recipeOf(rid); const p=r&&r.product_id?(D.products||[]).find(x=>x.id===r.product_id):null; return Number(p?.price)||0; };
  let baked=0, planned=0, exSale=0, exInt=0, exMkt=0, test=0, waste=0, rev=0, cost=0, bakeMinSum=0, batchN=0, fillSum=0, fillN=0;
  logs.forEach(l=>{ const act=Number(l.pieces_actual)||0, pl=Number(l.pieces_planned)||0;
    if(l.log_type==='order'){ planned+=pl; baked+=act; waste+=Math.max(0,pl-act); rev+=act*priceForRecipe(l.recipe_id); }
    else if(l.log_type==='extra'){ const a=l.allocation||'sale'; if(a==='sale'){exSale+=act; rev+=act*priceForRecipe(l.recipe_id);} else if(a==='internal')exInt+=act; else if(a==='marketing')exMkt+=act; }
    else if(l.log_type==='experimental'){ test+=act; }
    if(l.bake_minutes!=null){ bakeMinSum+=Number(l.bake_minutes)||0; batchN++; }
    if(l.oven_id!=null && l.trays_used!=null){ const ov=(D.equipment||[]).find(e=>e.id===l.oven_id); if(ov&&ov.capacity_trays>0){ fillSum+=Number(l.trays_used)/ov.capacity_trays; fillN++; } }
    if(l.total_cost!=null) cost+=Number(l.total_cost)||0;
  });
  const fulfill=planned>0?Math.round(baked/planned*100):0;
  const totalExtra=exSale+exInt+exMkt;
  const extraUtil=totalExtra>0?Math.round(exSale/totalExtra*100):0;
  const margin=rev-cost;
  const kpi=(l,v,s)=>`<div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:#fff;flex:1;min-width:110px"><div style="font-size:0.68rem;color:var(--text-soft)">${l}</div><div style="font-size:1.3rem;font-weight:800;color:var(--teal-mid)">${v}</div>${s?`<div style="font-size:0.66rem;color:var(--text-soft)">${s}</div>`:''}</div>`;
  const alerts=[];
  if(planned>0 && fulfill<100) alerts.push(`⚠️ Alul-teljesítés: rendelt ${planned}, sütött ${baked} (${fulfill}%)`);
  if(totalExtra>0 && extraUtil<50) alerts.push(`⚠️ Az extra sütés nagy része nem eladás (csak ${extraUtil}% eladva)`);
  if(fillN>0 && Math.round(fillSum/fillN*100)<60) alerts.push(`⚠️ Alacsony sütő-kihasználtság (${Math.round(fillSum/fillN*100)}%) — energia-pazarlás`);
  box.innerHTML=`
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
      ${kpi('Sütött', baked+' db', 'rendelt: '+planned)}
      ${kpi('Teljesítés', fulfill+'%')}
      ${kpi('Extra', totalExtra+' db', '🛒'+exSale+' 🏠'+exInt+' 🎁'+exMkt)}
      ${kpi('Selejt', waste+' db')}
      ${kpi('Bevétel', rev.toFixed(0)+' lej')}
      ${kpi('Árrés', margin.toFixed(0)+' lej')}
      ${kpi('Átl. sütő-kihaszn.', fillN>0?Math.round(fillSum/fillN*100)+'%':'—')}
      ${kpi('Üzemi idő', Math.round(bakeMinSum/60*10)/10+' óra', batchN+' batch')}
    </div>
    ${alerts.length?`<div style="background:#fef2f2;border-radius:10px;padding:10px 12px;font-size:0.82rem;color:#991b1b">${alerts.join('<br>')}</div>`:'<div style="background:#ecfdf5;border-radius:10px;padding:10px 12px;font-size:0.82rem;color:#065f46">✅ Nincs riasztás — a gyártás rendben.</div>'}
    <p style="font-size:0.68rem;color:var(--text-soft);margin-top:8px">Ugyanazokból a gyártási adatokból, mint a receptúra Sütési statisztikája — konzisztens. A sütő-KPI-ok a batch-tervezővel véglegesített sütésekből.</p>`;
}
if(typeof window!=='undefined') window.renderAdminProdSummary=renderAdminProdSummary;
// ===== MODAL =====
// v2.56.6: visszaállítva — a v2.53.112 véletlenül kitörölte, így a ✕ / Mégse nem működött (termék, vevő, előnézet),
// és mentés után az ablak sem zárult be (a ReferenceError a renderelést is megszakította)
function closeModal(id){
  const m = document.getElementById(id); if(!m) return;
  m.classList.remove('open');
  if(id === 'vevo-preview-modal'){ const f = document.getElementById('vevo-preview-frame'); if(f) f.src = 'about:blank'; }   // az előnézeti token ne maradjon betöltve
}
if(typeof window!=='undefined') window.closeModal=closeModal;
// v2.56.7: az ablakon kívüli kattintás NEM zár be (félig kitöltött űrlap ne vesszen el) — csak a ✕ / Mégse / Mentés;
// kivétel a csak megtekintő előnézet. Kívülre kattintásnál az ablak egy pillanatra megrezzen (jelzés).
document.querySelectorAll('.modal-overlay').forEach(m=>m.addEventListener('click',e=>{
  if(e.target!==m) return;
  if(m.id==='vevo-preview-modal'){ closeModal(m.id); return; }
  const box=m.querySelector('.modal'); if(!box || !box.animate) return;
  box.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:220});
}));
// Verziószám megjelenítése
document.getElementById('login-version').textContent = APP_VERSION;
document.getElementById('app-version').textContent = APP_VERSION;

// ===== VEVO PREVIEW =====
function openVevoPreview() {
  // Populate client selector
  const sel = document.getElementById('preview-client-sel');
  sel.innerHTML = D.clients.map(c =>
    `<option value="${c.id}">${esc(c.name)}</option>`
  ).join('');

  // Set first client
  if (D.clients.length > 0) {
    switchPreviewClient(D.clients[0].id);
  }

  document.getElementById('vevo-preview-modal').classList.add('open');
}

function switchPreviewClient(clientId) {
  const client = D.clients.find(c => c.id === clientId);
  if (!client) return;

  // Show client code
  document.getElementById('preview-client-code').textContent = 'Kód: ' + clientId;

  // v2.55.0: csak olvasható, 30 perces előnézeti token (admin jelszóval) — a régi nyitott ?preview=ID link megszűnt
  const frame = document.getElementById('vevo-preview-frame');
  _previewUrl(clientId).then(u => { if (u) frame.src = u; });
}
async function _previewUrl(clientId) {
  try {
    const r = await vAuth('admin_preview', { password: window._kerekPw, client_id: clientId });
    if (!r.ok) throw new Error(r.data?.error || 'hiba');
    return 'vevo.html#preview=' + encodeURIComponent(r.data.token);
  } catch (e) { toast('⚠️ Előnézet nem nyitható: ' + e.message, true); return null; }
}

async function openVevoFullscreen() {
  const sel = document.getElementById('preview-client-sel');
  const u = await _previewUrl(sel.value);
  if (u) window.open(u, '_blank', 'width=420,height=800');
}

// ===== TOAST =====
function toast(msg, isError=false){
  const el=document.getElementById('toast');
  el.textContent=msg; el.style.display='block'; el.style.opacity='1';
  el.style.background = isError ? '#b91c1c' : '';
  if(isError) console.error('KEREK ERROR:', msg);
  clearTimeout(el._t);
  const duration = isError ? 8000 : 3000;
  el._t=setTimeout(()=>{el.style.opacity='0';setTimeout(()=>el.style.display='none',300);},duration);
}

// ============================================================
// v2.42.0 MOBIL: Sidebar drawer toggle
// ============================================================
function toggleSidebar() {
  const sb = document.querySelector('.sidebar');
  const ov = document.querySelector('.sidebar-overlay');
  if (!sb) return;
  const open = sb.classList.toggle('open');
  if (ov) ov.classList.toggle('visible', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
function closeSidebar() {
  const sb = document.querySelector('.sidebar');
  const ov = document.querySelector('.sidebar-overlay');
  if (sb) sb.classList.remove('open');
  if (ov) ov.classList.remove('visible');
  document.body.style.overflow = '';
}
// Bezárás minden nav-item click után (mobilon)
document.addEventListener('click', function(e){
  const ni = e.target.closest('.nav-item');
  if (ni && window.innerWidth <= 900) {
    setTimeout(closeSidebar, 100); // kis delay hogy a navigáció lefusson
  }
});
if (typeof window !== 'undefined') {
  window.toggleSidebar = toggleSidebar;
  window.closeSidebar = closeSidebar;
}
