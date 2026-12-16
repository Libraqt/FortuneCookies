// main.js
const DEFAULT_FORTUNES = [
  "A small coincidence this week is actually an invitation.",
  "You are closer to finishing the thing you keep putting off than you think.",
  "Someone you haven't texted in months is waiting for an excuse to catch up.",
  "Not every open tab needs to be read today. Close three and breathe.",
  "Your next good idea will show up while your hands are busy.",
  "Say yes to the unplanned detour—it has better stories.",
  "A quiet morning will give you the answer a loud week couldn't.",
  "The version of you from two years ago would be proud of where you stand.",
  "Leave room in your schedule for something you didn't plan.",
  "A stranger's small kindness will reset your whole afternoon.",
  "Trust the rough draft; polish comes later.",
  "What feels like a delay is quietly protecting your timing."
];

const STORAGE_KEY = "fortune_factory_custom_fortunes";
const COOKIE_COUNT = 8;

// Alternating slip orientation to match the playful layout
const SLIP_DIRECTIONS = ["right", "left", "left", "left", "right", "right", "right", "right"];

const cookieGrid = document.getElementById("cookieGrid");
const fortuneModal = document.getElementById("fortuneModal");
const submitModal = document.getElementById("submitModal");
const fortuneText = document.getElementById("fortuneText");
const luckyNumbers = document.getElementById("luckyNumbers");

const closeFortuneBtn = document.getElementById("closeFortuneBtn");
const pickAnotherBtn = document.getElementById("pickAnotherBtn");
const writeFromModalBtn = document.getElementById("writeFromModalBtn");

const openSubmitBtn = document.getElementById("openSubmitBtn");
const closeSubmitBtn = document.getElementById("closeSubmitBtn");
const fortuneForm = document.getElementById("fortuneForm");
const newFortuneInput = document.getElementById("newFortuneInput");
const charCount = document.getElementById("charCount");

// Load stored custom fortunes + defaults
function getAllFortunes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return [...DEFAULT_FORTUNES, ...saved];
  } catch {
    return [...DEFAULT_FORTUNES];
  }
}

function saveCustomFortune(text) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    saved.push(text);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch (err) {
    console.error("Could not save fortune:", err);
  }
}

function generateLuckyNumbers() {
  const nums = new Set();
  while (nums.size < 6) {
    nums.add(Math.floor(Math.random() * 49) + 1);
  }
  return `LUCKY NUMBERS: ${Array.from(nums).sort((a, b) => a - b).join(" · ")}`;
}

// Inline SVG for each fortune cookie
function createCookieSVG(slipSide = "right") {
  const isLeft = slipSide === "left";
  return `
    <svg viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Paper Slip -->
      ${
        isLeft
          ? `<polygon points="56,92 22,114 44,132 76,106" fill="#F4F2EE" stroke="#E2DDD5" stroke-width="1"/>`
          : `<polygon points="144,92 178,114 156,132 124,106" fill="#F4F2EE" stroke="#E2DDD5" stroke-width="1"/>`
      }
      <!-- Back/Inner Fold Shadow -->
      <path d="M35 88 C45 30, 155 30, 165 88 C145 112, 55 112, 35 88 Z" fill="#C47E2C"/>
      <!-- Left Lobe -->
      <path d="M100 28 C52 28, 22 68, 34 102 C44 126, 86 122, 108 94 C94 74, 92 50, 100 28 Z" fill="#E3A354"/>
      <!-- Center Crease Shadow -->
      <path d="M100 28 C90 52, 92 76, 108 94 L118 84 C104 68, 102 48, 100 28 Z" fill="#B56E22" opacity="0.65"/>
      <!-- Right Lobe -->
      <path d="M100 28 C148 28, 178 68, 166 102 C156 126, 114 122, 92 94 C106 74, 108 50, 100 28 Z" fill="#DDA052"/>
      <!-- Highlight Rim -->
      <path d="M44 64 C56 40, 82 32, 98 31" stroke="#F2BE79" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
    </svg>
  `;
}

// Render 8 cookies in the grid
function renderCookies() {
  cookieGrid.innerHTML = "";
  for (let i = 0; i < COOKIE_COUNT; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cookie-btn";
    btn.setAttribute("aria-label", `Fortune cookie ${i + 1}`);
    btn.innerHTML = createCookieSVG(SLIP_DIRECTIONS[i % SLIP_DIRECTIONS.length]);

    btn.addEventListener("click", () => {
      btn.classList.add("cracked");
      openRandomFortune();
    });

    cookieGrid.appendChild(btn);
  }
}

function openRandomFortune() {
  const pool = getAllFortunes();
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  fortuneText.textContent = `“${chosen}”`;
  luckyNumbers.textContent = generateLuckyNumbers();
  fortuneModal.hidden = false;
}

function closeAllModals() {
  fortuneModal.hidden = true;
  submitModal.hidden = true;
}

// Event Listeners
closeFortuneBtn.addEventListener("click", closeAllModals);
pickAnotherBtn.addEventListener("click", closeAllModals);

writeFromModalBtn.addEventListener("click", () => {
  fortuneModal.hidden = true;
  submitModal.hidden = false;
  newFortuneInput.focus();
});

openSubmitBtn.addEventListener("click", () => {
  submitModal.hidden = false;
  newFortuneInput.focus();
});

closeSubmitBtn.addEventListener("click", closeAllModals);

// Close modal when clicking backdrop or pressing Escape
[fortuneModal, submitModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeAllModals();
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllModals();
});

// Character counter & form submission
newFortuneInput.addEventListener("input", () => {
  charCount.textContent = `${newFortuneInput.value.length} / 140`;
});

fortuneForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = newFortuneInput.value.trim();
  if (!text) return;

  saveCustomFortune(text);
  newFortuneInput.value = "";
  charCount.textContent = "0 / 140";
  submitModal.hidden = true;

  // Immediately show the newly baked fortune
  fortuneText.textContent = `“${text}”`;
  luckyNumbers.textContent = generateLuckyNumbers();
  fortuneModal.hidden = false;
});

// initialize
renderCookies();
