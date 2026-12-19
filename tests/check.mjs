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
