const savedStats = localStorage.getItem("gamerx-v2");

const stats = savedStats
  ? JSON.parse(savedStats)
  : { plays: 0, bestReaction: 0, wins: 0 };

const modal = document.getElementById("gameModal");
const gameContent = document.getElementById("gameContent");
const gameTitle = document.getElementById("gameTitle");

const playsDisplay = document.getElementById("plays");
const bestReactionDisplay = document.getElementById("bestReaction");
const winsDisplay = document.getElementById("wins");

function saveStats() {
  localStorage.setItem("gamerx-v2", JSON.stringify(stats));
  updateStatsDisplay();
}

function updateStatsDisplay() {
  playsDisplay.textContent = stats.plays;
  bestReactionDisplay.textContent = stats.bestReaction
    ? `${stats.bestReaction} ms`
    : "0 ms";
  winsDisplay.textContent = stats.wins;
}

function openGame(gameName) {
  modal.classList.add("show");

  if (gameName === "reaction") startReactionTest();
  if (gameName === "rps") startRpsGame();
  if (gameName === "clicker") startClickRush();
}

function closeGame() {
  modal.classList.remove("show");
  gameContent.innerHTML = "";
}

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeGame();
});

function startReactionTest() {
  gameTitle.textContent = "Reaction Test";
  gameContent.innerHTML = `
    <div class="game-area">
      <div id="reactionBox" class="reaction-box">Click here to start</div>
      <div id="reactionResult" class="result">Wait for the signal.</div>
    </div>
  `;

  const box = document.getElementById("reactionBox");
  const result = document.getElementById("reactionResult");

  let waitingForSignal = false;
  let signalTime = 0;
  let timeoutId;

  box.addEventListener("click", () => {
    if (!waitingForSignal) {
      waitingForSignal = true;
      signalTime = 0;
      box.textContent = "WAIT...";
      box.classList.remove("go");

      timeoutId = setTimeout(() => {
        signalTime = performance.now();
        box.textContent = "CLICK!";
        box.classList.add("go");
      }, 800 + Math.random() * 2200);

      return;
    }

    if (signalTime === 0) {
      clearTimeout(timeoutId);
      result.textContent = "Too early. Try again.";
      waitingForSignal = false;
      box.textContent = "Try again";
      return;
    }

    const reactionTime = Math.round(performance.now() - signalTime);

    stats.plays++;
    if (!stats.bestReaction || reactionTime < stats.bestReaction) {
      stats.bestReaction = reactionTime;
    }

    saveStats();

    result.textContent = `Your reaction time: ${reactionTime} ms`;
    box.textContent = "Try again";
    box.classList.remove("go");
    waitingForSignal = false;
    signalTime = 0;
  });
}

function startRpsGame() {
  gameTitle.textContent = "Rock Paper Scissors";
  gameContent.innerHTML = `
    <div class="game-area">
      <div class="choices">
        <button class="button secondary" data-choice="Rock">🪨 Rock</button>
        <button class="button secondary" data-choice="Paper">📄 Paper</button>
        <button class="button secondary" data-choice="Scissors">✂️ Scissors</button>
      </div>
      <div id="rpsResult" class="result">Choose your move.</div>
    </div>
  `;

  document.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => playRps(button.dataset.choice));
  });
}

function playRps(playerChoice) {
  const choices = ["Rock", "Paper", "Scissors"];
  const computerChoice = choices[Math.floor(Math.random() * choices.length)];

  let result = "Draw";

  if (
    (playerChoice === "Rock" && computerChoice === "Scissors") ||
    (playerChoice === "Paper" && computerChoice === "Rock") ||
    (playerChoice === "Scissors" && computerChoice === "Paper")
  ) {
    result = "You win!";
    stats.wins++;
  } else if (playerChoice !== computerChoice) {
    result = "Computer wins";
  }

  stats.plays++;
  saveStats();

  document.getElementById("rpsResult").textContent =
    `${playerChoice} vs ${computerChoice}. ${result}`;
}

function startClickRush() {
  gameTitle.textContent = "Click Rush";
  gameContent.innerHTML = `
    <div class="game-area">
      <div id="clickScore" class="big-score">0</div>
      <p id="clickTimer">10 seconds</p>
      <button id="clickButton" class="button">START</button>
      <div id="clickResult" class="result">Click as fast as you can.</div>
    </div>
  `;

  const scoreDisplay = document.getElementById("clickScore");
  const timerDisplay = document.getElementById("clickTimer");
  const button = document.getElementById("clickButton");
  const result = document.getElementById("clickResult");

  let score = 0;
  let gameRunning = false;
  let endTime = 0;
  let timerId;

  button.addEventListener("click", () => {
    if (!gameRunning) {
      score = 0;
      scoreDisplay.textContent = score;
      gameRunning = true;
      endTime = Date.now() + 10000;
      button.textContent = "CLICK!";
      result.textContent = "Go!";

      timerId = setInterval(() => {
        const remaining = Math.max(0, endTime - Date.now());
        timerDisplay.textContent = `${(remaining / 1000).toFixed(1)} seconds`;

        if (remaining === 0) {
          clearInterval(timerId);
          gameRunning = false;
          button.textContent = "TRY AGAIN";
          result.textContent = `Final score: ${score} clicks`;
          stats.plays++;
          saveStats();
        }
      }, 50);

      return;
    }

    score++;
    scoreDisplay.textContent = score;
  });
}

updateStatsDisplay();
