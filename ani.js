(()=>{
// 달리는 동물: 관절 뼈대 하나에 동물마다 몸 비율·머리·무늬를 바꿔 그린다
const R=Math.PI/180,W=640,H=520,N=8,BL='#1e90ff',WH='#f5f5f7',BK='#07090f';
const dir=(a,l)=>[Math.sin(a*R)*l,Math.cos(a*R)*l],add=(p,q)=>[p[0]+q[0],p[1]+q[1]];
// 굵기가 변하는 마디
function cap(g,a,b,r1,r2){const an=Math.atan2(b[1]-a[1],b[0]-a[0]),d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.acos(Math.max(-1,Math.min(1,(r1-r2)/Math.max(d,.01))));
 g.moveTo(a[0]+r1*Math.cos(an+k),a[1]+r1*Math.sin(an+k));g.arc(a[0],a[1],r1,an+k,an-k+2*Math.PI);g.arc(b[0],b[1],r2,an-k,an+k);g.closePath();}
function spline(g,P,close=true){const n=P.length,at=i=>P[(i+n)%n];g.moveTo(...P[0]);for(let i=0;i<(close?n:n-1);i++){const a=close?at(i-1):P[Math.max(0,i-1)],b=at(i),c=at(i+1),d=close?at(i+2):P[Math.min(n-1,i+2)];g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]);}if(close)g.closePath();}
const path=(fn)=>{const p=new Path2D();fn(p);return p;};
// 다리
function leg(A,hind,o,ph,amp){const c=Math.cos(2*Math.PI*ph),f=Math.max(0,-Math.sin(2*Math.PI*ph)),L=hind?A.hl:A.fl,t=(hind?A.ht:A.ft);let a1,a2,a3;
 if(A.plant){ // 발바닥으로 걷는 동물(곰·판다·유인원)
  if(hind){a1=22+30*c*amp+14*f;a2=a1-34-48*f*amp;a3=78+20*c-70*f;}else{a1=-6+34*c*amp;a2=a1+8-62*f*amp+(c>0?6*c:0);a3=A.knuckle?a2-20:a2+62-50*f;}
 }else if(hind){a1=20+33*c*amp+12*f;a2=a1-52-34*f*amp;a3=a2+50+26*f*amp+10*c;}
 else{a1=-14+30*c*amp;a2=a1+22+22*f*amp;a3=a2-6-105*f*amp;}
 const k=add(o,dir(a1,L[0])),h=add(k,dir(a2,L[1])),e=add(h,dir(a3,L[2]));return{o,k,h,e,a:a3,t,hind,c,f};}
const legPath=l=>path(p=>{cap(p,l.o,l.k,l.t[0],l.t[1]);cap(p,l.k,l.h,l.t[1],l.t[2]);cap(p,l.h,l.e,l.t[2],l.t[3]);});
function shoe(g,A,l,far){ // 파란 러닝화
 const s=A.shoe||1,ang=A.plant?(l.a-90)*-1*R*.9:Math.max(-1.2,Math.min(1.35,(-l.a*.8+ (l.f>.2?18:0))*R));
 g.save();g.translate(l.e[0],l.e[1]);g.rotate(A.plant?Math.max(-.6,Math.min(1.5,ang)):ang);g.scale(s,s);
 const p=path(p=>{spline(p,[[-13,-15],[-2,-17],[10,-8],[25,-2],[31,7],[24,13],[-14,13],[-17,2]]);});g.lineWidth=(far?4:5)/s;g.strokeStyle=far?'#8fa6c4':WH;g.stroke(p);g.fillStyle=far?'#1762ad':BL;g.fill(p);g.fillStyle=far?'#a9b8cc':'#fff';g.fillRect(-15,9,42,5);g.restore();}
