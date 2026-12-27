/* 지구 그리기: 화면 전체 셰이더에서 광선과 구의 교점을 구해 위성 사진 층을 겹친다 */
(function(){
const R=6371.0, D=Math.PI/180;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 uRes;uniform vec3 uE;uniform vec3 uR,uU,uF;uniform float uFov,uC;uniform vec2 uCS;uniform vec2 uShift;
uniform vec3 uSunE;uniform float uLit,uCloud,uT,uFog,uLon0,uLat0;
uniform sampler2D tDay,tNight,tCloud,tL0,tL1,tL2,tL3,tL4;
uniform sampler2D tHgt;uniform vec4 uHB;uniform float uTer;uniform vec4 uB[5];uniform float uA[5];
out vec4 o;
const float R=6371.0;const float PI=3.14159265;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 lay(vec3 c,sampler2D t,vec4 b,float a,vec2 dl,vec2 gx,vec2 gy){
  if(a<=0.)return c;
  vec2 s=vec2(b.z-b.x,b.w-b.y);vec2 u=vec2((dl.x-b.x)/s.x,(b.w-dl.y)/s.y);
  vec2 e=smoothstep(vec2(0.),vec2(.1),u)*smoothstep(vec2(0.),vec2(.1),1.-u);
  float m=e.x*e.y*a;if(m<=0.)return c;
  vec3 k=textureGrad(t,u,gx/s*vec2(1,-1),gy/s*vec2(1,-1)).rgb;
  return mix(c,k,m);
}
vec2 ll(vec3 P){float z=R+P.z,h=z*uCS.x-P.y*uCS.y,s=P.y*uCS.x+z*uCS.y,r=length(vec2(P.x,h));return vec2(atan(P.x,h),atan(s*uCS.x-r*uCS.y,r*uCS.x+s*uCS.y));}
float hgt(vec3 P){vec2 d=ll(P);vec2 u=vec2((d.x-uHB.x)/(uHB.z-uHB.x),(uHB.w-d.y)/(uHB.w-uHB.y));if(u.x<=0.||u.y<=0.||u.x>=1.||u.y>=1.)return 0.;
  vec2 k=textureLod(tHgt,u,0.).rg*255.;return (k.r*256.+k.g)*.00025*uTer;}
float altOf(vec3 P){return P.z+dot(P.xy,P.xy)/(2.*R);}
void main(){
  vec2 q=(gl_FragCoord.xy-.5*uRes)/uRes.y*2.+uShift;
  vec3 d=normalize(uF+tan(uFov*.5)*(q.x*uR+q.y*uU));
  float b=dot(vec3(uE.xy,uE.z+R),d);
  float disc=b*b-uC;
  vec3 col=vec3(0.);
  // 별
  vec2 sp=vec2(atan(d.x,d.y),asin(clamp(d.z,-1.,1.)))*90.;vec2 id=floor(sp);float r=h1(id);
  vec2 f=fract(sp)-.5-(vec2(h1(id+3.),h1(id+7.))-.5)*.7;
  float star=step(.93,r)*smoothstep(.09,.0,length(f))*(.25+.75*h1(id+11.));
  vec3 sky=vec3(.0,.002,.008)+star*vec3(.8,.9,1.);
  float close=length(vec3(uE.xy,uE.z+R)+d*max(-b,0.))-R;
  vec3 mid=normalize(vec3(uE.xy,uE.z+R)+d*max(-b,0.));
  float sunrim=mix(1.,smoothstep(-.35,.6,dot(mid,uSunE)),uLit);
  float glow=exp(-max(close,0.)/75.)*.95+exp(-max(close,0.)/300.)*.28;
  vec3 atm=mix(vec3(.10,.42,1.),vec3(.55,.8,1.),exp(-max(close,0.)/28.));
  sky+=atm*glow*(sunrim*.95+.05);
  bool hit=disc>0.&&b<0.;
  float t=hit?uC/(-b+sqrt(max(disc,0.))):0.;
  vec3 P=uE+d*t;
  if(hit&&uTer>.01){
    float top=2.2*uTer+.05;float c2=uC-2.*R*top;float t0=c2>0.?c2/(-b+sqrt(max(b*b-c2,0.))):0.;t0=max(t0,0.);
    if(t-t0<400.){const int NS=72;float pt=t0,pd=1.;
    for(int i=1;i<=NS;i++){float tt=t0+(t-t0)*float(i)/float(NS);vec3 Q=uE+d*tt;float dd=altOf(Q)-hgt(Q);
      if(dd<0.){float lo=pt,hi=tt;for(int j=0;j<5;j++){float m=.5*(lo+hi);vec3 M=uE+d*m;if(altOf(M)-hgt(M)<0.)hi=m;else lo=m;}t=hi;break;}pt=tt;}
    P=uE+d*t;}
  }
  float s0=uCS.y,c0=uCS.x;float z=R+P.z;
  float h=z*c0-P.y*s0;float s=P.y*c0+z*s0;float rr=length(vec2(P.x,h));
  float dlon=atan(P.x,h);float dlat=atan(s*c0-rr*s0,rr*c0+s*s0);
  vec2 dl=vec2(dlon,dlat);vec2 gx=dFdx(dl),gy=dFdy(dl);
  if(abs(gx.x)>1.)gx=vec2(0);if(abs(gy.x)>1.)gy=vec2(0);
  vec3 N=normalize(vec3(P.xy,z));
  if(hit){
    vec2 g=vec2((uLon0+dlon)/(2.*PI)+.5,.5-(uLat0+dlat)/PI);
    vec2 k=vec2(1./(2.*PI),-1./PI);
    vec3 day=textureGrad(tDay,g,gx*k,gy*k).rgb;
    float sea=smoothstep(.0,.05,day.b-day.r*1.05-.012);
    float lum=dot(day,vec3(.3,.55,.15));
    vec3 land=mix(vec3(lum),day,.82);land=pow(land,vec3(1.18))*1.08;
    vec3 water=vec3(.012,.036,.082)+day*vec3(.18,.42,.62)*.55;
    vec3 c=mix(land,water,sea);
    c=lay(c,tL0,uB[0],uA[0],dl,gx,gy);
    c=lay(c,tL1,uB[1],uA[1],dl,gx,gy);
    c=lay(c,tL2,uB[2],uA[2],dl,gx,gy);
    c=lay(c,tL3,uB[3],uA[3],dl,gx,gy);
    c=lay(c,tL4,uB[4],uA[4],dl,gx,gy);
    float nl=dot(N,uSunE);
    float dayf=mix(1.,smoothstep(-.12,.42,nl)*(.35+.75*max(nl,0.)),uLit);
    vec3 night=textureGrad(tNight,g,gx*k,gy*k).rgb;
    float nlum=max(night.r-.09,0.);
    vec3 lights=pow(nlum,1.35)*vec3(2.6,2.0,1.35);
    float cl=0.;
    if(uCloud>.001){
      vec2 cg=g+vec2(uT*.0012,0.);
      cl=textureGrad(tCloud,cg,gx*k,gy*k).r*uCloud;
      float sh=textureGrad(tCloud,cg+vec2(.0016,.0012),gx*k,gy*k).r*uCloud;
      c*=1.-.45*sh*(1.-cl);
      c=mix(c,vec3(.80,.86,.94),cl*.88);
    }
    // 바다 햇빛 반사
    vec3 H=normalize(uSunE-d);float spec=pow(max(dot(N,H),0.),60.)*sea*(1.-cl)*uLit*.45;
    col=c*dayf*1.22+lights*uLit*(1.-smoothstep(-.18,.12,nl))*(1.-cl*.8)+spec*vec3(.6,.8,1.)*dayf;
    float fr=pow(1.-max(dot(N,-d),0.),3.);
    float day2=mix(1.,smoothstep(-.3,.45,nl),uLit);
    col+=vec3(.10,.38,.95)*fr*.85*day2*mix(.45,1.,uLit);
    float fg=1.-exp(-t*uFog);
    col=mix(col,vec3(.10,.24,.46),fg*(1.-uLit));
  }
  float edge=hit?1.:0.;
  float aa=clamp(disc/(fwidth(disc)+1e-6)+.5,0.,1.);if(b>=0.)aa=0.;
  col=hit?mix(sky,col,aa):sky;
  // 색: 검정 쪽으로 눌러 평소 영상의 색에 맞춘다
  col=max(col,0.);col=col*(1.+col*.18)/(1.+col*.62)*1.30;
  float n=h1(gl_FragCoord.xy+fract(uT)*61.)-.5;col+=n*.012;
  o=vec4(col,1.);
}`;
function Earth(cv){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  if(!gl) throw new Error('webgl2');
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  const U={},u=n=>U[n]||(U[n]=gl.getUniformLocation(pr,n));
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  const units={tDay:0,tNight:1,tCloud:2,tL0:3,tL1:4,tL2:5,tL3:6,tL4:7,tHgt:8},tex={},layers=[null,null,null,null,null];
  for(const k in units){const t=tex[k]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+units[k]);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));gl.uniform1i(u(k),units[k]);}
  this.cv=cv;
  this.max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  this.load=async(k,url,wrap)=>{
    const im=await Earth.image(url);
    gl.activeTexture(gl.TEXTURE0+units[k]);gl.bindTexture(gl.TEXTURE_2D,tex[k]);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(ext)gl.texParameteri(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  };
  this.layer=async(i,url,box)=>{await this.load('tL'+i,url,false);layers[i]=box;};
  this.height=async(url,box)=>{await this.load('tHgt',url,false);this.hb=box;};
  this.clear=i=>{layers[i]=null;};
  // s: lon,lat(중심) dist(km) tilt(0=바로 위) head fov shift lit cloud sun t fog
  this.view=s=>{
    const a=s.tilt*D,h=s.head*D,f=[Math.sin(h)*Math.sin(a),Math.cos(h)*Math.sin(a),-Math.cos(a)];
    const right=[Math.cos(h),-Math.sin(h),0],up=[Math.sin(h)*Math.cos(a),Math.cos(h)*Math.cos(a),Math.sin(a)];
    return {f,right,up,e:f.map(x=>-x*s.dist)};
  };
  this.render=s=>{
    const v=this.view(s),W=cv.width,H=cv.height;gl.viewport(0,0,W,H);
    const e=v.e,c=e[0]*e[0]+e[1]*e[1]+e[2]*e[2]+2*R*e[2];
    gl.uniform2f(u('uRes'),W,H);gl.uniform3f(u('uE'),...e);gl.uniform3f(u('uR'),...v.right);gl.uniform3f(u('uU'),...v.up);gl.uniform3f(u('uF'),...v.f);
    gl.uniform1f(u('uFov'),s.fov*D);gl.uniform1f(u('uC'),c);gl.uniform2f(u('uCS'),Math.cos(s.lat*D),Math.sin(s.lat*D));gl.uniform2f(u('uShift'),0,s.shift||0);
    gl.uniform1f(u('uLon0'),s.lon*D);gl.uniform1f(u('uLat0'),s.lat*D);
    gl.uniform1f(u('uLit'),s.lit);gl.uniform1f(u('uCloud'),s.cloud);gl.uniform1f(u('uT'),s.t||0);gl.uniform1f(u('uFog'),s.fog||0);
    const hb=this.hb&&s.ter>.01?this.hb:null;gl.uniform1f(u('uTer'),hb?s.ter:0);if(hb)gl.uniform4f(u('uHB'),(hb[0]-s.lon)*D,(hb[1]-s.lat)*D,(hb[2]-s.lon)*D,(hb[3]-s.lat)*D);
    const sl=s.sunLon*D,sa=s.sunLat*D,L=s.lon*D,A=s.lat*D,sx=Math.cos(sa)*Math.sin(sl-L),q=Math.cos(sa)*Math.cos(sl-L);
    gl.uniform3f(u('uSunE'),sx,Math.sin(sa)*Math.cos(A)-q*Math.sin(A),Math.sin(sa)*Math.sin(A)+q*Math.cos(A));
    const B=[],AA=[];layers.forEach(b=>{if(b){B.push((b[0]-s.lon)*D,(b[1]-s.lat)*D,(b[2]-s.lon)*D,(b[3]-s.lat)*D);AA.push(1);}else{B.push(0,0,1,1);AA.push(0);}});
    gl.uniform4fv(u('uB'),B);gl.uniform1fv(u('uA'),AA);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
  // 지점 → 화면(0~1), 가려지면 vis=false
  this.project=(s,lon,lat,up=0,asp)=>{
    const v=this.view(s),dl=(lon-s.lon)*D,la=lat*D,A=s.lat*D,RR=R+up;
    const cx=Math.cos(la)*Math.sin(dl),cq=Math.cos(la)*Math.cos(dl);
    const p=[RR*cx,RR*(Math.sin(la)*Math.cos(A)-cq*Math.sin(A)),RR*(Math.sin(la)*Math.sin(A)+cq*Math.cos(A))-R];
    const w=p.map((x,i)=>x-v.e[i]),z=w[0]*v.f[0]+w[1]*v.f[1]+w[2]*v.f[2];
    const k=1/Math.tan(s.fov*D/2),x=(w[0]*v.right[0]+w[1]*v.right[1])/z*k,y=(w[0]*v.up[0]+w[1]*v.up[1]+w[2]*v.up[2])/z*k-(s.shift||0);
    const n=[p[0],p[1],p[2]+R],dv=n[0]*w[0]+n[1]*w[1]+n[2]*w[2];
    return {x:.5+x/(2*asp),y:.5-y/2,vis:z>0&&dv<0};
  };
}
Earth.R=R;
// 파일을 직접 받아서 쓰면 어떤 주소에 올려도 캔버스 저장이 막히지 않는다
Earth.image=async url=>{const r=await fetch(url);if(!r.ok)throw new Error(url);const u=URL.createObjectURL(await r.blob()),im=new Image();im.src=u;await im.decode();URL.revokeObjectURL(u);return im;};
Earth.gc=(a,b)=>{ // 구면 보간
  const v=p=>[Math.cos(p.lat*D)*Math.cos(p.lon*D),Math.cos(p.lat*D)*Math.sin(p.lon*D),Math.sin(p.lat*D)];
  const A=v(a),B=v(b),w=Math.acos(Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2]));
  return {km:w*R,at:t=>{const s=Math.sin(w)||1e-9,m=Math.sin((1-t)*w)/s,n=Math.sin(t*w)/s,q=A.map((x,i)=>x*m+B[i]*n);
    return {lon:Math.atan2(q[1],q[0])/D,lat:Math.atan2(q[2],Math.hypot(q[0],q[1]))/D};},
    head:()=>{const l=(b.lon-a.lon)*D;return Math.atan2(Math.sin(l)*Math.cos(b.lat*D),Math.cos(a.lat*D)*Math.sin(b.lat*D)-Math.sin(a.lat*D)*Math.cos(b.lat*D)*Math.cos(l))/D;}};
};
window.Earth=Earth;
})();
