const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();
tg?.setHeaderColor?.("#000000");
tg?.setBackgroundColor?.("#000000");

const phrases = [
  ["English","I love you"],["Русский","Я люблю тебя"],["Español","Te amo"],["Français","Je t’aime"],
  ["Deutsch","Ich liebe dich"],["Italiano","Ti amo"],["Português","Eu te amo"],["Українська","Я тебе кохаю"],
  ["Беларуская","Я цябе кахаю"],["Polski","Kocham cię"],["Čeština","Miluji tě"],["Slovenčina","Ľúbim ťa"],
  ["Română","Te iubesc"],["Ελληνικά","Σ’ αγαπώ"],["Türkçe","Seni seviyorum"],["العربية","أحبك"],
  ["עברית","אני אוהב אותך"],["فارسی","دوستت دارم"],["हिन्दी","मैं तुमसे प्यार करता हूँ"],
  ["বাংলা","আমি তোমাকে ভালোবাসি"],["中文","我爱你"],["日本語","愛してる"],["한국어","사랑해"],
  ["ไทย","ฉันรักคุณ"],["Tiếng Việt","Tôi yêu bạn"],["Bahasa Indonesia","Aku cinta kamu"],
  ["Filipino","Mahal kita"],["नेपाली","म तिमीलाई माया गर्छु"],["ქართული","მიყვარხარ"],
  ["Հայերեն","Ես քեզ սիրում եմ"],["Azərbaycanca","Mən səni sevirəm"],["Қазақша","Мен сені жақсы көремін"],
  ["O‘zbekcha","Men seni sevaman"],["Kiswahili","Nakupenda"],["Nederlands","Ik hou van jou"],
  ["Svenska","Jag älskar dig"],["Norsk","Jeg elsker deg"],["Dansk","Jeg elsker dig"],
  ["Suomi","Rakastan sinua"],["Íslenska","Ég elska þig"],["Hrvatski","Volim te"],
  ["Српски","Волим те"],["Български","Обичам те"],["Latviešu","Es tevi mīlu"],
  ["Lietuvių","Aš tave myliu"],["Shqip","Të dua"],["Македонски","Те сакам"],
  ["Монгол","Би чамд хайртай"],["ភាសាខ្មែរ","ខ្ញុំស្រឡាញ់អ្នក"],["ລາວ","ຂ້ອຍຮັກເຈົ້າ"],
  ["မြန်မာ","မင်းကိုချစ်တယ်"],["தமிழ்","நான் உன்னை காதலிக்கிறேன்"],
  ["తెలుగు","నేను నిన్ను ప్రేమిస్తున్నాను"],["ಕನ್ನಡ","ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ"],
  ["മലയാളം","ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു"],["ગુજરાતી","હું તને પ્રેમ કરું છું"],
  ["ਪੰਜਾਬੀ","ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ"],["አማርኛ","እወድሃለሁ"],
  ["Yorùbá","Mo nífẹ̀ẹ́ rẹ"],["isiZulu","Ngiyakuthanda"],["Afrikaans","Ek is lief vir jou"],
  ["Gaeilge","Tá grá agam duit"],["Cymraeg","Rwy’n dy garu di"],["Euskara","Maite zaitut"],
  ["Català","T’estimo"],["Galego","Quérote"],["Esperanto","Mi amas vin"]
];

const canvas = document.querySelector("#love-heart");
const ctx = canvas.getContext("2d");
const caption = document.querySelector("#caption");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W = 0, H = 0, DPR = 1, outline = [], interior = [], started = performance.now();

const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const ease = t => 1 - Math.pow(1-t,3);

