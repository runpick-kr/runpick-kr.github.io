/* 연말정산 화면: 시간 t(초)와 km를 받아 한 장을 그린다. 미리 보기, 영상 저장, 릴스가 모두 이 함수를 쓴다 */
(function(){
let scaleNow=1,frozen=null;const W=1080,H=1920,BLUE='#1e90ff',INK='#f5f5f7',SUB='#c9ccd4';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const sm=t=>{t=cl(t);return t*t*t*(t*(6*t-15)+10);},out=t=>1-Math.pow(1-cl(t),4),io=t=>{t=cl(t);return t<.5?8*t**4:1-Math.pow(-2*t+2,4)/2;};
const xl=(a,b,t)=>Math.exp(lerp(Math.log(a),Math.log(b),t));
const F=(w,s)=>`${w} ${s}px Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`;
const nf=n=>Math.round(n).toLocaleString('ko-KR');
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c%28?a:b);};
function info(km){
  const P=RP.places,d=P.filter(p=>p.km<=km+.5).pop()||null,i=d?P.indexOf(d):-1,next=P[i+1]||null;
  const g=RP.grades.filter(g=>km>=g.min).pop();
  return {km,dest:d,next,toNext:next?Math.max(1,Math.round(next.km-km)):0,over:d?Math.max(0,Math.round(km-d.km)):km,grade:g,week:km/52,full:km/42.195,lap:km/40075*100};
}
function Show(earth,km,opt={}){
  const I=info(km),st=RP.start,dst=I.dest||{...st,name:'서울',addr:'서울 안',km:0,id:'seoul'};
  const path=Earth.gc(st,dst),far=!!I.dest,brg=far?path.head():0;
  const T={};let c=0;const add=(k,d)=>{T[k]=c;c+=d;T[k+'E']=c;};
  add('hero',3.0);add('dive',2.0);add('seoul',.5);add('go',far?cl(2.6+dst.km/400,2.8,5):.01);add('land',1.9);add('hold',1.3);add('card',opt.card||5.5);
  this.T=T;this.dur=c;this.I=I;
  const C=dst.cam||{},end={lon:C.lon||dst.lon,lat:C.lat||dst.lat,dist:C.dist||17,tilt:C.tilt==null?58:C.tilt,head:C.head==null?-25:C.head};
  const mid=cl(dst.km*.62,34,3600),flip=far&&((brg+360)%360)>190,gi=I0=>RP.grades.filter(q=>I0>=q.min).length-1,myG=gi(km),runHead=flip?((brg+360)%360)-360+62:cl(brg-62,-60,110);
  const cam=this.cam=t=>{
    const s={fov:38,sunLon:158,sunLat:6,t,lit:1,cloud:1,shift:.0,fog:0,ter:0};
    const hero={lon:92+t*9,lat:20,dist:27500-t*500,tilt:0,head:-10,shift:.66};
    if(t<T.dive) return Object.assign(s,hero);
    if(t<T.go){
      const u=cl((t-T.dive)/(T.diveE-T.dive)),k=sm(u),k2=io(u),h0={...hero,lon:92+T.dive*9,dist:27500-T.dive*500};
      const slow=cl((t-T.seoul)/(T.seoulE-T.seoul));
      s.lon=lerp(h0.lon,st.lon,sm(u*2.1));s.lat=lerp(h0.lat,st.lat,sm(u*2.1));
      s.dist=xl(h0.dist,95,k2)*lerp(1,.9,slow);s.tilt=lerp(0,34,sm(u*1.2-.2));s.head=lerp(-10,0,sm(u*1.3));s.shift=lerp(.66,.34,k);
      s.lit=1-sm(cl((h0.dist-s.dist)/h0.dist*1.05-.1));s.cloud=cl((s.dist-300)/2600);s.fog=.0006*(1-s.lit);
      return s;
    }
    if(t<T.land){
      const u=cl((t-T.go)/(T.goE-T.go)),k=sm(u),p=path.at(far?k:0);
      s.lon=p.lon;s.lat=p.lat;s.dist=xl(85,mid,sm(u*2.2));s.tilt=lerp(34,far?56:34,sm(u*2.4));s.head=far?lerp(0,runHead,sm(u*2.4)):0;s.ter=0;s.shift=.34;s.lit=0;s.cloud=0;s.fog=.0006*Math.min(1,900/s.dist);
      return s;
    }
    const u=cl((t-T.land)/(T.landE-T.land)),k=io(u),h1=far?runHead:0,p0=path.at(far?1:0),after=Math.max(0,t-T.landE);
    {const f=sm(u*1.7);s.lon=lerp(p0.lon,end.lon,f);s.lat=lerp(p0.lat,end.lat,f);}s.dist=xl(far?mid:85,end.dist,k)*(1-.012*Math.min(after,10));
    s.ter=1.35*sm(u*2-1);s.tilt=lerp(far?56:34,end.tilt,sm(u*1.25-.25));s.head=lerp(h1,end.head,sm(u))+after*2.2;s.shift=lerp(.34,.16,k);s.lit=0;s.cloud=0;s.fog=lerp(.0006*Math.min(1,900/mid),.011,sm(u*1.5-.5));
    return s;
  };
  const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);};
  const txt=(g,s,x,y,f,col,al=1,align='left')=>{g.globalAlpha=al;g.font=f;g.fillStyle=col;g.textAlign=align;g.fillText(s,x,y);g.globalAlpha=1;};
  const rich=(g,parts,x,y,f,al=1)=>{g.font=f;g.textAlign='left';g.globalAlpha=al;for(const [s,col] of parts){g.fillStyle=col;g.fillText(s,x,y);x+=g.measureText(s).width;}g.globalAlpha=1;return x;};
  const fit=(g,s,w,size,max)=>{g.font=F(w,size);const m=g.measureText(s).width;return m>max?size*max/m:size;};
  this.draw=(g,t,scale)=>{ // g: 2D 문맥, scale: 실제 폭/1080
    scaleNow=scale;g.shadowBlur=0;const s=cam(t),asp=W/H;const fz=t>T.card+.75;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const bn=opt.blur?opt.blur(t,T):1; // 움직임 흐림은 지구에만, 글자와 러너는 또렷하게
    if(bn>1){frozen=null;for(let i=0;i<bn;i++){earth.render(cam(t+(i-(bn-1)/2)/bn*.5/30));g.globalAlpha=1/(i+1);g.drawImage(earth.cv,0,0,W*scale,H*scale);}g.globalAlpha=1;}
    else{if(!fz||frozen!==this){earth.render(s);frozen=fz?this:null;}g.drawImage(earth.cv,0,0,W*scale,H*scale);}
    g.setTransform(scale,0,0,scale,0,0);
    g.textBaseline='alphabetic';g.lineCap=g.lineJoin='round';
    const pj=(lo,la)=>{const p=earth.project(s,lo,la,0,asp);return {x:p.x*W,y:p.y*H,v:p.vis};};
    const cardK=sm((t-T.card)/.7),lineA=1-sm((t-T.card)/.3);
    // 위아래 어둡게(글자 읽기용)
    const dk=t>T.land?lerp(1,.82,sm((t-T.land)/1.5)):1;let gr=g.createLinearGradient(0,0,0,860);gr.addColorStop(0,`rgba(4,6,12,${.8*dk})`);gr.addColorStop(.62,`rgba(4,6,12,${.5*dk})`);gr.addColorStop(1,'rgba(4,6,12,0)');g.fillStyle=gr;g.fillRect(0,0,W,860);
    gr=g.createLinearGradient(0,1450,0,H);gr.addColorStop(0,'rgba(4,6,12,0)');gr.addColorStop(1,'rgba(4,6,12,.75)');g.fillStyle=gr;g.fillRect(0,1450,W,470);
    // 달린 길
    const gu=far?sm((t-T.go)/(T.goE-T.go)):0;
    if(t>T.seoul-.25&&lineA>0){
      if(far&&gu>0){ // 발자국이 하나씩 찍힌다
        const step=mid*.055/dst.km,N=Math.floor(gu/step),hd=(brg+90)*Math.PI/180;
        for(let i=Math.max(0,N-46);i<=N;i++){const f=i*step;if(f>gu)break;const p=path.at(f),q=path.at(Math.min(1,f+step*.4)),sd=(i%2?1:-1)*mid*.0085/111,lo=p.lon+Math.sin(hd)*sd/Math.cos(p.lat*Math.PI/180),la=p.lat+Math.cos(hd)*sd;
          const A=pj(lo,la),B=pj(lo+q.lon-p.lon,la+q.lat-p.lat);if(!A.v||!B.v)continue;const l=cl(Math.hypot(B.x-A.x,B.y-A.y),6,74),an=Math.atan2(B.y-A.y,B.x-A.x),pop=out((gu-f)/step/1.2),old=cl(1-(N-i)/46);
          g.save();g.translate(A.x,A.y);g.rotate(an);g.globalAlpha=lineA*(.25+.75*old)*pop*(1-sm((t-T.land-.7)/.5));g.shadowColor=BLUE;g.shadowBlur=22*scale;g.fillStyle='#63bcff';g.beginPath();g.ellipse(l*.32,0,l*.36,l*.19,0,0,7);g.fill();g.beginPath();g.ellipse(-l*.3,0,l*.2,l*.14,0,0,7);g.fill();g.restore();}
        g.globalAlpha=1;g.shadowBlur=0;
      }
      const a0=out((t-T.seoul+.2)/.4),sp=pj(st.lon,st.lat);
      if(sp.v&&t<T.land){pin(g,sp.x,sp.y,(t-T.seoul)*.9,a0*lineA);
        const la=a0*(1-sm((t-T.go-1.1)/.5));if(la>0)tag(g,sp.x,sp.y,'서울시청 출발',la);}
      // 지나는 곳
      const via=far&&RP.via[dst.id];
      if(via)for(const [k,name] of via){const f=k/dst.km;if(gu>=f&&t<T.land+.35){const p=path.at(f),q=pj(p.lon,p.lat);if(q.v){
          const tt=(gu-f)*4.6;dot(g,q.x,q.y,cl(tt*3));const vis=cl(tt*5)*(1-sm((t-T.land+.1)/.4))*(k<200?1-sm((gu-190/dst.km)*14):1)*(k===200?1-sm((gu-490/dst.km)*14):1);tag(g,q.x,q.y,`${k}km ${name}`,vis*(k===160||k===230?0:1));}}}
      
      if(t>T.land+.9){const q=pj(dst.lon,dst.lat),a=out((t-T.land-.9)/.5)*lineA;pin(g,q.x,q.y,(t-T.land-.9)*.8,a,1.7);}
      // 달리는 사람
      const done=t>T.land,lv=myG,q=pj(t>T.land?dst.lon:path.at(far?gu:0).lon,t>T.land?dst.lat:path.at(far?gu:0).lat);
      if(lineA>0&&t>T.seoul-.1){const inn=out((t-T.seoul+.1)/.45),zs=lerp(1.5,1,sm((t-T.land)/1.2))*inn,sp2=sm((t-T.go)/.8)*(1-sm((t-T.land)/.8));
        q.x=lerp(q.x,cl(q.x,270,810),sm((t-T.land)/.8));speed(g,t,sp2,flip);dust(g,q.x,q.y,t,sp2,flip);runner(g,lv,t*(done&&t>T.landE?9:13),q.x,q.y+10,zs,flip,lineA);
        // 내 동물의 1년 거리
        const pa=out((t-T.seoul-.35)/.3)*lineA*(1-sm((t-T.land-.3)/.4));if(pa>0){const G=RP.grades[myG],nm=`${G.name} 1년 이동 ${dist(G)}`;g.font=F(900,54);const w=g.measureText(nm).width+76,x=cl(q.x-w/2,60,W-60-w),y=q.y+232;g.globalAlpha=pa;g.fillStyle=BLUE;rr(g,x,y,w,100,50);g.fill();txt(g,nm,x+w/2,y+69,F(900,54),'#fff',pa,'center');}
      }
    }
    if(cardK<1) top(g,t,s,lineA);
    if(cardK>0) card(g,t-T.card,cardK);
    // 모든 화면에 같은 자리로 고정되는 줄
    txt(g,opt.cap||'2026 런말정산',120,280,F(600,34),SUB,.96);
    if(opt.capBold){g.font=F(600,34);txt(g,opt.capBold,120+g.measureText(opt.cap).width+6,280,F(800,34),'#fff');}
    const n=21,pg=t/c*n;for(let i=0;i<n;i++){const x=120+i*37.4;g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,298,28,4);if(pg>i){g.fillStyle='#fff';g.fillRect(x,298,28*cl(pg-i),4);}}
  };
  const inv=v=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;sm(m)<v?a=m:b=m;}return a;};
  const runner=(g,lv,f,x,y,k,fl,a=1,glow=26)=>{const q=RP.grades[lv];if(a<=0||k<.03)return;if(glow){g.globalAlpha=a*.45;g.fillStyle='#000';g.beginPath();g.ellipse(x,y,170*k,24*k,0,0,7);g.fill();g.globalAlpha=1;}Ani.draw(g,q.id,q.id==='sloth'?f*.55:f,x,y+6*k,k,{flip:fl,a,glow,scale:scaleNow});};
  const times=(v,q)=>{const r=v/q.km;return r<.8?`${q.name}급`:r<=1.25?`${q.name}만큼`:`${q.name}의 ${r<10?(Math.round(r*10)/10):Math.round(r)}배`;};
  const dist=q=>`${q.est?'약 ':''}${nf(q.km)}km`;
  const speed=(g,t,a,fl)=>{if(a<=0)return;g.strokeStyle='#cfe8ff';for(let i=0;i<16;i++){const r=Math.sin(i*91.7)*.5+.5,u=((t*(1.6+r)+i*.37)%1),x=fl?-300+u*1700:W+300-u*1700,y=760+i*52+r*30;g.globalAlpha=a*.35*Math.sin(u*Math.PI);g.lineWidth=2+r*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(fl?-1:1)*(120+r*200),y);g.stroke();}g.globalAlpha=1;};
  const dust=(g,x,y,t,a,fl)=>{if(a<=0)return;for(let i=0;i<9;i++){const u=((t*2.2+i/9)%1),r=Math.sin(i*53.1)*.5+.5;g.globalAlpha=a*(1-u)*.5;g.fillStyle='#dcecff';g.beginPath();g.arc(x+(fl?1:-1)*(60+u*(150+r*90)),y-4-u*46*r,8+u*24,0,7);g.fill();}g.globalAlpha=1;};
  const dot=(g,x,y,a)=>{g.globalAlpha=a;g.fillStyle='#fff';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.strokeStyle=BLUE;g.lineWidth=5;g.stroke();g.globalAlpha=1;};
  const pin=(g,x,y,t,a,k=1)=>{if(a<=0)return;for(let i=0;i<3;i++){const u=((t+i/3)%1+1)%1;g.globalAlpha=a*(1-u)*.7;g.strokeStyle='#5ab6ff';g.lineWidth=5;g.beginPath();g.arc(x,y,(14+u*80)*k,0,7);g.stroke();}
    g.globalAlpha=a;g.fillStyle=BLUE;g.beginPath();g.arc(x,y,16*k,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,7*k,0,7);g.fill();g.globalAlpha=1;};
  const head=(g,x,y,t)=>{const r=g.createRadialGradient(x,y,0,x,y,70);r.addColorStop(0,'rgba(120,200,255,.95)');r.addColorStop(.3,'rgba(30,144,255,.5)');r.addColorStop(1,'rgba(30,144,255,0)');g.fillStyle=r;g.beginPath();g.arc(x,y,70,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,13,0,7);g.fill();};
  const tag=(g,x,y,s,a)=>{if(a<=0)return;g.font=F(700,38);const w=g.measureText(s).width+44;let X=x+30,Y=y-34;if(X+w>W-40)X=x-30-w;g.globalAlpha=a*.86;g.fillStyle='#070b14';rr(g,X,Y,w,66,14);g.fill();g.globalAlpha=a*.55;g.strokeStyle='#5ab6ff';g.lineWidth=2;g.stroke();txt(g,s,X+22,Y+47,F(700,38),'#fff',a);};
  const top=(g,t,s,al)=>{
    const a1=al*(1-sm((t-T.dive-.15)/.4));
    if(a1>0){ // "런말정산"과 돌아가는 킬로수, 지구 위를 달리는 러너
      const seq=RP.demo.filter(v=>v!==km).concat(km),cut=[0,.55,1.0,1.4,1.75],j=cut.filter(c=>t>=c).length-1,v=seq[Math.max(0,seq.length-5)+Math.min(j,Math.min(4,seq.length-1))]??km,last=t>=1.75,tt=t-cut[j],bump=j>0?1+.16*Math.exp(-tt*9):1;
      const L=gi(v),ys=1062;runner(g,L,t*13,530,ys,Math.min(1.04,310/Ani.tall(RP.grades[L].id)),false,a1);
      const slam=1+.10*Math.exp(-t*8);g.save();g.translate(510,522);g.scale(slam,slam);txt(g,'런말정산',0,56,F(900,fit(g,'런말정산',900,240,800)),INK,a1,'center');g.restore();
      txt(g,'2026',122,352,F(900,42),BLUE,a1);txt(g,'나는 어떤 동물만큼 뛰었을까?',122+(g.font=F(900,42),g.measureText('2026 ').width),351,F(700,38),INK,a1);
      g.save();g.translate(510,682);g.scale(bump,bump);g.font=F(900,86);const A=nf(v)+'km',n2=RP.grades[L].name;const s1=62,w1=(g.font=F(900,s1),g.measureText(A).width),w2=(g.font=F(900,s1),g.measureText(n2).width),w=w1+w2+110;
      g.globalAlpha=a1;g.fillStyle=last?BLUE:'rgba(10,26,48,.9)';rr(g,-w/2,-54,w,108,54);g.fill();g.strokeStyle='#5ab6ff';g.lineWidth=3;g.stroke();txt(g,A,-w/2+40,22,F(900,s1),'#fff',a1);txt(g,n2,-w/2+70+w1,22,F(900,s1),last?'#fff':'#9fd0ff',a1);g.restore();
    }
    const a2=al*sm((t-T.seoul+.1)/.35);
    if(a2>0){
      const k=far?dst.km*sm((t-T.go)/(T.goE-T.go)):0,done=t>=T.land-.05,v=done?km:Math.min(km,k);
      g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=26*scaleNow;const size=196;g.font=F(900,size);const wn=g.measureText(nf(v)).width;
      txt(g,nf(v),116,520,F(900,size),done?BLUE:INK,a2);txt(g,'km',116+wn+14,520,F(800,84),done?BLUE:INK,a2);
      if(done){const b=out((t-T.land-.7)/.5);const l=far?`${josa(dst.name,'이','가')} 보여요`:'아직 서울이에요';
        txt(g,far?dst.name:'서울 한 바퀴',120,640+(1-b)*30,F(900,84),INK,b*al);txt(g,far?dst.addr:`첫 도착지 ${I.next.name}까지 ${nf(I.toNext)}km`,120,704+(1-b)*30,F(600,42),SUB,b*al);}
      else txt(g,far?'서울시청에서 직선으로':'서울 안에서',120,600,F(700,46),SUB,a2);g.shadowBlur=0;
    }
  };
  const card=(g,t,k)=>{
    g.globalAlpha=.90*k;g.fillStyle='#08080d';g.fillRect(0,0,W,H);g.globalAlpha=k;
    g.lineWidth=1;for(let i=0;i<19;i++){g.strokeStyle=i%5===0?'rgba(255,255,255,.10)':'rgba(255,255,255,.035)';g.beginPath();g.moveTo(40+i*60,0);g.lineTo(40+i*60,H);g.stroke();}
    for(let i=0;i<32;i++){g.strokeStyle=i%5===0?'rgba(255,255,255,.10)':'rgba(255,255,255,.035)';g.beginPath();g.moveTo(0,i*60);g.lineTo(W,i*60);g.stroke();}
    const p=d=>out((t-d-.2)/.55)*k,y=d=>(1-out((t-d-.2)/.55))*36;
    const G=I.grade,cx=726,cy=1110,NX=RP.grades[myG+1];
    let hr=g.createRadialGradient(cx,cy-230,20,cx,cy-230,430);hr.addColorStop(0,'rgba(30,144,255,.55)');hr.addColorStop(1,'rgba(30,144,255,0)');g.globalAlpha=p(.1);g.fillStyle=hr;g.fillRect(200,440,880,900);g.globalAlpha=1;
    txt(g,`올해 ${nf(km)}km, 나는`,120,390+y(.05),F(800,54),SUB,p(.05));
    const ttl=times(km,G);txt(g,ttl,114,524+y(.15),F(900,fit(g,ttl,900,150,790)),BLUE,p(.15));
    const l2=`${josa(G.name,'은','는')} 1년에 ${dist(G)}를 이동해요`;txt(g,l2,120,594+y(.25),F(700,fit(g,l2,700,42,790)),INK,p(.25));txt(g,G.how,120,642+y(.3),F(600,30),SUB,p(.3));
    runner(g,myG,t*12,cx,cy,1.02*(.8+.2*out((t-.1)/.4)),false,p(.1));
    [[far?`서울→${dst.name}`:'서울 한 바퀴','달려간 곳'],[`${I.week.toFixed(1)}km`,'일주일 평균'],[I.full<1?`${Math.round(I.full*100)}%`:`${Math.floor(I.full)}번`,'풀코스로 치면']].forEach(([a,b],i)=>{const d=.45+i*.14,Y=752+i*140+y(d);txt(g,b,120,Y,F(600,34),SUB,p(d));txt(g,a,118,Y+58,F(900,fit(g,a,900,56,310)),INK,p(d));});
    // 앞뒤 동물 다섯과 비교
    const st0=cl(myG-2,0,RP.grades.length-5);RP.grades.slice(st0,st0+5).forEach((q,n)=>{const i=st0+n,d=.95+n*.06,on=i===myG,x=120+n*158,w=148;g.globalAlpha=p(d);g.fillStyle=on?BLUE:'rgba(255,255,255,.08)';rr(g,x,1200,w,206,16);g.fill();runner(g,i,1,x+w/2,1322,.215,false,p(d)*(on||i<myG?1:.6),0);
      const nm=q.short||q.name;txt(g,nm,x+w/2,1356,F(800,fit(g,nm,800,28,134)),'#fff',p(d)*(on?1:.85),'center');txt(g,dist(q),x+w/2,1390,F(700,24),on?'#fff':SUB,p(d),'center');});
    // 댓글 먼저, 그다음 프로필 링크
    const q=1.6,q2=2.3,ct=opt.cta||'올해 몇 km 뛰었는지 댓글로',c2=opt.cta2||'내 영상 만들기는 프로필 링크';g.globalAlpha=p(q);g.fillStyle=BLUE;rr(g,120,1424+y(q),780,84,42);g.fill();
    txt(g,ct,510,1480+y(q),F(800,fit(g,ct,800,40,700)),'#fff',p(q),'center');
    g.globalAlpha=p(q2);g.fillStyle='rgba(10,26,48,.9)';rr(g,120,1522+y(q2),780,84,42);g.fill();g.strokeStyle='#5ab6ff';g.lineWidth=3;g.stroke();txt(g,c2,510,1578+y(q2),F(800,fit(g,c2,800,40,700)),'#fff',p(q2),'center');
    const n1=`동물은 걷고 뛴 거리를 합친 이동 거리예요 · '약'은 추산${NX&&NX.km>km?` · ${NX.name}의 1년까지 ${nf(NX.km-km)}km`:''}`;txt(g,n1,120,1648,F(500,fit(g,n1,500,26,800)),'#9aa0ac',p(q));
    txt(g,'동물 Joly 외 2019 등 · 사진 Copernicus Sentinel 2025-26, NASA, NOAA(가공) · 지형 Mapzen',120,1682,F(500,19),'#9aa0ac',p(q));
  };
}
Show.info=info;Show.W=W;Show.H=H;window.Show=Show;
})();
