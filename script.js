let level = parseInt(localStorage.getItem("level")) || 1;
let moves = 0;
let timer = 0;
let timerInterval;
let theme = localStorage.getItem("theme") || "Light";
let playerName = localStorage.getItem("playerName") || "";
let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
let selectedIndex = 0;

const emojis = ["😀","😎","😍","🤖","🐱","🐶","🍕","⚽","👽","👻","🌟","🔥","🎮","❤️"];
let cards = [];
let firstCard, secondCard;
let lock = false;

document.body.className = theme.toLowerCase();

function askPlayerName() {
  if (!playerName) {
    playerName = prompt("Enter your player name:");
    localStorage.setItem("playerName", playerName);
  }
  document.getElementById("playerNameDisplay").textContent = "Player: " + playerName;
}

function generateCards() {
  const pairs = Math.min(4 + Math.floor(level / 3), emojis.length);
  cards = [];
  for (let i = 0; i < pairs; i++) cards.push(emojis[i], emojis[i]);
  cards.sort(() => Math.random() - 0.5);
}

function startGame() {
  const game = document.getElementById("game");
  game.innerHTML = "";
  generateCards();
  moves = 0;
  timer = 0;
  updateHUD();

  cards.forEach((emoji, i) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.emoji = emoji;
    card.tabIndex = 0;
    card.addEventListener("click", () => flipCard(card));
    game.appendChild(card);
  });

  selectCard(0);
  startTimer();
}

function selectCard(index) {
  const all = document.querySelectorAll(".card");
  all.forEach(c => c.classList.remove("selected"));
  all[index].classList.add("selected");
  selectedIndex = index;
}

function flipSelectedCard() {
  const card = document.querySelectorAll(".card")[selectedIndex];
  flipCard(card);
}

function flipCard(card) {
  if (lock || card === firstCard) return;
  card.textContent = card.dataset.emoji;
  card.classList.add("flip");

  if (!firstCard) {
    firstCard = card;
  } else {
    secondCard = card;
    moves++;
    checkMatch();
  }
}

function checkMatch() {
  lock = true;
  if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
    firstCard = secondCard = null;
    lock = false;
    checkWin();
  } else {
    setTimeout(() => {
      firstCard.textContent = "";
      secondCard.textContent = "";
      firstCard.classList.remove("flip");
      secondCard.classList.remove("flip");
      firstCard = secondCard = null;
      lock = false;
    }, 700);
  }
}

function checkWin() {
  if ([...document.querySelectorAll(".card")].every(c => c.textContent)) {
    clearInterval(timerInterval);
    document.getElementById("winOverlay").style.display = "flex";
    document.getElementById("results").textContent =
      `Player: ${playerName} | Time: ${timer}s | Moves: ${moves}`;

    leaderboard.push({ name: playerName, score: timer });
    leaderboard.sort((a, b) => a.score - b.score);
    leaderboard = leaderboard.slice(0, 10);
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));

    level = Math.min(level + 1, 100);
    localStorage.setItem("level", level);
  }
}

function updateHUD() {
  document.getElementById("level").textContent = "Level: " + level;
  document.getElementById("moves").textContent = "Moves: " + moves;
  document.getElementById("time").textContent = "Time: " + timer + "s";
}

function startTimer() {
  timerInterval = setInterval(() => {
    timer++;
    updateHUD();
  }, 1000);
}

document.getElementById("nextLevelBtn").onclick = () => {
  document.getElementById("winOverlay").style.display = "none";
  startGame();
};

document.getElementById("leaderboardBtn").onclick = () => {
  const list = document.getElementById("leaderboardList");
  list.innerHTML = leaderboard.map(e => `<li>${e.name}: ${e.score}s</li>`).join("");
  document.getElementById("leaderboardPopup").style.display = "flex";
};

document.getElementById("closeLeaderboard").onclick = () => {
  document.getElementById("leaderboardPopup").style.display = "none";
};

document.getElementById("settingsBtn").onclick = () => {
  document.getElementById("settingsPopup").style.display = "flex";
};

document.getElementById("saveSettings").onclick = () => {
  theme = document.getElementById("theme").value;
  localStorage.setItem("theme", theme);
  document.body.className = theme.toLowerCase();
  document.getElementById("settingsPopup").style.display = "none";
};

document.addEventListener("keydown", e => {
  const all = document.querySelectorAll(".card");
  if (!all.length) return;
  let cols = Math.ceil(Math.sqrt(all.length));

  if (e.key === "ArrowRight") selectCard((selectedIndex + 1) % all.length);
  if (e.key === "ArrowLeft") selectCard((selectedIndex - 1 + all.length) % all.length);
  if (e.key === "ArrowDown") selectCard((selectedIndex + cols) % all.length);
  if (e.key === "ArrowUp") selectCard((selectedIndex - cols + all.length) % all.length);
  if (e.key === "Enter") flipSelectedCard();
});

askPlayerName();
startGame();
