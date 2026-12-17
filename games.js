const cells = document.querySelectorAll(".cell");

const statusText = document.querySelector("#status");

const restartBtn = document.querySelector("#restart");

const resetScoreBtn = document.querySelector("#reset-score");

const scoreX = document.querySelector("#score-x");

const scoreO = document.querySelector("#score-o");

const scoreDraw = document.querySelector("#score-draw");

// Game Variables

let currentPlayer = "X";

let board = ["", "", "", "", "", "", "", "", ""];

let gameActive = true;

let xWins = 0;
let oWins = 0;
let draws = 0;

// Winning Combinations

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Handle Cell Click

cells.forEach((cell) => {

    cell.addEventListener("click", () => {

        const index = Number(cell.dataset.index);

        if (board[index] !== "" || !gameActive) {
            return;
        }

        board[index] = currentPlayer;

        cell.innerText = currentPlayer;

        cell.classList.add(currentPlayer.toLowerCase());

        checkWinner();
    });
});

// Check Winner

function checkWinner() {

    let winningCells = null;

    for (let combination of winningCombinations) {

        const [a, b, c] = combination;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[b] === board[c]
        ) {
            winningCells = combination;
            break;
        }
    }

    if (winningCells) {

        statusText.innerText = `🎉 Player ${currentPlayer} Wins!`;

        gameActive = false;

        winningCells.forEach((index) => {
            cells[index].classList.add("winner");
        });

        if (currentPlayer === "X") {
            xWins++;
            scoreX.innerText = xWins;
        } else {
            oWins++;
            scoreO.innerText = oWins;
        }

        return;
    }

    // Check Draw

    if (!board.includes("")) {

        statusText.innerText = "🤝 It's a Draw!";

        gameActive = false;

        draws++;

        scoreDraw.innerText = draws;

        return;
    }

    // Switch Player

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    statusText.innerText = `Player ${currentPlayer}'s Turn`;
}

// Restart Game

function restartGame() {

    board = ["", "", "", "", "", "", "", "", ""];

    currentPlayer = "X";

    gameActive = true;

    statusText.innerText = "Player X's Turn";

    cells.forEach((cell) => {

        cell.innerText = "";

        cell.classList.remove("x", "o", "winner");
    });
}

// Restart Button

restartBtn.addEventListener("click", restartGame);

// Reset Score Button

resetScoreBtn.addEventListener("click", () => {

    xWins = 0;
    oWins = 0;
    draws = 0;

    scoreX.innerText = 0;
    scoreO.innerText = 0;
    scoreDraw.innerText = 0;

    restartGame();
});