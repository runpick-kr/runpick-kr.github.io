{
const $=i=>document.getElementById(i),ua=navigator.userAgent,IG=/Instagram|FBAN|FBAV|KAKAOTALK|NAVER\(inapp|Threads|Barcelona/i.test(ua),AND=/Android/i.test(ua),IOS=/iPhone|iPad|iPod/i.test(ua);
const cv=$('cv'),S=720/1080,g=cv.getContext('2d');cv.width=720;cv.height=1280;
const ec=document.createElement('canvas');ec.width=720;ec.height=1280;
const box=(lo,la,w)=>{const h=w*Math.cos(la*Math.PI/180);return[lo-w/2,la-h/2,lo+w/2,la+h/2];};
let earth,show,raf,base,blob=null,job=0,km=0,dl=null;
if(window.claude&&claude.use)claude.use('downloads').then(d=>dl=d).catch(()=>{});
const view=id=>{for(const i of['home','load','done'])$(i).hidden=i!==id;$('stage').classList.toggle('up',id==='done');};
// 결과 화면: 버튼 상자 위 남는 자리에 카드 내용(맨 윗줄~출처 줄)이 모두 들어오게 줄이고 옮긴다
const fitDone=()=>{if(!$('stage').classList.contains('up')){cv.style.transform='';return;}
  const h=cv.offsetHeight,w=cv.offsetWidth,ih=Math.max(h,w*16/9),off=(h-ih)/2,a=off+ih*236/1920,b=off+ih*1700/1920,top=8+(parseFloat(getComputedStyle($('home')).getPropertyValue('--st'))||0),room=$('done').firstElementChild.getBoundingClientRect().top-10-top,k=Math.min(1,room/(b-a));
  cv.style.transform=`translateY(${top+Math.max(0,(room-(b-a)*k)/2)-a*k-cv.offsetTop}px) scale(${k})`;};
new ResizeObserver(fitDone).observe($('done').firstElementChild);addEventListener('resize',fitDone);new MutationObserver(fitDone).observe($('stage'),{attributes:true,attributeFilter:['class']});
const fail=m=>{view('home');$('err').textContent=m;};
async function init(){
  earth=new Earth(ec);
  base=(async()=>{await earth.load('tDay','img/day_s.jpg',true);await Promise.all([earth.load('tNight','img/night_s.jpg',true),earth.load('tCloud','img/cloud_s.jpg',true),
    earth.layer(0,'img/wide.jpg',[120,30,146,46]),earth.layer(1,'img/seoul_B.jpg',box(126.978,37.5665,1.6)),
    ...[900,700,600].map(w=>document.fonts.load(w+' 40px Pretendard','가'))]);})();
  base.catch(()=>{});
  const t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const idle=()=>{const t=still?0:(performance.now()-t0)/1000;earth.render({lon:112+t*2.5,lat:20,dist:27500,tilt:0,head:-10,fov:38,shift:-.02,lit:1,cloud:1,sunLon:158,sunLat:6,t,fog:0,ter:0});g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(ec,0,0);raf=requestAnimationFrame(idle);};
  home=()=>{cancelAnimationFrame(raf);view('home');idle();};home();
}
let home=()=>view('home');
async function start(){
  $('err').textContent='';view('load');$('lt').textContent='지구를 준비하고 있어요';
  try{await base;const d=Show.info(km).dest;for(const i of[2,3,4])earth.clear(i);earth.hb=null;
    if(d){$('lt').textContent=`${d.name} 위성사진을 가져오고 있어요`;const j=[earth.layer(3,`img/${d.id}_B.jpg`,box(d.lon,d.lat,1.6)),earth.layer(4,`img/${d.id}_C.jpg`,box(d.lon,d.lat,.22)),earth.height(`img/${d.id}_H.png`,box(d.lon,d.lat,.8))];if(d.lat<30)j.push(earth.layer(2,`img/${d.id}_A.jpg`,box(d.lon,d.lat,12)).catch(()=>{}));await Promise.all(j);}else await earth.layer(4,'img/seoul_C.jpg',box(126.978,37.5665,.22));
  }catch(e){home();return fail('사진을 불러오지 못했어요. 연결을 확인하고 다시 눌러 주세요.');}
  show=new Show(earth,km,{cap:'2026 런말정산 ·',capBold:'@runpick_',cta:'나도 해보기 @runpick_',cta2:'프로필 링크에서 내 km 넣기'});blob=null;play(true);
}
function play(first){
  cancelAnimationFrame(raf);$('stage').classList.remove('up');for(const i of['home','load','done'])$(i).hidden=true;const t0=performance.now();
  const f=()=>{const t=(performance.now()-t0)/1000;show.draw(g,Math.min(t,show.dur-.01),S);if(t<show.dur)raf=requestAnimationFrame(f);else{view('done');if(first)make();}};f();
}
async function pickCodec(){ if(!window.VideoEncoder)return null;
  for(const codec of['avc1.640028','avc1.4d0028','avc1.42e028','avc1.42001f']){const c={codec,width:720,height:1280,bitrate:7e6,framerate:30};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c;}catch(e){}}return null;}
async function make(){
  const my=++job,sv=$('save');sv.disabled=true;$('msg').textContent='';const pr=p=>{$('bar').style.width=p*100+'%';$('st').textContent=`내 영상 만드는 중 ${Math.round(p*100)}%`;};pr(0);
  const oc=document.createElement('canvas');oc.width=720;oc.height=1280;const og=oc.getContext('2d'),N=Math.round(show.dur*30);
  try{const cfg=await pickCodec();
    if(cfg){const mx=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:720,height:1280,frameRate:30},fastStart:'in-memory'});let er=null;
      const en=new VideoEncoder({output:(c,m)=>mx.addVideoChunk(c,m),error:e=>er=e});en.configure(cfg);
      for(let i=0;i<N;i++){if(my!==job){en.close();return;}if(er)throw er;show.draw(og,i/30,S);const v=new VideoFrame(oc,{timestamp:i*1e6/30,duration:1e6/30});en.encode(v,{keyFrame:i%60===0});v.close();
        while(en.encodeQueueSize>6)await new Promise(r=>setTimeout(r,2));if(i%4===0){pr(i/N);await new Promise(r=>setTimeout(r,0));}}
      await en.flush();mx.finalize();blob=new Blob([mx.target.buffer],{type:'video/mp4'});
    }else if(window.MediaRecorder&&oc.captureStream){ // 예전 휴대폰: 재생 시간만큼 걸린다
      const type=['video/mp4','video/webm;codecs=vp9','video/webm'].find(x=>MediaRecorder.isTypeSupported(x)),rec=new MediaRecorder(oc.captureStream(30),{mimeType:type,videoBitsPerSecond:7e6}),ch=[];rec.ondataavailable=e=>ch.push(e.data);rec.start();const t0=performance.now();
      await new Promise(r=>{const f=()=>{const t=(performance.now()-t0)/1000;if(my!==job||t>=show.dur)return r();show.draw(og,t,S);pr(t/show.dur);requestAnimationFrame(f);};f();});
      await new Promise(r=>{rec.onstop=r;rec.stop();});if(my!==job)return;blob=new Blob(ch,{type:type.split(';')[0]});
    }else throw 0;
    $('bar').style.width='100%';$('st').textContent='내 영상 다운받기';sv.disabled=false;
  }catch(e){if(my!==job)return;$('st').textContent='이 화면에서는 영상을 만들 수 없어요';$('msg').textContent='사파리나 크롬에서 열거나, 사진으로 저장해 주세요.';}
}
async function keep(b,name){
  const f=new File([b],name,{type:b.type});
  try{
    if(dl){await dl.save({filename:name,data:b});$('msg').textContent='저장했어요.';return;}
    if((IOS||AND)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();
    $('msg').textContent=IG?'저장이 안 되면 사파리나 크롬으로 열어 주세요.':'다운로드 폴더에 저장했어요.';
  }catch(e){if(e&&e.name==='AbortError')return;$('msg').textContent='저장하지 못했어요. 사파리나 크롬으로 열어서 다시 눌러 주세요.';}
}
$('f').addEventListener('submit',e=>{e.preventDefault();const v=parseFloat($('km').value.replace(/[,\s]/g,''));if(!(v>=1&&v<=20000)){$('err').textContent='1에서 20,000 사이 숫자를 넣어 주세요.';return;}km=Math.round(v);$('km').blur();start();});
$('save').addEventListener('click',()=>blob&&keep(blob,`runpick_2026_${km}km.${blob.type.includes('mp4')?'mp4':'webm'}`));
$('pic').addEventListener('click',()=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;show.draw(c.getContext('2d'),show.dur-.01,1);c.toBlob(b=>keep(b,`runpick_2026_${km}km.jpg`),'image/jpeg',.93);});
$('again').addEventListener('click',()=>play(false));$('other').addEventListener('click',()=>{job++;home();$('km').focus();});
if(IG){const b=$('inapp');b.hidden=false;b.textContent='영상 저장은 사파리나 크롬에서 더 잘 돼요. ';const u=location.host+location.pathname;if(AND){const a=document.createElement('a');a.href=`intent://${u}#Intent;scheme=https;package=com.android.chrome;end`;a.textContent='크롬으로 열기';b.append(a);}else if(IOS){const a=document.createElement('a');a.href='x-safari-https://'+u;a.textContent='사파리로 열기';b.append(a);}}
init().catch(()=>fail('이 휴대폰에서는 3D 지구를 열 수 없어요.'));
}
