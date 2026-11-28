const BOT_DB = {
  "أ": { boy: "أحمد", girl: "أمل", animal: "أسد", plant: "أناناس", object: "إبرة", country: "ألمانيا" },
  "ب": { boy: "باسم", girl: "بسمة", animal: "بطة", plant: "برتقال", object: "باب", country: "بلجيكا" },
  "ت": { boy: "تامر", girl: "تهاني", animal: "تمساح", plant: "تفاح", object: "تلفزيون", country: "تونس" },
  "س": { boy: "سامي", girl: "سارة", animal: "سمكة", plant: "سبانخ", object: "ساعة", country: "سوريا" },
  "م": { boy: "محمد", girl: "مريم", animal: "ماعز", plant: "موز", object: "مفتاح", country: "مصر" },
  "ك": { boy: "كريم", girl: "كارمن", animal: "كلب", plant: "كمثرى", object: "كرسي", country: "كندا" }
};

const CATEGORIES = [
  { key: "boy", label: "ولد" },
  { key: "girl", label: "بنت" },
  { key: "animal", label: "حيوان" },
  { key: "plant", label: "نبات" },
  { key: "object", label: "جماد" },
  { key: "country", label: "بلد" }
];

let currentLetter = "أ";
let timeLeft = 60;
let timerInterval = null;
let totalScore = Number(localStorage.getItem("otobis_score") || 0);

document.getElementById("total-score").textContent = totalScore;

// Normalize Arabic letters (أ / إ / آ -> ا)
function normalize(str) {
  return str.trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function startRound() {
  const letters = Object.keys(BOT_DB);
  currentLetter = letters[Math.floor(Math.random() * letters.length)];
  document.getElementById("current-letter").textContent = currentLetter;

  CATEGORIES.forEach(c => {
    document.getElementById("in-" + c.key).value = "";
  });

  timeLeft = 60;
  document.getElementById("timer").textContent = timeLeft;
  showScreen("screen-game");

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").textContent = timeLeft;
    if (timeLeft <= 0) finishRound();
  }, 1000);
}

function finishRound() {
  clearInterval(timerInterval);
  const botAnswers = BOT_DB[currentLetter];
  const normLetter = normalize(currentLetter);

  let youPoints = 0;
  let botPoints = 0;
  let allFilled = true;
  const breakdownEl = document.getElementById("answers-breakdown");
  breakdownEl.innerHTML = "";

  CATEGORIES.forEach(c => {
    const rawYou = document.getElementById("in-" + c.key).value.trim();
    const rawBot = botAnswers[c.key];
    const normYou = normalize(rawYou);
    const normBot = normalize(rawBot);

    const validYou = normYou.length >= 2 && normYou.startsWith(normLetter);
    if (!validYou) allFilled = false;

    let ptsYou = 0;
    let ptsBot = 10;

    if (validYou) {
      if (normYou === normBot) {
        ptsYou = 5;
        ptsBot = 5;
      } else {
        ptsYou = 10;
      }
    }

    youPoints += ptsYou;
    botPoints += ptsBot;

    breakdownEl.innerHTML += `
      <div class="row">
        <span><strong>${c.label}:</strong> ${rawYou || "❌"} (+${ptsYou})</span>
        <span>🤖 ${rawBot} (+${ptsBot})</span>
      </div>
    `;
  });

  if (allFilled && timeLeft > 0) youPoints += 20; // Bonus

  totalScore += youPoints;
  localStorage.setItem("otobis_score", totalScore);

  document.getElementById("total-score").textContent = totalScore;
  document.getElementById("round-you").textContent = youPoints;
  document.getElementById("round-bot").textContent = botPoints;
  showScreen("screen-result");
}

document.getElementById("btn-start").addEventListener("click", startRound);
document.getElementById("btn-finish").addEventListener("click", finishRound);
document.getElementById("btn-again").addEventListener("click", startRound);
