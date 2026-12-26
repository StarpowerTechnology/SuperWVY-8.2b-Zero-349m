// ===== SUN: outline traced from the logo file, white face over an offset black backing =====
const trace=s=>s.split(' ').map(q=>q.split(',')).map(([x,y])=>[(x-240)/142,(256-y)/142]);
const FACE=trace('298,432 247,310 242,311 202,362 164,416 166,388 186,297 96,298 72,294 183,238 188,240 156,168 134,130 156,142 209,184 256,78 273,186 '
  +'368,139 296,235 344,272 406,326 309,306 298,306');
const EDGE=trace('302,442 292,435 283,414 284,434 270,417 235,328 176,413 159,428 160,398 143,416 140,406 166,315 116,310 52,298 92,274 170,241 120,139 130,138 130,124 170,146 195,166 220,113 '
  +'240,74 246,74 248,84 256,68 258,70 275,172 304,154 364,128 362,136 378,132 300,235 358,278 418,332 395,328 406,339 332,318 303,314');
const sides=P=>P.map((a,i)=>[a,P[(i+1)%P.length]]), inside=(P,x,y)=>sides(P).reduce((h,[[a,b],[c,d]])=>(b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a?!h:h,false);
const rim=(P,x,y)=>min(...sides(P).map(([[a,b],[c,d]])=>{const u=c-a, v=d-b, t=max(0,min(1,((x-a)*u+(y-b)*v)/(u*u+v*v))); return hypot(x-a-u*t,y-b-v*t);}));
function star(s=.045){const snow=[], ink=[], g=new THREE.Group(), W=wools('ffffff f6f1ff fffaf0'), K=wools('0b090c 141016');
  const eye=(x,y)=>min(hypot((x+.092)/.047,(y-.169)/.152),hypot((x-.115)/.047,(y-.165)/.15)), lift=(x,y)=>.16*Math.sqrt(1-(1-min(1,rim(FACE,x,y)/.36))**2);
  for(let j=0,y=-1.35;y<1.35;y+=s*.62,j++) for(let x=-1.4+j%2*s*.4;x<1.35;x+=s*.8){const w=inside(FACE,x,y), h=lift(x,y), a=Math.atan2(y,x)+.7*sin(x*3+y*2);
    if(w&&eye(x,y)>1) snow.push(item(V(x,y,h),V(lift(x-.05,y)-lift(x+.05,y),lift(x,y-.05)-lift(x,y+.05),.14).normalize(),V(cos(a),sin(a),0),[s*1.1,s*1.15,s],W()));
    if(inside(EDGE,x,y)&&rim(EDGE,x,y)>.02) ink.push(item(V(x,y,-.05),V(0,0,1),V(.5,1,0),[s,s*1.2,s],K()));}
  for(const [P,z] of [[FACE,-.01],[EDGE,-.03]]) for(const [[a,b],[c,d]] of sides(P)){const n=Math.ceil(hypot(c-a,d-b)/.03);
    for(let i=0;i<n;i++) ink.push(item(V(lerp(a,c,i/n),lerp(b,d,i/n),z),V(0,0,1),V(c-a,d-b,0),[.034,.045,.04],K()));}
  for(let x=-.15;x<.17;x+=.021) for(let y=0;y<.34;y+=.021) if(eye(x,y)<1.05) ink.push(item(V(x,y,lift(x,y)+.012),V(0,0,1),UP,[.03,.036,.03],K()));
  sew(snow,STITCH,{glow:.4},g); sew(ink,COARSE,{glow:.01},g); g.traverse(o=>{if(o.material) o.material.fog=false;}); return g;}
const sun=star(); sun.position.copy(SUN); sun.scale.setScalar(LOOK.size||7.5); scene.add(sun);

// ===== SKY: every stroke is the same size, sweeps itself on, dries, then is painted over =====
const HASH='float h(float n){return fract(sin(n)*43758.5453);}', sky=new THREE.Mesh(new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1,10,1)),
  new THREE.ShaderMaterial({side:2,alphaToCoverage:true,uniforms:{time,sun:{value:SUN.clone().normalize()},S:{value:LOOK.sky.map(c=>new THREE.Color(c))},L:{value:LOOK.band||[0,.12,.24,.42,.75]},G:{value:LOOK.halo.map(c=>new THREE.Color(c))},K:{value:LOOK.dabs.map(c=>new THREE.Color(c))},spread:{value:LOOK.spread||9}},vertexShader:`
  uniform float time,spread,L[5];uniform vec3 sun,S[5],G[2],K[2];varying vec2 v;varying vec3 c;varying float age,id;${HASH}
  void main(){id=float(gl_InstanceID);float T=time/26.+h(id*1.31),n=floor(T)*7.13+id;age=fract(T);v=vec2(position.x+.5,position.y*2.);
    float y=mix(-.12,1.,(id+h(n*2.17)*90.)/7590.),a=id*2.39996+h(n*3.71)*.25,j=h(n*5.3)-.5;vec3 d=vec3(cos(a)*sqrt(1.-y*y),y,sin(a)*sqrt(1.-y*y));
    float s=acos(clamp(dot(d,sun),-1.,1.)),halo=exp(-s*s*spread),orbit=exp(-s*s*5.),r=.35*sin(atan(d.z,d.x)*3.+y*5.)*(1.-orbit)+j*.4,x=position.x;
    vec3 flow=normalize(mix(cross(vec3(0,1,0),d),cross(sun,d)*4.,orbit));flow=flow*cos(r)+cross(d,flow)*sin(r);
    vec3 p=normalize(d+flow*x*.25+cross(d,flow)*(position.y*.05+.05*x*x*sign(j)));float e=clamp(y+j*.16,0.,1.);
    c=S[0];for(int i=1;i<5;i++)c=mix(c,S[i],smoothstep(L[i-1],L[i],e));
    c=mix(c,mix(G[0],G[1],h(n*9.1)),halo*.85)*(.86+.3*h(n*7.7));
    c=mix(c,h(n)>.5?K[0]:K[1],step(.88,h(n*4.9))*.4);
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p*90.,1.);gl_Position.z=(age*1.9-.95)*gl_Position.w;}`,fragmentShader:`
  varying vec2 v;varying vec3 c;varying float age,id;${HASH}
  float N(float x){float i=floor(x);return mix(h(i),h(i+1.),smoothstep(0.,1.,x-i));} float bristle(float y){return .6*N(y*13.+id*7.)+.4*N(y*34.+id*3.);}
  void main(){float b=bristle(v.y),ridge=bristle(v.y+.05)-bristle(v.y-.05),wet=min(age*16.,1.);
    float a=smoothstep(0.,.12,v.x-b*.1)*smoothstep(0.,.1,wet-v.x+.05-b*.14)*smoothstep(1.,.8,abs(v.y)+b*.18)*smoothstep(.1,.3,b+1.-v.x*.75);
    if(a<.1)discard;gl_FragColor=vec4(c*(1.+.37*ridge+.12*(b-.5)),a);}`}));
