/* ==========================================================
   Point 9: Objects — each card is an object with properties
   Point 8: Variables & Arrays
========================================================== */

const cardData = [
    { emoji: "😀", pair: "smile" },
    { emoji: "🐱", pair: "cat" },
    { emoji: "🍎", pair: "apple" },
    { emoji: "⚽", pair: "ball" },
    { emoji: "🚗", pair: "car" },
    { emoji: "🎈", pair: "balloon" },
    { emoji: "🌸", pair: "flower" },
    { emoji: "🐼", pair: "panda" }
];

// Point 5 & 9: Duplicate every card object to make pairs (Array)
let cards = [...cardData, ...cardData];

// Point 10: DOM references
const gameBoard = document.getElementById("gameBoard");
const movesEl = document.getElementById("moves");
const timerEl = document.getElementById("timer");
const bestTimeEl = document.getElementById("bestTime");
const restartBtn = document.getElementById("restartBtn");
const winMessage = document.getElementById("winMessage");

/* ==========================================================
   Point 13: State Management — all game state lives here
========================================================== */

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let totalPairs = cardData.length;

let timerInterval = null;
let secondsElapsed = 0;
let timerStarted = false;

/* ==========================================================
   Point 4: Local Storage — remember best time across sessions
========================================================== */

function loadBestTime() {
    const saved = localStorage.getItem("bestTime");
    if (saved) {
        bestTimeEl.textContent = formatTime(Number(saved));
    }
}

function saveBestTimeIfBetter(finalSeconds) {
    const saved = localStorage.getItem("bestTime");
    if (!saved || finalSeconds < Number(saved)) {
        localStorage.setItem("bestTime", finalSeconds);
        bestTimeEl.textContent = formatTime(finalSeconds);
    }
}

/* ==========================================================
   Point 8: Time — timer logic
========================================================== */

function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const secs = (totalSeconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
}

function startTimer() {
    if (timerStarted) return;
    timerStarted = true;
    timerInterval = setInterval(function () {
        secondsElapsed++;
        timerEl.textContent = formatTime(secondsElapsed);
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerStarted = false;
}

/* ==========================================================
   Point 3: Shuffle Cards (Fisher-Yates)
========================================================== */

function shuffleCards(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/* ==========================================================
   Point 2, 3, 12: Function to build & render the board (loop)
========================================================== */

function renderBoard() {
    gameBoard.innerHTML = "";

    cards.forEach(function (item) {
        const card = document.createElement("div");
        card.classList.add("card");
        card.classList.add(item.pair);

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front">?</div>
                <div class="card-back">${item.emoji}</div>
            </div>
        `;

        // Point 11: JS event listener
        card.addEventListener("click", flipCard);

        gameBoard.appendChild(card);
    });
}

/* ==========================================================
   Point 3, 12: Flip Card function
========================================================== */

function flipCard() {

    if (lockBoard) return;
    if (this === firstCard) return;
    if (this.classList.contains("correct")) return;
    if (this.classList.contains("flipped")) return;

    startTimer(); // starts on first click only

    this.classList.add("flipped");

    if (firstCard == null) {
        firstCard = this;
        return;
    }

    secondCard = this;
    moves++;
    movesEl.textContent = moves;

    checkMatch();
}

/* ==========================================================
   Point 6, 12: Check Match (ID/pair comparison)
========================================================== */

function checkMatch() {

    const isMatch = firstCard.classList[1] === secondCard.classList[1];

    if (isMatch) {
        firstCard.classList.add("correct");
        secondCard.classList.add("correct");

        matchedPairs++;
        resetTurn();

        if (matchedPairs === totalPairs) {
            handleWin();
        }

    } else {
        lockBoard = true;

        setTimeout(function () {
            firstCard.classList.remove("flipped");
            secondCard.classList.remove("flipped");
            resetTurn();
        }, 800);
    }
}

function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

/* ==========================================================
   Point 12, 13: Win condition
========================================================== */

function handleWin() {
    stopTimer();
    saveBestTimeIfBetter(secondsElapsed);
    winMessage.classList.remove("hidden");
}

/* ==========================================================
   Point 5, 12, 13: Start / Restart game (reset all state)
========================================================== */

function startGame() {
    // Reset state
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    moves = 0;
    matchedPairs = 0;
    secondsElapsed = 0;

    movesEl.textContent = 0;
    timerEl.textContent = "00:00";
    winMessage.classList.add("hidden");

    stopTimer();

    // Point 5: Reshuffle every time page loads / restarts
    cards = shuffleCards([...cardData, ...cardData]);

    renderBoard();
}

/* ==========================================================
   Point 11: Restart button event
========================================================== */

restartBtn.addEventListener("click", startGame);

/* ==========================================================
   Initialize on page load (Point 5: page refresh -> reshuffle)
========================================================== */

loadBestTime();
startGame();