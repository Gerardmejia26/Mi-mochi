import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const page=fs.readFileSync('index.html','utf8'), src=page.match(/<script>([\s\S]*?)<\/script>/)[1];
const els={};function el(id){return els[id]||={id,style:{},value:'',innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},offsetWidth:1260,offsetHeight:800,clientWidth:390,clientHeight:650}}
const document={getElementById:el,querySelectorAll(){return []},querySelector:s=>el(s),addEventListener(){},visibilityState:'visible'};
const storage={};const ctx={document,window:{matchMedia:()=>({matches:true}),addEventListener(){}},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>{storage[k]=v}},requestAnimationFrame:fn=>fn(),setInterval:()=>0,setTimeout:()=>0,clearTimeout:()=>{},navigator:{onLine:true},console,confirm:()=>true,fetch:async()=>({ok:true,status:200,json:async()=>({signedIn:false})})};
vm.createContext(ctx);vm.runInContext(src,ctx);await new Promise(resolve=>setImmediate(resolve));
assert.match(el('mobileContent').innerHTML,/Preparación del día|Registro rápido/);
vm.runInContext("setMobileView('month')",ctx);assert.equal((el('mobileContent').innerHTML.match(/data-mdate=/g)||[]).length,31);
vm.runInContext("setMobileView('year')",ctx);assert.equal((el('mobileContent').innerHTML.match(/data-mmonth=/g)||[]).length,12);
const run=expr=>vm.runInContext(expr,ctx);
const prior={pet:'sape',meds:[{time:'08:00',on:true},{time:'20:00',on:false},{time:'16:00',on:true},{time:'',on:false}],log:{'2026-12-18':{0:true,2:true,complete:true}}};
storage['mi-mochi-v1']=JSON.stringify(prior);
function reload(){const tab=vm.createContext({...ctx});vm.runInContext(src,tab);return code=>vm.runInContext(code,tab)}
let tab=reload();
assert.equal(tab('state.frog && state.daily["2026-12-18"][4] && !state.daily["2026-12-18"][2]'),true);
assert.equal(tab('state.meds[2].time'),'16:00');
assert.equal(tab('routine().includes("100 XP")'),true);
tab("routineSave('rest');routineSave('zero')");
tab=reload();
assert.equal(tab('routine().includes("120 XP")'),true);
assert.equal(storage['mi-mochi-v1'],JSON.stringify(prior));
run("todayISO=()=> '2026-12-31';state=validateBackup(initial());routineSave('0');todayISO=()=> '2027-01-04';quickDate=todayISO()");
assert.match(run("routine()"),/Estoy dormido/);
run("routineSave('cost',20000);routineSave('cost',25000);routineSave('budget',90000);routineSave('2');routineSave('rest');routineSave('0');routineSave('1')");
assert.equal(run("routineCount(state.daily[quickDate])"),4);
assert.equal(run("rec(quickDate,'finance').amount"),null);
assert.equal(run("rec(quickDate,'training').note"),'Mochi · Descanso planificado');
assert.equal(run("rec(quickDate,'habits').amount"),2);
assert.equal(run("allDates().join()"),'2027-01-04');
assert.match(run("routine()"),/50 XP/);
assert.match(run("routine()"),/65.000 COP/);
run("state=validateBackup(state)");
assert.equal(run("state.daily['2027-01-01'].budget"),90000);
assert.equal(run("state.daily[quickDate].rest"),true);
run("routineSave('clear');routineSave('zero')");
assert.equal(run("state.daily[quickDate].cost"),0);
run("state.logs[quickDate]={finance:{status:'done',amount:500}}");
assert.equal(run("rec(quickDate,'finance').amount"),500);
run("quickDate='2027-01-05';routineSave('2')");
assert.equal(run("state.daily[quickDate]"),undefined);
console.log('PASS: rollover, XP, rest, calendar, budget, edits, backup and migration')
const events={},cache=new Map(),scope='https://example.test/Mi-mochi/';
const worker={self:{addEventListener:(name,fn)=>events[name]=fn,registration:{scope},skipWaiting(){},clients:{claim(){}}},caches:{open:async()=>({addAll:async list=>list.forEach(x=>cache.set(x.url,fs.readFileSync(x.url))),match:key=>cache.get(key)}),keys:async()=>[]},Request:class{constructor(url){this.url=url}},Response,URL,fetch:async()=>{throw Error('offline')}};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),worker);
let pending;const capture=p=>pending=p;
events.install({waitUntil:capture});await pending;
events.activate({waitUntil:capture});await pending;
for(const suffix of ['','?utm_source=chatgpt.com','index.html']){
 events.fetch({request:{method:'GET',url:scope+suffix},respondWith:capture});
 assert.equal((await pending).toString(),page)
}
console.log('PASS: simulated offline navigation and cache assets')
const stats=(daily,t,hard=false)=>run('petStats('+JSON.stringify(daily)+',"'+t+'",'+hard+')');
const sample={};
for(let i=1;i<=90;i++){
 const day=new Date(Date.UTC(2027,0,i)).toISOString().slice(0,10);
 sample[day]={2:true};
 const pet=stats(sample,day);
 assert.equal(pet.run,i);
 assert.equal(pet.stars,i);
 if(i===7||i===90)assert.ok(run('world('+JSON.stringify(pet)+',100,"","'+day+'")').includes(i===7?'Exploradora':'Celeste'))
}
assert.equal(stats(sample,'2027-04-01').run,90);
assert.equal(stats(sample,'2027-04-03').best,90);
assert.equal(stats(sample,'2027-04-03').asleep,false);
assert.equal(stats(sample,'2027-04-03',true).asleep,true);
assert.equal(stats(sample,'2027-04-04').life,0);
sample['2027-04-04']={rest:true};
assert.equal(stats(sample,'2027-04-04').recover,2);
sample['2027-04-05']={cost:0,rest:true};
assert.equal(stats(sample,'2027-04-05').comebacks,1);
assert.equal(stats(sample,'2027-04-05').life,100);
const feb={};
for(let d=1;d<=28;d++)feb['2027-02-'+String(d).padStart(2,'0')]={cost:100};
feb['2027-02-01'].budget=2800;
assert.equal(stats(feb,'2027-02-28').wins,0);
assert.equal(stats(feb,'2027-03-01').stars,58);
feb['2027-02-03'].cost++;
assert.equal(stats(feb,'2027-03-01').wins,0);
delete feb['2027-02-03'];
assert.equal(stats(feb,'2027-03-01').wins,0);
run('state.charm=3;state.hard=true;state=validateBackup(state)');
assert.equal(run('state.hard&&state.charm===3'),true);
console.log('PASS: 7/90 days, strict mode, recovery, gear and monthly budget')
const ics=reload()('calendarText(alarms(),new Date("2026-12-19T14:00Z"),"2026-12-19","https://gerardmejia26.github.io/Mi-mochi/")');
assert.equal(ics.split('BEGIN:VALARM').length,3);
assert.doesNotMatch(ics,/Omega|Savyy|gastos|ejercicio|calcio|Vitex/i);
assert.match(ics,/RRULE:FREQ=DAILY/);
ctx.crypto=globalThis.crypto;
delete storage["mi-mochi-atlas-v1"];
let fresh=reload();
fresh("routineSave('rest');routineSave('zero')");
assert.equal(fresh("addSupplement('Prueba <A>', '08:15')"),'');
assert.ok(fresh("addSupplement('prueba <a>', '08:15')"));
fresh("routineSave(Object.keys(state.custom)[0])");
fresh=reload();
assert.ok(fresh("routine().includes('Ruta de Mochi')&&routine().includes('Prueba &lt;A&gt;')"));
assert.equal(fresh("routineCount(state.daily[routineDate()])"),3);
assert.equal(fresh("alarms().length"),3);
fresh("changePlan();Object.values(state.custom)[0].on=false;applyPlan()");
fresh=reload();
assert.equal(fresh("alarms().length"),2);
assert.ok(fresh("logView().includes('Prueba &lt;A&gt; · 08:15')"));
assert.ok(fresh("!planned(dayShift(todayISO(),1),{}).some(m=>m.name.startsWith('Prueba'))"));
assert.equal(fresh("routineCount(state.daily[routineDate()])"),3);
console.log('PASS add, duplicate, pause, reminder, restore, timeline, route and reload')
const {pending:due,pushAllowed}=await import('../supabase/functions/mochi/rules.mjs');
const when=new Date('2027-01-01T01:30:00Z');
const care={meds:[{time:'13:00',on:true},{time:'20:30',on:true}],daily:{'2026-12-31':{2:true,3:true}}};
assert.equal(due(care,when),'2026-12-31T20:30');
care.daily['2026-12-31'][1]=true;
assert.equal(due(care,when),null);
care.daily['2026-12-31'][1]=false;
care.meds[1].on=false;
assert.equal(due(care,when),null);
assert.equal(due({daily:care.daily,alerts:{exercise:'20:30',money:'20:30'}},when),null);
const supp='s_00000000-0000-0000-0000-000000000000';
care.custom={[supp]:{time:'20:30',on:true,start:'2026-12-30'}};
assert.equal(due(care,when),'2026-12-31T20:30');
care.daily['2026-12-31'][supp]=true;
assert.equal(due(care,when),null);
const keys={p256dh:'a'.repeat(87),auth:'a'.repeat(22)};
assert.ok(pushAllowed({endpoint:'https://web.push.apple.com/test',keys}));
assert.equal(pushAllowed({endpoint:'https://example.com/test',keys}),false);
let delivered;
worker.self.registration.showNotification=async(title,msg)=>{delivered={title,...msg}};
events.push({data:{json:()=>({slot:'2026-12-31T20:30'})},waitUntil:capture});await pending;
assert.equal(delivered.title,'Mochi');
assert.match(delivered.body,/suplementos/);
assert.doesNotMatch(delivered.body,/Savyy|Omega|ejercicio|gastos/i);
console.log('PASS: iPhone payload, Bogota midnight, active/done, custom and supplements only')
let version=0,remote=null,available=true;
function simulation(){
 const disk=new Map(),client=vm.createContext({...ctx,navigator:{onLine:true,standalone:true},localStorage:{getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},fetch:async(_,opts)=>{
  if(!available)throw Error('offline');
  const req=JSON.parse(opts.body);
  const resp=x=>({ok:true,json:async()=>structuredClone(x)});
  if(req.action==='claim')return resp({ok:true});
  if(req.action==='read')return resp({rev:version,data:req.rev===version?undefined:remote});
  if(req.action==='write'){
    if(req.rev!==version)return resp({conflict:true});
    version++;remote=req.data;return resp({rev:version});
  }throw Error(req.action)
 }});
 vm.runInContext(src.replace(/const CLOUD_URL='[^']*';/,"const CLOUD_URL='https://example.test';"),client);
 return stmt=>vm.runInContext(stmt,client)
}
const mobile=simulation(),desktop=simulation();
await mobile("pair('a'.repeat(32))");
mobile("routineSave('cost',4700);routineSave('1')");
await mobile("syncNow()");
assert.match(await mobile('checkCopies()'),/La nube coincide/);
await desktop("pair('b'.repeat(32))");
assert.equal(desktop('state.daily[routineDate()].cost'),4700);
available=false;
mobile("routineSave('2')");
await mobile("syncNow()");
available=true;
desktop("routineSave('cost',5250)");
await desktop('syncNow()');await mobile('syncNow()');await desktop('syncNow()');
for(const read of [mobile,desktop]){
 assert.equal(read('state.daily[routineDate()].cost'),5250);
 assert.equal(read('state.daily[routineDate()][2]'),true);
 assert.equal(read('state.daily[routineDate()][1]'),true);
 assert.equal(read('cloudMsg'),'✓ Sincronizado')
}
assert.ok(!JSON.stringify(remote).includes(mobile("deviceKey")));
console.log('PASS: simulated pairing, cloud merge, offline catchup, backup key isolation')
ctx.window.matchMedia=query=>({matches:query.includes('max-width')});run('appPanel()');
assert.ok(el('syncInner').innerHTML.includes('Añadir a pantalla de inicio'));
assert.ok(el('syncInner').innerHTML.includes('Restaurar archivo'));
assert.equal(el('syncInner').innerHTML.includes('id="claimBtn"'),!!run('CLOUD_URL'));
assert.equal(JSON.parse(fs.readFileSync('manifest.json')).display,'standalone');
console.log('PASS installation instructions and setup screen')
events.push({data:{json:()=>({slot:'test'})},waitUntil:capture});await pending;
assert.match(delivered.body,/Prueba de avisos de suplementos/);
assert.doesNotMatch(delivered.body,/Es hora/);
console.log('PASS manual push test distinct from real reminders')

run("state=validateBackup(initial());todayISO=()=> '2027-01-10';quickDate=todayISO()");
assert.equal(run("pushPlan(quickDate).plan.join(',')"),'10,12,7,7,9');
run("savePush(quickDate,'set',10,0);savePush(quickDate,'set',10,0);state=validateBackup(JSON.parse(JSON.stringify(state)))");
assert.equal(run("state.daily[quickDate].push.reps.length"),1);
assert.equal(run("routineRecord(quickDate,'training').status"),'partial');
assert.equal(run("routineCount(state.daily[quickDate])"),0);
run("savePush(quickDate,'undo');[10,12,7,7,9].forEach((n,i)=>savePush(quickDate,'set',n,i));savePush(quickDate,'easy')");
assert.equal(run("routineCount(state.daily[quickDate])"),1);
assert.equal(run("pushSum(pushPlan('2027-01-12').plan)"),50);
run("savePush(quickDate,'edit');savePush(quickDate,'hard');state=validateBackup(state)");
assert.equal(run("routineCount(state.daily[quickDate])"),1);
assert.equal(run("pushSum(pushPlan('2027-01-12').plan)"),40);
run("todayISO=()=> '2027-01-11';quickDate=todayISO();savePush(quickDate,'set',10,0)");
assert.ok(run("!state.daily[quickDate]&&routine().includes('Registrar descanso')"));
run("todayISO=()=> '2027-01-12';quickDate=todayISO();savePush(quickDate,'set',6,0);savePush(quickDate,'same')");
assert.ok(run("routine().includes('6 flexiones')&&pushSum(pushPlan('2027-01-14').plan)<36"));
assert.ok(run(`(()=>{
 state=validateBackup(initial());
 for(let i=0;i<45;i++){
 const d=dayShift('2027-01-01',2*i),p=pushPlan(d);
 if(p.plan.length!==5||Math.max(...p.plan)>25||pushSum(p.plan)>100)return false;
 state.daily[d]={push:{...p,reps:p.plan,feel:'easy'},2:true}
 }
 return pushSum(pushPlan('2027-04-05').plan)===100
})()`));
console.log('PASS push-up sets, reload, edits, effort, recovery, partial session and cap')

run("state=validateBackup(initial());todayISO=()=> '2027-02-01';quickDate=todayISO();savePush(quickDate,'set',10,0);state=validateBackup(JSON.parse(JSON.stringify(state)))");
assert.ok(run("remaining(state.daily[quickDate].push)===60&&routine().includes('hidden data-setpush')"));
assert.equal(run("clockText(90)"),'1:30');
run("changeRest(quickDate,state.daily[quickDate].push.until,true)");
assert.equal(run('remaining(state.daily[quickDate].push)'),90);
run("changeRest(quickDate,state.daily[quickDate].push.until,false)");
assert.ok(run("!remaining(state.daily[quickDate].push)&&routine().includes('empezar la serie 2 · 12 flexiones')"));
run("state.restSeconds=60;savePush(quickDate,'set',10,1)");
assert.equal(run('remaining(state.daily[quickDate].push)'),60);
assert.ok(run(`(()=>{
 const find=document.querySelectorAll,at=Date.now,notify=toast;
 const clock={},form={hidden:true},msg={},line={hidden:false,querySelector:()=>clock};
 const p=state.daily[quickDate].push;
 const box={dataset:{clock:p.until},querySelector:q=>q==='strong'?msg:line,parentElement:{querySelector:()=>form},getClientRects:()=>[1]};
 let count=0;
 try{
  document.querySelectorAll=()=>[box];toast=()=>count++;
  Date.now=()=>p.until-700;tickRest();
  if(clock.textContent!=='0:01'||!form.hidden)return false;
  Date.now=()=>p.until+100;tickRest();tickRest();
  return count===1&&line.hidden&&!form.hidden&&msg.textContent.includes('serie 3 · 7 flexiones')
 }finally{document.querySelectorAll=find;Date.now=at;toast=notify}
})()`));
run("savePush(quickDate,'undo')");
assert.ok(run("!state.daily[quickDate].push.until"));
run("savePush(quickDate,'set',10,1);savePush(quickDate,'set',12,2);savePush(quickDate,'set',9,3);savePush(quickDate,'set',9,4)");
assert.ok(run("!state.daily[quickDate].push.until&&!routine().includes('data-clock=')"));
run("savePush(quickDate,'undo');savePush(quickDate,'undo');savePush(quickDate,'set',12,2);savePush(quickDate,'hard')");
assert.ok(run("!state.daily[quickDate].push.until&&routineCount(state.daily[quickDate])===1"));
console.log('PASS rest timer, reload, extend, skip, next set, single cue, undo and finish')

assert.ok(run(`(()=>{
 state=validateBackup(initial());todayISO=()=> '2027-03-01';quickDate=todayISO();
 const d=quickDate;
 function buttons(index,n){
  const tap={dataset:{tapset:String(n)}},form={querySelector:()=>({valueAsNumber:7})};
  const f={dataset:{setpush:String(index)},querySelector:()=>form};
  bindPush({querySelector:q=>({'[data-tapset]':tap,'[data-setpush]':f})[q],querySelectorAll:()=>[]});
  return {tap,form}
 }
 const first=buttons(0,10);
 first.tap.onclick();first.tap.onclick();
 const session=state.daily[d].push;
 if(session.reps.join()!=='10'||!remaining(session)||!routine().includes('✓ <s>10</s>'))return false;
 const second=buttons(1,12);
 second.tap.onclick();
 if(session.reps.length!==1)return false;
 changeRest(d,session.until,false);
 first.tap.onclick();
 second.form.onsubmit({preventDefault(){}});
 if(session.reps.join()!=='10,7'||!routine().includes('✓ <s>7</s>')||!remaining(session))return false;
 savePush(d,'undo');
 return session.reps.join()==='10'&&routine().includes('data-tapset="12" aria-label="Registrar · Serie 2')
})()`));
console.log('PASS one-tap sets, duplicate guard, rest lock, manual amount and undo')

assert.ok(run(`(()=>{
 state=validateBackup(initial());selectedWeek=null;
 const old=readPush({plan:[10,10,12,9],reps:[10,9],feel:'same'});
 if(old.five||old.plan.length!==4)return false;
 state.daily['2027-03-30']={push:old,2:true};
 const start='2027-04-01';
 for(let j=0;j<4;j++){
  const d=dayShift(start,2*j);todayISO=()=>d;quickDate=d;
  const p=pushPlan(d);
  if(p.plan.length!==5||!routine().includes('Día '+(1+j%3)))return false;
  if(!j&&(!routine().includes('9+</b>')||!routine().includes('13+</b>')))return false;
  p.plan.forEach((n,i)=>savePush(d,'set',n,i));
  savePush(d,'easy');state=validateBackup(JSON.parse(JSON.stringify(state)));
  if(!state.daily[d].push.five||!routine().includes('Hechas · '+p.plan.join(' · ')))return false
 }
 if(!routine().includes('data-week="1" aria-pressed="true"'))return false;
 selectedWeek=0;
 return routine().includes('3 de 3 sesiones cerradas')&&routine().includes('150 flexiones')&&!routine().includes('data-tapset=')
})()`));
console.log('PASS week navigation, five rounds, actual totals, rollover and legacy data')

assert.ok(run(`(()=>{
 state=validateBackup(initial());const d='2027-01-10';todayISO=()=>d;quickDate=d;
 if(!flexChart(d).includes('primera serie'))return false;
 const add=(date,reps,feel='easy')=>state.daily[date]={push:{plan:[10,12,7,7,9],reps,feel}};
 add('2026-12-31',[10,10,10,10]);
 add('2027-01-04',[10,12,7,7,9]);
 add('2027-01-06',[10,12,8,8,12]);
 state.daily['2027-01-07']={rest:true};
 add('2027-01-11',[100]);
 let stats=flexStats(d);
 if(stats.prior.peak!==40||stats.week.total!==95||stats.record!==50||stats.bars[3].peak||!flexChart(d).includes('+10 frente'))return false;
 const box={};bindChart({querySelector:()=>box});
 const click=flex=>box.onclick({target:{closest:()=>({dataset:{flex}})}});
 click('weeks');
 if(flexStats(d).bars.map(x=>x.peak).join()!=='0,0,0,0,40,50')return false;
 click('2027-01-04');click('2027-01-06');
 if(chartWeekly||!box.innerHTML.includes('10 + 12 + 8 + 8 + 12'))return false;
 click('prev');if(flexStats(d).week.peak!==40)return false;
 click('today');add(d,[50,51],'');
 if(!flexChart(d).includes('Meta alcanzada')||flexStats(d).record!==101)return false;
 savePush(d,'undo');
 return flexStats(d).record===50&&!flexChart(d).includes('Meta alcanzada')
})()`));
console.log('PASS daily chart, weekly peaks vs totals, date navigation, partial reps, goal and undo')

assert.ok(run(`(()=>{
 state=validateBackup(initial());const d='2027-05-08';quickDate=d;todayISO=()=>d;
 moveFolded=true;
 if(routine().includes('class="movement" open')||!routine().includes('Práctica libre'))return false;
 moveFolded=false;
 if(!routine().includes('class="movement" open')||activities().length!==6)return false;
 const base=validateBackup(state);
 routineSave('free',{type:'run',minutes:25});
 if(routineCount(state.daily[d])!==1||routineRecord(d,'training').amount!==25||flexStats(d).record!==0)return false;
 const restored=mergeStates(base,state,base).state;
 if(restored.daily[d].free.type!=='run')return false;
 routineSave('free',{type:'other',name:'<Yoga>',minutes:null});
 state=validateBackup(state);
 if(!logView().includes('&lt;Yoga&gt;')||routine().includes('<Yoga>'))return false;
 routineSave('unfree');routineSave('rest');routineSave('free',{type:'bike'});
 if(state.daily[d].rest||routineCount(state.daily[d])!==1)return false;
 savePush(d,'set',9,0);state=validateBackup(state);
 if(!state.daily[d].free||flexStats(d).record!==9||routineCount(state.daily[d])!==1)return false;
 savePush(d,'same');routineSave('free',{type:'lift',minutes:30});
 if(routineCount(state.daily[d])!==1||!routineRecord(d,'training').note.includes('9 flexiones'))return false;
 routineSave('unfree');
 return !!state.daily[d][2]&&routineCount(state.daily[d])===1&&!cleanActivity({type:'bad'})&&!cleanActivity({type:'lift',minutes:-1})
})()`));
console.log('PASS training collapse, free activity, backup, merge, XP, undo and independent reps')

assert.ok(run(`(()=>{
 state=validateBackup(initial());
 const t='2027-01-03';todayISO=()=>t;quickDate=t;
 let s=reportData('week',t,t);
 if(s.active||s.rate||!reportMarkup('month',t,t).includes('Enero 2027'))return false;
 state.daily={
 '2026-12-30':{push:{reps:[5,5],plan:[5,5],feel:'easy'},2:true,0:true,plan:['0'],goal:3,cost:0},
 '2027-01-01':{budget:50000,free:{type:'other',name:'<yoga>',minutes:18},cost:4500,plan:[],goal:2},
 '2027-01-03':{push:{reps:[8,9],plan:[8,9,7],feel:''}},
 '2027-01-04':{cost:80000}
 };
 s=reportData('week',t,t);
 if(s.start!=='2026-12-28'||s.full!==2||s.elapsed!==5||s.active!==3||s.rate!==60||s.xp!==50)return false;
 if(s.best!==17||s.record!==17||s.reps!==27||s.minutes!==18||s.logged!==2||s.zero!==1||s.spent!==4500)return false;
 if(s.planned!==3||s.taken!==1||s.work!==3||s.days[6].shade!=='low')return false;
 if(!reportMarkup('month',t,t).includes('50.000 COP')||!reportMarkup('year',t,t).includes('data-monthview'))return false;
 if(!reportDetail('2027-01-01').includes('&lt;yoga&gt;')||!reportDetail('2026-12-30').includes('sin gastos'))return false;
 if(!companionLines(t)[0].includes('10 a 17')||!routine().includes('Nuevo récord'))return false;
 if(!petGreeting({recover:2},t,9,'').includes('2 misiones'))return false;
 if(reportData('year','2026-12-30',t).elapsed!==2)return false;
 return reportData('month','2027-02-02','2027-02-28').days.length===28
})()`));
console.log('PASS progress summaries, year rollover, rest vs unlogged, real records and reunion')

assert.ok(run(`(()=>{
 const d='2027-05-01';todayISO=()=>d;quickDate=d;
 state=validateBackup(initial());
 if(mixStats().count!==2||new Set(mixList().map(a=>a[0])).size!==20)return false;
 drawAlbum();
 if(($('mixBody').innerHTML.match(/data-mix=/g)||[]).length!==20)return false;
 $('album').close=()=>{};
 chooseMix(19);if(state.buddy===19)return false;
 savePush(d,'set',10,0);
 if(mixStats().points!==0)return false;
 savePush(d,'undo');routineSave('zero');
 if(mixStats().count!==3||mixStats().points!==1||!routine().includes('3/20'))return false;
 chooseMix(2);routineSave('clear');state=validateBackup(JSON.parse(JSON.stringify(state)));
 if(mixStats().name!=='Delfina'||mixStats().points!==0||mixStats().count!==3||!routine().includes('Saludar a Delfina'))return false;
 routineSave('zero');routineSave('free',{type:'run'});routineSave('free',{type:'lift'});
 if(mixStats().points!==2||!reportMarkup('week',d,d).includes('Metas alcanzadas · Delfina'))return false;
 const base=validateBackup(initial());
 for(let n=1;n<=75;n++)state.daily[dayShift(d,-n)]={0:true,1:true,rest:true,cost:0};
 state=validateBackup(state);
 chooseMix(19);
 const synced=mergeStates(base,state,base).state;
 if(synced.mixPeak!==300||synced.buddy!==19||mixStats().name!=='Osomuel'||mixStats().count!==20)return false;
 chooseMix(1);return state.frog&&routine().includes('Saludar a Sapedro')&&trailLabel(mixStats()).includes('completa')
})()`));
assert.ok(cache.has(scope+'miximochis.webp')||fs.readFileSync('sw.js','utf8').includes('./miximochis.webp'));
console.log('PASS 20 Miximochis, past missions, permanent unlock, switching, sync and duplicate protection')
assert.ok(run(`(()=>{
 const d='2027-05-01';todayISO=()=>d;quickDate=d;state=validateBackup(initial());viewingMix=null;
 drawAlbum();if($('mixBody').innerHTML.includes('Torthugo')||$('mixBody').innerHTML.includes('secret.webp'))return false;
 routineSave('zero');chooseMix(1);routineSave('clear');routineSave('zero');
 if(mixStats().hearts[0]!==1||mixStats().hearts[1])return false;
 for(const key of ['0','1','4','rest'])routineSave(key);
 if(mixStats().secrets!==1||mixStats().hearts[1]!==4)return false;
 chooseMix(20);routineSave('5');state=validateBackup(JSON.parse(JSON.stringify(state)));
 if(mixStats().id!==20||mixStats().hearts[20]!==1)return false;
 for(let j=1;j<=3;j++)state.daily[dayShift(d,-j)]={0:true,rest:true,cost:0,bonds:{0:20,move:20,money:20}};
 state.pins[20]=true;state=mergeStates(initial(),state,initial()).state;
 if(!routine().includes('aurora')||!routine().includes('class="pin"')||!routine().includes('data-compass'))return false;
 const log=diary(d);
 return log.includes('Racha de 4 días')&&log.includes('Ayer')&&log.includes('Torthugo +3')&&log.includes('Día sin gastos')&&log.includes('Descanso previsto')
})()`));
console.log('PASS mystery, attribution, undo, per-buddy unlocks, gear, sync and streak diary')
assert.ok(run(`(()=>{
 state=validateBackup(initial());routineSave('zero');chooseMix(2);
 if(!verifyProgress().includes('local comprobada')||!routine().includes('class="delf"'))return false;
 drawAlbum();if($('mixBody').innerHTML.includes('Hamilton')||!$('mixBody').innerHTML.includes('mystArt'))return false;
 const get=localStorage.getItem;
 try{localStorage.getItem=()=>null;persist();return !storageOK&&!verifyProgress().includes('local comprobada')}
 finally{localStorage.getItem=get;persist()}
})()`));
console.log('PASS verified save, missing readback, silhouettes and Delfina')
const sprite=fs.readFileSync('delfina.png');
assert.equal(sprite.readUInt32BE(16),68*36);
assert.equal(sprite.readUInt32BE(20),68*2);
assert.ok(fs.readFileSync('sw.js','utf8').includes('./delfina.png'));
assert.ok(run("mixArt(mixList()[2]).includes('delf')&&!mystery(mixList()[2]).includes('delf')"));
console.log('PASS Delfina sprite, offline asset, album and hidden silhouette')
for(let pack=0;pack<8;pack++){
 const name='friends'+pack+'.png',image=fs.readFileSync(name);
 assert.equal(image.readUInt32BE(16),68*32);
 assert.equal(image.readUInt32BE(20),136*(pack===7?2:5));
 assert.ok(fs.readFileSync('sw.js','utf8').includes('./'+name))
}
assert.ok(run(`(()=>{
 state=validateBackup(initial());state.mixPeak=300;state.secretPeak=195;
 const all=mixStats().list,styles=new Set();
 for(let id=3;id<40;id++){
  const markup=friendSprite(id);
  if(!mixArt(all[id]).includes(markup.slice(13))||!routineWith(id).includes(markup)||mystery(all[id]).includes('spriteFriend'))return false;
  styles.add(markup.split('--pace')[0])
 }
 function routineWith(id){state.buddy=id;return routine()}
 return styles.size===37&&bondPanel(mixStats(),3).includes('puntos de amistad')
})()`));
console.log('PASS 37 unique idle and celebration rows, active pet, album, secrets and friendship guide')
assert.ok(run(`(()=>{
 const d='2027-06-30';todayISO=()=>d;quickDate=d;state=validateBackup(initial());
 if(castTalent(0)!==null||routine().includes('data-cast=')||new Set(talentBook().map(a=>a[1])).size!==40)return false;
 if(talentPath(mixStats()).includes(talentBook()[20][1]))return false;
 for(let i=0;i<40;i++){
  state.daily[dayShift(d,-i)]={0:true,rest:true,cost:0,bonds:{0:i,move:i,money:i}};
 }
 state.mixPeak=300;state.secretPeak=195;state=validateBackup(state);
 if(talents(mixStats()).earned.length!==40||!gardenMagic(mixStats()).includes('🌈'))return false;
 for(let i=0;i<40;i++){
  state.buddy=i;const before=JSON.stringify(state),res=castTalent(i);
  if(!res.text||/undefined|NaN/.test(res.text)||JSON.stringify(state)!==before||!routine().includes(talentBook()[i][1])||castTalent((i+1)%40)!==null)throw Error('power '+i);
  if(i===2&&res.seconds!==30||i===3&&!res.text.includes('mapa')||i===39&&!res.parade)return false
 }
 state.buddy=3;quickDate=dayShift(d,-3);routineSave('clear');
 return castTalent(3)===null&&talents(mixStats()).earned.length===39
})()`));
console.log('PASS 40 distinct abilities, retroactive hearts, active-only use, milestones, privacy, no duplicate rewards')
assert.ok(run(`(()=>{
 const d='2027-06-30';quickDate=d;state=validateBackup(initial());
 routineSave('zero');routineSave('rest');routineSave('0');
 const el={innerHTML:''},root={querySelector:s=>s==='[data-magic]'?el:null};
 runMagic(root,0);
 if(!el.innerHTML.includes('70 XP')&&!el.innerHTML.includes('7 misiones'))return false;
 if(!nextTalent(mixStats()).includes('data-relay')||!routine().includes('data-cast="0"'))return false;
 const saved=JSON.parse(JSON.stringify(state));state=validateBackup(saved);
 return !!castTalent(0)&&!castTalent(1)&&talents(mixStats()).earned.length===1
})()`));
console.log('PASS level 3 activation, rendered result, ready to switch and backup restoration')
assert.ok(run(`(()=>{
 const d='2027-01-01',d2='2027-01-02',d3='2027-01-03';
 todayISO=()=>'2026-12-26';state=validateBackup(initial());layer='all';mode='both';mobileMonth=0;
 state.events=[{id:'a',area:'habits',title:'Leer 30 minutos',start:d,end:'2027-01-22'}, {id:'b',area:'training',title:'Caminar',start:d,end:d},{id:'c',area:'habits',title:'Viaje',start:'2027-01-31',end:'2027-02-02'}];
 state=validateBackup(state);setMobileView('month');openDay(d);
 if(!$('planArea').innerHTML.includes('aria-checked="false"')||!$('manualActions').hidden)return false;
 if(!togglePlan('a',d)||togglePlan('a','2027-02-01')||togglePlan('x',d))return false;
 renderAll();
 if(mobileDateModel(d).status!=='taskSome'||mobileDateModel(d2).status!=='taskOpen'||!$('mobileContent').innerHTML.includes('1/22')||!$('calStats').innerHTML.includes('1/26'))return false;
 if(!togglePlan('b',d)||mobileDateModel(d).status!=='taskFull')return false;
 const old=validateBackup(state);togglePlan('a',d2);const local=validateBackup(state);
 state=validateBackup(old);togglePlan('a',d3);const merged=mergeStates(old,local,state);
 if(merged.conflicts.length||taskTotals(merged.state.events,d,'2027-01-31').ratio!=='4/24')return false;
 state=validateBackup(merged.state);layer='training';renderAll();
 if(taskTotals(dateEvents(d),d).ratio!=='2/2'||mobileDateModel(d).tasks.ratio!=='1/1')return false;
 layer='all';setMobileView('year');
 if(!$('mobileContent').innerHTML.includes('4/24')||!$('mobileContent').innerHTML.includes('0/2'))return false;
 openEvent(state.events[0]);$('mTitle').value='Leer';$('mArea').value='habits';$('mStart').value=d;$('mEnd').value='2027-01-22';$('mBody').value='';
 $('modalForm').onsubmit({preventDefault(){}});
 if(state.events[0].title!=='Leer'||!state.events[0].checks[d])return false;
 togglePlan('a',d);state=validateBackup(JSON.parse(localStorage.getItem(KEY)));
 return !state.events[0].checks[d]&&state.events[0].checks[d2]&&state.events[1].checks[d]&&!state.daily[d]&&!state.logs[d]
})()`));
console.log('PASS Atlas daily checks, edit, undo, area filters, month/year totals, merge and persistence')
assert.ok(run(`(()=>{
 const d='2027-01-01';todayISO=()=>d;
 if(!diary(d).includes('✓ Caminar')||!diary(d).includes('○ Leer')||!allDates().includes(d))return false;
 if(totalArea('training','done')!==1||totalArea('habits','done')!==2)return false;
 const item=state.events[0];item.title='<b>X</b>';
 const custom={dataset:{plancheck:item.id,when:d}};
 const host={querySelectorAll:sel=>sel==='[data-plancheck]'?[custom]:[]};
 bindPlans(host);custom.onclick();
 return item.checks[d]&&reportDetail(d).includes('✓ &lt;b&gt;X&lt;/b&gt;')&&taskTotals(state.events,d).ratio==='2/2'&&totalArea('habits','done')===3
})()`));
console.log('PASS check button, per-area goals, diary and safe titles')
