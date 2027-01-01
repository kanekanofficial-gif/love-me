// WebGL2 adaptation of rose/bloom.py (CyberStalker-Python).
const vertex = `#version 300 es
precision highp float;
uniform float t, angle, elevation, scale, cy, opening, show, pulse, px;
in vec3 param;
in vec3 attr;
out vec3 col;
out vec2 uv;
out vec3 position;
out float face;
flat out float obj;
flat out float type;
const float pi=3.14159265;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float stem(float v){return .115*sin(v*4.7)-.135*v+.04*sin(t*.84)*v*v;}
vec3 petal(float u,float v,float id){
    float f=id/26.;
    float k=smoothstep(.04,.93,opening+.22*(.52-f));
    float l=1.-u*u;
    float w=sin(id*73.9);
    float h=cos(id*16.27);
    float a=id*2.399963+angle + u*(1.85-.92*f)*(.81+.19*v)
            +(.62-.41*f)*(v-1.) + .13*h;
    float rim=.48+.08*sin(f*4.)-.36*pow(f,2.4)+w*(.025+.055*f);
    rim-=u*u*(.13+.14*f)+.032*sin(3.*u+id);
    rim+=(.018*cos(7.*u+id*8.)+.009*sin(u*15.-id*2.))*(.15+f);
    float base=-.51+.16*(1.-f);
    float r0=.025+.97*pow(f,1.08);
    float r=r0*(.06+.94*pow(v,.69));
    r+=sin(v*pi)*(.033+.075*f);
    r+=v*(u*(.054+.042*f) + .05*w*f - u*u*(.035+.15*f));
    float curl=pow(v,5.)*k;
    r+=curl*(.05+.19*f)*(.55+.55*l);
    r+=.02*v*sin(u*5.+id*1.78)*f + .012*sin(t*2.+4.*u+id)*f*v*v*v;
    float y=mix(base,rim,v) + .065*f*sin(v*pi);
    y-=.085*f*curl*cos(3.2*u+id*2.2);
    y+=.04*curl*sin(6.6*u-id);
    float bud=(.045+.37*f)*sin(.2+2.25*v)+v*.072*f+u*.039*v;
    r=mix(bud,r,k);
    y=mix(-.51+v*(1.14-.21*f-.23*u*u),y,k);
    return vec3(r*sin(a),y,r*cos(a));
}
vec3 leaf(float u,float v,float id){
    float side=id==0.?1.:-1.;
    float start=id==0.?.598:.815;
    float len=id==0.?.82:.77;
    float wid= .195*pow(max(0.,sin(pi*pow(v,1.08))),1.04);
    wid*=1.+.035*sin(35.*pi*v);
    float d=u*wid;
    float tilt=id==0.?.44:.37;
    float x=stem(start)+side*(v*len-d*tilt);
    float y=-.2-1.6*start+v*tilt+.056*sin(1.7*pi*v)-.02*sin(3.*pi*v)+d*.74+.05*abs(u)*sin(v*pi);
    y+=.036*sin(t*1.9+id)*v*v;
    float z=-.08+d*(-1.+id*2.5)+.095*sin(v*4.);
    return vec3(x,y,z);
}
vec3 calc(float u,float v,float id,float kind){
    vec3 p;
    if(kind==0.){
        p=petal(u,v,id);
        p.yz=rot(elevation)*p.yz;
    }else if(kind==1.){
        float r=.019+.016*(1.-v)+.023*pow(1.-v,18.);
        p=vec3(stem(v)+sin(u*pi)*r,-.2-1.6*v,cos(u*pi)*r-.08);
    }else if(kind==2.){p=leaf(u,v,id);}
    else{
        float a=id*1.25663+angle*.6+u*.24*(1.-v);
        float r=.073+.37*v;
        p=vec3(r*sin(a),-.33+v*.105-.065*sin(pi*v)+.025*u*u,r*cos(a));
        p.yz=rot(elevation)*p.yz;
    }
    return p;
}
void main(){
    float u=param.x,v=param.y,id=param.z,kind=attr.x,mode=attr.y,s=attr.z;
    vec3 p=calc(u,v,id,kind);
    float f=id/26.;
    type=mode;obj=kind;
    uv=param.xy;
    float energy=1.;
    if(kind==0.){
        vec3 base=mix(vec3(.70,.001,.025),vec3(.36,.004,.58),smoothstep(.2,1.2,f+.18*sin(id*92.)+.12*u));
        base=mix(base,vec3(1.,.112,.12),.55*(1.-smoothstep(.0,.45,f)));
        col=mix(base,vec3(1.,.062,.195),.33*pow(v,4.));
        col*=.36+.73*v;
        if(mode>=1.5)col=mix(col,vec3(1.,.51,.45),.37);
        if(mode==3.)col=mix(col,vec3(1.,.8,.56),.60);
        energy*=.6+.4*v;
    }else{
        col=mix(vec3(.007,.15,.23),vec3(.011,.50,.23),v*.7+.25);
        if(mode>=1.5)col=vec3(.08,.61,.34);
        if(kind==1.)col*=.64;
        if(kind==3.)col*=.4;
    }
    face=1.;
    if(mode>0.){
        float a=s*829.;
        float b=fract(s*169.96);
        float sparkle=pow(.5+.5*sin(a+t*4.+p.y*6.),7.);
        float cur=pulse*exp(-16.*pow(abs(p.y-.05),2.));
        float scatter=(1.-show)*(.16+1.6*b);
        if(mode==1.){
            scatter+=.001+.01*pow(b,4.);
            energy*=.27+b*b*.62+sparkle*.64;
        }else if(mode==2.){
            scatter+=.0025+.014*pow(b,4.);
            energy*=.56+.86*b+sparkle*1.15;
        }else if(mode==3.){
            scatter+=.012+.033*b;
            energy*=.5+sparkle*4.5;
        }else{
            energy*=.29+.26*sparkle;
        }
        p+=scatter*vec3(sin(a+t*2.),cos(s*413.+t),sin(s*137.)) ;
        p.z+=mode==1.?.004:.008;
        float size=mode==1.?2.2+b*1.7:mode==2.?3.7+b*1.5:mode==3.?13.+sparkle*52.:2.35;
        gl_PointSize=max(1.,size*px*(.86+.25*scale/380.));
        col*=.70*energy*(1.+cur*1.2)*show;
    }
    position=p;
    float ratio=4.8/(4.8-p.z);
    vec2 scr=vec2(540.,cy)+scale*ratio*p.xy*vec2(1.,-1.);
    gl_Position=vec4(scr.x/540.-1.,1.-scr.y/960.,-.29*p.z,1.);
}
`;
const fragment = `#version 300 es
precision highp float;
in vec3 col;
in vec2 uv;
in vec3 position;
in float face;
flat in float obj;
flat in float type;
uniform float t, show,pulse;
out vec4 outColor;
void main(){
    float u=uv.x,v=uv.y;
    if(type==0.){
        vec3 N=normalize(cross(dFdx(position),dFdy(position)));
        float rim=1.-abs(N.z);
        vec3 L=normalize(vec3(-.72,.66,.42));
        float lit=.2+.8*abs(dot(N,L));
        float wave=sin(56.*u+2.*sin(4.5*u+6.*v)+1.4*sin(u*16.));
        float veins=pow(max(0.,wave),6.);
        float fold=.78+.22*sin(14.*u+v*4.+position.y*12.);
        float lip=smoothstep(.80,1.,v);
        float edge=max(smoothstep(.98,1.,abs(u)),smoothstep(.987,1.,v));
        float strength=(.064+.34*lit+.25*pow(rim,2.))*(.14+.86*v*v)*fold;
        strength+=.27*lip+.04*veins+.48*edge;
        vec3 color=col*strength;
        if(obj==0.){
            color+=vec3(.66,.016,.176)*pow(v,9.)*(.44+rim);
            color+=vec3(.18,.002,.058)*pow(rim,3.);
            color*=.36+.84*smoothstep(-.8,1.,position.z);
        }else if(obj==2.){
            float ribs=pow(max(0.,cos((v-.14*abs(u))*63.)),10.);
            color=col*(.065+.17*lit+.09*ribs+.09*rim+.29*edge+.36*exp(-65.*abs(u)))*(.4+.56*v);
        }else{
            color=col*(.05+.27*lit+.13*rim);
        }
        outColor=vec4(sqrt(max(color,vec3(0.)))*show*(1.+.27*pulse),1.);
    }else{
        vec2 d=abs(gl_PointCoord-.5)*2.;
        float r=dot(d,d);
        float br=max(0.,exp(-4.7*r)-.009);
        if(type==3.){
            br=.9*exp(-r*97.)+.08*exp(-5.*r)+.52*(exp(-67.*d.x-3.*d.y)+exp(-78.*d.y-4.*d.x));
        }
        outColor=vec4(col*br*1.35,1.);
    }
}
`;

