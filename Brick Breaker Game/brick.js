const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.querySelector("#score");
const livesText = document.querySelector("#lives");
const restart = document.querySelector("#restart");
const result = document.querySelector("#result");

let score = 0;
let lives = 3;
let gameOver = false;

let ball = {
    x: canvas.width / 2,
    y: canvas.height - 60,
    radius: 6,
    dx: 3,
    dy: -3
};

let paddle = {
    x: canvas.width / 2 - 45,
    y: canvas.height - 25,
    width: 90,
    height: 10,
    speed: 7
};

let rightPressed = false;
let leftPressed = false;

const brickRows = 4;
const brickColumns = 10;

const brickWidth = 42;
const brickHeight = 15;
const brickPadding = 5;
const brickOffsetTop = 35;
const brickOffsetLeft = 17;

let bricks = [];

let colors = [
    "#ff2b18",
    "#ff7518",
    "#ffff00",
    "#39ff14"
];

// Create Bricks

function createBricks() {

    bricks = [];

    for (let row = 0; row < brickRows; row++) {

        bricks[row] = [];

        for (let col = 0; col < brickColumns; col++) {

            let brickX =
                col * (brickWidth + brickPadding) +
                brickOffsetLeft;

            let brickY =
                row * (brickHeight + brickPadding) +
                brickOffsetTop;

            bricks[row][col] = {
                x: brickX,
                y: brickY,
                status: 1
            };
        }
    }
}

// Draw Bricks

function drawBricks() {

    for (let row = 0; row < brickRows; row++) {

        for (let col = 0; col < brickColumns; col++) {

            let brick = bricks[row][col];

            if (brick.status === 1) {

                ctx.fillStyle = colors[row];

                ctx.fillRect(
                    brick.x,
                    brick.y,
                    brickWidth,
                    brickHeight
                );

                ctx.strokeStyle = "#111";

                ctx.strokeRect(
                    brick.x,
                    brick.y,
                    brickWidth,
                    brickHeight
                );
            }
        }
    }
}

// Draw Ball

function drawBall() {

    ctx.beginPath();

    ctx.arc(
        ball.x,
        ball.y,
        ball.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "white";
    ctx.fill();

    ctx.closePath();
}

// Draw Paddle

function drawPaddle() {

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        paddle.x,
        paddle.y,
        paddle.width,
        paddle.height
    );
}

// Brick Collision

function collisionDetection() {

    for (let row = 0; row < brickRows; row++) {

        for (let col = 0; col < brickColumns; col++) {

            let brick = bricks[row][col];

            if (brick.status === 1) {

                if (
                    ball.x + ball.radius > brick.x &&
                    ball.x - ball.radius < brick.x + brickWidth &&
                    ball.y + ball.radius > brick.y &&
                    ball.y - ball.radius < brick.y + brickHeight
                ) {

                    ball.dy = -ball.dy;

                    brick.status = 0;

                    score += 10;

                    scoreText.innerText =
                        String(score).padStart(4, "0");

                    if (score === brickRows * brickColumns * 10) {

                        endGame("🎉 YOU WIN!");
                    }

                    return;
                }
            }
        }
    }
}

// Reset Ball

function resetBall() {

    ball.x = canvas.width / 2;
    ball.y = canvas.height - 60;

    ball.dx = 3;
    ball.dy = -3;

    paddle.x = canvas.width / 2 - paddle.width / 2;
}

// Game Over

function endGame(message) {

    gameOver = true;

    result.innerText = message;
}

// Draw Game

function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBricks();
    drawBall();
    drawPaddle();
}

// Update Game

function updateGame() {

    if (gameOver) return;

    if (rightPressed) {
        paddle.x += paddle.speed;
    }

    if (leftPressed) {
        paddle.x -= paddle.speed;
    }

    if (paddle.x < 0) {
        paddle.x = 0;
    }

    if (paddle.x + paddle.width > canvas.width) {
        paddle.x = canvas.width - paddle.width;
    }

    ball.x += ball.dx;
    ball.y += ball.dy;

    // Left and Right Walls

    if (
        ball.x + ball.radius >= canvas.width ||
        ball.x - ball.radius <= 0
    ) {
        ball.dx = -ball.dx;
    }

    // Top Wall

    if (ball.y - ball.radius <= 0) {
        ball.dy = -ball.dy;
    }

    // Paddle Collision

    if (
        ball.dy > 0 &&
        ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.x + ball.radius >= paddle.x &&
        ball.x - ball.radius <= paddle.x + paddle.width
    ) {

        ball.dy = -Math.abs(ball.dy);

        let hitPosition =
            (ball.x - (paddle.x + paddle.width / 2)) /
            (paddle.width / 2);

        ball.dx = hitPosition * 4;
        ball.y = paddle.y - ball.radius;
    }

    // Bottom Wall

    if (ball.y - ball.radius > canvas.height) {

        lives--;

        livesText.innerText = lives;

        if (lives <= 0) {
            endGame("💀 GAME OVER!");
            drawGame();
            return;
        }

        resetBall();
    }

    collisionDetection();

    drawGame();
}

// Keyboard Controls

document.addEventListener("keydown", (event) => {

    if (event.key === "ArrowRight") {
        rightPressed = true;
        event.preventDefault();
    }

    if (event.key === "ArrowLeft") {
        leftPressed = true;
        event.preventDefault();
    }
});

document.addEventListener("keyup", (event) => {

    if (event.key === "ArrowRight") {
        rightPressed = false;
    }

    if (event.key === "ArrowLeft") {
        leftPressed = false;
    }
});

// Restart Game

function startGame() {

    score = 0;
    lives = 3;
    gameOver = false;

    rightPressed = false;
    leftPressed = false;

    scoreText.innerText = "0000";
    livesText.innerText = "3";
    result.innerText = "";

    createBricks();
    resetBall();
    drawGame();
}

restart.addEventListener("click", startGame);

// Game Loop

function gameLoop() {

    updateGame();

    requestAnimationFrame(gameLoop);
}

startGame();
gameLoop();