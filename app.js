let dailyContent = [];
let today = null;
let lastVerseRef = null;

function localParts() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Australia/Melbourne";
  return Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date()).map(p => [p.type, p.value]));
}

function verseIndexAtTime(year, month, day, hour, minute) {
  const dateNumber = Math.floor(Date.UTC(Number(year), Number(month) - 1, Number(day)) / 86400000);
  const block = Math.floor((Number(hour) * 60 + Number(minute)) / 120);
  return ((dateNumber * 12 + block) % dailyContent.length + dailyContent.length) % dailyContent.length;
}
function currentVerse() {
  const p = localParts();
  return dailyContent[verseIndexAtTime(p.year, p.month, p.day, p.hour, p.minute)];
}
function paint(v) {
  if (!v) return;
  today = v; lastVerseRef = v.ref;
  document.getElementById("verseText").textContent = v.text;
  document.getElementById("verseReference").textContent = v.ref + " · WEB";
  document.getElementById("verseContext").textContent = v.context;
  document.getElementById("reflectionTitle").textContent = v.title;
  document.getElementById("reflectionText").textContent = v.reflection;
  document.getElementById("prayerText").textContent = v.prayer;
  document.getElementById("dayCount").textContent = "NEW VERSE EVERY 2 HOURS";
}
function refreshVerse() {
  if (!dailyContent.length) return;
  const v = currentVerse();
  if (v && v.ref !== lastVerseRef) paint(v);
}
const date = new Date();
document.getElementById("todayDate").textContent = date.toLocaleDateString(undefined, {
  weekday: "long", year: "numeric", month: "long", day: "numeric"
});
document.getElementById("year").textContent = date.getFullYear();
const share = () => today ? `“${today.text}”\n${today.ref} · World English Bible\n\nDaily Faith` : "Daily Faith";
const toast = message => {
  const e = document.getElementById("toast");
  if (!e) return;
  e.textContent = message; e.classList.add("show");
  setTimeout(() => e.classList.remove("show"), 2200);
};
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast("Copied to clipboard"); }
  catch { toast("Copy is unavailable in this browser"); }
}
document.getElementById("copyVerse").addEventListener("click", () => { if (today) copy(share()); });
document.getElementById("copyPrayer").addEventListener("click", () => { if (today) copy(today.prayer); });
document.getElementById("shareVerse").addEventListener("click", async () => {
  if (!today) return;
  const data = { title: "Daily Faith — Verse of the Day", text: share() };
  if (navigator.share) { try { await navigator.share(data); } catch {} }
  else copy(share());
});

function renderLibrary(filter = "All") {
  const items = filter === "All" ? dailyContent : dailyContent.filter(v => v.tag === filter);
  document.getElementById("libraryGrid").innerHTML = items.map(v => `
    <article class="library-item"><p>“${v.text}”</p>
    <small>${v.ref.toUpperCase()} · ${(v.tag || "FAITH").toUpperCase()} · WEB</small></article>
  `).join("");
}
document.getElementById("filters").addEventListener("click", e => {
  const button = e.target.closest("button[data-filter]");
  if (!button) return;
  document.querySelectorAll(".filter").forEach(x => x.classList.remove("active"));
  button.classList.add("active"); renderLibrary(button.dataset.filter);
});
document.getElementById("menuToggle").addEventListener("click", () => {
  document.querySelector(".site-header nav").classList.toggle("open");
});
document.querySelectorAll(".site-header nav a").forEach(a => a.addEventListener("click", () => {
  document.querySelector(".site-header nav").classList.remove("open");
}));

