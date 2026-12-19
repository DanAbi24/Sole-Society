const $=s=>document.querySelector(s);
const canvas=$('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
let angle=.45,tilt=.28,spin=false,drag,paint,activeTexture;
function shader(program,type,source){
 const unit=gl.createShader(type);
 gl.shaderSource(unit,source);gl.compileShader(unit);
 if(!gl.getShaderParameter(unit,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(unit));
 gl.attachShader(program,unit);
}
async function boot(){
 const response=await fetch('form.bin');
 if(!response.ok||!gl)throw Error('3D unavailable');
 const mesh=await response.arrayBuffer();
 const program=gl.createProgram();
 shader(program,gl.VERTEX_SHADER,`#version 300 es
 in vec3 position,normal;
 in vec2 uv;
 uniform vec2 view;
 out vec2 tex;
 out float lighting;
 vec3 rotate(vec3 p){
  float c=cos(view.x),s=sin(view.x);
  p.xz=mat2(c,-s,s,c)*p.xz;
  c=cos(view.y);s=sin(view.y);
  p.yz=mat2(c,s,-s,c)*p.yz;
  return p;
 }
 void main(){
  vec3 p=rotate(position);
  float fit=1.-.36*abs(sin(view.x)*sin(view.y));
  gl_Position=vec4(p.x*.82*fit,p.y*1.312*fit,-p.z*.6,1.);
  tex=uv;
  lighting=.77+.4*max(0.,dot(rotate(normal),normalize(vec3(-.35,.78,.48))));
 }`);
 shader(program,gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 tex;
 in float lighting;
 uniform sampler2D shoe;
 out vec4 color;
 void main(){color=vec4(texture(shoe,tex).rgb*lighting,1.);}`);
 gl.linkProgram(program);gl.useProgram(program);
 // Packed glTF attributes for 13,540 vertices, followed by the triangle indices.
 const vertices=13540;
 const attributes=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,attributes);
 gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(mesh,0,vertices*32),gl.STATIC_DRAW);
 for(const [key,count,offset] of [['normal',3,0],['position',3,12],['uv',2,24]]){
  const location=gl.getAttribLocation(program,key);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location,count,gl.FLOAT,false,0,offset*vertices);
 }
 const indices=new Uint32Array(mesh,vertices*32);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 gl.enable(gl.DEPTH_TEST);
 const view=gl.getUniformLocation(program,'view');
 canvas.width=1440;canvas.height=900;
 paint=()=>{
  if(!activeTexture)return;
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(view,angle,tilt);
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
 };
 texture();
}
function texture(){
 const source=selected;
 canvas.style.opacity=0;$('#poster').style.visibility='visible';
 if(!paint||!source.model)return;
 const image=new Image();
 image.onload=()=>{
  if(source!==selected)return;
  if(activeTexture)gl.deleteTexture(activeTexture);
  activeTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,activeTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.generateMipmap(gl.TEXTURE_2D);paint();
  canvas.style.opacity=1;$('#poster').style.visibility='hidden';
 };
 image.onerror=unavailable;
 image.src=source.id+'.webp';
}
function unavailable(){
 $('.controls').hidden=true;$('.controls').style.display='none';
 canvas.style.display='none';$('#poster').style.visibility='visible';
}
let lastTime=0;
function animate(time){
 if(!spin)return;
 angle+=Math.min(time-lastTime,50)*.001;lastTime=time;
 paint?.();requestAnimationFrame(animate);
}
function toggleSpin(value){
 if(spin===value)return;
 spin=value;$('#turn').textContent=spin?'Pause spin':'360° Spin';
 if(spin){lastTime=performance.now();requestAnimationFrame(animate)}
}
$('#turn').onclick=()=>toggleSpin(!spin);
$('#reset').onclick=()=>{toggleSpin(false);angle=.45;tilt=.28;paint?.()};
canvas.onpointerdown=e=>{toggleSpin(false);drag=e;canvas.setPointerCapture(e.pointerId)};
canvas.onlostpointercapture=()=>drag=null;
canvas.onpointermove=e=>{
 if(!drag)return;
 angle+=(e.clientX-drag.clientX)*.012;
 tilt=Math.max(-1.5,Math.min(1.5,tilt+(e.clientY-drag.clientY)*.01));
 drag=e;paint?.();
};
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();toggleSpin(false);
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowRight'?.16:-.16;
 else tilt+=e.key==='ArrowUp'?-.12:.12;
 paint?.();
};
