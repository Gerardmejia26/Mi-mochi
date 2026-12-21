// Run from the project root with Node and sharp. One row per action, 12 frames/s.
const sharp=require('sharp')
const ink='#101126',blue='#70dcff',deep='#2784df',mid='#3db4f8',ice='#bcf4ff'
const path=(d,f,stroke=false)=>'<path d="'+d+'" fill="'+f+'" '+(stroke?'stroke="'+ink+'" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"':'')+'/>'
const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>'
const group=(t,...items)=>'<g transform="'+t+'">'+items.join('')+'</g>'
const turn=(a,x,y,...items)=>group('rotate('+a+' '+x+' '+y+')',...items)
function eyes(x,y,mode){
 if(mode==='happy')return path('M'+(x-2.4)+' '+y+'q2.2 -4.8 4.8 0','none',true)
 if(mode==='shut')return path('M'+(x-2)+' '+y+'q2 1 4 0','none',true)
 return oval(x,y,2.05,2.72,ink)+oval(x-.5,y-1,.75,.8,'white')+oval(x+.5,y+1.4,.7,.5,'#4761a1')
}
function face(mood){
 const happy=mood==='laugh',blink=mood==='blink',wink=mood==='wink'
 return [
 path('M16 22Q21 14 32 14C45 14 51 21 50 31Q49 43 34 44C23 45 13 42 9 33Q4 27 6 22Q7 19 11 21Q14 22 16 22Z','#fcffff',true),
 path('M8 27Q14 36 26 39Q42 43 49 28Q49 42 33 43Q13 44 8 27','#b2ddfa'),
 path('M12 32Q29 45 46 33Q39 42 26 40Q17 39 12 32','#e0f6ff'),
 path('M20 21Q28 13 39 17L34 17Q28 17 23 21Z','#d7f5ff'),
 oval(13,32,3.2,2.35,'#ffb4c9'),oval(37.5,32,4.2,2.7,'#ffb4c9'),
 oval(36,31,1.3,.8,'#ffe6eb'),oval(12,31,.9,.6,'#ffe6eb'),
 eyes(17,27,blink?'shut':happy?'happy':''),eyes(33,27,blink?'shut':happy||wink?'happy':''),
 mood==='calm'||blink?path('M21 32Q23 34 25 32Q27 34 29 32','none',true):
 path('M20 31Q25 32 30 31Q29 38 24 37Q21 36 20 31',ink)+path('M22 33Q26 32 28 34Q25 39 22 33','#ff728a')+path('M23 34H26V35H23Z','#ffb0ac'),
 oval(24.6,29.5,1.65,1.05,ink)
 ].join('')
}
function tail(a){
 return turn(a,48,50,
 path('M43 48Q52 46 51 39Q44 37 45 31Q51 30 54 34Q54 27 59 25Q64 33 57 39Q60 52 48 56L43 53',mid,true),
 path('M46 32Q52 31 54 36Q56 29 59 27Q61 33 56 38Q57 45 51 49L46 49Q54 45 52 38Q47 37 46 32',blue),
 path('M56 34Q57 29 59 28L59 31L57 34M47 33H50L52 35Z',ice),
 path('M49 52Q56 48 57 42Q58 52 48 55Z',deep))
}
function body(a,lift){
 return [
 turn(-lift*.5,24,50,path('M26 44Q18 55 9 51Q5 50 6 54Q11 62 25 56L29 52',mid,true),path('M7 52Q13 56 20 51L16 55Q9 56 7 52',ice)),
 tail(a),
 path('M25 36Q35 30 43 37Q47 35 49 38L48 43Q54 49 49 55Q46 60 33 60Q21 61 18 54Q15 44 25 36Z',blue,true),
 path('M40 38L48 38L47 43L44 42Z',ice),
 path('M18 46Q26 39 45 40L49 46L40 46Q28 48 18 46',mid),
 path('M19 51Q34 61 51 49Q50 60 31 59Q20 59 19 51',deep),
 path('M19 45Q27 44 31 49Q33 53 39 57Q26 61 20 55Q17 51 19 45',ice),
 path('M20 46Q25 45 28 49Q29 53 34 56Q20 58 20 46','#edfcff'),
 turn(-lift,35,47,path('M32 46C30 50 35 60 43 61Q50 62 52 58Q53 56 49 56Q44 55 39 47',blue,true),
 path('M33 48Q36 59 51 57Q48 61 42 60Q35 58 33 48',mid),
 path('M35 48L38 49L42 55L39 54Z',ice))].join('')
}
function frame(i,joy){
 const t=i%18,second=i>=18
 const heights=[0,0,0,2,6,10,11,10,7,3,0,0,1,0,0,0,0,0]
 const h=heights[t]*(joy?1:second?.4:.76)
 const squash=[0,1,2,0,-1,0,0,0,0,-1,2,1,0,0,0,0,0,0][t]
 const wave=Math.sin(i*Math.PI/6)
 const mood=joy?(t>=4&&t<=8?'laugh':t===11?'blink':'wink'):i===15||i===16?'blink':i>=4&&i<=9?'laugh':i>=21&&i<=25?'wink':t<11?'smile':'calm'
 const lift=joy?25+20*wave:second&&t>=3&&t<=10?32+20*Math.cos(t*1.9):h*1.5
 const sprite=group('translate('+Math.round(0.9*Math.sin(i*Math.PI/9))+' '+(-h)+') translate(32 60) scale('+(1+squash*.024)+' '+(1-squash*.047)+') translate(-32 -60)',
 body(-6+wave*10,lift),turn((second?-6:2)+wave*3,28,40,face(mood)))
 const sparks=(joy||!second)&&t>=4&&t<10?[ [6,22],[52,11] ].map(([x,y],j)=>group('translate('+x+' '+(y+6-t)+') scale('+(1-.08*Math.abs(t-6))+')',path('M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z',j?'#ffcf39':'#fff9a0'))).join(''):''
 return oval(32,61,21-h*.65,2.5,'#152343')+sprite+sparks
}
async function build(){
 const svg='<svg width="2448" height="136" xmlns="http://www.w3.org/2000/svg">'+Array.from({length:72},(_,i)=>group('translate('+(2+i%36*68)+' '+(i>=36?70:2)+')',frame(i%36,i>=36))).join('')+'</svg>'
 const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]<112)data[i+3]=0
  else if(data[i]===21&&data[i+1]===35&&data[i+2]===67)data[i+3]=65
  else {data[i+3]=255;if(data[i]<110&&data[i+1]<108&&data[i+2]<122){data[i]=12;data[i+1]=11;data[i+2]=27}}
 }
 await sharp(data,{raw:info}).png({palette:true,colours:40}).toFile('delfina.png')
}
build()
