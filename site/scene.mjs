// The custom glTF 2 reader is intentionally limited to the generated, indexed Mallow meshes.
const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
uniform vec4 body,local,spin,eye;
out vec3 N,C,P;
void main(){
 float s=sin(local.w),c=cos(local.w),b=sin(body.w),a=cos(body.w),y=sin(spin.x),x=cos(spin.x);
 mat3 z=mat3(c,s,0.,-s,c,0.,0.,0.,1.);
 mat3 r=mat3(a,b,0.,-b,a,0.,0.,0.,1.)*mat3(x,0.,-y,0.,1.,0.,y,0.,x);
 vec3 p=z*(pos*vec3(1.,eye.x,1.))+local.xyz;
 vec3 v=r*(p*vec3(spin.y,spin.z,1.));
 v.y+=v.z*(-.075);
 vec2 xy=body.xy+v.xy*body.z;
 gl_Position=vec4(xy*vec2(.125,.2),.5-(v.z+spin.w)*.16,1.);
 N=normalize(r*z*normal);C=color;P=p;
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 N,C,P;
uniform vec4 eye;
out vec4 outColor;
void main(){
 vec3 n=normalize(N);
 vec3 light=normalize(vec3(-.68,.84,.77));
 float key=max(dot(n,light),0.);
 float rim=pow(1.-abs(n.z),2.);
 vec3 base=C;
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43919.);
 if(eye.y>.5 && base.g>.76 && base.b<.81 && P.y>.33){
  float t=smoothstep(.47,1.24,P.y+.12*grain);
  base=mix(base,vec3(.97,.48,.095),t);
 }
 vec3 diffuse=base*(vec3(.92,.79,.84)+key*vec3(.19,.255,.23));
 float spec=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),45.);
 diffuse+=vec3(1.,.86,.73)*spec*.094;
 diffuse+=rim*(.18+key*.32)*vec3(1.,.82,.73);
 diffuse+=vec3(.08,.025,.095)*max(0.,n.x);
 // Wrap light at the sugar edges and darken the contact zones under feet and faces.
 if(eye.z<.5 && C.r>.92 && C.g>.8 && P.z>.25){
  vec3 nearFoot=vec3(abs(P.x)-.49,P.y+.84,P.z-.72);
  float ao=1.-smoothstep(.36,.53,length(nearFoot));
  diffuse-=vec3(.085,.115,.115)*ao;
  diffuse+=vec3(.09,.055,.03)*smoothstep(.68,1.0,abs(n.x));
 }
 diffuse-=max(0.,-n.y)*vec3(.095,.135,.11);
 if(eye.z>.5)diffuse=mix(C,diffuse,.44)+.09*spec;
 if(eye.w>.5)diffuse+=.023*(grain-.5);
 outColor=vec4(diffuse,1.);
}`;
function compile(gl,type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function load(gl,buffer){
 const u=new DataView(buffer),size=u.getUint32(12,true);
 if(u.getUint32(0,true)!==0x46546c67||u.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid GLB');
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size))),base=28+size;
 let shapes={};
 for(const m of g.meshes){
  const p=m.primitives[0],vao=gl.createVertexArray();gl.bindVertexArray(vao);
  function data(idx,target){
   const a=g.accessors[idx],v=g.bufferViews[a.bufferView];gl.bindBuffer(target,gl.createBuffer());
   gl.bufferData(target,new Uint8Array(buffer,base+v.byteOffset,v.byteLength),gl.STATIC_DRAW);return {...a,stride:v.byteStride||0}
  }
  for(let [i,k] of ['POSITION','NORMAL','COLOR_0'].entries()){
   const a=data(p.attributes[k],gl.ARRAY_BUFFER);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,a.componentType,!!a.normalized,a.stride,0)
  }
  const a=data(p.indices,gl.ELEMENT_ARRAY_BUFFER);shapes[m.name]=()=>{gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,a.count,a.componentType,0)}
 }
 return shapes
}
export async function mount(stage,mode,fps,signal,fail){
 const low=mode==='Performance',ultra=mode==='Ultra',canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{antialias:!low,alpha:true,powerPreference:ultra?'high-performance':'low-power'});
 if(!gl)throw Error('WebGL 2 unavailable');
 const on=(target,name,fn)=>target.addEventListener(name,fn,{signal});
 on(canvas,'webglcontextlost',e=>{e.preventDefault();if(!signal.aborted)fail()});
 if(signal.aborted)return;
 const plate=new Image();plate.src='art/island.webp';
 let step=0;const tick=()=>{if(!signal.aborted)stage.querySelector('progress').value=++step};
 const get=async url=>{let r=await fetch(url,{signal});if(!r.ok)throw Error('Asset unavailable');return r};
 const [bytes,cfg]=await Promise.all([get('models/mallow'+(low?'-lite':'')+'.glb').then(r=>r.arrayBuffer()).then(b=>{tick();return b}),get('animations/idle.json').then(r=>r.json()).then(b=>{tick();return b}),plate.decode().then(tick)]);
 if(signal.aborted)return;
 const program=gl.createProgram();gl.attachShader(program,compile(gl,gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl,gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader link failed');
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const shapes=load(gl,bytes),[body,local,spin,eye]=['body','local','spin','eye'].map(s=>gl.getUniformLocation(program,s));
 let active=true,last=0,t=0,frame,px=0,py=0,tx=0,ty=0,jump=[-9,-9],blink=[2,3.2],ratio=Math.min(devicePixelRatio||1,ultra?1.75:low?.78:1.2),slow=0;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 stage.append(canvas);
 const shadows=[...stage.querySelectorAll('.shadow')];
 function resize(){const w=Math.min(ultra?2600:low?930:1780,Math.round(stage.clientWidth*ratio));canvas.width=w;canvas.height=Math.round(w*.625);gl.viewport(0,0,w,canvas.height)}
 resize();const size=new ResizeObserver(resize);size.observe(stage);
 const {sin,cos,max,min,abs,PI}=Math;
 function piece(name,x=0,y=0,z=0,rz=0,sy=1,toasted=0,eyes=0){gl.uniform4f(local,x,y,z,rz);gl.uniform4f(eye,sy,toasted,eyes,ultra?1:0);shapes[name]()}
 function draw(){
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);px+=(tx-px)*.11;py+=(ty-py)*.11;stage.style.setProperty('--camX',px*-.45+'%');stage.style.setProperty('--camY',py*.45+'%');
  if(!low){
   gl.uniform4f(body,-.06+.09*sin(t*.29),2.99+.1*cos(t*.5),.29,.01);gl.uniform4f(spin,t*.16,1,1,-1.5);piece('islet');
   for(let i=0;i<2;i++){gl.uniform4f(body,(i?6.7:-.66)+.14*cos(t*.35),i?2.85+.085*sin(t):-.12+.12*sin(t*.53),i?.56:.38,.07);gl.uniform4f(spin,.2*sin(t*.35),1,1,-1.4);piece('cloud')}
  }
  // Keep the original animation timing off-canvas so the HTML pixel duo is the only visible mascot.
  for(let i=0;i<2;i++){
   const s=i?1:-1,phase=t*1.86+i*2.6,age=t-jump[i],u=min(1,age/cfg.duration),hop=sin(PI*u)**2;
   const flight=cfg.jump*hop+.115*sin(PI*2*u)**2,breath=cfg.breath*sin(phase);
   const squash=breath-.09*sin(4*PI*u)*(1-u)-.095*Math.exp(-((u-.88)**2)/.0025);
   const tilt=s*.078+cfg.tilt*sin(phase*.69)+px*.036+s*.16*hop;
   gl.uniform4f(body,20+1.146*s+px*.045,.58+flight+cfg.float*sin(phase)+s*-.032+squash,1.034,tilt);
   gl.uniform4f(spin,-s*.07+px*cfg.turn+.055*sin(phase*.67),1-squash*.54,1+squash,i*.023);
   shadows[i]?.style?.setProperty?.('transform','scale('+(1-flight*.36)+')');
   piece(i+'-body',0,0,0,0,1,1-i);
   piece(i+'-wave',1.045*s,-.16,.35,-s*(.79+cfg.wave*sin(phase*1.58)+.5*hop*sin(15*age)));
   if(i)piece('1-sakura',.691,.905,.934,.26+.12*sin(t*1.72));
   if(t-blink[i]>.13)blink[i]=t+cfg.blinkMin+Math.random()*cfg.blinkExtra;
   const open=max(.055,min(1,abs(t-blink[i])/.095));
   for(let a of [-1,1])piece(i+(a<0?'-eyeL':'-eyeR'),a*.411+px*.043,.314+py*.06,.937,0,open,0,1)
  }
 }
 function animate(ms){
  if(signal.aborted||!active||document.hidden)return;
  frame=requestAnimationFrame(animate);if(ms-last<1000/fps-1)return;
  const diff=ms-last;last=ms;t+=Math.min(.08,diff/1000);
  if(diff>60&&++slow>=36&&ratio>.7){ratio*=.88;resize();slow=0}
  draw()
 }
 const resume=()=>{cancelAnimationFrame(frame);if(active&&!document.hidden&&!reduce){last=performance.now();frame=requestAnimationFrame(animate)}};
 const io=new IntersectionObserver(([e])=>{active=e.isIntersecting;resume()});io.observe(stage);
 on(document,'visibilitychange',resume);on(window,'pointermove',e=>{if(!active||reduce)return;tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2});
 function celebrate(i){
  if(reduce)return;
  jump[i]=t;
  for(let k=0;k<(ultra?28:low?7:17);k++){
   const p=document.createElement('b'),a=k*2.4,l=35+Math.random()*105;
   p.className='burst';p.style.left=(i?79:65)+'%';p.style.top='44%';p.style.background=['#ffe37b','#ff98c7','#b8edff'][k%3];stage.append(p);
   p.animate([{}, {transform:'translate('+Math.cos(a)*l+'px,'+(-70+sin(a)*l)+'px) rotate(120deg)'},{transform:'translate('+cos(a)*l*1.35+'px,'+(cfg.gravity*.5+sin(a)*l)+'px) rotate(250deg)',opacity:0}],{duration:990,easing:'ease-out'}).onfinish=()=>p.remove()
  }
 }
 stage.querySelectorAll('.mascot').forEach((b,i)=>on(b,'click',()=>celebrate(i)));
 on(window,'mallowparty',()=>{celebrate(0);celebrate(1)});
 signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);io.disconnect();size.disconnect();canvas.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()},{once:true});
 draw();tick();stage.querySelector('.plate').src=plate.src;stage.classList.add('live');resume()
}