function bezier(a,b,c,d,t) {
  const u=1-t;
  return {
    x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,
    y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y
  };
}
function heartPoints(w,h) {
  const p0={x:w*.5,y:h*.88}, p1={x:w*.08,y:h*.57};
  const bottom={x:w*.5,y:h*.88};
  const segments=[
    [bottom,{x:w*.35,y:h*.75},{x:w*.08,y:h*.57},{x:w*.08,y:h*.32}],
    [{x:w*.08,y:h*.32},{x:w*.08,y:h*.08},{x:w*.38,y:h*.02},{x:w*.5,y:h*.25}],
    [{x:w*.5,y:h*.25},{x:w*.62,y:h*.02},{x:w*.92,y:h*.08},{x:w*.92,y:h*.32}],
    [{x:w*.92,y:h*.32},{x:w*.92,y:h*.57},{x:w*.65,y:h*.75},bottom]
  ];
  const pts=[];
  for(const s of segments) for(let i=0;i<180;i++) pts.push(bezier(...s,i/180));
  pts.push(p0);
  return pts;
}
function textWidth(text,font) {
  ctx.font=font;
  return ctx.measureText(text).width;
}
function buildLayout() {
  const pts=heartPoints(W,H);
  const fontSize=clamp(W/62,9,14);
  const font=`600 ${fontSize}px system-ui, "Noto Sans", sans-serif`;
  ctx.font=font;
  const measured=phrases.map(p=>ctx.measureText(p[1]).width);
  const average=measured.reduce((a,b)=>a+b,0)/measured.length;
  const spacing=Math.max(8,average*.12);
  const lengths=[0];
  for(let i=1;i<pts.length;i++) lengths[i]=lengths[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
  const perimeter=lengths[lengths.length-1];
  outline=[];
  let cursor=fontSize*1.7, phraseIndex=0;
  while(cursor<perimeter-fontSize*1.7) {
    let lo=0,hi=lengths.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(lengths[mid]<cursor)lo=mid+1;else hi=mid;}
    const i=lo, a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)];
    let angle=Math.atan2(b.y-a.y,b.x-a.x);
    if(angle>Math.PI/2) angle-=Math.PI;
    if(angle< -Math.PI/2) angle+=Math.PI;
    const phrase=phrases[phraseIndex%phrases.length][1];
    const width=measured[phraseIndex%phrases.length];
    outline.push({x:pts[i].x,y:pts[i].y,angle,text:phrase,font,width});
    cursor+=width+spacing;
    phraseIndex++;
  }

  // Scan the heart silhouette into safe horizontal text rows.
  interior=[];
  const gap=clamp(W/42,15,23);
  const rowFontSize=clamp(W/78,8,11.5);
  const rowFont=`600 ${rowFontSize}px system-ui, "Noto Sans", sans-serif`;
  ctx.font=rowFont;
  let row=0;
  for(let y=H*.22;y<H*.82;y+=gap) {
    const intersections=[];
    for(let i=0,j=pts.length-1;i<pts.length;j=i++) {
      const a=pts[i],b=pts[j];
      if((a.y>y)!==(b.y>y)) intersections.push(a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y));
    }
    intersections.sort((a,b)=>a-b);
    if(intersections.length<2) continue;
    const left=intersections[0]+8,right=intersections[intersections.length-1]-8;
    const phrase=phrases[(row*3+7)%phrases.length][1];
    const unit=ctx.measureText(phrase).width;
    const step=unit+Math.max(7,rowFontSize*.8);
    const count=Math.max(1,Math.floor((right-left)/step));
    const total=count*step-Math.max(7,rowFontSize*.8);
    const first=(left+right-total)/2;
    for(let k=0;k<count;k++) interior.push({
      x:first+k*step+unit/2,y,text:phrase,font:rowFont,
      delay:row*105+k*24
    });
    row++;
  }
  return {perimeter, fontSize};
}
function resize() {
  const r=canvas.getBoundingClientRect();
  DPR=Math.min(devicePixelRatio||1,2);
  W=r.width;H=r.height;
  canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  buildLayout();
  started=performance.now();
}
function glowingText(item,alpha,now,phase) {
  if(alpha<=0)return;
  const pulse=.88+.12*Math.sin(now/620+item.x*.025);
  ctx.save();
  ctx.globalAlpha=alpha*pulse;
  ctx.font=item.font;
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.shadowColor="#ff5d9b";
  ctx.shadowBlur=phase==="outline"?13:9;
  ctx.fillStyle="#fff0f6";
  if(phase==="outline") {
    ctx.translate(item.x,item.y);ctx.rotate(item.angle);
    ctx.fillText(item.text,0,0);
  } else ctx.fillText(item.text,item.x,item.y);
  ctx.restore();
}
function render(now) {
  ctx.clearRect(0,0,W,H);
  const t=reduced?60000:now-started;
  const outlineDuration=3400;
  const interiorStart=outlineDuration+450;
  const outlineStep=outlineDuration/Math.max(1,outline.length);
  outline.forEach((item,i)=>{
    const a=clamp((t-i*outlineStep)/260,0,1);
    glowingText(item,ease(a),now,"outline");
  });
  const fillDuration=Math.max(4300,...interior.map(item=>item.delay+320));
  interior.forEach(item=>{
    const a=clamp((t-interiorStart-item.delay)/320,0,1);
    glowingText(item,ease(a),now,"fill");
  });
  if(t>interiorStart+fillDuration) {
    const pulse=.92+.08*Math.sin(now/700);
    ctx.save();ctx.globalAlpha=.2*pulse;ctx.shadowColor="#ff4f91";ctx.shadowBlur=28;
    ctx.strokeStyle="#ff83b1";ctx.lineWidth=1;
    const pts=heartPoints(W,H);ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);
    ctx.closePath();ctx.stroke();ctx.restore();
    caption.classList.add("visible");
  }
  requestAnimationFrame(render);
}
window.addEventListener("resize",resize);
resize();
requestAnimationFrame(render);