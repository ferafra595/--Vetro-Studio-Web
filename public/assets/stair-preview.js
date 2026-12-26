/* Vetro Studio website: self-contained 3D demonstration. No external runtime. */
(function(root){
"use strict";
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1)),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const S={steps:12,tread:.28,rise:.18,width:1.00,span:3.36,height:2.16,panels:3};
const mats={
 concrete:{rgb:[.72,.75,.73],shine:9},top:{rgb:[.84,.85,.82],shine:12},
 edge:{rgb:[.23,.47,.44],shine:35},metal:{rgb:[.65,.71,.72],shine:52},
 darkMetal:{rgb:[.26,.34,.36],shine:27},glass:{rgb:[.34,.73,.68],alpha:.24,shine:70},
 grid:{rgb:[.65,.75,.72],alpha:.38,unlit:true},ground:{rgb:[.86,.91,.89],shine:1},
 shadow:{rgb:[.42,.57,.53],alpha:.11,unlit:true}
};
function mesh(){
 const opaque=[],transparent=[],lines=[];
 function tri(a,b,c,mat,group="opaque"){const n=norm(cross(sub(b,a),sub(c,a)));if(Math.hypot(...n)<.1)return;(group==="transparent"?transparent:opaque).push({p:[a,b,c],n,mat})}
 function quad(a,b,c,d,mat,group){tri(a,b,c,mat,group);tri(a,c,d,mat,group)}
 function box(x0,y0,z0,x1,y1,z1,mat="concrete"){
  const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[x0,y0,z1],f=[x1,y0,z1],g=[x1,y1,z1],h=[x0,y1,z1];
  quad(a,d,c,b,mat);quad(e,f,g,h,mat);quad(a,e,h,d,mat);quad(b,c,g,f,mat);quad(a,b,f,e,mat);quad(d,h,g,c,mat==="concrete"?"top":mat);
 }
 function polygonTriangles(points){
  const area=points.reduce((s,p,i)=>s+p[0]*points[(i+1)%points.length][1]-points[(i+1)%points.length][0]*p[1],0);
  let idx=points.map((_,i)=>i);if(area<0)idx.reverse();const result=[];
  const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const inside=(p,a,b,c)=>orient(a,b,p)>=-1e-8&&orient(b,c,p)>=-1e-8&&orient(c,a,p)>=-1e-8;
  while(idx.length>3){let ear=false;for(let i=0;i<idx.length;i++){const j=idx[(i+idx.length-1)%idx.length],k=idx[i],l=idx[(i+1)%idx.length];const a=points[j],b=points[k],c=points[l];if(orient(a,b,c)<1e-9)continue;if(idx.some(t=>t!==j&&t!==k&&t!==l&&inside(points[t],a,b,c)))continue;result.push([a,b,c]);idx.splice(i,1);ear=true;break}if(!ear)throw Error("Invalid stair outline")}
  result.push(idx.map(i=>points[i]));return result;
 }
 // Solid concrete ramp, uniform independent risers and treads. Sloped underside.
 const outline=[[0,0]];
 for(let i=0;i<S.steps;i++){outline.push([i*S.tread,(i+1)*S.rise],[(i+1)*S.tread,(i+1)*S.rise])}
 outline.push([S.span,S.height-.29],[.45,0]);
 const side=polygonTriangles(outline);
 // Face winding controls light. Near face faces +Z, back face -Z.
 for(const t of side){tri(...t.map(p=>[p[0],p[1],S.width]),"concrete");tri(...[...t].reverse().map(p=>[p[0],p[1],0]),"concrete")}
 // side polygon generated CCW for triangulation; its boundary is clockwise here.
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length];const isTread=Math.abs(a[1]-b[1])<1e-8&&b[0]>a[0]&&a[1]>0;
  quad([a[0],a[1],0],[a[0],a[1],S.width],[b[0],b[1],S.width],[b[0],b[1],0],isTread?"top":"concrete")}
 // Landing extensions locate the flight. Greater clarity than floating blocks.
 box(-.48,-.10,0,0,0,S.width);box(S.span,S.height-.29,0,S.span+.60,S.height,S.width);
 // Stainless cylindrical fixing, axis along Z.
 function cylinder(x,y,z0,z1,r,mat){
  const n=24;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;const p=[x+r*Math.cos(a),y+r*Math.sin(a)],q=[x+r*Math.cos(b),y+r*Math.sin(b)];
   quad([p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1],mat);
   tri([x,y,z1],[p[0],p[1],z1],[q[0],q[1],z1],mat);tri([x,y,z0],[q[0],q[1],z0],[p[0],p[1],z0],mat);
  }
 }
 const slope=S.rise/S.tread,zNear=1.064,zFar=1.048,glassHeight=1.18,bottom=-.10;
 const glassPanels=[];
 for(let j=0;j<S.panels;j++){
  const a=.055+j*1.10,b=j===2?S.span-.055:a+1.085;
  const ya=a*slope+bottom,yb=b*slope+bottom;
  const A=[a,ya,zNear],B=[b,yb,zNear],C=[b,yb+glassHeight,zNear],D=[a,ya+glassHeight,zNear];
  const a2=[a,ya,zFar],b2=[b,yb,zFar],c2=[b,yb+glassHeight,zFar],d2=[a,ya+glassHeight,zFar];
  quad(A,B,C,D,"glass","transparent"); // one surface avoids false opacity stacking
  quad(A,a2,b2,B,"edge");quad(B,b2,c2,C,"edge");quad(C,c2,d2,D,"edge");quad(D,d2,a2,A,"edge");
  // Polished metal standoffs seated in the monolithic side, through each glass panel.
  for(const x of [a+.24,b-.24]){const y=x*slope-.013;
   cylinder(x,y,1.001,1.045,.042,"metal");cylinder(x,y,1.042,1.083,.028,"darkMetal");cylinder(x,y,1.082,1.104,.045,"metal");cylinder(x,y,1.104,1.109,.031,"metal");
  }
  glassPanels.push({a,b,ya,yb,height:glassHeight,z:zNear});
 }
 // Soft grounding footprint; lines remain purely illustrative.
 
 quad([-.35,-.116,.02],[-.35,-.116,1.14],[S.span+.48,-.116,1.14],[S.span+.48,-.116,.02],"shadow","transparent");
 for(let i=-12;i<=20;i++){const v=i*.25;lines.push({p:[[v,-.113,-1.5],[v,-.113,2.4]],mat:"grid"});lines.push({p:[[-1.7,-.113,v],[4.8,-.113,v]],mat:"grid"})}
 return {opaque,transparent,lines,glassPanels,dimensions:{...S}};
}
function camera(state,w,h){
 const rad=Math.PI/180,yaw=state.yaw*rad,pitch=state.pitch*rad,T=[1.70,1.47,.50],d=8.05/state.zoom;
 const E=add(T,[-Math.sin(yaw)*Math.cos(pitch)*d,Math.sin(pitch)*d,Math.cos(yaw)*Math.cos(pitch)*d]);
 const forward=norm(sub(T,E)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
 const near=.08,far=40,f=1/Math.tan(36*rad/2),aspect=w/h;
 const view=[right[0],up[0],-forward[0],0,right[1],up[1],-forward[1],0,right[2],up[2],-forward[2],0,-dot(right,E),-dot(up,E),dot(forward,E),1];
 const projection=[f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0];
 function project(p){const v=sub(p,E),z=dot(v,forward);return [w/2+dot(v,right)*f*h/(2*z),h/2-dot(v,up)*f*h/(2*z),z]}
 return {E,forward,right,up,view,projection,project};
}
function material(name,finish){if(name!=="glass"&&name!=="edge")return mats[name];if(name==="edge")return finish==="smoke"?{...mats.edge,rgb:[.16,.27,.29]}:finish==="satin"?{...mats.edge,rgb:[.48,.66,.63]}:mats.edge;return finish==="smoke"?{...mats.glass,rgb:[.20,.31,.34],alpha:.45}:finish==="satin"?{...mats.glass,rgb:[.87,.95,.93],alpha:.74,shine:12}:mats.glass}
function createGL(canvas,geometry){
 let gl;try{gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true})}catch{return null}if(!gl)return null;
 const vs=`attribute vec3 aPos;attribute vec3 aNormal;uniform mat4 uView,uProjection;varying vec3 vNormal,vPos;void main(){vNormal=aNormal;vPos=aPos;gl_Position=uProjection*uView*vec4(aPos,1.0);}`;
 const fs=`precision mediump float;varying vec3 vNormal,vPos;uniform vec3 uColor,uEye;uniform float uAlpha,uShine,uUnlit;void main(){vec3 N=normalize(vNormal);if(!gl_FrontFacing)N=-N;vec3 L=normalize(vec3(-.5,1.0,1.2));vec3 V=normalize(uEye-vPos);float diffuse=max(dot(N,L),0.0);float spec=pow(max(dot(N,normalize(L+V)),0.0),max(1.0,uShine));vec3 color=uColor*(0.62+0.38*diffuse)+vec3(0.20*spec);if(uUnlit>.5)color=uColor;gl_FragColor=vec4(clamp(color,0.0,1.0),uAlpha);}`;
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("WebGL link failed")}catch{return null}
 gl.useProgram(program);const pos=gl.getAttribLocation(program,"aPos"),normal=gl.getAttribLocation(program,"aNormal"),u={};for(const name of ["View","Projection","Color","Eye","Alpha","Shine","Unlit"])u[name]=gl.getUniformLocation(program,"u"+name);
 function makeBuffer(faces,mode){const v=[];for(const t of faces)for(const p of t.p)v.push(...p,...(t.n||[0,1,0]));const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);return {buf:b,count:v.length/6,mat:faces[0].mat,mode}}
 function group(faces,mode){const map=new Map();for(const t of faces){if(!map.has(t.mat))map.set(t.mat,[]);map.get(t.mat).push(t)}return [...map.values()].map(g=>makeBuffer(g,mode))}
 const opaque=group(geometry.opaque,gl.TRIANGLES),trans=group(geometry.transparent,gl.TRIANGLES),grid=group(geometry.lines,gl.LINES);
 function draw(batch,finish){const m=material(batch.mat,finish);gl.bindBuffer(gl.ARRAY_BUFFER,batch.buf);gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(normal);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12);gl.uniform3fv(u.Color,m.rgb);gl.uniform1f(u.Alpha,m.alpha??1);gl.uniform1f(u.Shine,m.shine??1);gl.uniform1f(u.Unlit,m.unlit?1:0);gl.drawArrays(batch.mode,0,batch.count)}
 function render(state){const c=camera(state,canvas.width,canvas.height);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.91,.95,.935,1);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(program);gl.uniformMatrix4fv(u.View,false,new Float32Array(c.view));gl.uniformMatrix4fv(u.Projection,false,new Float32Array(c.projection));gl.uniform3fv(u.Eye,c.E);
  gl.disable(gl.BLEND);gl.depthMask(true);opaque.filter(b=>b.mat==="ground").forEach(b=>draw(b,state.finish));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);grid.forEach(b=>draw(b,state.finish));trans.filter(b=>b.mat==="shadow").forEach(b=>draw(b,state.finish));gl.depthMask(true);gl.disable(gl.BLEND);opaque.filter(b=>b.mat!=="ground").forEach(b=>draw(b,state.finish));gl.enable(gl.BLEND);gl.depthMask(false);trans.filter(b=>b.mat!=="shadow").forEach(b=>draw(b,state.finish));gl.depthMask(true);gl.disable(gl.BLEND);
 }
 return render;
}
function createCanvas(canvas,geometry){
 const c=canvas.getContext("2d");if(!c)return ()=>{};
 const L=norm([-.5,1,1.2]);function shade(t,finish){const m=material(t.mat,finish);const f=m.unlit?1:.64+.36*Math.abs(dot(t.n||[0,1,0],L));const rgb=m.rgb.map(v=>Math.round(clamp(v*f,0,1)*255));return `rgba(${rgb.join(",")},${m.alpha??1})`}
 return state=>{const W=canvas.width,H=canvas.height,cam=camera(state,W,H),bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#eef5f2");bg.addColorStop(1,"#dbe9e6");c.fillStyle=bg;c.fillRect(0,0,W,H);
  function polygon(t){const pts=t.p.map(cam.project);if(pts.some(p=>p[2]<.08))return;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=shade(t,state.finish);c.fill()}
  geometry.opaque.filter(t=>t.mat==="ground").forEach(polygon);
  for(const l of geometry.lines){const p=l.p.map(cam.project);if(p.some(x=>x[2]<.08))continue;c.strokeStyle="rgba(135,167,157,.22)";c.lineWidth=1;c.beginPath();c.moveTo(...p[0].slice(0,2));c.lineTo(...p[1].slice(0,2));c.stroke()}
  geometry.transparent.filter(t=>t.mat==="shadow").forEach(polygon);
  // Sort surface triangles by camera depth; fallback maintains true 3D geometry.
  [...geometry.opaque.filter(t=>t.mat!=="ground"),...geometry.transparent.filter(t=>t.mat!=="shadow")].filter(t=>t.mat==="glass"||dot(t.n,sub(cam.E,t.p[0]))>-.001).map(t=>({t,d:t.p.reduce((s,p)=>s+cam.project(p)[2],0)/3})).sort((a,b)=>b.d-a.d).forEach(({t})=>polygon(t));
 };
}
const geometry=mesh();
function create(canvas,options={}){
 const state={yaw:24,pitch:29,zoom:1,finish:"clear",...options};
 let render=createGL(canvas,geometry),renderer="webgl";if(!render){if(!canvas.getContext("2d")){const clone=canvas.cloneNode(true);canvas.replaceWith(clone);canvas=clone}render=createCanvas(canvas,geometry);renderer="canvas"}
 canvas.dataset.renderer=renderer;const draw=()=>render(state);draw();
 return {state,renderer,set(patch){Object.assign(state,patch);draw()},draw};
}
root.VetroStair={create,mesh,camera,dimensions:S};
})(typeof window!=="undefined"?window:globalThis);
