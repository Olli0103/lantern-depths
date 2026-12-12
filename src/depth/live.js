// The same triangle stream is a WebGL mesh while walking and a BVH
// in the worker at rest. Unpack positions and colors once per scene change.
const common = `
precision highp float;
uniform vec3 eye,forward,rightAxis,upAxis,moon;
uniform int mode;
`;
const vertex = `#version 300 es
${common}
layout(location=0) in vec3 a;
layout(location=1) in vec4 surface;
uniform bool sky;
out vec3 point;

flat out vec4 paint;
void main(){
  paint=surface;

  if(sky){
    vec2 p=gl_VertexID==0?vec2(-1,-1):gl_VertexID==1?vec2(3,-1):vec2(-1,3);
    gl_Position=vec4(p,.99999,1.);
    point=eye+forward+p.x*rightAxis+p.y*upAxis;
  }else{
    point=a;
    vec3 d=point-eye;
    float z=dot(d,forward);
    gl_Position=vec4(dot(d,rightAxis)/dot(rightAxis,rightAxis),dot(d,upAxis)/dot(upAxis,upAxis),z*1.001-.08,z);
  }
}`;
const fragment = `#version 300 es
${common}
in vec3 point;

flat in vec4 paint;
uniform bool sky;
uniform int count;
uniform vec4 lights[12];
uniform vec3 colors[12];
out vec4 outColor;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fb(vec2 p){return noise(p)*.58+noise(p*2.15)*.29+noise(p*4.3)*.13;}
vec3 atmosphere(vec3 r){
 vec2 uv=r.xz/max(.01,r.y+.24);
 float cloud=fb(uv*vec2(2.5,5.)+vec2(0,4));
 float k=1./(.003+dot(r-moon,r-moon));
 vec3 c=mix(vec3(.28,.56,.76),vec3(.012,.04,.107),sat(r.y*1.65+.14));
 c=c*(.35+cloud*.95)+vec3(.61,.93,1.1)*(k*.01*(.36+cloud));
 if(k>202.)c=vec3(2.8,3.8,4.1)*(.75+fb(r.xy*65.));
 return c;
}
void main(){
 vec3 r=normalize(point-eye);
 float depth=length(point-eye);
 vec3 c=vec3(.004,.008,.016);
 if(sky){
   if(mode==0)c=atmosphere(r);
 }else{
   vec3 n=normalize(cross(dFdx(point),dFdy(point)));
   vec2 uv=point.xy+point.z*vec2(.62,.43);
   float a=fb(uv*2.6),grain=noise(uv*170.);
   int mat=int(paint.w);
   vec3 al=paint.rgb;
   if(mat==1||mat==2){
     vec2 st=mat==1?uv:vec2(point.y,point.x+point.z);
     al*=.32+fb(st*vec2(2.,93.)+vec2(0,noise(st*vec2(2,3))*3.))*.84+a*.42+grain*.22;
   }else if(mat==3||mat==7){
     float b=fb(uv*18.);
     al*=.14+a*.85+b*.62+grain*.32;
     n=normalize(n+(vec3(a,grain,b)-.5)*(mat==7?.024:.27));
   }else al*=.53+a*.75+grain*.24;
   vec3 ambient=mode==0?vec3(.17,.315,.47):mode==1?vec3(.172,.187,.22):vec3(.078,.121,.164);
   c=al*ambient*(.64+.31*n.y);
   if(mode==0)c+=al*vec3(.38,.57,.83)*max(dot(n,normalize(vec3(-.42,.78,.42))),0.);
   vec3 glow=vec3(0);
   for(int i=0;i<12;i++){
     if(i>=count)break;
     vec3 v=lights[i].xyz-point;
     float reach=lights[i].w;
     vec3 ray=lights[i].xyz-eye;
     float z=dot(r,ray);
     if(reach<7.&&z>0.&&z<depth+.32){
       float d=max(0.,dot(ray,ray)-z*z);
       glow+=colors[i]*(.006/(.024+d)+.005/(.3+d));
     }
     float d2=dot(v,v),t=sat(1.-d2/(reach*reach));
     if(t<=0.)continue;
     vec3 l=normalize(v);
     float spec=pow(max(0.,dot(n,normalize(l-r))),16.);
     c+=(al*max(0.,dot(n,l))+spec*(mat==6?.7:mat==7?.32:.03))*colors[i]*t*t/(.32+d2);
   }
   if(mat==4)c=al*4.;
   if(mat==7)c=mix(c,mode==0?atmosphere(reflect(r,n))*.44:vec3(.08,.14,.18),.32+.54*pow(1.+dot(n,r),2.));
   if(mode==0){
     float d=max(0.,depth-5.);
     float mist=(.48+1.12*sat(1.-point.y*.24))*(.58+.83*fb(vec2(point.x*.22+point.z*.12,point.y*.98)));
     float k=1.+d*(.01+.00083*d)*mist*.66;
     float halo=1./(.021+dot(r-moon,r-moon));
     c=mix(c,vec3(.084,.24,.37)*(.78+halo*.043),1.-1./(k*k));
   }else c=mix(c,vec3(.043,.096,.148),sat((depth-4.)*.045));
   c+=glow;
 }
 vec2 screen=vec2(dot(r,rightAxis)/dot(rightAxis,rightAxis),dot(r,upAxis)/dot(upAxis,upAxis))/dot(r,forward);
 c*=1.-.17*dot(screen,screen);
 outColor=vec4(sqrt(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.)),1.);
}`;

export function liveView(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  if (software) return null;
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u = (name) => gl.getUniformLocation(program, name);
  const mesh = gl.createVertexArray();
  gl.bindVertexArray(mesh);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.enable(gl.DEPTH_TEST);
  let current;
  return (model, view, params, aspect) => {
    if (gl.isContextLost()) return false;
    const w = Math.min(innerWidth < 700 ? 960 : 1504, Math.ceil(canvas.clientWidth * devicePixelRatio));
    const h = Math.round(w / aspect);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    if (current !== model.geo) {
      const geo = model.geo,
        buffer = new Float32Array((geo.length / 13) * 21);
      let offset = 0;
      for (let i = 0; i < geo.length; i += 13)
        for (let j = 0; j < 9; j += 3) {
          for (let k = 0; k < 3; k++) buffer[offset++] = geo[i + j + k];
          for (let k = 9; k < 13; k++) buffer[offset++] = geo[i + k];
        }
      gl.bufferData(gl.ARRAY_BUFFER, buffer, gl.STATIC_DRAW);
      current = model.geo;
    }
    const [mode, n, ...data] = params;
    gl.uniform1i(u('mode'), mode);
    gl.uniform1i(u('count'), n);
    gl.uniform3fv(u('moon'), data.slice(0, 3));
    for (let i = 0; i < n; i++) {
      const j = 3 + i * 7;
      gl.uniform4fv(u('lights[' + i + ']'), [...data.slice(j, j + 3), data[j + 6]]);
      gl.uniform3fv(u('colors[' + i + ']'), data.slice(j + 3, j + 6));
    }
    ['eye', 'forward', 'rightAxis', 'upAxis'].forEach((name, i) =>
      gl.uniform3fv(u(name), view.slice(i * 3, i * 3 + 3)),
    );
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    gl.uniform1i(u('sky'), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(mesh);
    gl.uniform1i(u('sky'), 0);
    gl.drawArrays(gl.TRIANGLES, 0, (model.geo.length / 13) * 3);
    return true;
  };
}
