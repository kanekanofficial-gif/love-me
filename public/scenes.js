// Parametric particle surfaces, lit in linear space and composited additively.
const TAU=Math.PI*2;
const {sin,cos,sqrt,pow}=Math;
const ids=['orbit','aurora','sakura','fireworks','ocean','prism'];
function geometry(scene){
  let seed=217; const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const data=[];
  function dot(x,y,z,type,hue,size,phase=rand(),param=0){
    data.push(x,y,z,type,hue,size,phase,param);
  }
  for(let i=0;i<4500;i++)dot((rand()-.5)*8,(rand()-.5)*9,-1-rand()*5,0,rand(),.35+pow(rand(),8)*4);
  if(scene==='orbit'){
    // A small pearl moon follows the ring plane.
    for(let i=0;i<4500;i++){
      const a=TAU*rand(),y=rand()*2-1,r=.104*sqrt(1-y*y);
      dot(r*cos(a),.104*y,r*sin(a),12,rand(),.9);
    }
    for(let i=0;i<49500;i++){
      const y=2*rand()-1,a=TAU*rand(),r=sqrt(1-y*y);
      const stripe=.5+.5*sin(y*34+2*sin(4*a+5*y)+.55*sin(11*a-17*y));
      dot(.70*r*cos(a),.70*y,.70*r*sin(a),1,stripe,.55+rand()*.65);
    }
    for(let i=0;i<57000;i++){
      const a=TAU*rand(),r=.91+.76*rand();
      if(r>1.31&&r<1.38||sin(r*115)*.22+rand()<.22)continue;
      dot(r*cos(a),.012*(rand()-.5),r*sin(a),2,(sin(r*64)+1)*.43+rand()*.14,.55+rand()*.9);
    }
  }else if(scene==='aurora'){
    for(let i=0;i<89000;i++){
      const x=(rand()-.5)*5,v=pow(rand(),1.7), band=i%3;
      dot(x,-.34+v*.93+band*.16,band*.42-.75,3,v,.65+rand()*1.3,band,v);
    }
    for(let i=0;i<17000;i++){
      const x=(rand()-.5)*5,z=rand()*1.5;
      const ridge=.22*sin(x*3+z*2)+.09*sin(11*x+z*6)+.035*cos(24*x);
      dot(x,-1.03+ridge-z*.45-rand()*.13,z,4,rand(),.9);
    }
  }else if(scene==='sakura'){
    function branch(x,y,z,len,a,b,depth){
      const dx=len*cos(a),dy=len*sin(a),dz=b*len;
      for(let i=0;i<Math.ceil(len*1300);i++){
        const v=rand(),th=rand()*TAU,r=(.002+depth*.003)*(1-v*.4);
        dot(x+dx*v+r*cos(th),y+dy*v+.033*sin(v*Math.PI)+r*sin(th),z+dz*v+r*sin(th),5,rand(),1);
      }
      x+=dx;y+=dy;z+=dz;
      if(depth>0){
        branch(x,y,z,len*(.64+.1*rand()),a-.55+.2*rand(),b*.4+rand()*.4-.2,depth-1);
        branch(x,y,z,len*(.63+.12*rand()),a+.63-.2*rand(),b*.4+rand()*.6-.3,depth-1);
      }
      if(depth<=2)for(let k=0;k<3;k++){
        const X=x+(rand()-.5)*.13,Y=y+(rand()-.5)*.12,Z=z+(rand()-.5)*.18,turn=rand()*TAU,S=.55+rand()*.7;
        for(let i=0;i<185;i++){
          const a=i%5*TAU/5+turn,v=rand(),u=(rand()-.5)*.058*sin(v*Math.PI*.89),r=v*.065;
          dot(X+S*(r*cos(a)-u*sin(a)),Y+S*(r*sin(a)+u*cos(a))*.8,Z+v*v*.034,6,v,1.05,turn);
        }
      }
    }
    branch(-1.32,-1.35,0,.92,1.13,.14,6);
    for(let i=0;i<850;i++)dot((rand()-.5)*3,(rand()-.5)*4,rand()-.3,7,rand(),1.4+rand()*3);
  }else if(scene==='fireworks'){
    for(let k=0;k<9;k++)for(let j=0;j<175;j++){
      const a=rand()*TAU,y=rand()*2-1,r=sqrt(1-y*y),speed=.48+.60*rand();
      for(let n=0;n<27;n++)dot(speed*r*cos(a),speed*y,speed*r*sin(a),8,k/9,.65+1.6*(1-n/27),k,n/27);
    }
  }else if(scene==='ocean'){
    for(let k=0;k<4;k++){
      for(let i=0;i<13500;i++){
        const a=rand()*TAU,u=rand()*1.62,r=.53*sin(u)*(1+.035*cos(a*14));
        dot(r*cos(a),.45*cos(u)+.025*cos(a*20)*pow(sin(u),8),r*sin(a),9,.5+.5*cos(a*14+u*2),1,k,u);
      }
      for(let j=0;j<66;j++){
        const a=rand()*TAU,r=.48*sqrt(rand()),len=.35+1.1*rand();
        for(let n=0;n<160;n++){const v=n/159;dot(r*cos(a),-v*len,r*sin(a),10,v,.68+rand()*.4,k,a);}
      }
    }
  }else{
    const points=[];
    for(const [r,y,offset] of [[.33,.84,.5],[.61,.39,0],[.57,-.25,.25],[.10,-.91,0]]){
      points.push(Array.from({length:7},(_,i)=>[r*cos((i+offset)*TAU/7),y,r*sin((i+offset)*TAU/7)]));
    }
    function facet(a,b,c,k){
      for(let i=0;i<1400;i++){
        let u=rand(),v=rand();if(i%4===0)v=rand()*.009;if(u+v>1){u=1-u;v=1-v;}
        const q=a.map((val,j)=>val+(b[j]-val)*u+(c[j]-val)*v);
        dot(...q,11,k, i%4===0?1.12:.64,k,Math.min(u,v,1-u-v));
      }
    }
    for(let j=0;j<7;j++){
      let m=(j+1)%7;
      for(let l=0;l<3;l++){const a=points[l],b=points[l+1];facet(a[j],a[m],b[j],j+l*.25);facet(a[m],b[m],b[j],j+.5+l*.25);}
      facet(points[0][j],points[0][m],[0,.94,0],j);
      facet(points[3][j],points[3][m],[0,-1.06,0],j+.5);
    }
  }
  return new Float32Array(data);
}
const vertex=`
attribute vec4 pos, material;
uniform vec2 viewport;
uniform float time, scale;
varying vec3 color;
varying float star;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=pos.xyz; float kind=pos.w,h=material.x,size=material.y,k=material.z,v=material.w,t=time;
 float light=1.;star=0.;
 if(kind<.5){
   p.x+=.10*sin(t*.17+k*5.);p.y+=.1*sin(t*.24+k*32.);
   light=.18+.55*pow(.5+.5*cos(t*1.35+k*325.),3.);
   color=mix(vec3(.35,.52,1.),vec3(1.,.72,.67),h);star=step(2.4,size);
 }else if(kind<2.5){
   p.xz=rot(t*(kind<1.5?.15:.07))*p.xz;
   p.yz=rot(.36+.09*sin(t*.27))*p.yz;p.xy=rot(.40)*p.xy;
   if(kind<1.5){color=mix(vec3(.29,.11,.44),vec3(1.,.65,.43),h);
   light=.065+.86*max(0.,dot(normalize(p),normalize(vec3(-.84,.64,.56))));}
   else{color=mix(vec3(.38,.47,.86),vec3(1.,.76,.52),h);
   light=(length(p.xy)<.69&&p.z<0.)?0.:.55;}
 }else if(kind<3.5){
   float a=sin(p.x*2.7+t*.48+k*2.);p.x+=v*.12*sin(k*2.+t*.42+p.x*4.);p.y+=a*.26+.13*sin(p.x*5.-t*.32+k)+v*.20*a;
   p.x+=v*v*.36*a;light=(.14+.72*pow(.5+.5*sin(p.x*58.+2.*a),2.))*(1.-v)*1.13;
   color=mix(mix(vec3(.12,1.,.54),vec3(.18,.57,1.),k*.45),vec3(.98,.35,.81),v);
 }else if(kind<4.5){color=vec3(.22,.37,.56);light=.20+h*.45;}
 else if(kind<7.5){
   if(kind<6.5){p.x+=.04*sin(p.y*2.+t*.75)*(p.y+1.5);p.xz=rot(.13*sin(t*.35))*p.xz;}
   if(kind<5.5){color=mix(vec3(.28,.11,.17),vec3(.79,.47,.34),h);light=.48;}
   else if(kind<6.5){color=mix(vec3(1.,.52,.14),mix(vec3(.94,.22,.46),vec3(1.,.80,.84),h),smoothstep(.0,.24,h));light=.36+.19*sin(k+t*.6);}
   else{p.y=mod(p.y-t*(.10+k*.09)+2.,4.)-2.;p.x+=.32*sin(p.y*2.+t*.6+k*19.);size*=.25+.75*abs(cos(t*1.5+k*31.));color=vec3(1.,.51,.71);light=.8;}
 }else if(kind<8.5){
   float age=mod(t+k*.78,6.8);float flight=max(0.,age-.92-v*.34);
   vec3 center=vec3(.83*sin(k*17.+.4),.15+.53*cos(k*8.46),-.4+.3*sin(k));
   center.x*=.70;p=center+p*(1.-exp(-2.2*flight))*.75;p.y-=.18*flight*flight;
   light=1.65*exp(-flight*.56)*(1.-v)*step(.92,age)*(1.-smoothstep(2.4,3.6,age));
   if(age<.92){p=center;p.y-=(1.-age/.92)*(1.-age/.92)*2.+v*.17;light=0.;if(pos.x>.65&&pos.y>.15)light=.25*(1.-v);}
   color=mix(.56+.44*cos(6.283*(h+vec3(.10,.43,.69))),vec3(1.,.83,.45),.65*pow(v,2.)); light*=.66+.6*pow(.5+.5*cos(t*11.+pos.x*44.),4.);star=step(.96,1.-v);
 }else if(kind<10.5){
   float beat=t*1.9+k*2.7,amp=sin(beat),s=k<.5?1.12:.44+k*.035;
   p.xz*=1.+.085*amp;p.y*=1.-.10*amp;
   if(kind>9.5){p.x+=(-p.y)*.105*sin(p.y*7.+beat+v);p.z+=(-p.y)*.10*cos(p.y*6.+beat+v);}
   p.yz=rot(.23)*p.yz;p.xy=rot(.19*sin(beat*.27))*p.xy;
   p*=s;p+=vec3(k<.5?0.:.94*cos(k*2.6),k<.5?.36:1.04*sin(k*4.),-k*.26);
   p.y+=.11*sin(beat*.62);color=mix(vec3(.12,.99,.96),vec3(.98,.35,.91),k/3.);
   color+=vec3(.24,.25,.19)*pow(.5+.5*cos(p.y*18.-beat*2.+k),8.);light=kind<9.5?.16+.42*pow(h,8.)+.23*pow(v/1.62,8.):.52*(1.-.6*h);
 }else if(kind>11.5){
   vec3 normal=normalize(p);
   p+=vec3(1.47*cos(t*.46),.78*sin(t*.46),.65*sin(t*.46));
   p*=.68;color=mix(vec3(.58,.65,.95),vec3(1.,.88,.75),h);
   light=.11+.7*max(0.,dot(normal,normalize(vec3(-.6,.7,.5))));
 }else{
   float a=t*.38;p.xz=rot(a)*p.xz;p.yz=rot(.24*sin(t*.37))*p.yz;p.xy=rot(.14)*p.xy;
   float flare=pow(max(0.,cos(a+k*.90)),16.);
   color=mix(vec3(.14,.83,1.),vec3(.95,.22,.93),.5+.5*cos(k*.86+a));
   color=mix(color,vec3(1.,.86,.52),flare*.63); light=(.33+.79*flare+.40*(1.-smoothstep(.0,.015,v)))*(.6+.4*p.z);
   p.y+=.08*sin(t*.8);
 }
 if(kind>.5){
   float reveal=smoothstep(.0,1.65,t+.08);
   p+=pow(1.-reveal,2.)*.55*vec3(sin(k*247.+h*31.),cos(h*63.+p.y),sin(p.x*81.));
   light*=.12+.88*reveal;
 }
 if(kind>.5 && kind<2.5)p*=.68;
 float depth=3.9/(3.9-p.z);
 gl_Position=vec4(p.xy*depth*scale/viewport,0.,1.);
 gl_PointSize=clamp(size*depth*scale/148.,1.,30.);
 color*=.82*light*(.74+.26*pow(.5+.5*cos(t*2.+pos.x*43.+pos.z*69.),3.));
}`;
const fragment=`precision mediump float;
varying vec3 color;varying float star;
void main(){vec2 d=abs(gl_PointCoord-.5)*2.;float r=dot(d,d);
float f=1.32*exp(-2.2*r)+star*.52*(exp(-10.*d.x-2.*d.y)+exp(-10.*d.y-2.*d.x));
gl_FragColor=vec4(color*f,1.);}`;
export function run(canvas,name){
 if(name==='kiss')return rabbitKiss(canvas);
 const index=ids.indexOf(name);
 if(index<0)return;
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});
 if(!gl){const replacement=document.createElement('canvas');canvas.replaceWith(replacement);return fallbackRun(replacement,name);}
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const data=geometry(name),buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(const [attr,offset] of [['pos',0],['material',16]]){
   const loc=gl.getAttribLocation(program,attr);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,32,offset);
 }
 const loc=k=>gl.getUniformLocation(program,k),time=loc('time'),vp=loc('viewport'),scale=loc('scale');
 const haze=document.createElement('canvas');haze.style.cssText='position:fixed;inset:0;pointer-events:none;mix-blend-mode:screen;filter:blur(8px);opacity:.64';
 canvas.after(haze);const glow=haze.getContext('2d');
 function fit(){const d=Math.min(devicePixelRatio,2,Math.sqrt(2300000/(innerWidth*innerHeight)));
 canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);haze.width=Math.max(1,canvas.width>>2);haze.height=Math.max(1,canvas.height>>2);
 gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(vp,canvas.width,canvas.height);
 gl.uniform1f(scale,Math.min(canvas.width*.86,canvas.height*.52));}
 fit();window.addEventListener('resize',fit);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(.018,.012,.044,1);
 let start=performance.now();canvas.onclick=()=>{start=performance.now();};
 function draw(now){gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(time,Math.max(0,now-start)/1000);
 gl.drawArrays(gl.POINTS,0,data.length/8);glow.drawImage(canvas,0,0,haze.width,haze.height);requestAnimationFrame(draw);}
 requestAnimationFrame(draw);
}
function fallbackRun(canvas,name){
const {sin,cos,PI,abs,pow} = Math;
const tau=2*PI;
const rand=i=>Math.abs(sin(i*239.57+1)*43871.37)%1;

function renderFallback(canvas, name) {
  const c=canvas.getContext('2d',{alpha:false});
  let w,h,scale;
  function fit(){
    const d=Math.min(devicePixelRatio,2,Math.sqrt(2300000/(innerWidth*innerHeight)));
    canvas.width=innerWidth*d;
    canvas.height=innerHeight*d;
    scale=Math.min(canvas.width,canvas.height*.8)/400;
    w=canvas.width/scale;
    h=canvas.height/scale;
  }
  fit();
  window.addEventListener('resize',fit);
  const gradient=(g,colors)=>{
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  };
  const vertical=(y,z,...colors)=>gradient(c.createLinearGradient(0,y,0,z),colors);
  function disc(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function line(color,width,...points){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function sky(t,color){
    c.fillStyle='#06071b';c.fillRect(-w/2,-h/2,w,h);
    glow(-55,-79,Math.max(h,w)*.68,color);
    for(let i=0;i<295;i++){
      const x=w*(rand(i)-.5), y=h*((rand(i+412)+t*.003)%1-.5);
      const a=.56+.4*sin(i*7+t*(.4+rand(i)));
      c.globalAlpha=a;disc(x,y,.23+rand(i+10)**4,'#e5faff');
      if(i%18===0){
        glow(x,y,11,'#9bceff66');
        line('#f4faff',.5,[x-3,y],[x+3,y]);line('#fff',.5,[x,y-5],[x,y+5]);
      }
    }
    c.globalAlpha=1;
  }
  function orbit(t){
    sky(t,'#593580');
    c.save();c.translate(0,8*sin(t));c.rotate(-.34+.05*sin(.45*t));
    glow(0,0,145,'#b771ffbb');
    for(let pass=0;pass<2;pass++){
      if(pass){
        const g=gradient(c.createRadialGradient(-43,-45,1,0,0,91),['#fff2c2','#f798aa','#bb508a','#3b195c','#150d30']);
        disc(0,0,90,g);
        c.save();c.clip();
        for(let i=0;i<55;i++){
          const y=i*3.5-95;
          line(i%3?'#ffc9a82a':'#5e196c44',.6+rand(i)*4,...Array.from({length:42},(_,j)=>[j*5-100,y+8*cos(j*.06-1.2)+2*sin(j*.17+t+i*.2)]));
        }
        c.restore();
      }
      for(let j=0;j<68;j++){
        const r=112+j+(j>38?6:0);
        c.beginPath();c.ellipse(0,0,r,r*.236,0,pass?0:PI,pass?PI:tau);
        c.strokeStyle=j%4?'#ffe9d990':'#988ae474'; c.lineWidth=.2+rand(j)*.8;c.stroke();
      }
      for(let j=0;j<240;j++){
        const a=t*(.35+rand(j)*.2)+j*2.4,r=113+rand(j+1)*71;
        if((sin(a)>0)===Boolean(pass)) disc(r*cos(a),r*.236*sin(a),rand(j)*1.3,'#fff6ee');
      }
    }
    c.restore();
    const x=146*cos(t*.38),y=149*sin(t*.38);
    glow(x,y,23,'#afefff88');disc(x,y,7,'#e3faff');
  }
  function aurora(t){
    sky(t,'#143e60');
    for(let j=0;j<3;j++){
      const g=vertical(-285,0,'#00000000',j===1?'#df7cff55':'#5eedff39',j===1?'#a493fe88':'#52ffcd9a');
      for(let x=-w/2;x<w/2;x+=2){
        const y=-50+j*50+39*sin(x*.016+t*.51+j)+19*cos(.026*x-t*.65)+10*sin(x*.036+t);
        c.save();c.translate(x,y);c.transform(1,0,-.24+.17*cos(t+x*.01),1,0,0);
        c.globalAlpha=.48+.3*sin(x*.045+t+j)+rand(x)*.21;
        c.fillStyle=g;c.fillRect(0,-285,2.4,285);c.restore();
      }
    }
    const base=h*.23;
    for(let j=0;j<3;j++){
      const pts=[];
      for(let x=-w/2;x<=w/2+3;x+=3){
        pts.push([x,base-38+j*33+30*sin(x*.028+j*4)+13*sin(x*.062+j)+rand(x+j)*8]);
      }
      line('#90dbf6',1,...pts);c.lineTo(w/2,h/2);c.lineTo(-w/2,h/2);
      c.fillStyle=['#243558','#12213e','#080c20'][j];c.fill();
    }
  }
  function sakura(t){
    sky(t,'#762658');
    glow(60,-169,146,'#ffb0ca88');disc(60,-169,61,'#ffe9db');
    function branch(x,y,len,a,n,seed){
      const X=x+len*cos(a),Y=y+len*sin(a);
      line('#260e26',n*n*.42,[x,y],[X,Y]);
      if(n>1){
        branch(X,Y,len*.75,a-.43+rand(seed)*.35,n-1,seed*2);
        branch(X,Y,len*.68,a+.16+rand(seed+4)*.51,n-1,seed*2+1);
      }
      if(n<4) for(let k=0;k<5;k++){
        c.save();c.translate(X+rand(seed+k)*36-18,Y+rand(seed-k)*30-15);
        c.rotate(seed+k+.14*sin(t+seed));c.scale(.54+rand(k),.54+rand(k));
        for(let j=0;j<5;j++){
          c.rotate(tau/5);c.fillStyle=j%2?'#ffb2cd':'#fff0ef';
          c.beginPath();c.ellipse(0,4,2.7,4.6,0,0,tau);c.fill();
        }
        disc(0,0,2,'#d4406c');c.restore();
      }
    }
    branch(-214,110,110,-1,6,9);
    branch(216,86,85,-2.14,5,21);
    for(let i=0;i<78;i++){
      const f=rand(i+1),y=((rand(i)+t*(.03+.067*f))%1-.5)*(h+28);
      c.save();c.translate(w*(rand(i+6)-.5)+38*sin(i+t*.8+y*.008),y);
      c.rotate(t+i);c.fillStyle=i%3?'#ffabc9':'#ffe6ea';c.beginPath();
      c.ellipse(0,0,2+6*f,1+3*f*abs(cos(t*2+i)),0,0,tau);c.fill();c.restore();
    }
  }
  function fireworks(t){
    sky(t,'#381742');
    const horizon=h*.23;
    for(let j=0;j<4;j++){
      const time=t+j*.77+1,age=time%3.08,k=Math.floor(time/3.08)*4+j;
      const x=((j%3-1)*.23+(rand(k)-.5)*.16)*w,y=34-rand(k+7)*h*.29;
      const color=['#f483ff','#64f7ff','#ffbf6a','#ff6799'][k%4];
      if(age<.8){
        const Y=y+(horizon-y)*(1-age/.8)**2;
        line(color,1,[x,Y],[x,Y+19]);glow(x,Y,12,'#ffcc99');continue;
      }
      const u=age-.8;
      c.globalAlpha=Math.max(0,1-(u/2.28)**2);
      glow(x,y,123,color+'66');
      for(let i=0;i<116;i++){
        const a=i*2.4,r=48+rand(i+k)*76;
        const pos=v=>[x+cos(a)*r*(1-Math.exp(-1.6*v)),y+sin(a)*r*(1-Math.exp(-1.6*v))+26*v*v];
        const p=pos(u);
        line(color,1.2,pos(Math.max(0,u-.16)),p);disc(...p,1.45,'#fff7dd');
        if(i%4===0)glow(...p,6,color+'88');
      }
      for(let i=0;i<55;i++){
        const dy=rand(i+j)*(h/2-horizon);
        const dx=x+sin(i*18+t*4)*(10+dy*.35);
        line(color+'99',1,[dx,horizon+dy],[dx+rand(i)*18,horizon+dy]);
      }
      c.globalAlpha=1;
    }
    c.fillStyle='#070921';c.fillRect(-w/2,horizon-12,w,13);
    for(let i=0;i<160;i++)disc((rand(i)-.5)*w,horizon-rand(i+3)*11,.65,'#ffeeaf');
  }
  function ocean(t){
    sky(t,'#075e76');
    for(let i=0;i<3;i++){
      c.save();const p=t*1.75+i*3;
      c.translate([104,-113,0][i]+sin(p*.35)*18,[60,-154,-34][i]+15*cos(p*.64)+7*sin(p));
      c.rotate(.18*sin(p*.4));c.scale([.48,.41,1][i],[.48,.41,1][i]);
      const color=['#90baff','#fa88df','#65ffef'][i];
      glow(0,-12,128,color+'55');
      for(let j=-10;j<=10;j++){
        const pts=[];
        for(let n=0;n<54;n++) pts.push([j*5+(.7+n*.36)*sin(n*.17-p+j*.72)+n*.37*cos(n*.12-t),n*(2.2+rand(j+19)*1.65)]);
        line(color+(j%3?'88':'dd'),j%3?.8:2,...pts);
      }
      const r=72+9*sin(p);
      c.beginPath();c.ellipse(0,0,r,72-8*sin(p),0,PI,tau);
      for(let j=0;j<=60;j++) c.lineTo(r-j*r/30,5*sin(j*.83+p));
      c.fillStyle=vertical(-83,6,'#ebffff',color+'bd',color+'26',color+'ce');c.fill();
      c.strokeStyle=color;c.lineWidth=1.6;c.stroke();
      for(let i=0;i<92;i++){
        const a=i*2.4,d=Math.sqrt(rand(i))*.96;
        disc(r*d*cos(a),-abs((72-8*sin(p))*d*sin(a)),rand(i+11)*1.4,'#eaffff');
      }
      c.restore();
    }
  }
  function prism(t){
    sky(t,'#47236d');glow(0,0,192,'#878aff66');
    const faces=[];
    const vertex=(x,y,z)=>{
      const a=.35*sin(t*.72),Y=y*cos(a)-z*sin(a),Z=z*cos(a)+y*sin(a);
      return [x*510/(510-Z),Y*510/(510-Z)+9*sin(t*1.2),Z];
    };
    const point=(i,r,y)=>vertex(cos(i*tau/8+t*.56)*r,y,sin(i*tau/8+t*.56)*r);
    for(let i=0;i<8;i++){
      const a=point(i,108,-34),b=point(i+1,108,-34),d=point(i+.5,59,-91);
      faces.push([a,b,vertex(0,148,0)],[a,b,d],[a,d,point(i-.5,59,-91)],[d,point(i-.5,59,-91),vertex(0,-107,0)]);
    }
    const depth=f=>f[0][2]+f[1][2]+f[2][2];
    for(const face of faces.sort((a,b)=>depth(a)-depth(b))){
      const [x,y,z]=face[0],hue=205+58*sin(.02*x+t)+32*cos(z);
      c.beginPath();for(const [X,Y] of face)c.lineTo(X,Y);c.closePath();
      c.fillStyle=gradient(c.createLinearGradient(x,y,face[1][0],face[1][1]),['hsla('+hue+',95%,74%,.84)','#ac8fff63','#9afaffda']);
      c.fill();c.strokeStyle='#edffffcc';c.lineWidth=.9;c.stroke();
    }
    for(let i=0;i<8;i++){
      const [x,y,z]=point(i,108,-34);
      if(z>0)glow(x,y,4+30*pow(.5+.5*cos(t*3+i),9),'#ffffff');
    }
  }
  const draw={orbit,aurora,sakura,fireworks,ocean,prism}[name];
  let start=performance.now();
  canvas.addEventListener('click',()=>{start=performance.now();});
  function render(now){
    c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
    draw(Math.max(0,now-start)/1000);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}
return renderFallback(canvas,name);}

// A hand-drawn moon rabbit. All articulation uses the same repeating gesture clock.
function rabbitKiss(canvas){
 const ctx=canvas.getContext('2d'),tau=Math.PI*2;
 let start=performance.now();
 const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 function oval(x,y,rx,ry,angle,fill){
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fillStyle=fill;ctx.fill();
 }
 function silk(x,y,r,colors){
   const g=ctx.createRadialGradient(x-r*.28,y-r*.31,0,x,y,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 function stroke(path,color,width){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke(new Path2D(path));
 }
 function heart(x,y,s,a){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
   ctx.shadowBlur=14;ctx.shadowColor='#ff76af';ctx.fillStyle=silk(0,0,20,['#fff0ee','#ff7ba7','#d82d79']);
   ctx.fill(new Path2D('M0 14 C-28 -4 -13 -24 0 -11 C14 -25 28 -4 0 14Z'));ctx.restore();
 }
 function render(now){
   const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}
   ctx.setTransform(d,0,0,d,0,0);
   const t=Math.max(0,(now-start)/1000),phase=t%5.8;
   ctx.fillStyle=silk(w*.51,h*.43,Math.max(w,h)*.70,['#71415f','#31203f','#100e27','#080919']);ctx.fillRect(0,0,w,h);
   for(let i=0;i<190;i++){
     const x=((i*.618034+.016*Math.sin(t*.21+i))%1+1)%1*w,y=((i*.754878-t*(.002+i%5*.0007))%1+1)%1*h;
     ctx.globalAlpha=.25+.37*(1+Math.sin(i+t));oval(x,y,i%17?1:2.5,i%17?1:2.5,0,'#ffe0ce');
     if(i%17===0){ctx.fillStyle='#ffcecf88';ctx.fillRect(x-5,y-.45,10,.9);ctx.fillRect(x-.45,y-5,.9,10);}
   }
   ctx.globalAlpha=1;
   const scale=Math.min(w/336,h/510);
   ctx.translate(w*.47,h*.51);ctx.scale(scale,scale);
   const cream=['#fffaf1','#f8e1de','#dbb8cd','#977eab'];
   const lift=ease((phase-.35)/.8)-ease((phase-2.33)/.65);
   const blow=ease((phase-1.42)/.60)-ease((phase-2.33)/.67);
   oval(0,116,82,12,0,'#110e2dcc');oval(-3,110,66,8,0,'#e1aadd39');
   ctx.save();ctx.translate(0,2*Math.sin(t*2));
   oval(-58,57,20,20,0,silk(-58,57,21,cream));
   oval(0,53,56,66,-.08,silk(0,53,68,cream));
   oval(-27,104,30,15,-.15,silk(-27,103,30,cream));oval(31,103,29,15,.10,silk(31,103,29,cream));
   ctx.save();ctx.translate(0,-29);ctx.rotate(-.07+.085*lift);
   for(const [x,a,len] of [[-28,-.29,62],[25,.14,71]]){
     ctx.save();ctx.translate(x,-31);ctx.rotate(a+.045*Math.sin(t*1.6+x)+.10*blow);
     oval(0,-len*.68,18,len,0,silk(0,-len*.65,len,cream));
     oval(1,-len*.77,10,len*.72,0,silk(0,-len*.73,len*.75,['#ffe0d7','#f2a4b7','#c67fa4']));ctx.restore();
   }
   oval(0,4,63,53,0,silk(0,4,65,cream));oval(-39,12,12,6,-.1,'#eea1b37d');oval(42,12,12,6,.1,'#eea1b37d');
   for(const x of [-23,27]){
     if(blow>.58 || phase>4.65 && phase<4.8){stroke('M'+(x-6)+' 3 q6 -6 12 0','#55344c',3);}
     else{oval(x,2,6,8,0,'#38243d');oval(x-1.8,-1,2.1,2.5,0,'#fff6ee');}
   }
   oval(3,14,5,3.8,0,'#a76478');stroke('M3 17 q-2 9 -10 3 M3 17 q2 8 9 2','#71465c',1.8);
   for(let j=0;j<3;j++){stroke('M-42 '+(15+j*3)+' q-15 -1 -26 '+(-4+j*4),'#aa849c',.85);stroke('M43 '+(15+j*3)+' q14 -1 24 '+(-4+j*4),'#aa849c',.85);}
   ctx.restore();
   ctx.fillStyle='#a25c86';ctx.fill(new Path2D('M-38 13 Q-4 30 39 15 L34 30 Q-2 46 -39 27 Z'));
   ctx.fillStyle='#d27a97';ctx.fill(new Path2D('M25 25 Q47 34 49 57 L38 52 L32 55 Q37 41 22 32Z'));
   oval(-36,50,14,25,-.32,silk(-36,50,26,cream));
   const px=34-24*lift+39*blow,py=50-59*lift-6*blow;
   oval(px,py,15,23,-.27+.74*blow,silk(px,py,24,cream));ctx.restore();
   for(let j=0;j<3;j++){
     const u=(phase-1.53-j*.21)/1.85;if(u<0||u>1)continue;
     ctx.globalAlpha=Math.min(1,u*9,(1-u)*7);heart(19+u*(74+j*16),-19-u*(65+j*23)-9*Math.sin(u*Math.PI),(.36+.55*u)*(1-.18*j),u*.33-.14);ctx.globalAlpha=1;
   }
   requestAnimationFrame(render);
 }
 canvas.onclick=()=>{start=performance.now();};requestAnimationFrame(render);
}
