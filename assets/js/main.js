// main.js
// Starter archive of fortunes (new user submissions get appended to localStorage)
const DEFAULT_FORTUNES = [
  "Your fortune is in another fortune.",
  "Someone you passed today is glad you existed.",
  "Drink a glass of water before making your next big decision.",
  "A small detour this week will lead to a surprisingly good story.",
  "You are not behind. You are just on your own timeline.",
  "The thing you've been overthinking is simpler than it feels.",
  "Reply to the text you've been meaning to answer.",
  "Today is a good day to try the restaurant you always walk past."
];

const STORAGE_KEY = "fortune_cookie_archive_v1";

// Load archive from localStorage (or seed with defaults)
function getFortunes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_FORTUNES));
    return [...DEFAULT_FORTUNES];
  }
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [...DEFAULT_FORTUNES];
  } catch {
    return [...DEFAULT_FORTUNES];
  }
}

function addFortune(text) {
  const fortunes = getFortunes();
  fortunes.push(text);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fortunes));
}

function getRandomFortune() {
  const fortunes = getFortunes();
  const randomIndex = Math.floor(Math.random() * fortunes.length);
  return fortunes[randomIndex];
}

// DOM Elements
const viewChoose = document.getElementById("view-choose");
const viewReveal = document.getElementById("view-reveal");
const viewFactory = document.getElementById("view-factory");

const cookieGrid = document.getElementById("cookie-grid");
const crackStatus = document.getElementById("crack-status");
const fortuneSlip = document.getElementById("fortune-slip");
const fortuneText = document.getElementById("fortune-text");

const btnToFactory = document.getElementById("btn-to-factory");
const btnSubmitCookie = document.getElementById("btn-submit-cookie");
const fortuneInput = document.getElementById("fortune-input");
const submitFeedback = document.getElementById("submit-feedback");

// Helper to switch active screen
function showView(targetView) {
  [viewChoose, viewReveal, viewFactory].forEach((view) => {
    view.classList.remove("active");
  });
  targetView.classList.add("active");
}

// Build the 8 cookies on View 1
function renderCookies() {
  cookieGrid.innerHTML = "";
  for (let i = 0; i < 8; i++) {
    const btn = document.createElement("button");
    btn.className = "cookie-btn";
    btn.setAttribute("aria-label", `Crack fortune cookie ${i + 1}`);

    const img = document.createElement("img");
    img.src = "images/cookie.png";
    img.alt = "Fortune cookie";
    img.onerror = () => {
      img.remove();
      const fallback = document.createElement("span");
      fallback.className = "cookie-fallback";
      fallback.textContent = "🥠";
      btn.appendChild(fallback);
    };

    btn.appendChild(img);
    btn.addEventListener("click", () => handleCookieClick(btn));
    cookieGrid.appendChild(btn);
  }
}

// Shake animation -> transition to Reveal view -> unfold paper slip
function handleCookieClick(button) {
  button.classList.add("cracking");

  // Reset reveal state
  fortuneSlip.classList.remove("revealed");
  crackStatus.textContent = "cracking the cookie...";

  setTimeout(() => {
    button.classList.remove("cracking");
    fortuneText.textContent = getRandomFortune();
    showView(viewReveal);

    // Pause briefly for anticipation, then unfold the fortune slip
    setTimeout(() => {
      crackStatus.textContent = "a stranger left this for you:";
      fortuneSlip.classList.add("revealed");
    }, 650);
  }, 550);
}

// Go from Reveal -> Factory
btnToFactory.addEventListener("click", () => {
  submitFeedback.textContent = "";
  fortuneInput.value = "";
  showView(viewFactory);
});

// Submit fortune (if typed) and return to Choose screen
btnSubmitCookie.addEventListener("click", () => {
  const newFortune = fortuneInput.value.trim();

  if (newFortune.length > 0) {
    addFortune(newFortune);
    submitFeedback.textContent = "Fortune sent to the factory!";
    setTimeout(() => {
      showView(viewChoose);
    }, 600);
  } else {
    // Allow users to go eat another cookie even if they skip writing one
    showView(viewChoose);
  }
});

// Initialize
renderCookies();
