// main.js
// FORTUNE FACTORY
// click a cookie -> read a stranger's fortune -> send your own


// ---------- SETUP ----------

// to share fortunes between people, paste your Supabase info here
// if these are empty, fortunes are only saved in your own browser
var SUPABASE_URL = "";
var SUPABASE_KEY = "";

// starter fortunes so the cookies are never empty
var starterFortunes = [
  "Your fortune is in another fortune.",
  "Drink water. Text back. Both matter.",
  "The person ahead of you in line is also doing their best.",
  "You will soon find the charger you thought you lost.",
  "Today is a good day to call someone you miss.",
  "Be the reason a stranger holds the door.",
  "The soup is better the second day. So are you.",
  "Whatever you are avoiding takes ten minutes.",
  "Someone is glad you exist and has never said so.",
  "A small risk this week will be a good story later.",
  "Nobody knows what they are doing. Proceed anyway.",
  "Your next idea is hiding in a boring afternoon.",
  "You are not behind. There is no race.",
  "Eat the dessert first. It is a sign.",
  "Luck is mostly showing up and being kind.",
  "Look up. The sky is doing something."
];

// the fortune the person just sent (so they don't get it back right away)
var myLastFortune = "";

// grab the things on the page we need
var screens = document.querySelectorAll(".screen");
var shelf = document.getElementById("shelf");
var crackScreen = document.getElementById("crack");
var stage = document.getElementById("stage");
var statusText = document.getElementById("status");
var fortuneText = document.getElementById("fortune");
var sendScreen = document.getElementById("send");
var textBox = document.getElementById("text");
var counter = document.getElementById("count");
var sendButton = document.getElementById("submit");
var note = document.getElementById("note");


// ---------- SMALL HELPERS ----------

// pick a random whole number from 0 up to (but not including) max
function randomNumber(max) {
  return Math.floor(Math.random() * max);
}

// show one screen and hide the others
function showScreen(id) {
  for (var i = 0; i < screens.length; i++) {
    if (screens[i].id === id) {
      screens[i].classList.add("on");
    } else {
      screens[i].classList.remove("on");
    }
  }
  window.scrollTo(0, 0);
}


// ---------- SAVING AND LOADING FORTUNES ----------

// get the fortunes people sent in (from supabase or this browser)
async function getSavedFortunes() {
  var saved = [];

  if (SUPABASE_URL !== "" && SUPABASE_KEY !== "") {
    try {
      var url = SUPABASE_URL + "/rest/v1/fortunes?select=text&order=created_at.desc&limit=200";
      var response = await fetch(url, {
        headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY }
      });
      var rows = await response.json();
      for (var i = 0; i < rows.length; i++) {
        saved.push(rows[i].text);
      }
    } catch (error) {
      console.log("could not load fortunes", error);
    }
  } else {
    try {
      saved = JSON.parse(localStorage.getItem("fortunes")) || [];
    } catch (error) {
      saved = [];
    }
  }

  return saved;
}

// save one new fortune
async function saveFortune(text) {
  if (SUPABASE_URL !== "" && SUPABASE_KEY !== "") {
    var response = await fetch(SUPABASE_URL + "/rest/v1/fortunes", {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: text })
    });
    if (!response.ok) {
      throw new Error("could not save");
    }
  } else {
    var saved = await getSavedFortunes();
    saved.push(text);
    try {
      localStorage.setItem("fortunes", JSON.stringify(saved));
    } catch (error) {
      console.log("could not save to browser", error);
    }
  }
}


// ---------- SCREEN 1: CHOOSE A COOKIE ----------

// make 8 cookies, each one tilted a different amount
function makeCookies() {
  shelf.innerHTML = "";

  for (var i = 0; i < 8; i++) {
    var tilt = randomNumber(36) - 18;
    var flip = 1;
    if (randomNumber(2) === 0) {
      flip = -1;
    }

    var cookie = document.createElement("button");
    cookie.className = "cookie";
    cookie.style.setProperty("--r", tilt + "deg");
    cookie.setAttribute("aria-label", "Crack cookie " + (i + 1));
    cookie.innerHTML =
      '<svg viewBox="0 0 120 100" style="transform: rotate(' + tilt + "deg) scaleX(" + flip + ')">' +
      '<use href="#cookie"/></svg>';
    cookie.addEventListener("click", crackCookie);

    shelf.appendChild(cookie);
  }
}


// ---------- SCREEN 2: CRACK THE COOKIE ----------

async function crackCookie() {
  // reset from the last cookie
  stage.classList.remove("shaking");
  stage.classList.remove("cracked");
  crackScreen.classList.remove("cracked");
  fortuneText.textContent = "";
  statusText.textContent = "cracking the cookie...";

  showScreen("crack");

  // make the cookie shake
  void stage.offsetWidth; // this line restarts the animation
  stage.classList.add("shaking");

  // load the fortunes and wait 1.2 seconds, at the same time
  var results = await Promise.all([
    getSavedFortunes(),
    new Promise(function (done) { setTimeout(done, 1200); })
  ]);

  // put saved fortunes + starter fortunes together
  var allFortunes = results[0].concat(starterFortunes);

  // don't show the person the fortune they just sent
  var choices = [];
  for (var i = 0; i < allFortunes.length; i++) {
    if (allFortunes[i] !== myLastFortune) {
      choices.push(allFortunes[i]);
    }
  }

  // pick a random one and show it
  fortuneText.textContent = choices[randomNumber(choices.length)];
  stage.classList.remove("shaking");
  stage.classList.add("cracked");
  crackScreen.classList.add("cracked");
  statusText.textContent = "a stranger left this for you";
}


// ---------- SCREEN 3: SEND A FORTUNE ----------

function openSendScreen() {
  sendScreen.classList.remove("sent");
  note.textContent = "";
  showScreen("send");
  textBox.focus();
}

// runs every time the person types
textBox.addEventListener("input", function () {
  counter.textContent = textBox.value.length + " / 140";
  note.textContent = "";

  // only let them send if they typed something
  sendButton.disabled = textBox.value.trim() === "";
});

// runs when the person clicks "send fortune"
sendButton.addEventListener("click", async function () {
  var fortune = textBox.value.trim();
  if (fortune === "") {
    return;
  }

  sendButton.disabled = true;

  try {
    await saveFortune(fortune);
    myLastFortune = fortune;
    sendScreen.classList.add("sent");
    note.textContent = "sent. a stranger will find it.";
    textBox.value = "";
    counter.textContent = "0 / 140";
  } catch (error) {
    note.textContent = "couldn't send that one. check your connection and try again.";
    sendButton.disabled = false;
  }
});


// ---------- BUTTONS AND START ----------

function backToCookies() {
  makeCookies();
  showScreen("choose");
}

document.getElementById("toSend").addEventListener("click", openSendScreen);
document.getElementById("toChoose").addEventListener("click", backToCookies);
document.getElementById("another").addEventListener("click", backToCookies);

// start the page
makeCookies();
