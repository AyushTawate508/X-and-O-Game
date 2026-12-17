const gameBoard = document.querySelector("#gameBoard");
const movesText = document.querySelector("#moves");
const timerText = document.querySelector("#timer");
const restart = document.querySelector("#restart");
const darkMode = document.querySelector("#darkMode");
const result = document.querySelector("#result");

let emojis = [
    "🦊", "🧠", "🍕", "🚀", "🍔",
    "🎮", "🌈", "🍩", "🎧", "🐶"
];

let cards = [];
let flippedCards = [];

let moves = 0;
let seconds = 0;
let matchedPairs = 0;

let timer;
let flipTimeout = null;
let lockBoard = false;
let gameStarted = false;

// Shuffle Cards

function shuffleCards() {

    cards = [...emojis, ...emojis];

    for (let i = cards.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));

        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
}

// Timer

function startTimer() {

    clearInterval(timer);

    timer = setInterval(() => {

        seconds++;

        let minutes = Math.floor(seconds / 60);
        let remainingSeconds = seconds % 60;

        timerText.innerText =
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0");

    }, 1000);
}

// Create Game

function startGame() {

    clearInterval(timer);
    clearTimeout(flipTimeout);
    flipTimeout = null;

    moves = 0;
    seconds = 0;
    matchedPairs = 0;
    flippedCards = [];
    lockBoard = false;
    gameStarted = false;

    movesText.innerText = "0";
    timerText.innerText = "00:00";
    result.innerText = "";

    gameBoard.innerHTML = "";

    shuffleCards();

    cards.forEach((emoji) => {

        let card = document.createElement("button");

        card.classList.add("card", "hidden");
        card.type = "button";
        card.innerText = emoji;
        card.setAttribute("aria-label", "Hidden card");

        card.addEventListener("click", () => {

            if (lockBoard) return;

            if (card.classList.contains("matched")) return;

            if (!card.classList.contains("hidden")) return;

            if (!gameStarted) {
                startTimer();
                gameStarted = true;
            }

            card.classList.remove("hidden");
            card.setAttribute("aria-label", emoji);

            flippedCards.push(card);

            if (flippedCards.length === 2) {

                moves++;

                movesText.innerText = moves;

                let firstCard = flippedCards[0];
                let secondCard = flippedCards[1];

                if (firstCard.innerText === secondCard.innerText) {

                    firstCard.classList.add("matched");
                    secondCard.classList.add("matched");

                    flippedCards = [];

                    matchedPairs++;

                    if (matchedPairs === emojis.length) {

                        clearInterval(timer);

                        result.innerText =
                            "🎉 You Win! Moves: " + moves +
                            " | Time: " + timerText.innerText;
                    }

                } else {

                    lockBoard = true;

                    flipTimeout = setTimeout(() => {

                        firstCard.classList.add("hidden");
                        secondCard.classList.add("hidden");

                        firstCard.setAttribute("aria-label", "Hidden card");
                        secondCard.setAttribute("aria-label", "Hidden card");

                        flippedCards = [];
                        lockBoard = false;
                        flipTimeout = null;

                    }, 1000);
                }
            }
        });

        gameBoard.appendChild(card);
    });
}

// Restart Game

restart.addEventListener("click", () => {
    startGame();
});

// Dark Mode

darkMode.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        darkMode.innerText = "☀️ Light Mode";
    } else {
        darkMode.innerText = "🌙 Dark Mode";
    }
});

// Start Game

startGame();