sky.geometry.instanceCount=7500; sky.frustumCulled=false; sky.renderOrder=-1; sky.onAfterRender=()=>gl.clearDepth(); scene.add(sky);

// ===== LIGHT AND LENS: low sun with shadows, then focus blur worked out from depth =====
const [kc,ki,kx,ky,kz]=LOOK.key, [fc,fi,fx,fy,fz]=LOOK.fill, key=new THREE.DirectionalLight(kc,ki), fill=new THREE.DirectionalLight(fc,fi), box=LOOK.shade||8; key.position.set(kx,ky,kz); fill.position.set(fx,fy,fz);
key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-.002; key.shadow.normalBias=.04*box/8; Object.assign(key.shadow.camera,{left:-box,right:box,top:box,bottom:-box*.8,far:hypot(kx,ky,kz)*3}); if(LOOK.aim){key.target.position.set(...LOOK.aim); key.position.add(key.target.position); scene.add(key.target);}
scene.add(key,fill,new THREE.HemisphereLight(...LOOK.hemi)); gl.shadowMap.enabled=true; gl.shadowMap.type=THREE.PCFSoftShadowMap; gl.toneMapping=THREE.NeutralToneMapping;
const NEAR=LOOK.near||.08, cam=new THREE.PerspectiveCamera(34,1,NEAR,220), RT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});
const U={C:{value:RT.texture},D:{value:RT.depthTexture},focus:{value:9},open:{value:.034},cap:{value:.013},R:{value:new THREE.Vector2()},K:{value:new THREE.Vector2()},M:{value:V()}}, lens=new THREE.Mesh(new THREE.PlaneGeometry(2,2),
  new THREE.ShaderMaterial({depthTest:false,uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
  uniform sampler2D C,D;uniform float focus,open,cap;uniform vec2 R,K;uniform vec3 M;varying vec2 u;float dist(vec2 p){return ${(220*NEAR).toFixed(4)}/(220.-texture2D(D,p).x*${(220-NEAR).toFixed(4)});}
  float blur(float z){return min(cap,open*abs(1./focus-1./z))*R.y;}
  void main(){float z=dist(u),me=blur(z),n=1.;vec3 c=texture2D(C,u).rgb;
    ${LOOK.blur?`if(texture2D(C,u).a<.5){vec2 v=clamp(.5*(M.xy+(u*2.-1.)*K*M.z)/(z*K),-.09,.09);  // things that travel smear along their path
      for(float i=1.;i<44.;i++){float a=i*2.39996;vec2 p=u+vec2(cos(a),sin(a))*sqrt(i/44.)*me/R+v*(fract(i*.618034)-.5);vec4 s=texture2D(C,p);float w=s.a<.5?1.:0.;c+=min(s.rgb,vec3(4.))*w;n+=w;}}
    else `:''}for(float i=1.;i<44.;i++){float r=sqrt(i/44.)*cap*R.y,a=i*2.39996;vec2 p=u+vec2(cos(a),sin(a))*r/R;float zs=dist(p),b=blur(zs);
      if(zs>z)b=min(b,me*1.5);c+=mix(c/n,min(texture2D(C,p).rgb,vec3(4.)),smoothstep(r-1.,r+1.,b));n++;}
    c/=n;gl_FragColor=vec4(mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12)*(1.-.35*dot(u-.5,u-.5)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`})); lens.frustumCulled=false; document.body.prepend(gl.domElement);

// ===== FILM: each shot is [second, camera x, y, z, look at, focus on, lens angle, rides with]; subjects are live, so it tracks them =====
const from=s=>s[7]?see[s[7]]():V();
const LOOP=SHOTS.at(-1)[0], BEAT=LOOK.beat||.5, shot=k=>{const i=SHOTS.findIndex(s=>s[0]>k), a=SHOTS[i-1], b=SHOTS[i], w=ease(k,a[0]+.8,b[0]-.4); return {a,b,w,p:V(...[1,2,3].map(j=>lerp(a[j],b[j],w))).add(from(a).lerp(from(b),w))};};
const me={pos:V(0,2,9),go:V(0,0,0),yaw:0,pitch:0,roll:0,fov:36,want:36,seen:36,stop:2.8,mix:0,auto:true,last:-1e9,shift:0,hover:-1e9,at:[0,0],far:0};
const keys={}, turn=new THREE.Euler(0,0,0,'YXZ'), Q=new THREE.Quaternion(), aim=new THREE.Matrix4(); let depth=5;
function film(t){const k=(t%LOOP+LOOP)%LOOP, {a,b,w,p}=shot(k), stride=min(1,p.distanceTo(shot(min(LOOP-.1,k+.2)).p)*3),
    hand=(f,o)=>sin(t*f+o)+.5*sin(t*f*2.3+o*2)+.25*sin(t*f*5.1+o*3);
  const dart=n=>{const u=t/1.6+n*.31, i=Math.floor(u), h=j=>sin(j*127.1+n*311.7); return lerp(h(i),h(i+1),ease(u-i,0,.15));};  // eyes hop, then rest
  const sway=LOOK.sway||1; cam.position.copy(p).add(V(.02*hand(1.1,0),.016*hand(1.4,2)+.035*stride*abs(sin(t*5.4)),.02*hand(1.7,4)).multiplyScalar(sway)); cam.fov=lerp(a[6],b[6],w);
  const look=see[a[4]]().lerp(see[b[4]](),w), sharp=n=>1/cam.position.distanceTo(see[n]()); let near=lerp(sharp(a[5]),sharp(b[5]),ease(k,b[0]-3.2,b[0]-1));
  for(const [at,n,far,stay] of GLANCES){const g=d=>ease(k,at+d,at+d+.75)*(1-ease(k,at+d+.75+stay,at+d+1.7+stay)); const w=far*g(0), D=cam.position.distanceTo(look); if(w>0) look.sub(cam.position).divideScalar(D).lerp(see[n]().sub(cam.position).normalize(),w).normalize().multiplyScalar(D).add(cam.position); near=lerp(near,sharp(n),g(.35));}
  const reach=.011*(LOOK.calm||1)*cam.position.distanceTo(look); look.add(V(reach*(dart(1)+hand(.7,1)*.6),reach*(.6*dart(2)+hand(.9,4)*.6),reach*dart(3)));
  Q.setFromRotationMatrix(aim.lookAt(cam.position,look,UP)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),.007*hand(.8,5))); return 1/near;}
const solid=p=>min(p.y-hill(p.x,p.z),...solids.map(f=>f(p)));
function autofocus(){const d=cam.getWorldDirection(V(0,0,0)), p=cam.position.clone(); let far=0;  // walk along the view until something solid is hit
  for(let i=0;i<60&&far<80;i++){const s=solid(p); if(s<.02) break; far+=s*.7; p.addScaledVector(d,s*.7);} return max(LOOK.nearest||.4,far);}
// hover to focus: one pixel of the depth picture, right under the pointer, is read back while the film or your own camera runs on
const probe=new THREE.WebGLRenderTarget(1,1), spotAt={value:new THREE.Vector2()}, look1=new THREE.Mesh(lens.geometry,new THREE.ShaderMaterial({depthTest:false,uniforms:{D:U.D,at:spotAt},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D D;uniform vec2 at;void main(){float v=${NEAR.toFixed(4)}*(220.-texture2D(D,at).x*${(220-NEAR).toFixed(4)})/${(220*NEAR).toFixed(4)};vec3 e=fract(v*vec3(1.,255.,65025.));gl_FragColor=vec4(e.xy-e.yz/255.,e.z,1.);}`})); look1.frustumCulled=false; 
function readDepth(){if(me.busy) return; me.busy=true; spotAt.value.set(me.at[0]/innerWidth,1-me.at[1]/innerHeight); gl.setRenderTarget(probe); gl.render(look1,cam); gl.setRenderTarget(null); const b=new Uint8Array(4);
  gl.readRenderTargetPixelsAsync(probe,0,0,1,1,b).then(()=>{const z=NEAR/max(1e-6,b[0]/255+b[1]/65025+b[2]/16581375); me.far=min(90,max(LOOK.nearest?LOOK.nearest*.6:.25,z)); me.busy=false;},()=>me.busy=false);}
function render(t,dt,now=performance.now()){time.value=t; act(t,dt); scene.updateMatrixWorld(); const on=(...n)=>n.some(k=>keys[k])?1:0;
  const push=V(on('d','arrowright')-on('a','arrowleft'),on('e',' ')-on('q','c'),on('s','arrowdown')-on('w','arrowup')); if(push.lengthSq()) wake();
  if(!me.auto&&now-me.last>3000){me.auto=true; let best=1e9; for(let k=t%BEAT;k<LOOP;k+=BEAT){const d=shot(k).p.distanceTo(me.pos); if(d<best){best=d; me.shift=k-t;}}}  // rejoin the film at its nearest shot
  let f=film(t+me.shift); me.mix=me.auto?max(0,me.mix-dt/3.5):1;
  if(me.mix>0){const m=ease(me.mix,0,1), free=new THREE.Quaternion().setFromEuler(turn.set(me.pitch,me.yaw,me.roll)); if(!me.auto) me.roll*=1-min(1,dt*3);
    me.go.lerp(push.applyQuaternion(free).multiplyScalar((on('shift')?7:3)*(LOOK.pace||1)),min(1,dt*6)); const next=me.pos.clone().addScaledVector(me.go,dt), gap=solid(next);
    if(next.length()<60&&(gap>(LOOK.gap||.3)||gap>solid(me.pos))) me.pos.copy(next); else me.go.set(0,0,0); me.fov+=(me.want-me.fov)*min(1,dt*10);
    cam.position.lerp(me.pos,m); Q.slerp(free,m); cam.fov=lerp(cam.fov,me.fov,m);}
  cam.quaternion.copy(Q); me.seen=cam.fov; const mm=12/Math.tan(cam.fov*PI/360); cam.fov=min(80,cam.fov*(1+(LOOK.tall||.9)*max(0,1-cam.aspect))); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const hovering=now-me.hover<3000, dragging=fingers.size>0; if(hovering&&me.far&&!dragging) f=me.far; else if(dragging) f=depth; else if(!me.auto) f=autofocus();
  depth=1/lerp(1/depth,1/f,min(1,dt*4)); U.focus.value=depth; const wide=2.8/me.stop;  // longer lens or wider aperture, softer background
  if(LOOK.blur){const k=Math.tan(cam.fov*PI/360); U.K.value.set(k*cam.aspect,k); U.M.value.set(-LOOK.blur*(LOOK.rush??1),0,0).transformDirection(cam.matrixWorldInverse).multiplyScalar(LOOK.blur*(LOOK.rush??1));}
  U.open.value=.034*(LOOK.open||1)*wide*max(1,mm/37); U.cap.value=min(.02,max(.006,.013*Math.sqrt(wide*max(1,mm/60)))); if(me.note) tip.textContent=`${round(mm)} mm   f/${me.stop.toFixed(me.stop<9.5?1:0)}`;
  gl.setRenderTarget(RT); gl.render(scene,cam); gl.setRenderTarget(null); gl.render(lens,cam); if(hovering&&!dragging) readDepth(); else if(!hovering) me.far=0;}

// ===== MOUSE, KEYS, TOUCH AND LOOP: three still seconds, or leaving the window, hands the camera back to the film =====
const cv=gl.domElement, tip=document.querySelector('p'), fingers=new Map(); let hide=setTimeout(()=>tip.style.opacity=0,8000);
if(matchMedia('(hover:hover)').matches) tip.textContent='Click and drag to look, hover to focus, WASD to move, Q and E for down and up, scroll to zoom, shift + scroll for aperture';
let press=[0,0,0]; const point=e=>{me.at=[e.clientX,e.clientY]; me.hover=performance.now();};
function wake(){if(me.auto){turn.setFromQuaternion(cam.quaternion); me.pos.copy(cam.position); me.go.set(0,0,0); Object.assign(me,{auto:false,mix:1,yaw:turn.y,pitch:turn.x,roll:turn.z,fov:me.seen,want:me.seen});} me.last=performance.now();}
const show=()=>{me.note=1; tip.style.opacity=1; clearTimeout(hide); hide=setTimeout(()=>tip.style.opacity=0,1500);}, zoom=k=>{wake(); me.want=min(70,max(4,me.want*k)); show();};
const iris=k=>{wake(); me.stop=min(22,max(1.2,me.stop*k)); show();}, release=()=>{for(const k in keys) keys[k]=0;};
// a Mac turns shift + scroll into a sideways scroll, and sends a trackpad pinch as ctrl + scroll
cv.addEventListener('wheel',e=>{e.preventDefault(); const unit=e.deltaMode?16:e.ctrlKey?8:1, side=abs(e.deltaX)>abs(e.deltaY);
  if(e.shiftKey) iris(Math.exp((side?e.deltaX:e.deltaY)*unit*.0015)); else if(!side) zoom(Math.exp(e.deltaY*unit*.0012));},{passive:false});
onkeydown=e=>{if(e.metaKey||e.ctrlKey||e.altKey) return release(); keys[e.key.toLowerCase()]=1; if(/^(Arrow| )/.test(e.key)) e.preventDefault();}; onkeyup=e=>keys[e.key.toLowerCase()]=0; onblur=release;
cv.onpointerdown=e=>{focus(); if(e.button) return; fingers.set(e.pointerId,[e.clientX,e.clientY]); cv.setPointerCapture(e.pointerId); press=[e.clientX,e.clientY,performance.now()];};
// a tap with a finger focuses where it landed
cv.onpointerup=cv.onpointercancel=e=>{fingers.delete(e.pointerId); const quick=performance.now()-press[2]<350&&hypot(e.clientX-press[0],e.clientY-press[1])<9; if(e.pointerType==='mouse'||quick) point(e);};
cv.onpointerleave=e=>{if(e.pointerType==='mouse') me.last=me.hover=-1e9;};
// only a drag turns the view; moving the mouse without a button just keeps the camera yours
cv.onpointermove=e=>{const old=fingers.get(e.pointerId), gap=()=>{const [a,b]=[...fingers.values()]; return hypot(a[0]-b[0],a[1]-b[1]);}, x=old?e.clientX-old[0]:e.movementX,
    y=old?e.clientY-old[1]:e.movementY, two=fingers.size>1, was=two&&gap(); if(!x&&!y) return;
  if(!old){if(e.pointerType==='mouse') point(e); if(!me.auto) me.last=performance.now(); return;} wake(); fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(two){zoom(was/max(1,gap())); me.pos.add(V(-x,y,0).multiplyScalar(.006*(LOOK.pace||1)).applyQuaternion(cam.quaternion));}
  else{const k=me.fov*(e.pointerType==='mouse'?.00008:.00012); me.yaw-=x*k; me.pitch=max(-1.4,min(1.4,me.pitch-y*k));}};
let dpr=min(devicePixelRatio,2), last=0, clock=0, slow=0;
onresize=()=>{gl.setPixelRatio(dpr); gl.setSize(innerWidth,innerHeight); gl.getDrawingBufferSize(U.R.value); RT.setSize(...U.R.value); cam.aspect=innerWidth/innerHeight;}; onresize();
gl.setAnimationLoop(now=>{const dt=min(.05,(now-last)/1000); last=now; clock+=dt; slow=dt>.03?slow+1:max(0,slow-1);
  if(slow>30){slow=0; if(dpr>1){dpr=max(1,dpr*.8); onresize();} else for(const m of thin) if(m.count>4000) m.count=floor(m.count*.8);} render(clock,dt);});
