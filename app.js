const paths={
 dashboard:'<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
 menu:'<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 21V3c-4 3-4 9 0 10h3"/>',
 record:'<path d="M5 4h14v17H5zM8 2h8v4H8zM8 11h8M8 15h5"/>',
 feedback:'<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 0 1-1-5 9 9 0 0 1 18 0z"/>',
 attendance:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 5a4 4 0 0 1 0 8M19 15a6 6 0 0 1 3 6"/>',
 analytics:'<path d="M3 20h18M6 16v-5M12 16V5M18 16V8"/>',
 reports:'<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 12h8M9 16h8"/>',
 goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 notifications:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20h4"/>',
 settings:'<circle cx="12" cy="12" r="4"/><path d="M10 3h4l1 3 3 1 3 3-2 3 1 3-3 3-3-1-3 3-3-2-3-1-2-4 2-3-1-3 3-3z"/>',
 leaf:'<path d="M20 3C10 3 4 7 4 14a6 6 0 0 0 6 6c7 0 10-8 10-17zM3 22 15 9"/>',
 scale:'<path d="M4 9h16l-2 12H6zM8 9a4 4 0 0 1 8 0M12 13l2-2"/>',
 waste:'<path d="M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14M11 11v6M14 11v6"/>',
 plate:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 pin:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0z"/><circle cx="12" cy="9" r="2"/>'
};
const ico=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(paths[n]||paths.leaf)+'</svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=[['dashboard','Dashboard'],['menu','Daily Menu'],['record','Record Food Waste'],['feedback','Student Feedback'],['attendance','Meal Attendance'],['analytics','Analytics'],['reports','Reports'],['goals','Waste Reduction Goals'],['notifications','Notifications'],['settings','Settings']];
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const meals=['Breakfast','Lunch','Dinner'];
const today=()=>{let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const offset=(n)=>{let d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const weekday=()=>((new Date().getDay()+6)%7);
const fmt=n=>Number(n||0).toLocaleString(undefined,{maximumFractionDigits:1});
const pct=(a,b)=>b?100*a/b:0;
let state={},page='dashboard',facility=Number(localStorage.getItem('facility')||1),range='7',meal='All',day=weekday(),mobileOpen=false,editing=null,chartMode='Daily',reportPeriod='Weekly';
if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark');
async function api(path,method='GET',data){
 const res=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
 const out=await res.json();if(!res.ok)throw Error(out.error||'Request failed');return out;
}
let toastTimer;
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display='none',4500)}
const publicPages=['menu','feedback','attendance'];
async function load(){state=await api('state?facility='+facility);if(!state.staff&&!publicPages.includes(page))page='menu';render()}
function art(){return '<div class="art"><svg viewBox="0 0 320 240" aria-hidden="true"><defs><radialGradient id="dish"><stop stop-color="#f5f3d7"/><stop offset=".73" stop-color="#d8e7ad"/><stop offset=".75" stop-color="#f4f4d5"/><stop offset="1" stop-color="#a8c983"/></radialGradient></defs><g transform="translate(160 120) rotate(-19)"><circle r="91" fill="#0d2c20" opacity=".28" transform="translate(4 7)"/><circle r="89" fill="url(#dish)"/><circle r="66" fill="#a4c17d" stroke="#edf2cd" stroke-width="2"/><g fill="#6a924d" stroke="#426f42" stroke-width="1.5"><path d="M-48 10Q-59-25-24-45Q-3-11-22 17Z"/><path d="M-30-31Q-3-60 21-44Q13-9-18 1Z"/><path d="M-22 10Q-52 29-29 49Q2 44 4 17Z"/></g><g fill="#e5b26c" stroke="#b87c42" stroke-width="1.5"><ellipse cx="21" cy="-22" rx="22" ry="12" transform="rotate(30 21 -22)"/><ellipse cx="32" cy="-2" rx="23" ry="12" transform="rotate(20 32 -2)"/><ellipse cx="18" cy="17" rx="22" ry="12" transform="rotate(-14 18 17)"/></g><g fill="#d97143"><circle cx="-23" cy="-8" r="7"/><circle cx="-37" cy="10" r="6"/><circle cx="6" cy="37" r="7"/></g><g fill="#f4e6b1"><circle cx="-13" cy="-32" r="5"/><circle cx="5" cy="-40" r="5"/><circle cx="-6" cy="27" r="5"/><circle cx="22" cy="35" r="5"/></g></g><g fill="none" stroke="#c0d79c" stroke-width="3" stroke-linecap="round"><path d="M53 55l-15 91M43 47l-5 23m12-23-5 25m12-23-6 25M269 72l-15 86M272 67q-18 11-13 39l8 2"/></g><g fill="#b8d781" opacity=".85"><path d="M246 30q18-21 35-17-3 21-35 17Z"/><path d="M247 31q-16-23-29-23 0 19 29 23Z"/><path d="M52 180q-26-4-34 12 21 9 34-12Z"/></g></svg></div>'}
function shell(){
 const items=state.staff?nav:nav.filter(n=>publicPages.includes(n[0]));
 const links=items.map(([k,l])=>'<button data-page="'+k+'" class="'+(page===k?'active':'')+'">'+ico(k)+'<span>'+l+'</span></button>').join('');
 const desktopLinks=items.map(([k,l],i)=>(k==='analytics'?'<div class="navlabel">Insights</div>':k==='settings'?'<div class="navlabel">Preferences</div>':'')+'<button data-page="'+k+'" aria-label="'+l+'" title="'+l+'" '+(page===k?'aria-current="page"':'')+' class="'+(page===k?'active':'')+'">'+ico(k)+'<span>'+l+'</span></button>').join('');
 const options=(state.facilities||[]).map(f=>'<option value="'+f.id+'" '+(f.id===facility?'selected':'')+'>'+esc(f.hostel+' · '+f.mess+(f.institution.includes('Demo')?' (Demo)':''))+'</option>').join('');
 return '<div class="shell"><aside class="sidebar"><div class="brand"><img class="brandmark" src="/icon.svg" alt=""><div><strong>Green Plate</strong><small>Food intelligence</small></div></div><div class="navlabel">Workspace</div><nav class="nav">'+desktopLinks+'</nav><div class="sidefoot"><div class="sidecard">'+ico('leaf')+'<b>Waste less, save more.</b><small>Track Every Plate.</small></div></div></aside><main class="main"><header class="top"><div class="crumb">Workspace <span>›</span> <b>'+esc(nav.find(n=>n[0]===page)?.[1]||'Dashboard')+'</b></div><div class="tools"><label class="facility">'+ico('pin')+'<select id="facility" aria-label="Facility">'+options+'</select></label>'+(state.protected?'<button class="btn secondary" data-action="'+(state.staff?'logout':'login')+'">'+(state.staff?'Sign out':'Staff sign in')+'</button>':'')+'<button class="round" data-action="theme" aria-label="Toggle dark mode">'+ico(document.documentElement.classList.contains('dark')?'sun':'moon')+'</button></div></header><div class="content" id="content"></div></main><nav class="mobile-nav">'+(state.staff?[['dashboard','Home'],['menu','Menu'],['record','Record']]:[['menu','Menu'],['feedback','Feedback'],['attendance','Attend']]).map(([k,l])=>'<button data-page="'+k+'" class="'+(page===k?'active':'')+'">'+ico(k)+l+'</button>').join('')+(state.staff?'<button data-action="more">'+ico('more')+'More</button>':'')+'</nav>'+(mobileOpen?'<div class="mobile-menu">'+links+'</div>':'')+'</div>';
}
function filtered(){return (state.records||[]).filter(r=>r.date>=offset(-Number(range)+1)&&r.date<=today()&&(meal==='All'||r.meal===meal))}
function totals(rows){return rows.reduce((a,r)=>{for(const k of ['prepared','served','students','absent','kitchen','plate','recovered','disposed','compost'])a[k]+=Number(r[k]);a.waste+=Number(r.disposed)+Number(r.compost);a.cost+=(Number(r.disposed)+Number(r.compost))*Number(r.cost);a.consumed+=Number(r.served)-Number(r.plate);return a},{prepared:0,served:0,students:0,absent:0,kitchen:0,plate:0,recovered:0,disposed:0,compost:0,waste:0,cost:0,consumed:0})}
function grouped(rows,key,value){let m={};for(const r of rows){let k=typeof key==='function'?key(r):r[key];m[k]=(m[k]||0)+Number(typeof value==='function'?value(r):r[value])}return Object.entries(m).sort((a,b)=>b[1]-a[1])}
function metric(label,value,unit,icon,color,sub,series=[]){
 const lo=Math.min(...series),hi=Math.max(...series);
 const points=series.map((v,i)=>[2+i*72/Math.max(1,series.length-1),24-(v-lo)/(hi-lo||1)*19].join(',')).join(' ');
 const spark=series.length>1?'<svg class="spark" viewBox="0 0 76 28" aria-hidden="true"><polyline points="'+points+'"/></svg>':'';
 return '<div class="metric"><div class="metric-top"><span class="badgeicon '+color+'">'+ico(icon)+'</span>'+spark+'</div><div class="label">'+label+'</div><div class="value">'+value+' <span class="unit">'+unit+'</span></div><small>'+sub+'</small></div>';
}
function filterControls(){return '<div class="filters"><select id="range" aria-label="Date range">'+[['1','Today'],['7','Last 7 days'],['14','Last 14 days'],['30','Last 30 days'],['90','Last 90 days']].map(([v,l])=>'<option value="'+v+'" '+(range===v?'selected':'')+'>'+l+'</option>').join('')+'</select><select id="meal-filter" aria-label="Meal filter">'+['All',...meals].map(v=>'<option '+(meal===v?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'}
function trend(rows){
 let entries=grouped(rows,r=>chartMode==='Monthly'?r.date.slice(0,7):chartMode==='Weekly'?weekStart(r.date):r.date,r=>+r.disposed+ +r.compost).sort((a,b)=>a[0].localeCompare(b[0]));
 if(!entries.length)return '<div class="empty">No waste records for this period.</div>';
 let max=Math.max(5,...entries.map(x=>x[1]));max=Math.ceil(max/5)*5;
 const x=i=>48+i*(530/Math.max(1,entries.length-1)),y=v=>164-v/max*135;
 const pts=entries.map((e,i)=>[x(i),y(e[1])]);const line=pts.map(p=>p.join(',')).join(' ');
 const grid=Array.from({length:5},(_,i)=>{let v=max*i/4;return '<line x1="48" y1="'+y(v)+'" x2="578" y2="'+y(v)+'" stroke="var(--line)" stroke-dasharray="4 4"/><text x="38" y="'+(y(v)+4)+'" text-anchor="end" fill="var(--muted)" font-size="11">'+fmt(v)+'</text>'}).join('');
 const labels=entries.map((e,i)=>i%Math.ceil(entries.length/7)===0?'<text x="'+x(i)+'" y="188" text-anchor="middle" fill="var(--muted)" font-size="11">'+esc(e[0].length===10?new Date(e[0]+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}):e[0])+'</text>':'').join('');
 return '<svg class="chart" viewBox="0 0 600 200" role="img" aria-label="Waste trend in kilograms"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#79a95e" stop-opacity=".37"/><stop offset="1" stop-color="#79a95e" stop-opacity=".02"/></linearGradient></defs>'+grid+'<polygon points="'+x(0)+',164 '+line+' '+x(entries.length-1)+',164" fill="url(#area)"/><polyline points="'+line+'" fill="none" stroke="#4a8051" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'+pts.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#4a8051" stroke="var(--paper)" stroke-width="2"><title>'+esc(entries[i][0])+': '+fmt(entries[i][1])+' kg</title></circle>').join('')+labels+'</svg>';
}
function weekStart(date){let d=new Date(date+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function bars(entries,count=false){let max=Math.max(1,...entries.map(e=>e[1]));return entries.length?entries.map(([k,v],i)=>'<div class="barrow"><div class="barlabel"><span>'+esc(k)+'</span><b>'+fmt(v)+(count?'':' kg')+'</b></div><div class="track"><div class="fill" style="width:'+pct(v,max)+'%;background:'+['#548962','#89aa66','#bd9a55'][i%3]+'"></div></div></div>').join(''):'<div class="empty">No records available.</div>'}
function dashboard(){
 const rows=filtered(),t=totals(rows),todayT=totals(rows.filter(r=>r.date===today()));
 const seriesFor=k=>[...new Set(rows.map(r=>r.date))].sort().map(d=>totals(rows.filter(r=>r.date===d))[k]);
 let prev=(state.records||[]).filter(r=>r.date>=offset(-2*Number(range)+1)&&r.date<offset(-Number(range)+1)&&(meal==='All'||r.meal===meal));
 let old=totals(prev).waste,change=old?(old-t.waste)/old*100:null;
 let feedback=(state.feedback||[]).filter(r=>r.date>=offset(-Number(range)+1)&&r.date<=today()&&(meal==='All'||r.meal===meal));
 return '<section class="hero"><div class="hero-copy"><div class="eyebrow">'+ico('leaf')+' Sustainability workspace</div><h1>Food waste overview</h1><p>Track Every Plate. Waste Less. Save More.</p><div class="hero-actions"><button class="hero-primary" data-page="record">'+ico('record')+' Record waste</button><button class="hero-secondary" data-page="reports">View reports <span aria-hidden="true">↗</span></button></div></div>'+art()+'</section>'+
 '<div class="sectionhead"><div><h2>Performance snapshot</h2><p>Measured across the selected period</p></div>'+filterControls()+'</div>'+
 '<div class="metrics">'+metric('Food prepared',fmt(t.prepared),'kg','scale','','Total prepared',seriesFor('prepared'))+metric('Food consumed',fmt(t.consumed),'kg','plate','blue','Served less plate waste',seriesFor('consumed'))+metric('Food wasted',fmt(t.waste),'kg','waste','amber',fmt(pct(t.waste,t.prepared))+'% of prepared',seriesFor('waste'))+metric('Meals served',fmt(t.students),'','attendance','','Recorded headcount',seriesFor('students'))+'</div>'+
 '<div class="panels"><section class="card"><div class="cardhead"><div><h3>Food waste trend</h3><p class="sub">Waste generated over time · kg</p></div><select id="chart-mode" aria-label="Chart grouping">'+['Daily','Weekly','Monthly'].map(v=>'<option '+(chartMode===v?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'+trend(rows)+'<div class="legend"><span class="dot"></span> Food waste</div></section>'+
 '<section class="card"><div class="cardhead"><div><h3>Waste by meal</h3><p class="sub">Selected period · kg</p></div></div>'+bars(meals.map(m=>[m,totals(rows.filter(r=>r.meal===m)).waste]))+'</section></div>'+
 '<section class="card lower"><div class="cardhead"><div><h3>At a glance</h3><p class="sub">Additional performance indicators</p></div></div><div class="mini-grid"><div class="mini"><span class="eyebrow">Waste reduction</span><b>'+(change===null?'No baseline':fmt(change)+'%')+'</b><p>Compared with previous equivalent period</p></div><div class="mini"><span class="eyebrow">Feedback</span><b>'+feedback.length+' responses</b><p>From the selected period</p></div><div class="mini"><span class="eyebrow">Estimated waste cost</span><b>'+fmt(t.cost)+'</b><p>In the currency used for unit costs</p></div></div></section>'+
 '<section class="card lower"><div class="cardhead"><div><h3>Today’s menu</h3><p class="sub">'+days[weekday()]+' · '+esc(today())+'</p></div><button class="btn secondary" data-page="menu">View menu</button></div>'+menuCards(weekday())+'</section>';
}
function menuCards(d){
 const rows=(state.menu||[]).filter(r=>r.weekday===d).sort((a,b)=>meals.indexOf(a.meal)-meals.indexOf(b.meal)||a.id-b.id);
 return '<div class="mini-grid">'+meals.map(m=>'<div class="mini"><span class="eyebrow">'+ico('menu')+esc(m)+'</span>'+rows.filter(r=>r.meal===m).map(r=>'<b>'+esc(r.items)+'</b><p>'+esc(r.variant)+'</p>').join('')+(rows.some(r=>r.meal===m)?'':'<p>No menu scheduled</p>')+'</div>').join('')+'</div>';
}
function head(title,sub){return '<div class="pagehead"><div><h1>'+title+'</h1><p class="sub">'+sub+'</p></div></div>'}
function table(rows,cols,action){
 if(!rows.length)return '<div class="empty">No records yet.</div>';
 return '<div class="tablewrap"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c[1])+'</th>').join('')+(action?'<th>Action</th>':'')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+cols.map(c=>'<td>'+esc(r[c[0]])+'</td>').join('')+(action?'<td><button data-action="'+action+'" data-id="'+r.id+'">Edit</button></td>':'')+'</tr>').join('')+'</tbody></table></div>';
}
function field(name,label,type='text',value='',options){
 const input=options?'<select name="'+name+'">'+options.map(v=>'<option '+(String(v)===String(value)?'selected':'')+' value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select>':type==='textarea'?'<textarea name="'+name+'" rows="3">'+esc(value)+'</textarea>':'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(type==='number'?'min="0" step="any"':'')+' required>';
 return '<label>'+esc(label)+input+'</label>';
}
function form(kind,fields,label='Save record'){
 return '<form data-form="'+kind+'"><div class="formgrid">'+fields+'</div><div class="formactions"><button class="btn" type="submit">'+label+'</button>'+(editing?'<button type="button" class="btn secondary" data-action="cancel">Cancel edit</button>':'')+'</div><p class="sub" data-error role="alert"></p></form>';
}
function menuPage(){
 const rows=(state.menu||[]).filter(r=>r.weekday===day);
 const e=editing||{};
 if(!state.staff)return head('Daily menu','Weekly schedule')+'<section class="card"><div class="daytabs">'+days.map((d,i)=>'<button data-day="'+i+'" class="'+(day===i?'active':'')+'">'+d+'</button>').join('')+'</div>'+menuCards(day)+'</section>';
 return head('Daily menu','Weekly schedule · Edit dishes and dietary classifications.')+
 '<section class="card"><div class="daytabs">'+days.map((d,i)=>'<button data-day="'+i+'" class="'+(day===i?'active':'')+'">'+d+'</button>').join('')+'</div>'+menuCards(day)+'</section>'+
 '<section class="card lower"><h3>Menu entries</h3><p class="sub">Dietary labels are set by your institution.</p>'+table(rows,[['meal','Meal'],['variant','Classification'],['items','Dishes']],'edit-menu')+'</section>'+
 '<section class="card lower"><h3>'+(editing?'Edit menu entry':'Add menu entry')+'</h3>'+form('menu',field('weekday','Weekday','text',days[e.weekday??day],days)+field('meal','Meal','text',e.meal||'Breakfast',meals)+field('variant','Classification','text',e.variant||'Standard',['Standard','Veg','Non-Veg','Institution-defined'])+field('items','Dishes','text',e.items||''))+
 (editing?'<div class="formactions"><button class="btn secondary" data-action="delete-menu">Delete entry</button></div>':'')+'</section>';
}
function recordPage(){
 const e=editing||{},num=(k,l,def='0')=>field(k,l,'number',e[k]??def);
 return head('Record food waste','Capture measured quantities after each meal.')+
 '<section class="card"><h3>'+(editing?'Correct measurement':'New measurement')+'</h3><p class="notice">Prepared = served + kitchen leftovers. Kitchen leftovers + plate waste must equal recovered + disposed + composted. Plate waste is part of served food.</p>'+
 form('records',field('date','Meal date','date',e.date||today())+field('meal','Meal','text',e.meal||'Lunch',meals)+field('item','Food item','text',e.item||'')+num('prepared','Prepared (kg)','')+num('served','Served (kg)','')+num('students','Students served','')+num('absent','Students absent')+num('kitchen','Kitchen leftovers (kg)')+num('plate','Plate waste (kg)')+num('recovered','Safely recovered / donated (kg)')+num('disposed','Disposed (kg)')+num('compost','Composted (kg)')+num('cost','Cost per kg')+field('reason','Reason','text',e.reason||'Not recorded',['Not recorded','Excessive portion size','Poor taste','Poor food quality','Not hungry','Did not like the menu','Food was served in excess','Other'])+field('notes','Observations','textarea',e.notes||''),editing?'Save correction':'Save measurement')+'</section>'+
 '<section class="card lower"><h3>Measurement history</h3>'+table(state.records||[],[['date','Date'],['meal','Meal'],['item','Item'],['prepared','Prepared kg'],['disposed','Disposed kg'],['plate','Plate kg']],'edit-record')+'</section>';
}
function feedbackPage(){
 const yesno=['Yes','No'];
 return head('Student feedback','Share a quick meal experience and review responses.')+
 '<section class="card"><h3>Meal feedback</h3><p class="sub">Use a consistent participant reference to prevent repeat submissions.</p>'+
 form('feedback',field('date','Date','date',today())+field('meal','Meal','text','Lunch',meals)+field('participant','Participant reference','text',localStorage.getItem('participant')||'')+field('rating','Rating (1–5)','text','4',['1','2','3','4','5'])+field('sufficient','Was the portion sufficient?','text','Yes',yesno)+field('excessive','Was the quantity excessive?','text','No',yesno)+field('quality','Was quality satisfactory?','text','Yes',yesno)+field('menu_ok','Was the menu satisfactory?','text','Yes',yesno)+field('finished','Did you finish your meal?','text','Yes',yesno)+field('left_food','Did you leave food?','text','No',yesno)+field('reason','Main reason','text','Not applicable',['Not applicable','Excessive portion size','Poor taste','Poor food quality','Not hungry','Did not like the menu','Food was served in excess','Other'])+field('suggestions','Suggestions (optional)','textarea',''),'Submit feedback')+'</section>'+(!state.staff?'':
 '<section class="card lower"><h3>Feedback link</h3><p class="sub">Open the feedback form for this mess using a shareable link.</p><div class="formgrid lower">'+field('qr-date','Date','date',today())+field('qr-meal','Meal','text','Lunch',meals)+'</div><div class="formactions"><button class="btn secondary" data-action="qr">Generate QR code</button></div><div id="qr-output"></div></section>'+
 '<section class="card lower"><h3>Responses</h3>'+table(state.feedback||[],[['date','Date'],['meal','Meal'],['rating','Rating'],['reason','Reason'],['suggestions','Suggestions']])+'</section>');
}
function attendancePage(){
 const rows=(state.attendance||[]).filter(r=>r.date===today()&&r.attending==='Yes');
 return head('Meal attendance','Plan portions from stated intentions and compare with actual headcounts.')+
 '<section class="card"><h3>Attendance & portion preference</h3>'+form('attendance',field('date','Date','date',today())+field('meal','Meal','text','Lunch',meals)+field('participant','Participant reference','text',localStorage.getItem('participant')||'')+field('attending','Will you attend?','text','Yes',['Yes','No'])+field('portion','Preferred portion','text','Regular',['Small','Regular','Large']),'Save preference')+'</section>'+(!state.staff?'':
 '<section class="card lower"><h3>Today’s stated preferences</h3>'+bars(['Small','Regular','Large'].map(p=>[p,rows.filter(r=>r.portion===p).length]),true)+'<p class="sub">Counts represent preferences, not kilograms consumed.</p></section>'+
 '<section class="card lower"><h3>Attendance history</h3>'+table(state.attendance||[],[['date','Date'],['meal','Meal'],['attending','Attending'],['portion','Portion']])+'</section>');
}
function insights(rows){
 if(!rows.length)return '<div class="empty">Record meals to generate recommendations.</div>';
 const byItem=grouped(rows,'item',r=>+r.disposed+ +r.compost), byMeal=grouped(rows,'meal',r=>+r.disposed+ +r.compost);
 const n=new Set(rows.map(r=>r.date)).size;
 return '<div class="notice">'+(n<7?'Preliminary insight · Fewer than seven days of records. ':'Historical insight · ')+esc(byItem[0][0])+' has the highest recorded waste ('+fmt(byItem[0][1])+' kg). Review portion sizes for '+esc(byMeal[0][0].toLowerCase())+' and compare with attendance before adjusting preparation.</div>';
}
function analyticsPage(){
 const rows=filtered(),t=totals(rows);
 const weekdayRows=days.map((d,i)=>{let g=totals(rows.filter(r=>(new Date(r.date+'T12:00:00').getDay()+6)%7===i));return [d,pct(g.waste,g.prepared)]});
 return head('Analytics','Explore measured waste, attendance and satisfaction.')+filterControls()+
 '<div class="panels"><section class="card"><h3>Waste trend</h3>'+trend(rows)+'</section><section class="card"><h3>Waste by food item</h3>'+bars(grouped(rows,'item',r=>+r.disposed+ +r.compost).slice(0,5))+'</section></div>'+
 '<div class="panels"><section class="card"><h3>Waste percentage by weekday</h3>'+weekdayRows.map(([d,v])=>'<div class="barrow"><div class="barlabel">'+d+' <b>'+fmt(v)+'%</b></div><div class="track"><div class="fill" style="width:'+v+'%"></div></div></div>').join('')+'</section>'+
 '<section class="card"><h3>Kitchen vs plate leftovers</h3><p class="sub">Measured before recovery and disposal · kg</p>'+bars([['Kitchen leftovers',t.kitchen],['Plate waste',t.plate]])+'<h3>Waste pathways</h3>'+bars([['Disposed',t.disposed],['Composted',t.compost],['Recovered',t.recovered]])+'</section></div>'+
 '<section class="card lower"><h3>Recommendations</h3>'+insights(rows)+'</section>'+
 '<section class="card lower"><h3>Meal preparation and attendance</h3>'+table(rows,[['date','Date'],['meal','Meal'],['prepared','Prepared kg'],['students','Served students'],['kitchen','Kitchen surplus kg']])+'</section>'+
 '<section class="card lower"><h3>Feedback trends</h3>'+table((state.feedback||[]).filter(r=>r.date>=offset(-Number(range)+1)&&r.date<=today()&&(meal==='All'||r.meal===meal)),[['date','Date'],['meal','Meal'],['rating','Rating'],['reason','Reason']])+'</section>';
}
function reportRows(){
 const start=reportPeriod==='Weekly'?weekStart(today()):today().slice(0,7)+'-01';
 return (state.records||[]).filter(r=>r.date>=start&&r.date<=today());
}
function reportsPage(){
 const rows=reportRows(),t=totals(rows);
 const previousStart=reportPeriod==='Weekly'?(()=>{let d=new Date(weekStart(today())+'T12:00:00');d.setDate(d.getDate()-7);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')})():(()=>{let d=new Date();d.setDate(1);d.setMonth(d.getMonth()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01'})()
 const currentStart=reportPeriod==='Weekly'?weekStart(today()):today().slice(0,7)+'-01';
 const previous=totals((state.records||[]).filter(r=>r.date>=previousStart&&r.date<currentStart));
 const responses=(state.feedback||[]).filter(r=>r.date>=currentStart&&r.date<=today());
 const rating=responses.length?responses.reduce((a,r)=>a+Number(r.rating),0)/responses.length:null;
 return head('Reports','Capture → Summarise → Discuss → Improve')+
 '<section class="card"><div class="cardhead"><h3>'+reportPeriod+' performance report</h3><select id="report-period">'+['Weekly','Monthly'].map(v=>'<option '+(reportPeriod===v?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'+
 '<div class="mini-grid">'+[['Prepared',t.prepared],['Consumed',t.consumed],['Waste',t.waste]].map(([l,v])=>'<div class="mini"><span class="eyebrow">'+l+'</span><b>'+fmt(v)+' kg</b></div>').join('')+'</div>'+
 '<p class="sub">Waste rate '+fmt(pct(t.waste,t.prepared))+'% · Meals served '+fmt(t.students)+'</p><h3 class="lower">Top wasted items</h3>'+bars(grouped(rows,'item',r=>+r.disposed+ +r.compost).slice(0,5))+
 '<p class="sub">Previous full period: '+(previous.prepared?fmt(previous.waste)+' kg waste · '+fmt(pct(t.waste-previous.waste,previous.waste))+'% change':'No comparison records')+'</p>'+
 '<p class="sub">Student feedback: '+responses.length+' responses'+(rating===null?'':' · Average rating '+fmt(rating)+'/5')+'</p>'+
 '<h3>Discussion points</h3>'+insights(rows)+'<p class="sub">Most wasted meal: '+esc(grouped(rows,'meal',r=>+r.disposed+ +r.compost)[0]?.[0]||'No data')+'</p>'+
 '<p class="sub">Common reasons: '+esc(grouped(rows,'reason',()=>1).slice(0,3).map(x=>x[0]).join(', ')||'No data')+'</p>'+
 '<div class="formactions"><button class="btn" data-action="csv">Download CSV</button><button class="btn secondary" data-action="pdf">Download PDF</button><button class="btn secondary" data-action="print">Print</button></div></section>';
}
function goalsPage(){
 return head('Waste reduction goals','Set targets and track improvement actions.')+
 '<section class="card"><h3>Set a target</h3>'+form('goals',field('period','Period','text','Weekly',['Weekly','Monthly'])+field('target','Reduction target (%)','number','10')+field('threshold','Waste alert threshold (kg per entry)','number','10'),'Save goal')+'</section>'+
 '<section class="card lower"><h3>Targets</h3>'+table(state.goals||[],[['period','Period'],['target','Reduction %'],['threshold','Alert kg']])+'</section>'+
 '<section class="card lower"><h3>Improvement log</h3>'+form('improvements',field('description','Recommendation','text','')+field('status','Status','text','Planned',['Planned','Implemented','Reviewed'])+field('outcome','Outcome','textarea',''),'Log action')+table(state.improvements||[],[['description','Action'],['status','Status'],['outcome','Outcome']])+'</section>';
}
function notificationPage(){
 const threshold=state.goals?.[0]?.threshold??10;
 const flagged=(state.records||[]).filter(r=>+r.disposed+ +r.compost>threshold);
 return head('Notifications','Waste alerts based on your current threshold.')+
 '<section class="card"><h3>Threshold alerts</h3><p class="sub">Current threshold · '+fmt(threshold)+' kg per measurement</p>'+table(flagged.map(r=>({...r,waste:+r.disposed+ +r.compost})),[['date','Date'],['meal','Meal'],['item','Item'],['waste','Waste kg']])+'</section>';
}
function settingsPage(){
 return head('Workspace settings','Manage local facilities and appearance.')+
 '<section class="card"><h3>Create a facility</h3><p class="sub">The supplied weekly menu is added to each new facility.</p>'+form('facilities',field('institution','Institution','text','')+field('hostel','Hostel','text','')+field('mess','Mess','text',''),'Create facility')+'</section>'+
 '<section class="card lower"><h3>Facilities</h3>'+table(state.facilities||[],[['institution','Institution'],['hostel','Hostel'],['mess','Mess']])+'</section>'+
 '<section class="card lower"><h3>Appearance</h3><div class="formactions"><button class="btn secondary" data-action="theme">Toggle dark mode</button></div></section>'+
 '<p class="notice lower">Staff share one password, and participant references are not verified. Do not enter sensitive student information.</p>';
}
function render(){
 document.querySelector('#app').innerHTML=shell();
 const views={dashboard,menu:menuPage,record:recordPage,feedback:feedbackPage,attendance:attendancePage,analytics:analyticsPage,reports:reportsPage,goals:goalsPage,notifications:notificationPage,settings:settingsPage};
 document.querySelector('#content').innerHTML=views[page]();
}
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function reportLines(){
 const rows=reportRows(),t=totals(rows);
 return ['GREEN PLATE - '+reportPeriod+' report','Generated '+today(),'Prepared: '+fmt(t.prepared)+' kg','Consumed: '+fmt(t.consumed)+' kg','Waste: '+fmt(t.waste)+' kg','Waste rate: '+fmt(pct(t.waste,t.prepared))+'%','Meals served: '+fmt(t.students),'Recovered: '+fmt(t.recovered)+' kg','Composted: '+fmt(t.compost)+' kg','Top items: '+grouped(rows,'item',r=>+r.disposed+ +r.compost).slice(0,5).map(([k,v])=>k+' '+fmt(v)+' kg').join(', '),'Feedback responses: '+(state.feedback||[]).filter(r=>r.date>=(reportPeriod==='Weekly'?weekStart(today()):today().slice(0,7)+'-01')&&r.date<=today()).length,'Discuss: review high-waste items and portion sizes.'];
}
function pdfText(lines){
 const clean=s=>String(s).normalize('NFKD').replace(/[^\x20-\x7e]/g,'?').replace(/([\\()])/g,'\\$1');
 const wrapped=lines.flatMap(s=>String(s).match(/.{1,82}(?:\s|$)|.{1,82}/g)||['']);
 const stream='BT /F1 11 Tf 48 790 Td 16 TL '+wrapped.slice(0,45).map(s=>'('+clean(s)+') Tj T*').join(' ')+' ET';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
 let pdf='%PDF-1.4\n',offsets=[0];
 objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 const xref=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';return pdf;
}
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='facility'){facility=Number(t.value);localStorage.setItem('facility',facility);editing=null;try{await load()}catch(err){toast(err.message)}}
 if(t.id==='range'){range=t.value;render()}
 if(t.id==='meal-filter'){meal=t.value;render()}
 if(t.id==='chart-mode'){chartMode=t.value;render()}
 if(t.id==='report-period'){reportPeriod=t.value;render()}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page){page=b.dataset.page;editing=null;mobileOpen=false;if(page==='menu')day=weekday();render();window.scrollTo(0,0);return}
 if(b.dataset.day!==undefined){day=+b.dataset.day;editing=null;render();return}
 const action=b.dataset.action;
 if(!action)return;
 try{
  if(action==='logout'){await api('logout','POST');page='menu';await load()}
  if(action==='login'){
   document.querySelector('#content').innerHTML=head('Staff sign in','For mess staff and administrators.')+'<section class="card">'+form('login',field('password','Password','password',''),'Sign in')+'</section>';
  }
  if(action==='more'){mobileOpen=!mobileOpen;render()}
  if(action==='theme'){document.documentElement.classList.toggle('dark');localStorage.setItem('theme',document.documentElement.classList.contains('dark')?'dark':'light');render()}
  if(action==='edit-menu'||action==='edit-record'){
   editing=(action==='edit-menu'?state.menu:state.records).find(r=>r.id===+b.dataset.id);if(action==='edit-menu')day=editing.weekday;render();document.querySelector('form')?.scrollIntoView({behavior:'smooth',block:'center'});
  }
  if(action==='cancel'){editing=null;render()}
  if(action==='delete-menu'&&editing&&confirm('Delete this menu entry?')){await api('menu/'+editing.id+'?facility='+facility,'DELETE');editing=null;await load();toast('Menu entry deleted')}
  if(action==='csv'){
   const rows=reportRows(),keys=['date','meal','item','prepared','served','students','kitchen','plate','recovered','disposed','compost','cost','reason'];
   const csvCell=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"';
   download('green-plate-'+reportPeriod+'.csv',[keys.join(','),...rows.map(r=>keys.map(k=>csvCell(r[k])).join(','))].join('\r\n'),'text/csv');
  }
  if(action==='pdf')download('green-plate-'+reportPeriod+'.pdf',pdfText(reportLines()),'application/pdf');
  if(action==='print')window.print();
  if(action==='qr'){
   const date=document.querySelector('[name="qr-date"]').value, m=document.querySelector('[name="qr-meal"]').value;
   const url=new URL(location.origin);url.searchParams.set('feedback',facility);url.searchParams.set('date',date);url.searchParams.set('meal',m);
   const {qrSvg}=await import('/qr.js');const svg=qrSvg(url.href);
   const out=document.querySelector('#qr-output');out.innerHTML='<div class="lower">'+svg+'<p class="sub">'+esc(url.href)+'</p><button class="btn secondary" data-action="download-qr">Download QR</button></div>';out.dataset.svg=svg;
  }
  if(action==='download-qr')download('green-plate-feedback.svg',document.querySelector('#qr-output').dataset.svg,'image/svg+xml');
 }catch(err){toast(err.message)}
});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.dataset.form)return;e.preventDefault();
 const kind=f.dataset.form,r=Object.fromEntries(new FormData(f));r.facility_id=facility;
 if(kind==='menu')r.weekday=days.indexOf(r.weekday);
 if(editing)r.id=editing.id;
 const button=f.querySelector('[type=submit]'),error=f.querySelector('[data-error]');button.disabled=true;error.textContent='';
 try{
  const update=Boolean(editing)&&['records','menu'].includes(kind);
  await api(kind+(update&&kind==='menu'?'/'+editing.id:''),update?'PUT':'POST',r);
  if(r.participant)localStorage.setItem('participant',r.participant);
  if(kind==='login')page='dashboard';
  editing=null;await load();toast(kind==='login'?'Signed in':'Saved successfully');
 }catch(err){error.textContent=err.message;button.disabled=false}
});
const params=new URLSearchParams(location.search);
if(params.has('feedback')){facility=Number(params.get('feedback'));page='feedback'}
load().then(()=>{
 if(params.has('feedback')){
  const d=document.querySelector('[data-form="feedback"] [name=date]'),m=document.querySelector('[data-form="feedback"] [name=meal]');
  if(d&&params.get('date'))d.value=params.get('date');if(m&&meals.includes(params.get('meal')))m.value=params.get('meal');
 }
}).catch(err=>{document.querySelector('#app').textContent='Unable to load workspace: '+err.message});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});

