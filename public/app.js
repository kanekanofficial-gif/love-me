const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();
tg?.setHeaderColor?.("#090609");
tg?.setBackgroundColor?.("#090609");

const translations = [
  ["English","I love you"],["Русский","Я люблю тебя"],["Español","Te amo"],["Français","Je t’aime"],
  ["Deutsch","Ich liebe dich"],["Italiano","Ti amo"],["Português","Eu te amo"],["Українська","Я тебе кохаю"],
  ["Беларуская","Я цябе кахаю"],["Polski","Kocham cię"],["Čeština","Miluji tě"],["Slovenčina","Ľúbim ťa"],
  ["Română","Te iubesc"],["Ελληνικά","Σ’ αγαπώ"],["Türkçe","Seni seviyorum"],["العربية","أحبك"],
  ["עברית","אני אוהב/ת אותך"],["فارسی","دوستت دارم"],["हिन्दी","मैं तुमसे प्यार करता/करती हूँ"],
  ["বাংলা","আমি তোমাকে ভালোবাসি"],["中文","我爱你"],["日本語","愛してる"],["한국어","사랑해"],
  ["ไทย","ฉันรักคุณ"],["Tiếng Việt","Anh yêu em / Em yêu anh"],["Bahasa Indonesia","Aku cinta kamu"],
  ["Filipino","Mahal kita"],["नेपाली","म तिमीलाई माया गर्छु"],["ქართული","მიყვარხარ"],
  ["Հայերեն","Ես քեզ սիրում եմ"],["Azərbaycanca","Mən səni sevirəm"],["Қазақша","Мен сені жақсы көремін"],
  ["O‘zbekcha","Men seni sevaman"],["Kiswahili","Nakupenda"],["עברית","אני אוהב/ת אותך"],
  ["Nederlands","Ik hou van jou"],["Svenska","Jag älskar dig"],["Norsk","Jeg elsker deg"],
  ["Dansk","Jeg elsker dig"],["Suomi","Rakastan sinua"],["Íslenska","Ég elska þig"],
  ["Hrvatski","Volim te"],["Српски","Волим те"],["Български","Обичам те"],["ქართული","მიყვარხარ"],
  ["Latviešu","Es tevi mīlu"],["Lietuvių","Aš tave myliu"],["Shqip","Të dua"],["Македонски","Те сакам"]
];

const output = document.querySelector("#translation");
let index = 0;
function rotateTranslation() {
  output.classList.add("fade");
  window.setTimeout(() => {
    index = (index + 1) % translations.length;
    output.textContent = translations[index][1];
    output.lang = "und";
    output.classList.remove("fade");
  }, 450);
}
window.setInterval(rotateTranslation, 4200);

// Small ambient particles, kept intentionally subtle.
const field = document.querySelector(".sparkles");
for (let i = 0; i < 24; i++) {
  const dot = document.createElement("i");
  dot.style.cssText = `position:absolute;left:${Math.random()*100}%;top:${Math.random()*100}%;width:2px;height:2px;border-radius:50%;background:#ffb4c8;opacity:${.12+Math.random()*.35};box-shadow:0 0 8px #ff6b98;animation:twinkle ${3+Math.random()*5}s ease-in-out ${Math.random()*4}s infinite alternate`;
  field.append(dot);
}