/* Daily quote: one scripture quote per local calendar day. */
const dailyQuotes = [
 ["Your word is a lamp to my feet, and a light for my path.", "Psalm 119:105"],
 ["Be still, and know that I am God.", "Psalm 46:10"],
 ["I can do all things through Christ, who strengthens me.", "Philippians 4:13"],
 ["The Lord is my shepherd; I shall lack nothing.", "Psalm 23:1"],
 ["Cast your burden on the Lord, and he will sustain you.", "Psalm 55:22"],
 ["Let all that you do be done in love.", "1 Corinthians 16:14"],
 ["The joy of the Lord is your strength.", "Nehemiah 8:10"],
 ["Trust in the Lord with all your heart.", "Proverbs 3:5"],
 ["For we walk by faith, not by sight.", "2 Corinthians 5:7"],
 ["God is our refuge and strength, a very present help in trouble.", "Psalm 46:1"],
 ["The Lord is near to those who have a broken heart.", "Psalm 34:18"],
 ["Be strong and courageous. Don't be afraid.", "Joshua 1:9"],
 ["Above all these things, walk in love.", "Colossians 3:14"],
 ["Don't be overcome by evil, but overcome evil with good.", "Romans 12:21"]
];
function renderQuoteOfDay() {
  const p = localParts(), key = `${p.year}-${p.month}-${p.day}`;
  const dayNo = Math.floor(Date.parse(`${key}T00:00:00Z`) / 86400000);
  const [quote, ref] = dailyQuotes[((dayNo % dailyQuotes.length) + dailyQuotes.length) % dailyQuotes.length];
  document.getElementById("quoteDayText").textContent = `“${quote}”`;
  document.getElementById("quoteDayReference").textContent = `${ref} · WEB`;
}
document.getElementById("copyQuoteDay")?.addEventListener("click", () => {
  copy(`${document.getElementById("quoteDayText").textContent}\n${document.getElementById("quoteDayReference").textContent}\n\nDaily Faith`);
});

