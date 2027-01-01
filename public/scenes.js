const {sin,cos,PI,abs,pow} = Math;
const tau=2*PI;
const rand=i=>Math.abs(sin(i*239.57+1)*43871.37)%1;

export function run(canvas, name) {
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