function geometry() {
  const vertices = [], indices = [], points = [];
  // Petals, stem, leaves and sepals. One surface also drives the glitter.
  for (const [kind, count, nx, ny] of [[0,27,42,26],[1,1,16,64],[2,2,18,80],[3,5,12,20]]) {
    for (let id = 0; id < count; id++) {
      const base = vertices.length / 6;
      for (let y = 0; y <= ny; y++) {
        for (let x = 0; x <= nx; x++) {
          vertices.push(2*x/nx-1, y/ny, id, kind, 0, 0);
          if (x && y) {
            const n = base + y*(nx+1) + x;
            indices.push(n-nx-2,n-nx-1,n-1, n-1,n-nx-1,n);
          }
        }
      }
      const rand = Math.random;
      const dust = [850+id*40,1300,3600,240][kind];
      for (let i = 0; i < dust; i++) {
        points.push(rand()*2-1, rand()**0.75, id, kind, 1, rand());
      }
      if (kind === 0) {
        for (let i = 0; i < 360; i++) {
          points.push(rand()*2-1, 1-rand()**3*.035, id, kind, i < 7 ? 3 : 2, rand());
        }
      }
    }
  }
  return { data:new Float32Array(vertices.concat(points)), indices:new Uint16Array(indices),
    first:vertices.length/6, count:points.length/6 };
}