/* Knowledge test: ten random questions, ten points per correct answer. */
const quizBank = {
easy: [
["Who built the ark?",["Moses","Noah","Abraham","David"],1,"Noah built the ark as God instructed (Genesis 6–7)."],
["Where was Jesus born?",["Jerusalem","Nazareth","Bethlehem","Capernaum"],2,"Jesus was born in Bethlehem (Luke 2:4–7)."],
["Who led Israel out of Egypt?",["Joshua","Aaron","Moses","Joseph"],2,"God called Moses to lead Israel out of Egypt (Exodus 3–14)."],
["Who defeated Goliath?",["Saul","Jonathan","David","Solomon"],2,"David defeated Goliath with a sling and a stone (1 Samuel 17)."],
["What is the first book of the Bible?",["Exodus","Psalms","Genesis","Matthew"],2,"Genesis is the first book of the Bible."],
["How many disciples did Jesus choose?",["7","10","12","14"],2,"Jesus appointed twelve disciples (Mark 3:14)."],
["Who was swallowed by a great fish?",["Jonah","Job","Peter","Elijah"],0,"Jonah was swallowed by a great fish (Jonah 1:17)."],
["What did Jesus turn water into at Cana?",["Oil","Wine","Milk","Honey"],1,"Jesus turned water into wine at Cana (John 2:1–11)."],
["Who received the Ten Commandments?",["Moses","Noah","Isaac","Paul"],0,"Moses received the commandments on Mount Sinai (Exodus 19–20)."],
["What was the name of Jesus' mother?",["Martha","Mary","Elizabeth","Anna"],1,"Mary was chosen to be the mother of Jesus (Luke 1:26–31)."],
["Who was the first man according to Genesis?",["Abraham","Adam","Noah","Jacob"],1,"Genesis describes Adam as the first man."],
["Which sea did Moses lead Israel through?",["Dead Sea","Red Sea","Sea of Galilee","Mediterranean"],1,"God made a way for Israel through the Red Sea (Exodus 14)."]
],
medium: [
["Who interpreted Pharaoh's dreams?",["Daniel","Joseph","Moses","Aaron"],1,"Joseph interpreted Pharaoh's dreams and advised him to prepare for famine (Genesis 41)."],
["On which island was John when he received Revelation?",["Crete","Cyprus","Patmos","Malta"],2,"John was on Patmos because of God's word and Jesus' testimony (Revelation 1:9)."],
["Who was Israel's first king?",["David","Solomon","Saul","Hezekiah"],2,"Saul was anointed as Israel's first king (1 Samuel 10)."],
["Which prophet challenged Baal's prophets on Mount Carmel?",["Elisha","Isaiah","Elijah","Jeremiah"],2,"Elijah challenged the prophets of Baal on Mount Carmel (1 Kings 18)."],
["Which woman became queen and helped save her people?",["Ruth","Esther","Deborah","Hannah"],1,"Esther risked approaching the king to save her people (Esther 4–7)."],
["Who sentenced Jesus to be crucified?",["Herod","Felix","Pontius Pilate","Festus"],2,"Pontius Pilate handed Jesus over to be crucified (John 19:16)."],
["Which book follows the Gospel of John?",["Romans","Acts","Hebrews","James"],1,"Acts follows the four Gospels and records the early church."],
["Who was Abraham's wife?",["Rebekah","Rachel","Sarah","Leah"],2,"Sarah was Abraham's wife and the mother of Isaac (Genesis 17; 21)."],
["Who replaced Judas among the apostles?",["Barnabas","Matthias","Silas","Stephen"],1,"Matthias was chosen to take Judas' place (Acts 1:21–26)."],
["Which king asked God for wisdom?",["Saul","David","Solomon","Josiah"],2,"Solomon asked God for an understanding heart (1 Kings 3:5–12)."],
["Who was the tax collector who climbed a tree to see Jesus?",["Matthew","Zacchaeus","Nicodemus","Cornelius"],1,"Zacchaeus climbed a sycamore tree to see Jesus (Luke 19:1–10)."],
["What was Paul's name before his conversion?",["Simon","Saul","Silas","Stephen"],1,"Paul was known as Saul before his conversion (Acts 9:1–19)."]
],
hard: [
["Who was the priest when the boy Samuel served at the tabernacle?",["Abiathar","Eli","Zadok","Ahimelech"],1,"Samuel ministered before the Lord under Eli at Shiloh (1 Samuel 1–2)."],
["Which prophet saw a valley of dry bones?",["Daniel","Ezekiel","Zechariah","Amos"],1,"Ezekiel's vision of dry bones pictured the restoration of Israel (Ezekiel 37)."],
["Which church in Revelation was described as lukewarm?",["Ephesus","Smyrna","Laodicea","Pergamum"],2,"The message to Laodicea describes the church as neither cold nor hot (Revelation 3:14–16)."],
["Which king saw the writing on the wall?",["Nebuchadnezzar","Darius","Belshazzar","Cyrus"],2,"Belshazzar saw the writing during his feast; Daniel interpreted it (Daniel 5)."],
["What was the name of the field bought with Judas' returned money?",["Gethsemane","Akeldama","Machpelah","Bethesda"],1,"Acts 1:19 gives the name Akeldama, meaning Field of Blood."],
["Which prophet was told to marry Gomer?",["Hosea","Joel","Micah","Habakkuk"],0,"God instructed Hosea to marry Gomer as a sign to Israel (Hosea 1:2–3)."],
["Who was the first Christian martyr recorded in Acts?",["James","Stephen","Philip","Antipas"],1,"Stephen was stoned after his testimony (Acts 7:54–60)."],
["Which couple explained God's way more accurately to Apollos?",["Ananias and Sapphira","Aquila and Priscilla","Andronicus and Junia","Philemon and Apphia"],1,"Aquila and Priscilla took Apollos aside and explained the way of God more accurately (Acts 18:24–26)."],
["In which city were believers first called Christians?",["Jerusalem","Antioch","Ephesus","Corinth"],1,"The disciples were first called Christians in Antioch (Acts 11:26)."],
["Who was the mother of John the Baptist?",["Mary","Martha","Elizabeth","Priscilla"],2,"Elizabeth, wife of Zechariah, gave birth to John (Luke 1:5–25, 57–66)."],
["Which prophet's ministry took place during King Josiah's reign?",["Zephaniah","Malachi","Nahum","Haggai"],0,"Zephaniah 1:1 places his ministry during Josiah's reign."],
["Who was the father of John the Baptist?",["Simeon","Zechariah","Joachim","Cleopas"],1,"Zechariah was a priest and the father of John (Luke 1:5–13)."]
]
};
let quizLevel = "easy", quizQuestions = [], quizIndex = 0, quizScore = 0, quizAnswered = false;
const $ = id => document.getElementById(id);
const quizStart = $("quizStart"), quizPlay = $("quizPlay"), quizResult = $("quizResult");
function quizScreen(screen) {
  quizStart.hidden = screen !== "start"; quizPlay.hidden = screen !== "play"; quizResult.hidden = screen !== "result";
}
function shuffle(list) {
  const a = [...list];
  for (let i=a.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function getBest() {
  try { return Number(localStorage.getItem(`dailyFaithQuizBest_${quizLevel}`) || 0); } catch { return 0; }
}
function startQuiz() {
  quizQuestions = shuffle(quizBank[quizLevel]).slice(0,10).map(row => {
    const options = shuffle(row[1].map((label,i)=>({label,correct:i===row[2]})));
    return {q:row[0],options,explanation:row[3],correct:options.findIndex(x=>x.correct)};
  });
  quizIndex=0; quizScore=0; quizAnswered=false;
  $("quizLevelLabel").textContent = `${quizLevel.toUpperCase()} ROUND`;
  $("quizBest").textContent = getBest();
  quizScreen("play"); renderQuestion();
}
function renderQuestion() {
  const q=quizQuestions[quizIndex]; quizAnswered=false;
  $("quizQuestion").textContent=q.q; $("quizOptions").innerHTML="";
  $("quizFeedback").hidden=true; $("nextQuestion").disabled=true;
  $("nextQuestion").textContent=quizIndex===9?"See my result →":"Next question →";
  $("quizHint").textContent="Choose the best answer.";
  $("quizScore").textContent=quizScore;
  $("quizQuestionCount").textContent=`QUESTION ${quizIndex+1} OF 10`;
  $("quizQuestionNumber").textContent=String(quizIndex+1).padStart(2,"0");
  $("quizProgressBar").style.width=`${quizIndex*10}%`;
  q.options.forEach((option,i)=>{
    const b=document.createElement("button"); b.type="button"; b.className="quiz-option";
    const letter=document.createElement("span"); letter.className="option-letter"; letter.textContent=String.fromCharCode(65+i);
    const label=document.createElement("span"); label.className="option-copy"; label.textContent=option.label;
    const check=document.createElement("span"); check.className="option-check"; check.setAttribute("aria-hidden","true");
    b.append(letter,label,check); b.addEventListener("click",()=>answerQuestion(i)); $("quizOptions").appendChild(b);
  });
}
function answerQuestion(index) {
  if(quizAnswered)return; quizAnswered=true;
  const q=quizQuestions[quizIndex], buttons=[...$("quizOptions").querySelectorAll("button")], correct=index===q.correct;
  buttons.forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add("correct");if(i===index&&!correct)b.classList.add("incorrect");});
  if(correct)quizScore+=10;
  $("quizScore").textContent=quizScore; $("quizFeedback").hidden=false;
  $("quizFeedbackTitle").textContent=correct?"That's correct — well done!":"Not quite — keep learning!";
  $("quizFeedbackTitle").className=correct?"feedback-correct":"feedback-incorrect";
  $("quizExplanation").textContent=q.explanation;
  $("quizHint").textContent=correct?"+10 points":"The correct answer is highlighted above.";
  $("nextQuestion").disabled=false; $("quizProgressBar").style.width=`${(quizIndex+1)*10}%`;
}
function finishQuiz() {
  let best=getBest(), newBest=quizScore>best;
  if(newBest){best=quizScore;try{localStorage.setItem(`dailyFaithQuizBest_${quizLevel}`,String(best));}catch{}}
  $("quizFinalScore").textContent=quizScore;
  $("quizResultTitle").textContent=quizScore===100?"Perfect score!":quizScore>=70?"Beautiful effort!":quizScore>=40?"Keep growing!":"Every answer is a chance to learn.";
  $("quizResultMessage").textContent=quizScore===100?"A perfect round. Keep exploring the Word and growing in faith.":quizScore>=70?"You know your Bible well. Keep building on what you know.":"Keep going — learning scripture is a journey, and every round is a fresh start.";
  $("quizResultBest").textContent=newBest?"New personal best for this level!":`Your best ${quizLevel} score: ${best} / 100`;
  quizScreen("result");
}
document.querySelectorAll(".quiz-level").forEach(button=>button.addEventListener("click",()=>{
  quizLevel=button.dataset.level;
  document.querySelectorAll(".quiz-level").forEach(x=>x.classList.toggle("active",x===button));
}));
$("startQuiz").addEventListener("click",startQuiz);
$("playAgain").addEventListener("click",startQuiz);
$("changeLevel").addEventListener("click",()=>quizScreen("start"));
$("nextQuestion").addEventListener("click",()=>{
  if(!quizAnswered)return;
  if(quizIndex===9)finishQuiz();else{quizIndex++;renderQuestion();}
});

/* Load the shared content file. Reminder delivery remains in pwa.js / Firebase. */
async function initialiseDailyFaith() {
  try {
    const response = await fetch("/daily-content.json",{cache:"no-store"});
    if(!response.ok)throw new Error("Could not load daily-content.json");
    const content=await response.json();
    if(!Array.isArray(content)||content.length<12)throw new Error("The verse library needs at least 12 entries");
    dailyContent=content; renderLibrary(); renderQuoteOfDay(); paint(currentVerse());
    setInterval(refreshVerse,15000);
    window.addEventListener("focus",refreshVerse);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshVerse();});
    window.addEventListener("dailyfaithschedulechange",refreshVerse);
  } catch(error) {
    console.error("Daily Faith loading error:",error);
    toast("Unable to load today's verse. Please refresh.");
  }
}
initialiseDailyFaith();
