const glCanvas=document.getElementById("gl");
const fxCanvas=document.getElementById("fx");
const gl=glCanvas.getContext("webgl");

if(!gl){
alert("WebGL not supported on this device/browser");
}

/* ---------- RESIZE ---------- */

function resize(){
glCanvas.width=fxCanvas.width=innerWidth;
glCanvas.height=fxCanvas.height=innerHeight;
gl.viewport(0,0,innerWidth,innerHeight);
}
onresize=resize;resize();

/* ---------- SHADERS ---------- */

const vert=`
attribute vec2 p;
void main(){
gl_Position=vec4(p,0.0,1.0);
}`;

const frag=`
precision mediump float;

uniform vec2 r;
uniform float t;
uniform float audio;
uniform vec3 c1;
uniform vec3 c2;

void main(){
vec2 uv=gl_FragCoord.xy/r;

float v=
sin(uv.x*10.0+t)+
sin(uv.y*10.0+t)+
sin((uv.x+uv.y)*10.0+t);

v+=audio*2.0;

vec3 col=mix(c1,c2,v*0.5+0.5);

gl_FragColor=vec4(col,1.0);
}`;

/* ---------- COMPILE ---------- */

function S(type,src){
let s=gl.createShader(type);
gl.shaderSource(s,src);
gl.compileShader(s);

if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
console.error(gl.getShaderInfoLog(s));
}
return s;
}

const prog=gl.createProgram();
gl.attachShader(prog,S(gl.VERTEX_SHADER,vert));
gl.attachShader(prog,S(gl.FRAGMENT_SHADER,frag));
gl.linkProgram(prog);
gl.useProgram(prog);

/* ---------- QUAD ---------- */

const buf=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,buf);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([
-1,-1,1,-1,-1,1,1,1
]),gl.STATIC_DRAW);

const loc=gl.getAttribLocation(prog,"p");
gl.enableVertexAttribArray(loc);
gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);

/* ---------- UNIFORMS ---------- */

const Ures=gl.getUniformLocation(prog,"r");
const Utime=gl.getUniformLocation(prog,"t");
const Uaudio=gl.getUniformLocation(prog,"audio");
const Uc1=gl.getUniformLocation(prog,"c1");
const Uc2=gl.getUniformLocation(prog,"c2");

/* DEFAULT COLORS (IMPORTANT) */
gl.uniform3f(Uc1,0.2,0.6,1.0);
gl.uniform3f(Uc2,1.0,0.2,0.6);

/* ---------- STATE ---------- */

let time=0;
let audioLevel=0;

/* ---------- LOOP ---------- */

function draw(){

gl.uniform2f(Ures,innerWidth,innerHeight);
gl.uniform1f(Utime,time);
gl.uniform1f(Uaudio,audioLevel);

gl.drawArrays(gl.TRIANGLE_STRIP,0,4);

time+=0.02;
requestAnimationFrame(draw);
}
draw();
