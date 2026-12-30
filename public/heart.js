const canvas = document.querySelector('#heart');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
let w, h, scale, start = performance.now(), seed = 78231;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function boundary(t) {
  return [16 * Math.sin(t) ** 3,
    -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t))];
}
const edge = Array.from({length: 1200}, (_, i) => boundary(i * TAU / 1200));
function inside(x, y) {
  let hit = false;
  for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
    const [a,b] = edge[i], [c,d] = edge[j];
    if ((b > y) !== (d > y) && x < (c-a) * (y-b) / (d-b) + a) hit = !hit;
  }
  return hit;
}
const particles = [];
for (let i = 0; i < 1100; i++) {
  const [x,y] = edge[Math.floor(i * edge.length / 1100)];
  particles.push({x,y, phase:random()*TAU, size:0.22+random()*0.22, order:i/1100, rim:true});
}
while (particles.length < 3300) {
  const x = random()*32-16, y = random()*29-16;
  if (inside(x,y)) particles.push({x,y,phase:random()*TAU,size:0.22+random()*0.26,order:random(),rim:false});
}
const dust = Array.from({length:180}, () => [random(),random(),random()]);
function resize() {
  w = innerWidth; h = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  scale = Math.min(w*0.88/32, h*0.62/29);
}
addEventListener('resize', resize); resize();
document.querySelector('#replay').addEventListener('click', () => {start = performance.now();});
const clamp = x => Math.max(0, Math.min(1,x));
function smooth(a,b,t) {const x=clamp((t-a)/(b-a)); return x*x*(3-2*x);}
function draw(now) {
  const t = ((now-start)/1000) % 17;
  ctx.globalAlpha=1; ctx.fillStyle='#07000f'; ctx.fillRect(0,0,w,h);
  const glow = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*0.48);
  glow.addColorStop(0,'#210b38'); glow.addColorStop(1,'#07000f');
  ctx.fillStyle=glow; ctx.fillRect(0,0,w,h);
  for (const [x,y,p] of dust) {
    ctx.globalAlpha=0.15+0.22*(0.5+0.5*Math.sin(t*0.8+p*30));
    ctx.fillStyle='#d8b4fe'; ctx.fillRect(x*w,y*h,1+p,1+p);
  }
  const pulse = Math.max(0,Math.sin(t*TAU*68/60))**8;
  const s = scale*(1+0.01*Math.sin(t*TAU/4.2)+0.032*pulse*smooth(6.8,8.6,t));
  const cx=w/2, cy=h/2+scale*1.5;
  const drawProgress=smooth(1.5,6,t), fill=smooth(6,9.6,t);
  const fade=1-smooth(14.4,16,t);
  const dissolve=smooth(13,14.9,t);
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for (const p of particles) {
    const visibility=p.rim ? (p.order <= drawProgress ? 1 : 0) : (p.order <= fill ? 1 : 0);
    if (!visibility || fade<=0) continue;
    const drift=dissolve*dissolve;
    const x=cx+p.x*s+Math.cos(p.phase)*drift*s*9;
    const y=cy+p.y*s-Math.sin(p.phase)*drift*s*7-drift*s*6;
    ctx.globalAlpha=fade*(p.rim?0.95:0.52)*(0.72+0.28*Math.sin(t*2+p.phase));
    ctx.fillStyle=p.rim ? '#e879f9' : (Math.sin(p.phase)>0 ? '#a855f7' : '#7c3aed');
    ctx.font= Math.max(3, s*p.size)+'px monospace';
    ctx.fillText(Math.sin(p.phase*3)>0.88?'♥':'I Love You',x,y);
  }
  if (t>1.5 && t<6.2) {
    for (const sign of [-1,1]) {
      const [x,y]=boundary(sign*Math.PI*drawProgress);
      ctx.globalAlpha=1; ctx.shadowColor='#e879f9'; ctx.shadowBlur=18;
      ctx.fillStyle='#faf5ff'; ctx.beginPath(); ctx.arc(cx+x*s,cy+y*s,Math.max(2,s*0.28),0,TAU); ctx.fill();
      ctx.shadowBlur=0;
    }
  }
  const title=smooth(10,11.5,t)*(1-smooth(12.85,13.5,t));
  if (title>0) {
    ctx.globalAlpha=title;
    ctx.font='italic '+Math.min(w*0.15,h*0.10)+'px Georgia, serif';
    ctx.shadowColor='#a855f7'; ctx.shadowBlur=20;
    ctx.fillStyle='#faf5ff'; ctx.fillText('I love you',cx,cy);
    ctx.shadowBlur=0;
  }
  ctx.globalAlpha=1;
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
