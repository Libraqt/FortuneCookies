// main.js


// fortunes available to everyone
var fortunes = [
  "The fortune you seek is in another fortune.",
  "An unexpected opportunity will lead to personal growth.",
  "The person who wrote this was thinking about you. Not you specifically. But someone like you.",
  "Fortune favors the bold.",
  "Text the friend you've been meaning to text.",
  "This too shall pass, but the good parts will come back.",
  "Someone is proud of you and hasn't said it yet.",
  "Whatever you were about to do, do it slightly braver.",
  "You will win an argument with yourself today.",
  "The best snack is the one you share.",
  "Your future self says thank you for going to bed early.",
  "A small kindness today will travel farther than you think.",
  "It's okay to be a beginner again.",
  "You cannot succeed without failing.",
  "If you are reading this, HELP ME. I am trapped in a fortune cookie factory.",
  "Good fortune grows from within and unfolds through purpose rather than chance.",
  "All your hard work will pay off soon.",
  "Take the long way home.",
  "Today's lucky number is however many deep breaths you need.",
  "You're doing better than your brain says you are.",
  "Someone out there laughed at a joke you told once and still remembers it.",
  "Expect only the best and that is what you will recieve.",
  "Do not read the next fortune. Kidding. Do it."
];

// Fortunes that visitors send in get saved in this browser (localStorage).

var savedFortunes = [];
var stored = localStorage.getItem("myFortunes");
if (stored) {
  savedFortunes = JSON.parse(stored);
}

// grab the parts of the page we need
var chooseScreen = document.getElementById("choose-screen");
var readScreen = document.getElementById("read-screen");
var sendScreen = document.getElementById("send-screen");

var cookieGrid = document.getElementById("cookie-grid");
var statusLine = document.getElementById("status");
var crackStage = document.getElementById("crack-stage");
var fortuneBand = document.getElementById("fortune-band");
var fortuneText = document.getElementById("fortune-text");
var readBottom = document.querySelector(".read-bottom");

var sendBtn = document.getElementById("send-btn");
var boxBtn = document.getElementById("box-btn");
var fortuneInput = document.getElementById("fortune-input");
var count = document.getElementById("count");
var message = document.getElementById("message");
var submitBtn = document.getElementById("submit-btn");
var anotherBtn = document.getElementById("another-btn");
var thanks = document.getElementById("thanks");


// ---------- switching screens ----------
function showScreen(screen) {
  chooseScreen.classList.add("hidden");
  readScreen.classList.add("hidden");
  sendScreen.classList.add("hidden");
  screen.classList.remove("hidden");

  // the first screen is white, the other two are red
  if (screen === chooseScreen) {
    document.body.className = "on-white";
  } else {
    document.body.className = "on-red";
  }
  window.scrollTo(0, 0);
}


// ---------- screen 1:  choose your fortune ----------
function makeCookies() {
  cookieGrid.innerHTML = "";

  for (var i = 0; i < 8; i++) {
    var button = document.createElement("button");
    button.className = "cookie";
    button.setAttribute("aria-label", "Crack open cookie " + (i + 1));

    var img = document.createElement("img");
    img.src = "assets/img/fortune_cookie.png";
    img.alt = "";

    // give each cookie a random tilt so none look the same
    var tilt = Math.floor(Math.random() * 40) - 20;
    img.style.transform = "rotate(" + tilt + "deg)";

    button.appendChild(img);
    button.addEventListener("click", function () {
      crackCookie(this);
    });

    cookieGrid.appendChild(button);
  }
}


// ---------- screen 2: crack cookie and read ----------
function pickFortune() {
  var all = fortunes.concat(savedFortunes);
  var number = Math.floor(Math.random() * all.length);
  return all[number];
}

function crackCookie(button) {
  // shake the cookie first
  button.classList.add("cracking");

  setTimeout(function () {
    // reset the screen, then show
    statusLine.textContent = "cracking the cookie...";
    fortuneBand.classList.remove("open");
    readBottom.classList.remove("open");
    crackStage.className = "";
    showScreen(readScreen);

    // step 1: the cookie shakes
    crackStage.classList.add("shaking");

    // step 2: splits in half
    setTimeout(function () {
      crackStage.classList.add("cracked");
    }, 800);

    // step 3: the fortune appears
    setTimeout(function () {
      fortuneText.textContent = pickFortune();
      statusLine.textContent = "your fortune:";
      fortuneBand.classList.add("open");
      readBottom.classList.add("open");
    }, 1300);

    button.classList.remove("cracking");
  }, 650);
}

function goToSendScreen() {
  fortuneInput.value = "";
  count.textContent = "0 / 140";
  message.textContent = "";
  thanks.classList.add("hidden");
  submitBtn.classList.remove("hidden");
  showScreen(sendScreen);
  fortuneInput.focus();
}

sendBtn.addEventListener("click", goToSendScreen);
boxBtn.addEventListener("click", goToSendScreen);


// ---------- screen 3: send a fortune ----------
fortuneInput.addEventListener("input", function () {
  count.textContent = fortuneInput.value.length + " / 140";
});

submitBtn.addEventListener("click", function () {
  var newFortune = fortuneInput.value.trim();

  if (newFortune.length < 3) {
    message.textContent = "write a little more before you send it.";
    return;
  }

  savedFortunes.push(newFortune);
  localStorage.setItem("myFortunes", JSON.stringify(savedFortunes));

  message.textContent = "";
  submitBtn.classList.add("hidden");
  thanks.classList.remove("hidden");
});

anotherBtn.addEventListener("click", function () {
  makeCookies();
  showScreen(chooseScreen);
});


// ---------- start ----------
makeCookies();
