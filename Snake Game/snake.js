const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.querySelector("#score");
const restart = document.querySelector("#restart");
const result = document.querySelector("#result");

const box = 14;

const rows = canvas.height / box;
const columns = canvas.width / box;

const totalRows = Math.floor(rows);
const totalColumns = Math.floor(columns);

let snake;
let food;
let direction;
let nextDirection;
let score;
let game;
let gameOver;

// Start Game

function startGame() {

    clearInterval(game);

    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = "RIGHT";
    nextDirection = "RIGHT";

    score = 0;
    gameOver = false;

    scoreText.innerText = score;
    result.innerText = "";

    createFood();

    drawGame();

    game = setInterval(updateGame, 120);
}

// Create Food

function createFood() {

    let available = [];

    for (let y = 0; y < totalRows; y++) {
        for (let x = 0; x < totalColumns; x++) {

            if (!snake.some(part => part.x === x && part.y === y)) {
                available.push({ x, y });
            }
        }
    }

    if (available.length === 0) {
        clearInterval(game);
        gameOver = true;
        result.innerText = "🏆 You Win!";
        return;
    }

    food = available[Math.floor(Math.random() * available.length)];
}

// Draw Game

function drawGame() {

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Snake

    snake.forEach((part) => {

        ctx.fillStyle = "#63db35";
        ctx.fillRect(
            part.x * box,
            part.y * box,
            box,
            box
        );

        ctx.strokeStyle = "#45b623";
        ctx.strokeRect(
            part.x * box,
            part.y * box,
            box,
            box
        );

    });

    // Draw Food

    if (food) {
        ctx.fillStyle = "#ff3025";
        ctx.fillRect(
            food.x * box,
            food.y * box,
            box,
            box
        );
    }
}

// Update Game

function updateGame() {

    if (gameOver) return;

    direction = nextDirection;

    let head = { ...snake[0] };

    if (direction === "UP") head.y--;
    if (direction === "DOWN") head.y++;
    if (direction === "LEFT") head.x--;
    if (direction === "RIGHT") head.x++;

    // Wall Collision

    if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= totalColumns ||
        head.y >= totalRows
    ) {
        endGame();
        return;
    }

    const eating = head.x === food.x && head.y === food.y;

    // Self Collision
    // Moving onto the old tail position is allowed if not eating.

    const body = eating ? snake : snake.slice(0, -1);

    if (body.some(part => part.x === head.x && part.y === head.y)) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (eating) {

        score += 10;
        scoreText.innerText = score;

        createFood();

    } else {

        snake.pop();
    }

    drawGame();
}

// Game Over

function endGame() {

    clearInterval(game);

    gameOver = true;

    result.innerText = "💀 Game Over! Your Score: " + score;
}

// Keyboard Controls

document.addEventListener("keydown", (event) => {

    const keys = {
        ArrowUp: "UP",
        ArrowDown: "DOWN",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT"
    };

    const newDirection = keys[event.key];

    if (!newDirection) return;

    event.preventDefault();

    const opposite = {
        UP: "DOWN",
        DOWN: "UP",
        LEFT: "RIGHT",
        RIGHT: "LEFT"
    };

    if (newDirection !== opposite[direction]) {
        nextDirection = newDirection;
    }

});

// Restart Button

restart.addEventListener("click", () => {
    startGame();
});

// Start Snake Game

startGame();