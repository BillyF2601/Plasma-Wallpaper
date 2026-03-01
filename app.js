const canvas=document.getElementById("gl");
const gl=canvas.getContext("webgl");

function resize(){
canvas.width=innerWidth;
canvas.height=innerHeight;
gl.viewport(0,0,canvas.width,canvas.height);
}
onresize=resize;
resize();

/* ---------- SHADERS ---------- */

const vert=`
attribute vec2 p;
void main(){
gl_Position=vec4(p,0.,1.);
}
`;

const frag=`
precision mediump float;

uniform vec2 r;
uniform float t;
uniform float speed;
uniform int palette;
uniform vec2 touch;

float plasma(vec2 uv){
float v=0.;
v+=sin(uv.x*10.+t);
v+=sin(uv.y*10.+t);
v+=sin((uv.x+uv.y)*10.+t);
return v;
}

vec3 pal(float v){
if(palette==0)return vec3(sin(v),sin(v+2.),sin(v+4.));
if(palette==1)return vec3(v,v*v,0.);
if(palette==2)return vec3(0.,v*.5,v);
return vec3(v);
}

void main(){
vec2 uv=gl_FragCoord.xy/r;

float d=distance(uv,touch);
float ripple=sin(d*40.-t*5.)/(d*20.+1.);

float v=plasma(uv+ ripple*.05);

vec3 col=pal(v*.5+.5);

gl_FragColor=vec4(col,1.);
}
`;

/* ---------- COMPILE ---------- */

function shader(type,src){
let s=gl.createShader(type);
gl.shaderSource(s,src);
gl.compileShader(s);
return s;
}

const prog=gl.createProgram();
gl.attachShader(prog,shader(gl.VERTEX_SHADER,vert));
gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));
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

const Utime=gl.getUniformLocation(prog,"t");
const Ures=gl.getUniformLocation(prog,"r");
const Upal=gl.getUniformLocation(prog,"palette");
const Uspeed=gl.getUniformLocation(prog,"speed");
const Utouch=gl.getUniformLocation(prog,"touch");

/* ---------- STATE ---------- */

let time=0;
let speed=1;
let palette=0;
let touch=[0.5,0.5];
let lowPower=false;

/* ---------- INPUT ---------- */

speed.oninput=e=>speed=e.target.value;
palette.onchange=e=>palette=e.target.value;
power.onchange=e=>lowPower=e.target.checked;

canvas.ontouchmove=e=>{
let t=e.touches[0];
touch=[t.clientX/canvas.width,1-t.clientY/canvas.height];
};

canvas.onmousemove=e=>{
touch=[e.clientX/canvas.width,1-e.clientY/canvas.height];
};

/* ---------- GYRO ---------- */

if(window.DeviceOrientationEvent){
window.addEventListener("deviceorientation",e=>{
touch=[e.gamma/90+.5,e.beta/180+.5];
});
}

/* ---------- CLOCK ---------- */

setInterval(()=>{
clock.textContent=new Date().toLocaleTimeString([],{
hour:"2-digit",
minute:"2-digit"
});
},1000);

/* ---------- EXPORT ---------- */

export.onclick=()=>{
let link=document.createElement("a");
link.download="plasma.png";
link.href=canvas.toDataURL();
link.click();
};

/* ---------- LOOP ---------- */

function draw(){
gl.uniform2f(Ures,canvas.width,canvas.height);
gl.uniform1f(Utime,time);
gl.uniform1i(Upal,palette);
gl.uniform1f(Uspeed,speed);
gl.uniform2f(Utouch,touch[0],touch[1]);

gl.drawArrays(gl.TRIANGLE_STRIP,0,4);

time+=0.016*speed;
requestAnimationFrame(draw);
}

draw();

/* ---------- LOW POWER ---------- */

setInterval(()=>{
if(lowPower){
time+=0.01;
}
},80);