function draw(g,A,i,o={}){const ph=i/N,G=2*Math.PI*ph,amp=(A.amp??1)*(A.plant?1.05:1.18),B=A.body; // B: 어깨-엉덩이 길이, 앞두께, 뒤두께
 const cx=W/2+(A.dx||0),gy=430,bob=Math.sin(G*1+1.1)*(A.bob??9)*1.3,pit=Math.sin(G+.2)*(A.pitch??4.5)*R,flex=Math.cos(G+Math.PI*.95)*(A.flex??10);
 const legH=(A.fl[0]+A.fl[1]+A.fl[2])*.93,y0=gy-legH-bob+(A.dy||0);
 const rot=p=>[cx+p[0]*Math.cos(pit)-p[1]*Math.sin(pit),y0+p[0]*Math.sin(pit)+p[1]*Math.cos(pit)];
 const sh=rot([B.l/2,(A.shY||0)]),hp=rot([-B.l/2,(A.hpY||0)]),mid=rot([0,(A.midY||0)-flex*.4]);
 const D=.09,ho=A.trot?.5:.52; // 앞뒤 다리의 때 차이
 const fn=leg(A,false,sh,ph,amp),ff=leg(A,false,add(sh,[A.trot?0:8,0]),ph+(A.trot?.5:D*1.6),amp),hn=leg(A,true,hp,ph+ho,amp),hf=leg(A,true,add(hp,[A.trot?0:8,0]),ph+ho+(A.trot?.5:D*1.6),amp);
 const lw=o.lw||6;
 const LG=(l,far)=>{const p=legPath(l);g.lineJoin='round';g.strokeStyle=far?'#7f93b0':WH;g.lineWidth=far?lw-1:lw*2;if(far){g.lineWidth=(lw-1)*2;}g.stroke(p);g.fillStyle=far?'#10151f':(l.hind?A.hcol:A.fcol)||A.col||BK;g.fill(p);if(A.legMark)A.legMark(g,l,far);if(!A.noShoe)shoe(g,A,l,far);};
 LG(hf,true);LG(ff,true);
 if(A.tail){const wag=Math.sin(G+.8);g.lineCap='round';const T=A.tail(hp,wag,pit/R);const p=path(q=>spline(q,T.p,false));g.strokeStyle=WH;g.lineWidth=T.w+lw*2;g.stroke(p);g.strokeStyle=T.col||A.col||BK;g.lineWidth=T.w;g.stroke(p);if(T.tip){const e=T.p[T.p.length-1];g.beginPath();g.arc(e[0],e[1],T.tip,0,7);g.fillStyle=T.tipc||WH;g.fill();}}
 // 목·머리 자리
 const na=(A.neck.a+Math.sin(G+2.2)*(A.neck.s??5))*R,nk=[sh[0]+(A.neck.x||0),sh[1]+(A.neck.y||0)],hd=[nk[0]+Math.cos(na)*A.neck.l,nk[1]-Math.sin(na)*A.neck.l];
 const ha=(A.head.a??0)*R-Math.sin(G+2.2)*3*R;
 const bp=[[-B.l/2-B.b*.62,(A.hpY||0)-B.b*.1],[-B.l/2-B.b*.1,(A.hpY||0)-B.b*.92],[-B.l*.12,(A.midY||0)-B.m*1-flex*.5],[B.l/2-B.f*.1,(A.shY||0)-B.f*(B.hump||.95)],[B.l/2+B.f*.62,(A.shY||0)-B.f*.12],[B.l/2+B.f*.22,(A.shY||0)+B.f*.8],[B.l*.02,(A.midY||0)+B.m*(B.belly||.86)-flex*.3],[-B.l/2+B.b*.2,(A.hpY||0)+B.b*.62]].map(rot);
 const parts=[path(p=>spline(p,bp)),path(p=>cap(p,nk,hd,A.neck.r1,A.neck.r2))];
 const T=()=>{g.save();g.translate(hd[0],hd[1]);g.rotate(ha);};
 // 뒤쪽 귀·뿔
 T();A.head.back&&A.head.back(g,lw,G);g.restore();
 const hpth=path(p=>spline(p,A.head.p));
 g.strokeStyle=WH;g.lineWidth=lw*2;parts.forEach(p=>g.stroke(p));T();g.stroke(hpth);g.restore();
 g.fillStyle=A.col||BK;parts.forEach(p=>g.fill(p));T();g.fillStyle=A.head.col||A.col||BK;g.fill(hpth);g.restore();
 if(A.mark){g.save();const c=new Path2D();parts.forEach(p=>c.addPath(p));g.clip(c);A.mark(g,rot,{sh,hp,nk,hd,lw,na});g.restore();}
 // 가까운 다리: 위쪽 이음새는 몸 색으로 덮어 자연스럽게
 for(const l of [hn,fn]){LG(l,false);const r=l.t[0],col=(l.hind?A.hcol:A.fcol)||A.col||BK;g.save();const c=new Path2D();parts.forEach(p=>c.addPath(p));g.clip(c);const u=g.createRadialGradient(l.o[0],l.o[1],r*.2,l.o[0],l.o[1],r+lw*2.6);u.addColorStop(0,col);u.addColorStop(.86,col);u.addColorStop(1,col);g.fillStyle=u;g.beginPath();g.arc(l.o[0],l.o[1]-r*.35,r+lw*1.1,0,7);g.fill();g.restore();if(A.over)A.over(g,l,rot);}
 if(A.after){g.save();const c=new Path2D();parts.forEach(p=>c.addPath(p));g.clip(c);A.after(g,{sh,hp,nk,hd,lw,na});g.restore();T();g.fillStyle=A.head.col||A.col||BK;g.fill(hpth);g.restore();}
 T();A.head.front&&A.head.front(g,lw,G);g.restore();
 if(A.top)A.top(g,rot,{sh,hp,nk,hd,lw});
}
// 얼굴 부품
const eye=(g,x,y,r=5)=>{g.fillStyle=WH;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
const nose=(g,x,y,rx=8,ry=6,c=WH)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();};
const shp=(g,P,lw,fill,st=WH,close=true)=>{const p=path(q=>spline(q,P,close));g.lineJoin='round';g.lineCap='round';g.strokeStyle=st;g.lineWidth=lw;if(fill){g.lineWidth=lw*2;g.stroke(p);g.fillStyle=fill;g.fill(p);}else g.stroke(p);};
const line=(g,P,w,c=WH)=>{g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.stroke(path(q=>spline(q,P,false)));};
const mouth=(g,P,w=4)=>line(g,P,w);
const band=(g,P,w=11)=>{line(g,P,w+7,WH);line(g,P,w,BL);};
const ear=(x,y,w,h,a,fill)=>(g,lw)=>{g.save();g.translate(x,y);g.rotate(a*R);shp(g,[[-w/2,0],[-w*.42,-h*.6],[0,-h],[w*.42,-h*.6],[w/2,0]],lw,fill||BK);g.restore();};
const stripes=(g,rot,L,w,c)=>L.forEach(P=>line(g,P.map(rot),w,c));
// 뿔: 큰 줄기와 가지
const tines=(g,lw,M,T,w)=>{const all=[M,...T];all.forEach((P,i)=>line(g,P,(i?w*.75:w)+0));};
const deerHead=[[-14,-24],[14,-28],[34,-14],[66,2],[78,12],[74,24],[50,28],[20,26],[-10,24],[-24,2]];
const cervid={body:{l:150,f:50,b:46,m:44,hump:.98},hl:[74,66,58],fl:[58,62,50],ht:[27,14,8,7],ft:[21,12,8,7],neck:{a:48,l:84,r1:34,r2:21,x:14,y:-18},shoe:.92};
const AN={
 sloth:{name:'나무늘보',plant:1,trot:1,amp:.62,bob:4,pitch:2,flex:3,noShoe:0,shoe:.86,body:{l:120,f:52,b:50,m:54,hump:.95,belly:.9},hl:[44,40,16],fl:[62,60,14],ht:[24,18,14,10],ft:[21,17,13,10],hpY:14,neck:{a:22,l:44,r1:36,r2:32,x:14,y:-14},
  head:{col:'#d8dde6',p:[[-30,-28],[0,-40],[32,-26],[42,2],[30,26],[2,34],[-26,24],[-38,-2]],front(g){g.fillStyle='#2b3342';for(const s of [0,1]){g.save();g.translate(s?28:4,-6);g.rotate(s?.5:-.5);g.beginPath();g.ellipse(0,0,14,8,0,0,7);g.fill();g.restore();}eye(g,6,-7,4);eye(g,27,-7,4);nose(g,22,7,8,6,'#2b3342');mouth(g,[[2,16],[16,22],[32,15]],4);g.strokeStyle='#2b3342';line(g,[[2,16],[16,22],[32,15]],4,'#2b3342');}},
  mark(g,rot){for(let i=0;i<9;i++){const x=-88+i*20;line(g,[[x,-40+Math.abs(i-4)*4],[x-9,-18],[x-6,4]].map(rot),3.5,'#8b98ad');}}},
 tortoise:{name:'거북이',plant:1,trot:1,amp:.7,bob:5,pitch:2.5,flex:0,shoe:.95,body:{l:120,f:40,b:40,m:40,hump:.9,belly:1},hl:[34,32,14],fl:[34,32,12],ht:[25,21,18,14],ft:[25,21,18,14],neck:{a:26,l:66,r1:24,r2:20,x:26,y:-2,s:4},head:{p:[[-24,-16],[-4,-28],[22,-26],[40,-10],[44,6],[32,20],[4,24],[-22,16]],front(g){eye(g,20,-8,5.5);nose(g,39,-3,3,2.5);mouth(g,[[18,10],[30,11],[41,5]]);}},tail:(h)=>({p:[[h[0]-38,h[1]+4],[h[0]-64,h[1]+16]],w:10}),
  top(g,rot,o){const S=[[-118,14],[-108,-44],[-66,-92],[0,-112],[64,-92],[104,-44],[114,14]].map(rot),p=path(q=>{spline(q,S,false);q.quadraticCurveTo(...rot([0,40]),...S[0]);q.closePath();});g.lineJoin='round';g.strokeStyle=WH;g.lineWidth=o.lw*2;g.stroke(p);g.fillStyle='#14325a';g.fill(p);g.save();g.clip(p);
   for(const P of [[[-34,-78],[34,-78],[52,-34],[28,2],[-28,2],[-52,-34]],[[-34,-78],[-52,-118]],[[34,-78],[52,-118]],[[-52,-34],[-112,-34]],[[52,-34],[112,-34]],[[-28,2],[-40,40]],[[28,2],[40,40]]]){g.strokeStyle='#8fb7e6';g.lineWidth=6;g.beginPath();P.map(rot).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));if(P.length>2)g.closePath();g.stroke();}g.restore();line(g,[[-120,14],[0,26],[116,14]].map(rot),9);}},
 elephant:{name:'코끼리',plant:1,trot:1,amp:.62,bob:9,pitch:3,flex:3,shoe:1.2,body:{l:140,f:84,b:80,m:84,hump:.95,belly:.86},hl:[62,56,18],fl:[64,58,16],ht:[42,32,27,23],ft:[40,31,27,23],neck:{a:26,l:58,r1:58,r2:50,x:22,y:-28,s:3},
  head:{p:[[-46,-26],[-18,-58],[18,-56],[42,-32],[50,0],[44,34],[14,46],[-26,36],[-50,8]],front(g,lw,G){const w=Math.sin(G+1)*10,T=[[36,6],[62,40],[66,84],[62+w*.5,122],[84+w,146]];
   line(g,[[26,32],[52,54],[82,50]],15+lw);
   for(const [e,c] of [[lw*2,WH],[0,BK]])for(let i=0;i<=40;i++){const u=i/40*4,k=Math.min(3,Math.floor(u)),f=u-k,a=T[Math.max(0,k-1)],b=T[k],d=T[k+1],z=T[Math.min(4,k+2)],q=j=>.5*(2*b[j]+(d[j]-a[j])*f+(2*a[j]-5*b[j]+4*d[j]-z[j])*f*f+(3*b[j]-a[j]-3*d[j]+z[j])*f*f*f);g.fillStyle=c;g.beginPath();g.arc(q(0),q(1),27-i*.38+e/2,0,7);g.fill();}
   g.fillStyle=BK;g.beginPath();g.ellipse(22,2,24,26,0,0,7);g.fill();for(const [x,y] of [[62,58],[66,78],[65,98]])line(g,[[x-14,y],[x,y+3],[x+13,y-1]],3,'#5e6d86');eye(g,24,-10,6);
   const f=Math.sin(G+2)*7;shp(g,[[-14,-40],[-50,-60],[-92+f,-44],[-102+f,2],[-78+f,46],[-44,62],[-18,30],[-8,-6]],lw,'#1b3a66');}},
  tail:(h,w)=>({p:[[h[0]-74,h[1]-30],[h[0]-96,h[1]+6+w*4],[h[0]-98,h[1]+46+w*10]],w:7,tip:10})},
 panda:{name:'판다',plant:1,amp:.8,bob:8,shoe:1.1,col:WH,fcol:'#0b0e15',hcol:'#0b0e15',body:{l:124,f:66,b:68,m:72,hump:.9,belly:.9},hl:[46,40,26],fl:[50,46,16],ht:[36,28,22,17],ft:[34,27,22,17],hpY:4,neck:{a:20,l:46,r1:48,r2:42,x:16,y:-14},
  head:{back(g,lw){for(const x of [-22,24]){shp(g,[[x-17,-34],[x-14,-56],[x+4,-60],[x+17,-46],[x+14,-30]],lw,'#0b0e15');}},p:[[-40,-26],[-6,-46],[30,-34],[48,-8],[58,10],[44,28],[8,40],[-30,30],[-48,2]],col:WH,front(g){g.fillStyle='#0b0e15';for(const [x,a] of [[2,.5],[34,-.5]]){g.save();g.translate(x,-6);g.rotate(a);g.beginPath();g.ellipse(0,0,11,15,0,0,7);g.fill();g.restore();}eye(g,4,-8,4.5);eye(g,34,-8,4.5);nose(g,50,7,8,6,'#0b0e15');line(g,[[48,14],[42,22],[30,22]],4,'#0b0e15');}},
  mark(g,rot){g.fillStyle='#0b0e15';const p=path(q=>spline(q,[[34,-90],[66,-86],[92,-40],[92,40],[70,96],[30,96],[40,20]].map(rot)));g.fill(p);}},
 gorilla:{name:'고릴라',plant:1,knuckle:1,amp:.85,bob:9,pitch:4,shoe:1.08,body:{l:112,f:64,b:48,m:60,hump:1.08,belly:.85},shY:-34,midY:-8,hpY:28,hl:[44,40,24],fl:[72,72,20],ht:[32,24,18,14],ft:[32,26,22,16],neck:{a:30,l:40,r1:40,r2:36,x:18,y:-22},
  head:{p:[[-34,-14],[-24,-50],[4,-62],[26,-42],[34,-18],[46,6],[40,28],[14,38],[-18,30],[-36,10]],front(g){shp(g,[[8,-20],[30,-22],[36,-8],[44,8],[36,24],[14,26],[6,6]],3.5,null,'#9fb0c8');line(g,[[8,-21],[22,-25],[36,-19]],7,WH);eye(g,18,-10,4);eye(g,31,-10,4);nose(g,36,4,7,4.5,'#9fb0c8');mouth(g,[[20,18],[30,20],[40,15]]);shp(g,[[-20,-12],[-12,-18],[-6,-8],[-14,2]],4);}},
  mark(g,rot){g.fillStyle='#b9c4d6';g.fill(path(q=>spline(q,[[-70,-40],[-20,-84],[24,-110],[34,-96],[0,-44],[-30,-6],[-70,10]].map(rot))));}},
 monkey:{name:'원숭이',plant:1,knuckle:1,amp:.95,bob:13,pitch:6,flex:8,shoe:.9,body:{l:100,f:42,b:38,m:38,hump:.98,belly:.92},shY:-14,midY:-4,hpY:12,hl:[54,50,20],fl:[62,62,18],ht:[25,16,12,10],ft:[19,14,12,10],neck:{a:40,l:42,r1:26,r2:26,x:10,y:-14},
  head:{p:[[-32,-20],[-12,-42],[20,-40],[36,-18],[46,6],[34,28],[4,34],[-24,22],[-36,0]],front(g,lw){g.fillStyle='#d8dde6';g.fill(path(q=>spline(q,[[-2,-22],[10,-30],[22,-24],[34,-20],[36,-6],[46,6],[34,26],[10,24],[4,4]])));g.fillStyle='#0b0e15';for(const x of [13,29]){g.beginPath();g.arc(x,-8,4.6,0,7);g.fill();}nose(g,36,3,4,3,'#0b0e15');line(g,[[16,13],[27,17],[38,11]],3.5,'#0b0e15');shp(g,[[-26,-12],[-16,-20],[-5,-12],[-6,4],[-18,9],[-27,1]],lw-1,'#d8dde6');}},
  tail:(h,w)=>({p:[[h[0]-32,h[1]-8],[h[0]-74,h[1]+2+w*6],[h[0]-106,h[1]-30+w*12],[h[0]-92,h[1]-72+w*16],[h[0]-68,h[1]-66+w*16]],w:11})},
 cat:{name:'고양이',flex:20,bob:12,pitch:7,shoe:.82,dy:6,body:{l:138,f:36,b:36,m:32,hump:.95,belly:.95},hl:[56,54,36],fl:[44,46,26],ht:[25,14,9,8],ft:[18,12,9,8],neck:{a:34,l:46,r1:24,r2:24,x:12,y:-12},head:{back(g,lw){ear(-14,-24,30,36,-16)(g,lw);},p:[[-32,-20],[-10,-34],[16,-33],[34,-18],[44,2],[34,20],[8,28],[-22,22],[-36,2]],front(g,lw){ear(14,-25,30,36,12)(g,lw);g.fillStyle=BK;g.fillRect(0,-28,28,14);eye(g,8,-7,5.5);eye(g,28,-7,5.5);nose(g,38,3,5,3.5,BL);mouth(g,[[20,12],[29,14],[36,9]],3.5);line(g,[[16,6],[-10,2]],2.5);line(g,[[16,11],[-8,14]],2.5);}},
   tail:(h,w)=>({p:[[h[0]-30,h[1]-14],[h[0]-70,h[1]-22+w*6],[h[0]-100,h[1]-58+w*14],[h[0]-88,h[1]-96+w*18]],w:13}),mark(g,rot){stripes(g,rot,[[[-40,-44],[-46,-14]],[[-14,-44],[-20,-16]],[[12,-44],[6,-16]],[[38,-44],[32,-18]]],7,'#8fb7e6');}},
 bear:{name:'곰',plant:1,amp:.9,bob:10,shoe:1.12,body:{l:142,f:68,b:66,m:66,hump:1.22,belly:.9},hl:[52,46,28],fl:[56,52,18],ht:[38,29,22,17],ft:[35,27,22,17],neck:{a:16,l:54,r1:48,r2:36,x:18,y:-16},head:{a:6,back(g,lw){for(const x of [-20,12])shp(g,[[x-13,-30],[x-11,-48],[x+3,-52],[x+14,-40],[x+11,-28]],lw,BK);},p:[[-34,-24],[-4,-38],[24,-28],[44,-10],[66,-4],[72,10],[58,24],[22,30],[-20,30],[-40,4]],front(g){eye(g,20,-10,5);nose(g,66,2,8,7);mouth(g,[[40,17],[52,19],[62,15]]);line(g,[[36,-8],[46,0],[46,12]],3,'#8b98ad');}},tail:(h)=>({p:[[h[0]-58,h[1]-22],[h[0]-66,h[1]-16]],w:18}),mark(g,rot){for(let i=0;i<7;i++){const x=-80+i*26;line(g,[[x,-34],[x-8,-18],[x-5,-2]].map(rot),4,'#5e6d86');}}},
 tiger:{name:'호랑이',flex:17,bob:11,pitch:6,shoe:1,body:{l:162,f:50,b:46,m:44,hump:.96,belly:.92},hl:[64,58,42],fl:[52,54,30],ht:[33,20,14,12],ft:[27,19,14,12],neck:{a:24,l:54,r1:38,r2:34,x:14,y:-12},head:{back(g,lw){for(const x of [-18,14])shp(g,[[x-12,-28],[x-12,-46],[x+2,-52],[x+13,-42],[x+11,-26]],lw,BK);},p:[[-36,-22],[-8,-38],[22,-32],[42,-12],[56,2],[54,20],[36,32],[4,36],[-26,28],[-42,2]],front(g){eye(g,14,-8,5.5);eye(g,38,-8,4.5);nose(g,51,4,7,5,BL);mouth(g,[[30,18],[42,20],[50,13]]);for(const P of [[[-4,-36],[-2,-22]],[[10,-36],[11,-23]],[[-32,-8],[-18,-6]],[[-34,6],[-18,6]],[[-28,20],[-14,16]]])line(g,P,5,'#8fb7e6');}},
   tail:(h,w)=>({p:[[h[0]-38,h[1]-18],[h[0]-84,h[1]-8+w*8],[h[0]-124,h[1]-34+w*14],[h[0]-142,h[1]-66+w*18]],w:15}),mark(g,rot){const L=[];for(let i=0;i<9;i++){const x=-96+i*24;L.push([[x,-58],[x-7,-34],[x-2,-12]]);if(i%2)L.push([[x+8,46],[x+2,26],[x+6,12]]);}stripes(g,rot,L,7,'#8fb7e6');},legMark(g,l,far){if(far)return;for(const t of [.62,.92]){const x=l.o[0]+(l.k[0]-l.o[0])*t,y=l.o[1]+(l.k[1]-l.o[1])*t;line(g,[[x-13,y-3],[x+3,y+2]],5,'#8fb7e6');}}},
 zebra:{name:'얼룩말',...cervid,shoe:.95,body:{l:150,f:52,b:52,m:50,hump:.95},hl:[70,62,54],fl:[56,60,46],ht:[31,16,10,8],ft:[24,14,10,8],neck:{a:44,l:78,r1:36,r2:24,x:14,y:-18},head:{a:12,back(g,lw){ear(-10,-22,18,36,-14)(g,lw);},p:[[-22,-26],[10,-30],[34,-18],[70,-4],[84,8],[80,24],[56,28],[20,26],[-12,26],[-28,2]],front(g){eye(g,22,-9,5.5);nose(g,79,13,6,7,'#9fb0c8');mouth(g,[[58,20],[70,21],[78,20]]);line(g,[[2,-26],[-2,-4],[2,22]],6);line(g,[[44,-14],[40,4],[44,24]],6);}},
   mark(g,rot,o){const L=[];for(let i=0;i<9;i++){const x=-98+i*22;L.push([[x,-62],[x-6,-20],[x+2,18],[x+6,44]]);}stripes(g,rot,L,10,WH);const u=[Math.cos(o.na),-Math.sin(o.na)],v=[-u[1],u[0]];for(const k of [.3,.55,.8]){const c=[o.nk[0]+u[0]*78*k,o.nk[1]+u[1]*78*k];line(g,[[c[0]-v[0]*44,c[1]-v[1]*44],[c[0]+v[0]*44,c[1]+v[1]*44]],10);}},
   legMark(g,l,far){const c=far?'#7f93b0':WH;for(const [a,b,w,ts] of [[l.o,l.k,l.t[1]+3,[.7,.98]],[l.k,l.h,l.t[2]+1,[.3,.62,.92]],[l.h,l.e,l.t[3],[.35]]])for(const t of ts){const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,an=Math.atan2(b[1]-a[1],b[0]-a[0]);line(g,[[x-Math.sin(an)*w,y+Math.cos(an)*w],[x+Math.sin(an)*w,y-Math.cos(an)*w]],5.5,c);}},
   tail:(h,w)=>({p:[[h[0]-46,h[1]-26],[h[0]-76,h[1]-26+w*6],[h[0]-92,h[1]+6+w*12]],w:9,tip:11}),top(g,rot,o){}},
 caribou:{name:'순록',...cervid,neck:{a:30,l:68,r1:38,r2:22,x:16,y:-16},head:{a:6,p:deerHead,back(g,lw){tines(g,lw,[[-4,-22],[-34,-46],[-56,-84],[-40,-128],[-10,-150]],[[[0,-26],[28,-40],[52,-36],[60,-50]],[[24,-39],[34,-58]],[[-54,-82],[-76,-96]],[[-44,-118],[-66,-134]],[[-26,-138],[-30,-162]]],9);ear(-20,-12,18,32,-72)(g,lw);},front(g){eye(g,20,-8,5);nose(g,75,14,6,6,BL);mouth(g,[[50,20],[62,21],[72,20]]);}},
   after(g,o){const m=[o.nk[0]+(o.hd[0]-o.nk[0])*.4,o.nk[1]+(o.hd[1]-o.nk[1])*.4];g.fillStyle='#d8dde6';g.fill(path(q=>cap(q,m,o.hd,38,21)));},tail:(h,w)=>({p:[[h[0]-32,h[1]-26],[h[0]-62,h[1]-18+w*4]],w:13,col:WH})},
 wolf:{name:'늑대',flex:16,bob:12,pitch:6,shoe:.95,body:{l:146,f:48,b:40,m:38,hump:.98,belly:.98},hl:[62,58,46],fl:[52,58,34],ht:[29,15,10,9],ft:[23,14,10,9],neck:{a:30,l:56,r1:38,r2:28,x:12,y:-14},head:{back(g,lw){ear(-16,-22,26,42,-20)(g,lw);},p:[[-32,-20],[-6,-32],[18,-26],[36,-10],[70,-2],[78,8],[66,18],[34,24],[6,32],[-26,24],[-38,2]],front(g,lw){ear(6,-24,26,42,-2)(g,lw);g.fillStyle=BK;g.fillRect(-7,-27,26,12);eye(g,20,-8,5);nose(g,73,3,7,6);mouth(g,[[36,14],[52,14],[66,12]]);line(g,[[-14,22],[-2,12],[10,20],[22,12]],4,'#9fb0c8');}},
   tail:(h,w)=>({p:[[h[0]-34,h[1]-14],[h[0]-76,h[1]-14+w*6],[h[0]-118,h[1]+2+w*14]],w:26,tip:9}),mark(g,rot){g.fillStyle='#31415c';g.fill(path(q=>spline(q,[[-120,-60],[0,-70],[90,-66],[84,-28],[20,-16],[-60,-14],[-110,-16]].map(rot))));}},
};
const FOOT={sloth:469,tortoise:469,elephant:483,panda:469,gorilla:440,monkey:454,cat:495,bear:470,tiger:489,zebra:479,caribou:483,wolf:483};
const TOP={sloth:220,tortoise:233,elephant:169,panda:217,gorilla:121,monkey:176,cat:208,bear:208,tiger:196,zebra:128,caribou:41,wolf:166};
const oc=document.createElement('canvas');
// x,y: 발 디딘 곳, k: 크기(1이면 폭 640), f: 걸음 위상(8이 한 바퀴)
window.Ani={tall:id=>FOOT[id]-TOP[id],draw(g,id,f,x,y,k,{flip,a=1,glow=0,scale=1}={}){const s=k*scale,w=Math.ceil(W*s),h=Math.ceil(H*s);if(w<4||a<=0)return;if(oc.width<w||oc.height<h){oc.width=Math.max(oc.width,w);oc.height=Math.max(oc.height,h);}const c=oc.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,oc.width,oc.height);c.setTransform(s,0,0,s,0,0);c.globalAlpha=1;draw(c,AN[id],((f%N)+N)%N);
 g.save();g.globalAlpha=a;g.translate(x,y);if(flip)g.scale(-1,1);if(glow){g.shadowColor='rgba(30,144,255,.9)';g.shadowBlur=glow*scale;}g.drawImage(oc,0,0,w,h,-W/2*k,-FOOT[id]*k,w/scale,h/scale);g.restore();}};
})();