export function bloom(canvas) {
  const gl = canvas.getContext('webgl2', { alpha:true, antialias:true });
  if (!gl) throw new Error('WebGL2 unavailable');
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const mesh = geometry();
  for (const [target, data] of [[gl.ARRAY_BUFFER,mesh.data],[gl.ELEMENT_ARRAY_BUFFER,mesh.indices]]) {
    gl.bindBuffer(target,gl.createBuffer());
    gl.bufferData(target,data,gl.STATIC_DRAW);
  }
  for (const [name, offset] of [['param',0],['attr',12]]) {
    const loc = gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);
  }
  const uniforms = {};
  function set(name, value) {
    uniforms[name] ??= gl.getUniformLocation(program,name);
    gl.uniform1f(uniforms[name],value);
  }
  function resize() {
    const width = Math.min(innerWidth,innerHeight*.69);
    canvas.style.width = width+'px';
    canvas.style.height = width*16/9+'px';
    canvas.width = Math.min(1080,Math.round(width*devicePixelRatio));
    canvas.height = Math.round(canvas.width*16/9);
    gl.viewport(0,0,canvas.width,canvas.height);
    set('px',canvas.width/1080);
  }
  resize();
  window.addEventListener('resize',resize);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE,gl.ONE);
  let start = performance.now();
  canvas.addEventListener('click', () => { start = performance.now(); });
  function frame(now) {
    const t = Math.max(0,(now-start)/1000);
    const k = Math.min(1,t/3.8);
    set('t',t);
    set('angle',.46*t+.4*Math.sin(.69*t));
    set('elevation',.63+.14*Math.cos(.98*t));
    set('scale',338+15*Math.sin(t));
    set('cy',755);
    set('opening',k*k*(3-2*k));
    set('show',Math.min(1,t/.42));
    set('pulse',Math.exp(-(((t-.15)/.36)**2)));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.drawArrays(gl.POINTS,mesh.first,mesh.count);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
