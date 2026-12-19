// Schedule is expressed in Bogota time. Only an enabled supplement can trigger a message.
export function pending(data, now){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));
 const day=parts.year+'-'+parts.month+'-'+parts.day, time=parts.hour+':'+parts.minute;
 const list=[...(data.meds||[]).slice(0,4).map((m,i)=>[String([0,1,4,5][i]),m]),...Object.entries(data.custom||{}).filter(([key])=>/^s_[a-f0-9-]{36}$/.test(key))];
 return list.some(([key,m])=>m?.on===true&&m.time===time&&(!m.start||m.start<=day)&&!data.daily?.[day]?.[key])?day+'T'+time:null
}
export function pushAllowed(s){
 try{
  const url=new URL(s.endpoint);
  return url.protocol==='https:'&&!url.port&&!url.username&&!url.password&&!url.hash&&url.pathname.length>1&&
   (/^([a-z0-9-]+\.)*push\.apple\.com$/.test(url.hostname)||['fcm.googleapis.com','updates.push.services.mozilla.com'].includes(url.hostname))&&
   /^[a-zA-Z0-9_-]{87}$/.test(s.keys.p256dh)&&/^[a-zA-Z0-9_-]{22}$/.test(s.keys.auth)
 }catch{return false}
}
