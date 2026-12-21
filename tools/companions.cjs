// Run with node tools/companions.cjs (requires sharp). IDs match the album order.
const sharp=require('sharp')
const roster=[
 'fox sky orange jump pouch','horn pink white prance mane','eagle brown white soar fan',
 'croc red green pinch claw','shark orange sky dive duck','cat violet blue wiggle tentacles',
 'bunny orange white snooze shell','lizard white pink gallop pony','mouse grey mint clap seal',
 'pig red pink sneeze spikes','elephant sky pink stomp big','whale red sky pounce kitten',
 'koala orange mint hover fly','cow grey pink skate penguin','lion pink orange roar curl',
 'giraffe green gold stretch shell','bear gold green flap chick',
 'rabbit violet sky bound shell','bear orange green twirl brush','frog gold green leap frog',
 'goose sky white glide duck','hippo grey pink nod big','hippo mint grey swish spikes',
 'rhino gold sky charge kitten','horse blue white splash whale','squirrel mint pink flutter owl',
 'dog violet orange wag tentacles','donkey pink mint kick duck','bee green gold snake coil',
 'crab sky orange scuttle brush','roo red orange spring claw','ostrich grey sky peek armor',
 'anteater green white swoop owl','mammoth pink orange trumpet chameleon','wolf grey gold flex gorilla',
 'walrus mint pink drift spider','pelican grey red scoop big'
].map(x=>x.split(' '))
const colors={orange:'#ff9633',sky:'#75d9ff',white:'#fffdfa',pink:'#ffb7bd',grey:'#a6b6c9',red:'#ff5362',green:'#72e554',mint:'#74e4c9',gold:'#ffdf44',blue:'#3eb4ff',brown:'#c78a50',violet:'#b38afa'}
const K='#151224',P='#ff8da8',W='#ffffff',Y='#ffdf44',R='#ff6b78'
function tint(c,f){return '#'+c.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*(1-Math.abs(f))+(f>0?255*f:0)).toString(16).padStart(2,'0')).join('')}
const dark=c=>tint(c,-.24),light=c=>tint(c,.49)
const g=(tr,...parts)=>'<g transform="'+tr+'">'+parts.join('')+'</g>'
const at=(x,y,...p)=>g('translate('+x+' '+y+')',...p)
const rot=(a,x,y,...p)=>g('rotate('+a+' '+x+' '+y+')',...p)
const style=(c,w)=>' fill="'+c+'" stroke="'+(w?K:'none')+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
const path=(d,c,w=0)=>'<path d="'+d+'"'+style(c,w)
const line=(d,w=1.5)=>path(d,'none',w)
const dot=(x,y,r,h,c,w=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"'+style(c,w)
function puff(x,y,r,h,c,w=1.85){
 return dot(x,y,r,h,dark(c),w)+dot(x-.38,y-h*.13,r-.7,h*.83,c)+dot(x-r*.36,y-h*.63,r*.27,h*.105,light(c))
}
const star=(x,y,c)=>at(x,y,path('M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z',c))
const both=fn=>[-1,1].map(fn).join('')
function frame(index,i,party){
 const [animal,bc,hc,move,shape]=roster[index],b=colors[bc],c=colors[hc],id=index+3
 const a=i*Math.PI/16,s=Math.sin(a),w=Math.sin(2*a),q=Math.cos(a*2),flap=Math.sin(4*a)
 const is=(...names)=>names.includes(animal)
 const air=['fly','owl','chick'].includes(shape)
 const beat=Math.max(0,Math.sin(a*2-.9)),peak=Math.max(0,Math.sin(a-.7))
 let x=0,h=0,lean=0,tilt=0,wave=0,neck=0,ear=0,tail=0
 switch(move){
 case 'jump':h=beat*8;x=2*s;tail=-h*2;ear=12*q;wave=beat*22;break
 case 'prance':h=beat*5;tilt=s*12;wave=30*w;tail=12*w;break
 case 'soar':h=4+4*s;lean=w*8;wave=45*flap;break
 case 'pinch':x=w*4;wave=45*q;tilt=s*6;break
 case 'dive':h=peak*9;lean=s*15;wave=flap*33;break
 case 'wiggle':x=3*s;tilt=w*8;ear=12*flap;h=beat*3;break
 case 'snooze':neck=-2+2*q;ear=17*peak;tilt=6*s;break
 case 'gallop':h=beat*6;x=s*4;wave=41*w;tail=9*q;break
 case 'clap':wave=30+30*q;tilt=4*w;h=beat*3;break
 case 'sneeze':tilt=peak*9-beat*6;lean=6*q;ear=12*s;break
 case 'stomp':h=beat*4;lean=6*s;ear=12*flap;break
 case 'pounce':h=peak*9;wave=peak*52;lean=s*6;tail=17*w;break
 case 'hover':h=4+3*w;x=s*4;wave=17*s;break
 case 'skate':x=s*5;lean=6*s;wave=9+q*20;break
 case 'roar':neck=peak*3;tilt=6*w;wave=peak*52;break
 case 'stretch':neck=4+4*s;wave=18*q;tilt=6*w;break
 case 'flap':wave=55*flap;h=peak*6;tilt=5*s;break
 case 'bound':h=beat*6;lean=4*w;ear=10*flap;break
 case 'twirl':tail=19*s;lean=5*w;wave=q*35;break
 case 'leap':h=peak*10;wave=peak*45;lean=4*s;break
 case 'glide':h=4+3*s;wave=42*w;tilt=5*q;break
 case 'nod':tilt=9*w;neck=2*q;ear=10*s;break
 case 'swish':tail=24*w;lean=4*s;wave=15*s;break
 case 'charge':x=3*w;lean=-7*peak;h=beat*4;ear=7*q;break
 case 'splash':h=beat*6;tail=19*s;tilt=8*q;break
 case 'flutter':h=5+3*q;wave=40*flap;lean=4*w;break
 case 'wag':ear=21*w;tilt=7*s;h=3*beat;break
 case 'kick':wave=42*s;ear=9*w;lean=5*s;h=beat*4;break
 case 'snake':x=2*s;neck=4+3*w;tilt=7*s;break
 case 'scuttle':x=4*s;ear=14*q;tail=14*w;break
 case 'spring':h=peak*7;ear=10*s;wave=39*w;break
 case 'peek':neck=5*s;tilt=8*w;wave=13*w;break
 case 'swoop':h=4+4*w;lean=7*s;wave=35*q;break
 case 'trumpet':ear=13*s;tilt=6*w;wave=17*q;break
 case 'flex':wave=40+37*q;tilt=6*s;neck=2*s;break
 case 'drift':h=2+2*w;tilt=6*s;x=2*s;break
 case 'scoop':tilt=-8*s;neck=3*w;wave=16*flap
 }
 if(party){h=h*.4+beat*7;wave+=25+20*w;tilt+=4*s;ear+=6*q}
 const blink=i===(id*7)%29+1,joy=party?beat>.1||peak>.7:peak>.85
 const sleepy=move==='snooze'&&!party&&s<-.4
 const wink=!blink&&!joy&&i>=23&&i<27
 const head=()=>{
 let ears='',marks='',front='',snout='',mouth='',muzzle=''
 const point=is('fox','cat','squirrel','wolf','roo')
 const long=is('rabbit','bunny','donkey')
 const wide=is('elephant','mammoth')
 const round=is('koala','mouse','bear','lion','hippo','pig','horse','giraffe','cow','frog')
 if(is('lion'))ears=Array.from({length:12},(_,k)=>rot(k*30,0,0,puff(0,-16,6,6,'#e16b1a',1.4))).join('')+dot(0,0,20,18,'#ee7b32')
 ears+=both(j=>{
 const tx=j*(long?7:wide?16:is('dog')?17:12)
 let part=''
 if(point)part=path('M-7 3L-3 -12Q-2 -15 1 -12L7 2Z',c,1.8)+path('M-4 0L-1 -10L4 0Z',is('cat')?'#4058cb':P)
 if(long)part=puff(0,-6,4.5,10,c)+dot(0,-7,2,6,is('rabbit')?'#409acb':P)
 if(round)part=puff(0,0,is('mouse','koala')?7:4.6,is('mouse','koala')?7:4.7,c)+dot(0,0,is('mouse','koala')?4:2.4,is('mouse','koala')?4:2.4,is('frog')?light(c):P)
 if(wide)part=puff(0,0,8.5,11.8,c)+dot(0,0,5,8,dark(c))
 if(is('dog'))part=puff(0,2,5,9,dark(c))
 if(is('crab'))part=line('M0 0V-10',2)+path('M0 -7Q-8 -9 -4 -16L0 -12L4 -16Q7 -8 0 -7',c,1.5)
 if(is('bee'))part=line('M0 3Q4 -5 0 -8')+dot(0,-8,2.5,2.5,Y,1.5)
 return at(tx,wide?0:is('dog')?-6:long?-12:round?-12:-10,rot(j*(ear+(long?12:point?26:0)),0,0,part))
 })
 if(is('horn','rhino','shark'))ears+=path('M-6 -11Q-5 -19 2 -24L5 -10Z',is('horn')?Y:c,1.8)
 if(is('giraffe','cow'))ears+=both(j=>at(j*6,-12,line('M0 1V-5',2)+dot(0,-5,2,2,is('cow')?W:'#995b23',1)))
 if(is('whale'))ears+=at(0,-12,both(j=>rot(j*(26+8*w),0,0,puff(0,-4,2,5,c,1.2))))
 if(is('croc','hippo','horse','lizard'))ears+=path('M-6 -12L-5 -17L0 -14L4 -18L7 -11Z',dark(c),1.5)
 if(is('ostrich','pelican','eagle','goose','walrus','anteater'))ears+=path('M-6 -12L-9 -16L0 -14L3 -17L6 -11Z',c,1.4)
 if(is('fox','wolf','cat','squirrel','dog','roo'))marks=path('M-17 1Q-11 0 -5 5Q0 2 5 5Q11 0 17 1Q15 12 0 13Q-14 12 -17 1',is('cat')?light(c):'#fff1ce')
 if(is('cat','wolf','whale'))marks+=both(j=>at(j*14,-4,path('M-3 0L2 -1L2 2Z',dark(c))))+path('M-5 -12L-3 -7L-1 -12L2 -6L4 -12Z',dark(c))
 if(is('giraffe','cow','shark','croc'))marks+=dot(9,-8,4,2.7,dark(c))+dot(3,-10,1.6,1.5,dark(c))
 if(is('fox'))marks+=path('M-2 -12L-5 -8L0 -10L2 -7L5 -12Z','#d26123')+both(j=>at(j*14,1,path('M-2 0L0 3L3 0Z','#ffe6be')))
 if(is('giraffe','horse','horn','cow'))marks+=path('M-9 -10Q-7 -18 5 -14L9 -9L4 -10L5 -5L0 -8L-5 -5L-4 -10Z',is('giraffe')?'#b56924':is('horn')?'#ff89bd':dark(c),1.2)
 if(is('shark','eagle','whale'))marks+=path('M-16 3Q-5 7 0 2Q8 6 16 2Q10 13 0 12Q-12 12 -16 3',light(c))
 if(is('pig'))ears+=both(j=>at(j*10,-11,path('M-4 2L1 -8L6 3Z',c,1.5)))
 if(is('frog'))marks+=both(j=>at(j*11,-9,dot(0,0,3,2,light(c))))
 if(is('ostrich'))marks+=path('M-5 -12Q-6 -18 3 -18L0 -15L6 -15L2 -10Z',c,1)
 if(is('crab'))marks+=both(j=>at(j*15,1,line('M-1 0L1 -2M0 2L2 0',1)))
 if(is('horn'))marks+=path('M-15 -6Q-8 -17 6 -13Q-4 -4 -15 -6','#ffa9d8',1)
 if(is('bee','crab','mammoth'))marks+=both(j=>at(j*13,-4,line('M-2 0H2',1.2)))
 const eye=j=>{
 const shut=blink||sleepy
 let part=shut?line('M-2 0Q0 2 2 0'):joy||(wink&&j===1)?line('M-2 0Q0 -4 2 0',1.8):dot(0,0,1.95,2.55,K)+dot(-.5,-1,.78,.79,W)
 if(is('fox','cat','squirrel','rabbit')&&!shut)part+=line('M'+j+' -1l'+2*j+' -1',1)
 return at(j*(is('frog','hippo','walrus')?9:7),-1,part)
 }
 const blush=both(j=>dot(11*j,3,2.9,1.9,'#ff96ad')+dot(11*j-.5,2.5,1,.5,'#ffd1cb'))
 const smile=joy||i<6||party?path('M-4 0Q0 1 4 0Q3 5 0 5Q-3 5 -4 0',K)+dot(0,3.3,2,1.2,R):wink?dot(0,1,1.6,2,K):line('M-3 0Q-1 3 0 1Q2 3 3 0')
 mouth=at(0,4,smile)
 if(point||is('bear','mouse','koala','lion','bunny','rabbit','dog','donkey'))mouth+=dot(0,2,is('koala','dog')?2.8:1.65,is('koala')?2.5:1.1,K)
 if(is('pig','hippo','cow','horse','lizard','croc','giraffe','donkey','rhino')){
 const size=is('pig')?5:9
 snout=puff(0,4,size,4,light(c),1.3)+both(j=>dot(j*size*.48,3.5,.9,1.2,K))
 mouth=at(0,8,g('scale(.75)',smile))
 }
 if(is('eagle','goose','ostrich','pelican')){
 const length=is('pelican')?12:7
 snout=rot(is('pelican')?8*w:0,0,3,path('M-6 3Q0 -1 6 3Q5 '+length+' -3 '+length+'Z',is('pelican')?'#ff9560':Y,1.6)+line('M-4 4Q0 6 5 4',1))
 mouth=''
 }
 if(is('elephant','mammoth','anteater')){
 snout=rot(22*w,0,4,path('M-3 3Q-2 15 -9 12Q-13 11 -11 15Q3 22 3 3',c,1.6)+line('M-2 6H1M-2 9H1',1))
 if(is('mammoth'))snout+=both(j=>at(j*6,5,path('M-2 0Q-3 6 2 8L1 0Z',W,1.2)))
 mouth=''
 }
 if(is('walrus'))snout=both(j=>at(j*6,4,path('M-2 0L0 10L2 0Z',W,1.6)+puff(-j*2,0,4,3,light(c),1)))+dot(0,2,2,1.5,K)
 if(is('shark'))snout=path('M-5 4L-3 7L-1 4L2 7L4 4Z',W,1)
 return ears+puff(0,0,18,13.8,c)+marks+blush+both(eye)+mouth+snout+front
 }
 let back='',belly='',feet='',arms='',extra=''
 const type=(...x)=>x.includes(shape)
 const t=tail+5*w
 if(type('pouch','brush','kitten','spikes','pony','whale','chameleon','seal','frog','curl','penguin','duck','fan')){
 let appendage=path('M39 53Q51 54 54 39Q60 37 58 47Q56 60 41 59',b,1.9)+path('M45 56Q55 53 57 44L55 53L50 56Z',dark(b))
 if(type('brush','pouch'))appendage=path('M39 54Q45 42 53 43Q60 42 60 35Q69 58 43 59Z',b,2)+path('M54 44Q60 42 60 39L61 47L56 51L57 47L52 48Z',light(b))
 if(type('whale','seal'))appendage+=path('M52 42Q42 40 46 33L53 37Q52 30 58 30Q62 39 56 43Z',b,1.6)
 if(type('spikes'))appendage+=path('M44 50L43 44L49 47L49 39L53 43L57 36L57 44Z',dark(b),1.4)
 if(type('curl','chameleon','frog'))appendage=puff(48,49,11,10,b)+line('M49 51Q54 51 52 46Q48 42 44 47Q41 54 50 56')
 if(type('fan','duck','penguin'))appendage=path('M40 51L54 43L53 48L58 46Q56 58 40 57',b,1.7)
 back+=rot(t*.65,44,54,appendage)
 }
 if(type('shell','armor'))back+=puff(43,47,15,13,dark(b))+line('M45 38Q53 44 49 51Q46 56 42 52Q39 48 44 46Q48 46 46 49')
 if(type('fly'))back+=both(j=>rot(j*(25+flap*20),32,48,puff(32,34,7,15,'#b6efff',1.3)))
 if(type('claw'))back+=both(j=>at(32+13*j,48,rot(j*wave/2,0,0,both(k=>at(0,k*3,path('M0 -2Q'+j*14+' -4 '+j*12+' 9Q'+j*7+' 2 0 2Z',b,1.4))))))
 const tent=type('tentacles','spider')
 let torso=puff(32,48,type('gorilla')?17:14,12,b)
 belly=dot(31,51,8,7,light(b))
 if(type('pouch')&&party)belly+=at(30,51-4*beat,star(0,0,Y))
 if(type('pouch'))belly+=path('M22 50Q31 54 40 50Q39 60 31 59Q23 59 22 50Z',b,1.45)+path('M25 53H31L27 55Z',light(b))
 if(type('owl','chick'))belly+=both(j=>at(31+4*j,49,line('M-2 0Q0 5 2 0',1)))
 if(type('coil')){torso=puff(33,56,18,6,b)+puff(33,50,12,6,b)+puff(33,43,8,5,b);belly=''}
 else if(tent){
 for(let j=0;j<6;j++)feet+=at(12+8*j,51+Math.sin(j+2*a)*2,rot(8*(3-j)+10*w,0,0,puff(0,3,5,7,b,1.4)+dot(-1,5,1.5,2,light(b))))
 }else feet=both(j=>{
 const foot=type('chick','owl','penguin','duck')?Y:b
 return at(32+10*j,58+2*j*w,rot(j*(8+h*2),0,0,puff(0,0,type('pouch','pony')?8:6,4,foot,1.65)+line('M-1 2V3M2 2V3',.9)))
 })
 if(!type('coil'))arms=both(j=>{
 let hand=puff(0,4,type('gorilla')?6:4,7,b,1.6)
 if(type('claw'))hand=path('M-3 0Q-10 8 -2 13L0 8L4 13Q10 8 3 0Z',b,1.7)
 if(type('fan','duck','chick','owl','seal','penguin'))hand=path('M-3 0Q-7 8 0 15Q7 10 3 0Z',b,1.6)+path('M-1 2Q-3 8 0 11L1 3Z',light(b))
 if(tent)hand=puff(0,3,5,8,b,1.55)+dot(0,7,2,2,light(b))
 let angle=air||type('fan','penguin','duck')?60+wave:move==='clap'?-wave:wave*(j===1?1:.45)+6*w
 return at(32+j*(move==='clap'?8:12),45,rot(-j*angle,0,0,hand))
 })
 if(party||joy)extra=star(8,Math.round(23+3*w),Y)+star(56,Math.round(17-3*w),party?P:Y)
 if(move==='sneeze'&&peak>.7)extra+=dot(6,38,2,2,R)+star(9,33,Y)
 if(air||move==='splash'||move==='dive')extra+=dot(9,38+4*q,2,2,iceColor())
 const tall=longHead(animal),high=is('giraffe','ostrich','bee')
 if(high)torso+=puff(32,38-neck/2,6,10+neck/2,b,1.4)
 const base=tall?35:high?29:31
 const squash=(beat===0?Math.max(0,q)*.045:0)
 const headY=Math.max((tall?30:high?23:25)+h,base-neck+Math.round(w))
 const rig=at(32+x,62-h,rot(lean,0,0,g('scale('+(1+squash)+' '+(1-squash)+')',at(-32,-62,back,feet,torso,belly,arms,at(30,headY,rot(tilt,0,0,head()))))))
 const scale=type('claw')?.86:type('whale','pony','seal','spikes','kitten','brush','whale','pouch','frog','duck','fan','penguin')?.90:.965
 return at(32,62,g('scale('+scale+')',at(-32,-62,rig)))+at(2,0,extra)
}
function longHead(a){return ['rabbit','bunny','donkey','fox','roo','crab','horn'].includes(a)}
function iceColor(){return '#bdf7ff'}
async function build(){
 const count=5
 for(let start=0;start<37;start+=count){
 const size=Math.min(count,37-start)
 const rows=[]
 for(let i=0;i<size;i++)for(let mode=0;mode<2;mode++){
 const svg='<svg width="2176" height="68" xmlns="http://www.w3.org/2000/svg">'+Array.from({length:32},(_,k)=>at(68*k,0,frame(start+i,k,mode))).join('')+'</svg>'
 const data=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()
 for(let n=0;n<data.length;n+=4){
 const x=(n/4)%68,y=Math.floor(n/4/2176)
 if(data[n+3]<120)data[n+3]=0
 else if(data[n]===33&&data[n+1]===52&&data[n+2]===85)data[n+3]=65
 else {
 if(!x||x===67||!y||y===67)throw Error(['edge',start+i+3,mode,x,y].join(','))
 data[n+3]=255
 if(data[n]<110&&data[n+1]<108&&data[n+2]<122){data[n]=12;data[n+1]=11;data[n+2]=27}
 }}
 rows.push(data)
 }
 await sharp(Buffer.concat(rows),{raw:{width:2176,height:68*rows.length,channels:4}}).png({palette:true,colours:128,dither:0,effort:3}).toFile('friends'+start/count+'.png')
 }
}
build()
