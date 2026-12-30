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
  ["ქართული","მიყვარხარ"],["Հայերեն","Ես քեզ սիրում եմ"],["Монгол","Би чамд хайртай"],
  ["ភាសាខ្មែរ","ខ្ញុំស្រឡាញ់អ្នក"],["ລາວ","ຂ້ອຍຮັກເຈົ້າ"],["မြန်မာ","မင်းကိုချစ်တယ်"],
  ["தமிழ்","நான் உன்னை காதலிக்கிறேன்"],["తెలుగు","నేను నిన్ను ప్రేమిస్తున్నాను"],
  ["ಕನ್ನಡ","ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ"],["മലയാളം","ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു"],
  ["ગુજરાતી","હું તને પ્રેમ કરું છું"],["ਪੰਜਾਬੀ","ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ"],
  ["አማርኛ","እወድሃለሁ"],["Yorùbá","Mo nífẹ̀ẹ́ rẹ"],["isiZulu","Ngiyakuthanda"],
  ["Afrikaans","Ek is lief vir jou"],["Gaeilge","Tá grá agam duit"],["Cymraeg","Rwy’n dy garu di"],
  ["Euskara","Maite zaitut"],["Català","T’estimo"],["Galego","Quérote"],
  ["Esperanto","Mi amas vin"],["Latin","Te amo"]
];

const canvas = document.querySelector("#love-heart");
const ctx = canvas.getContext("2d");
const caption = document.querySelector("#caption");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let width = 0, height = 0, dpr = 1, rows = [], start = performance.now(), frame;

function heartPath(w,h) {
  const p = new Path2D();
  p.moveTo(w*.5,h*.88);
  p.bezierCurveTo(w*.39,h*.78,w*.08,h*.57,w*.08,h*.32);
  p.bezierCurveTo(w*.08,h*.08,w*.38,h*.02,w*.5,h*.25);
  p.bezierCurveTo(w*.62,h*.02,w*.92,h*.08,w*.92,h*.32);
  p.bezierCurveTo(w*.92,h*.57,w*.61,h*.78,w*.5,h*.88);
  p.closePath();
  return p;
}

function makeRows() {
  rows = [];
  const top = height*.10, bottom = height*.90;
  const lineGap = Math.max(13, Math.min(21, width/34));
  const fontSize = Math.max(8, Math.min(13, width/55));
  let n = 0;
  for(let y=top;y<=bottom;y+=lineGap) {
    const normalized = (y-height*.47)/(height*.43);
    const half = Math.sqrt(Math.max(0,1-normalized*normalized));
    const span = width*(.42*half);
    if(span < 12) continue;
    const phrase = phrases[n % phrases.length][1];
    rows.push({y, left:width/2-span, right:width/2+span, phrase, fontSize, delay:n*95});
    n++;
  }
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1,2);
  width = rect.width; height = rect.height;
  canvas.width = Math.round(width*dpr);
  canvas.height = Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  makeRows();
  start = performance.now();
}
function draw(now) {
  ctx.clearRect(0,0,width,height);
  const elapsed = reduceMotion ? 20000 : now-start;
  const path = heartPath(width,height);
  ctx.save();
  ctx.clip(path);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  rows.forEach((row,i) => {
    const progress = Math.max(0,Math.min(1,(elapsed-row.delay)/1350));
    if(progress<=0) return;
    ctx.globalAlpha = .28 + .72*progress;
    ctx.font = `500 ${row.fontSize}px system-ui, sans-serif`;
    const step = Math.max(row.fontSize*5.5, 58);
    const count = Math.ceil((row.right-row.left)/step)+2;
    for(let j=0;j<count;j++) {
      const x = row.left + j*step + step/2;
      if(x>row.right) break;
      const reveal = (j/count)*.7;
      if(progress < reveal) continue;
      ctx.fillStyle = (i+j)%7===0 ? "#f6a9c2" : "#f5e8ed";
      ctx.fillText(row.phrase,x,row.y);
    }
  });
  ctx.restore();
  ctx.globalAlpha = 1;
  const total = rows.length*95+1500;
  if(elapsed>total) caption.classList.add("visible");
  frame = requestAnimationFrame(draw);
}
window.addEventListener("resize",resize);
resize();
if(reduceMotion) caption.classList.add("visible");
cancelAnimationFrame(frame);
frame = requestAnimationFrame(draw);