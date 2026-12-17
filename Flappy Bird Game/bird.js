const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.querySelector("#score");
const bestScoreText = document.querySelector("#bestScore");
const result = document.querySelector("#result");
const restart = document.querySelector("#restart");

// Game Settings

const width = canvas.width;
const height = canvas.height;

const groundHeight = 30;

const gravity = 0.28;
const jump = -5;

const pipeWidth = 50;
const pipeGap = 115;
const pipeSpeed = 2;

let bird;
let pipes;

let score = 0;
let bestScore = 0;

let frame = 0;
let gameStarted = false;
let gameOver = false;

// Create Bird

function createBird() {

    bird = {
        x: 150,
        y: 140,
        width: 28,
        height: 22,
        velocity: 0
    };
}

// Create Pipes

function createPipe() {

    const minTop = 35;
    const maxTop = height - groundHeight - pipeGap - 35;

    const topHeight =
        Math.floor(Math.random() * (maxTop - minTop + 1))
        + minTop;

    pipes.push({
        x: width,
        top: topHeight,
        bottom: topHeight + pipeGap,
        passed: false
    });
}

// Draw Background

function drawBackground() {

    // Blue Sky

    ctx.fillStyle = "#008cba";
    ctx.fillRect(0, 0, width, height);

    // Clouds

    ctx.fillStyle = "#00a7d8";

    for (let i = 0; i < width; i += 65) {

        ctx.beginPath();

        ctx.arc(i + 20, height - 85, 30, 0, Math.PI * 2);

        ctx.fill();
    }

    // Buildings

    for (let i = 0; i < width; i += 35) {

        let buildingHeight = 20 + (i % 4) * 8;

        ctx.fillStyle = "#006c86";

        ctx.fillRect(
            i,
            height - groundHeight - buildingHeight,
            27,
            buildingHeight
        );

        // Windows

        ctx.fillStyle = "#ffde35";

        for (let y = height - groundHeight - buildingHeight + 7;
             y < height - groundHeight - 3;
             y += 9) {

            for (let x = i + 5; x < i + 24; x += 8) {

                ctx.fillRect(x, y, 3, 4);
            }
        }
    }

    // Green Ground

    ctx.fillStyle = "#168c00";

    ctx.fillRect(
        0,
        height - groundHeight,
        width,
        groundHeight
    );
}

// Draw Bird

function drawBird() {

    // Body

    ctx.fillStyle = "#ffcc00";

    ctx.beginPath();

    ctx.ellipse(
        bird.x + bird.width / 2,
        bird.y + bird.height / 2,
        14,
        11,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.strokeStyle = "#8b4513";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wing

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.ellipse(
        bird.x + 10,
        bird.y + 13,
        8,
        5,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.stroke();

    // Eye

    ctx.fillStyle = "white";

    ctx.fillRect(
        bird.x + 17,
        bird.y + 3,
        7,
        8
    );

    ctx.fillStyle = "black";

    ctx.fillRect(
        bird.x + 21,
        bird.y + 6,
        3,
        3
    );

    // Beak

    ctx.fillStyle = "#ff6600";

    ctx.fillRect(
        bird.x + 25,
        bird.y + 12,
        9,
        5
    );
}

// Draw Pipes

function drawPipes() {

    pipes.forEach((pipe) => {

        // Green Gradient

        let gradient = ctx.createLinearGradient(
            pipe.x,
            0,
            pipe.x + pipeWidth,
            0
        );

        gradient.addColorStop(0, "#387c13");
        gradient.addColorStop(0.35, "#c6f56c");
        gradient.addColorStop(0.7, "#73b92d");
        gradient.addColorStop(1, "#275d12");

        ctx.fillStyle = gradient;

        // Top Pipe

        ctx.fillRect(
            pipe.x,
            0,
            pipeWidth,
            pipe.top
        );

        // Top Pipe Cap

        ctx.fillRect(
            pipe.x - 5,
            pipe.top - 18,
            pipeWidth + 10,
            18
        );

        // Bottom Pipe

        ctx.fillRect(
            pipe.x,
            pipe.bottom,
            pipeWidth,
            height - pipe.bottom - groundHeight
        );

        // Bottom Pipe Cap

        ctx.fillRect(
            pipe.x - 5,
            pipe.bottom,
            pipeWidth + 10,
            18
        );

        // Pipe Borders

        ctx.strokeStyle = "#29520e";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            pipe.x,
            0,
            pipeWidth,
            pipe.top
        );

        ctx.strokeRect(
            pipe.x,
            pipe.bottom,
            pipeWidth,
            height - pipe.bottom - groundHeight
        );
    });
}

// Bird Movement

function updateBird() {

    bird.velocity += gravity;

    bird.y += bird.velocity;

    // Ground Collision

    if (bird.y + bird.height >= height - groundHeight) {

        bird.y = height - groundHeight - bird.height;

        endGame();
    }

    // Top Collision

    if (bird.y <= 0) {

        bird.y = 0;
        bird.velocity = 0;
    }
}

// Update Pipes

function updatePipes() {

    if (frame % 100 === 0) {
        createPipe();
    }

    pipes.forEach((pipe) => {

        pipe.x -= pipeSpeed;

        // Collision Detection

        if (
            bird.x + bird.width > pipe.x &&
            bird.x < pipe.x + pipeWidth
        ) {

            if (
                bird.y < pipe.top ||
                bird.y + bird.height > pipe.bottom
            ) {

                endGame();
            }
        }

        // Increase Score

        if (
            !pipe.passed &&
            pipe.x + pipeWidth < bird.x
        ) {

            score++;

            scoreText.innerText = score;

            pipe.passed = true;

            if (score > bestScore) {

                bestScore = score;

                bestScoreText.innerText = bestScore;
            }
        }
    });

    // Remove Old Pipes

    pipes = pipes.filter((pipe) => {
        return pipe.x + pipeWidth > -10;
    });
}

// Bird Jump

function fly() {

    if (gameOver) return;

    if (!gameStarted) {

        gameStarted = true;
        result.innerText = "";
    }

    bird.velocity = jump;
}

// Game Over

function endGame() {

    if (gameOver) return;

    gameOver = true;
    gameStarted = false;

    result.innerText = "💀 Game Over! Score: " + score;
}

// Restart Game

function startGame() {

    createBird();

    pipes = [];

    score = 0;
    frame = 0;

    gameStarted = false;
    gameOver = false;

    scoreText.innerText = score;

    result.innerText = "Press Space or Click to Start";

    drawGame();
}

// Draw Everything

function drawGame() {

    drawBackground();

    drawPipes();

    drawBird();
}

// Game Loop

function gameLoop() {

    if (gameStarted && !gameOver) {

        updateBird();

        if (!gameOver) {
            updatePipes();
        }

        frame++;
    }

    drawGame();

    requestAnimationFrame(gameLoop);
}

// Keyboard Control

document.addEventListener("keydown", (event) => {

    if (
        event.code === "Space" ||
        event.code === "ArrowUp"
    ) {

        event.preventDefault();

        if (!event.repeat) {
            fly();
        }
    }
});

// Mouse and Touch Control

canvas.addEventListener("pointerdown", () => {
    fly();
});

// Restart Button

restart.addEventListener("click", () => {
    startGame();
});

// Start Game

startGame();
gameLoop();