const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.querySelector("#score");
const livesText = document.querySelector("#lives");
const levelText = document.querySelector("#level");
const timerText = document.querySelector("#timer");

const resetBtn = document.querySelector("#resetBtn");
const restartBtn = document.querySelector("#restartBtn");

const leftBtn = document.querySelector("#leftBtn");
const rightBtn = document.querySelector("#rightBtn");
const jumpBtn = document.querySelector("#jumpBtn");

const gameMessage = document.querySelector("#gameMessage");
const messageTitle = document.querySelector("#messageTitle");
const messageText = document.querySelector("#messageText");

const W = canvas.width;
const H = canvas.height;

const gravity = 0.55;
const worldWidth = 2000;

let score = 0;
let lives = 3;
let level = 1;
let timeLeft = 60;
let gameOver = false;
let cameraX = 0;
let lastTime = 0;
let timerCounter = 0;

const keys = {
    left: false,
    right: false,
    jump: false
};

const player = {
    x: 50,
    y: 250,
    width: 30,
    height: 34,
    vx: 0,
    vy: 0,
    speed: 4,
    jumpPower: -12,
    onGround: false,
    invincible: 0
};

let platforms = [];
let stars = [];
let enemies = [];

// -------------------------------
// CREATE LEVEL
// -------------------------------

function createLevel() {

    platforms = [
        {x: 0, y: 365, w: 240, h: 35},
        {x: 310, y: 365, w: 200, h: 35},
        {x: 580, y: 365, w: 230, h: 35},
        {x: 880, y: 365, w: 220, h: 35},
        {x: 1170, y: 365, w: 270, h: 35},
        {x: 1500, y: 365, w: 500, h: 35},

        {x: 80, y: 280, w: 120, h: 22},
        {x: 265, y: 220, w: 110, h: 22},
        {x: 440, y: 280, w: 120, h: 22},
        {x: 620, y: 200, w: 120, h: 22},
        {x: 810, y: 275, w: 120, h: 22},
        {x: 1000, y: 210, w: 130, h: 22},
        {x: 1200, y: 280, w: 130, h: 22},
        {x: 1400, y: 205, w: 120, h: 22},
        {x: 1600, y: 275, w: 130, h: 22},
        {x: 1800, y: 210, w: 120, h: 22}
    ];

    stars = [
        {x: 125, y: 245, collected: false},
        {x: 305, y: 180, collected: false},
        {x: 482, y: 240, collected: false},
        {x: 660, y: 160, collected: false},
        {x: 850, y: 235, collected: false},
        {x: 1050, y: 170, collected: false},
        {x: 1245, y: 240, collected: false},
        {x: 1450, y: 165, collected: false},
        {x: 1650, y: 235, collected: false},
        {x: 1850, y: 170, collected: false}
    ];

    enemies = [
        {x: 350, y: 335, w: 28, h: 30,
         start: 320, end: 480, speed: 1.3, direction: 1},

        {x: 650, y: 335, w: 28, h: 30,
         start: 600, end: 780, speed: 1.5, direction: 1},

        {x: 950, y: 335, w: 28, h: 30,
         start: 900, end: 1070, speed: 1.7, direction: 1},

        {x: 1250, y: 335, w: 28, h: 30,
         start: 1190, end: 1410, speed: 1.5, direction: 1},

        {x: 1700, y: 335, w: 28, h: 30,
         start: 1550, end: 1950, speed: 1.8, direction: 1}
    ];

    player.x = 50;
    player.y = 300;
    player.vx = 0;
    player.vy = 0;
    player.invincible = 0;

    cameraX = 0;
    timeLeft = 60;
    timerCounter = 0;

    updateUI();
}

// -------------------------------
// DRAW BACKGROUND
// -------------------------------

function drawBackground() {

    ctx.fillStyle = "#63bbef";
    ctx.fillRect(0, 0, W, H);

    // Mountains
    for (let i = 0; i < 15; i++) {

        let x = i * 180 - (cameraX * 0.2) % 180;

        ctx.fillStyle = "#448fc1";

        ctx.beginPath();
        ctx.moveTo(x - 100, 365);
        ctx.lineTo(x + 90, 120);
        ctx.lineTo(x + 260, 365);
        ctx.fill();
    }

    // Clouds
    function cloud(x, y) {

        ctx.fillStyle = "white";

        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.arc(x + 20, y - 8, 22, 0, Math.PI * 2);
        ctx.arc(x + 45, y, 18, 0, Math.PI * 2);
        ctx.fill();
    }

    cloud(130 - cameraX * 0.1 % 900, 90);
    cloud(520 - cameraX * 0.1 % 900, 145);
    cloud(750 - cameraX * 0.1 % 900, 70);

    // Trees
    for (let i = 0; i < 12; i++) {

        let x = i * 230 + 70 - cameraX * 0.5;

        ctx.fillStyle = "#a77942";
        ctx.fillRect(x, 205, 22, 160);

        ctx.fillStyle = "#68db61";

        ctx.beginPath();
        ctx.arc(x + 10, 180, 48, 0, Math.PI * 2);
        ctx.arc(x - 20, 200, 35, 0, Math.PI * 2);
        ctx.arc(x + 40, 200, 35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#3eaf55";

        ctx.fillRect(x - 20, 215, 60, 8);
    }
}

// -------------------------------
// DRAW PLATFORMS
// -------------------------------

function drawPlatforms() {

    platforms.forEach(p => {

        ctx.fillStyle = "#8f542c";
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = "#51bc39";
        ctx.fillRect(p.x, p.y, p.w, 8);

        ctx.fillStyle = "#a96935";

        for (let i = 0; i < p.w; i += 25) {
            ctx.fillRect(p.x + i, p.y + 12, 3, p.h - 12);
        }

        ctx.strokeStyle = "#5a351f";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);

    });
}

// -------------------------------
// DRAW STARS
// -------------------------------

function drawStar(x, y) {

    ctx.save();

    ctx.translate(x, y);

    ctx.beginPath();

    for (let i = 0; i < 10; i++) {

        const angle = i * Math.PI / 5 - Math.PI / 2;
        const radius = i % 2 === 0 ? 15 : 7;

        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;

        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }

    ctx.closePath();

    ctx.fillStyle = "#ffdc28";
    ctx.fill();

    ctx.strokeStyle = "#935400";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
}

// -------------------------------
// DRAW STRAWBERRY PLAYER
// -------------------------------

function drawPlayer() {

    if (player.invincible > 0 &&
        Math.floor(player.invincible / 6) % 2 === 0) {
        return;
    }

    let x = player.x;
    let y = player.y;

    // Strawberry body
    ctx.fillStyle = "#ef3241";

    ctx.beginPath();
    ctx.ellipse(
        x + 15,
        y + 18,
        15,
        17,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.strokeStyle = "#9b1724";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Leaves
    ctx.fillStyle = "#2eaa35";

    ctx.beginPath();

    ctx.moveTo(x + 2, y + 9);
    ctx.lineTo(x + 9, y + 2);
    ctx.lineTo(x + 15, y + 7);
    ctx.lineTo(x + 21, y + 2);
    ctx.lineTo(x + 28, y + 9);
    ctx.lineTo(x + 16, y + 13);

    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = "white";
    ctx.fillRect(x + 8, y + 16, 5, 7);
    ctx.fillRect(x + 19, y + 16, 5, 7);

    ctx.fillStyle = "black";
    ctx.fillRect(x + 10, y + 18, 3, 4);
    ctx.fillRect(x + 19, y + 18, 3, 4);

    // Smile
    ctx.beginPath();
    ctx.arc(x + 16, y + 25, 4, 0, Math.PI);
    ctx.strokeStyle = "#333";
    ctx.stroke();

    // Strawberry seeds
    ctx.fillStyle = "#ffd56a";
    ctx.fillRect(x + 5, y + 13, 2, 3);
    ctx.fillRect(x + 25, y + 13, 2, 3);
    ctx.fillRect(x + 8, y + 28, 2, 3);
    ctx.fillRect(x + 23, y + 28, 2, 3);
}

// -------------------------------
// DRAW ENEMIES
// -------------------------------

function drawEnemies() {

    enemies.forEach(enemy => {

        ctx.fillStyle = "#7847a8";

        ctx.fillRect(
            enemy.x,
            enemy.y + 7,
            enemy.w,
            enemy.h - 7
        );

        ctx.fillStyle = "#ae73e3";

        ctx.fillRect(
            enemy.x + 3,
            enemy.y,
            enemy.w - 6,
            12
        );

        ctx.fillStyle = "white";

        ctx.fillRect(enemy.x + 6, enemy.y + 12, 5, 6);
        ctx.fillRect(enemy.x + 18, enemy.y + 12, 5, 6);

        ctx.fillStyle = "black";

        ctx.fillRect(enemy.x + 8, enemy.y + 14, 3, 4);
        ctx.fillRect(enemy.x + 18, enemy.y + 14, 3, 4);

    });
}

// -------------------------------
// COLLISION DETECTION
// -------------------------------

function collision(a, b) {

    return (
        a.x < b.x + b.w &&
        a.x + (a.w || a.width) > b.x &&
        a.y < b.y + b.h &&
        a.y + (a.h || a.height) > b.y
    );
}

// -------------------------------
// PLAYER MOVEMENT
// -------------------------------

function movePlayer(step) {

    if (keys.left) {
        player.vx = -player.speed;
    } else if (keys.right) {
        player.vx = player.speed;
    } else {
        player.vx = 0;
    }

    if (keys.jump && player.onGround) {

        player.vy = player.jumpPower;
        player.onGround = false;

    }

    // Horizontal movement
    player.x += player.vx * step;

    player.x = Math.max(
        0,
        Math.min(player.x, worldWidth - player.width)
    );

    // Horizontal platform collisions
    platforms.forEach(p => {

        if (collision(player, p)) {

            if (player.vx > 0) {
                player.x = p.x - player.width;
            }

            if (player.vx < 0) {
                player.x = p.x + p.w;
            }
        }
    });

    // Vertical movement
    const previousY = player.y;

    player.vy += gravity * step;
    player.vy = Math.min(player.vy, 14);

    player.y += player.vy * step;

    player.onGround = false;

    platforms.forEach(p => {

        if (collision(player, p)) {

            if (
                player.vy >= 0 &&
                previousY + player.height <= p.y + 8
            ) {

                player.y = p.y - player.height;
                player.vy = 0;
                player.onGround = true;

            } else if (
                player.vy < 0 &&
                previousY >= p.y + p.h - 8
            ) {

                player.y = p.y + p.h;
                player.vy = 0;
            }
        }

    });

    if (player.y > H + 100) {
        loseLife();
    }

    if (player.invincible > 0) {
        player.invincible -= step;
    }
}

// -------------------------------
// COLLECT STARS
// -------------------------------

function collectStars() {

    stars.forEach(star => {

        if (!star.collected) {

            let dx = player.x + 15 - star.x;
            let dy = player.y + 17 - star.y;

            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 28) {

                star.collected = true;

                score += 100;

                updateUI();
            }
        }
    });

    // Complete level when all stars are collected
    if (stars.every(star => star.collected)) {
        nextLevel();
    }
}

// -------------------------------
// ENEMY MOVEMENT
// -------------------------------

function moveEnemies(step) {

    enemies.forEach(enemy => {

        enemy.x += enemy.speed * enemy.direction * step;

        if (enemy.x >= enemy.end) {
            enemy.x = enemy.end;
            enemy.direction = -1;
        }

        if (enemy.x <= enemy.start) {
            enemy.x = enemy.start;
            enemy.direction = 1;
        }

        if (
            collision(player, enemy) &&
            player.invincible <= 0
        ) {

            // Jumping on enemy
            if (
                player.vy > 0 &&
                player.y + player.height <
                enemy.y + 18
            ) {

                player.vy = -9;

                score += 50;

                enemy.x = enemy.start;

                updateUI();

            } else {

                loseLife();
            }
        }
    });
}

// -------------------------------
// LOSE LIFE
// -------------------------------

function loseLife() {

    if (player.invincible > 0 || gameOver) {
        return;
    }

    lives--;

    updateUI();

    if (lives <= 0) {

        endGame("GAME OVER!", "Final Score: " + score);
        return;

    }

    // Respawn
    player.x = 50;
    player.y = 300;
    player.vx = 0;
    player.vy = 0;

    player.invincible = 90;
    cameraX = 0;
}

// -------------------------------
// NEXT LEVEL
// -------------------------------

function nextLevel() {

    level++;

    score += timeLeft * 10;

    createLevel();

    // Make enemies faster each level
    enemies.forEach(enemy => {
        enemy.speed += (level - 1) * 0.3;
    });

    updateUI();
}

// -------------------------------
// UPDATE SCORE
// -------------------------------

function updateUI() {

    scoreText.innerText = "SCORE: " + score;

    livesText.innerText = "❤️".repeat(lives);

    levelText.innerText = "LEVEL " + level;

    timerText.innerText = "TIME " + timeLeft;
}

// -------------------------------
// GAME OVER
// -------------------------------

function endGame(title, text) {

    gameOver = true;

    messageTitle.innerText = title;
    messageText.innerText = text;

    gameMessage.hidden = false;
}

// -------------------------------
// RESTART GAME
// -------------------------------

function restartGame() {

    score = 0;
    lives = 3;
    level = 1;
    gameOver = false;

    keys.left = false;
    keys.right = false;
    keys.jump = false;

    gameMessage.hidden = true;

    createLevel();
}

resetBtn.addEventListener("click", restartGame);
restartBtn.addEventListener("click", restartGame);

// -------------------------------
// KEYBOARD CONTROLS
// -------------------------------

document.addEventListener("keydown", (e) => {

    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", " "]
        .includes(e.key)
    ) {
        e.preventDefault();
    }

    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        keys.left = true;
    }

    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        keys.right = true;
    }

    if (
        e.key === "ArrowUp" ||
        e.key === " " ||
        e.key.toLowerCase() === "w"
    ) {
        keys.jump = true;
    }
});

document.addEventListener("keyup", (e) => {

    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        keys.left = false;
    }

    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        keys.right = false;
    }

    if (
        e.key === "ArrowUp" ||
        e.key === " " ||
        e.key.toLowerCase() === "w"
    ) {
        keys.jump = false;
    }
});

// -------------------------------
// MOBILE BUTTON CONTROLS
// -------------------------------

function setupButton(button, key) {

    button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        keys[key] = true;

        if (button.setPointerCapture) {
            button.setPointerCapture(e.pointerId);
        }
    });

    button.addEventListener("pointerup", () => {
        keys[key] = false;
    });

    button.addEventListener("pointercancel", () => {
        keys[key] = false;
    });

    button.addEventListener("lostpointercapture", () => {
        keys[key] = false;
    });
}

setupButton(leftBtn, "left");
setupButton(rightBtn, "right");
setupButton(jumpBtn, "jump");

window.addEventListener("blur", () => {
    keys.left = false;
    keys.right = false;
    keys.jump = false;
});

// -------------------------------
// DRAW FINISH FLAG
// -------------------------------

function drawFinish() {

    const x = worldWidth - 65;

    ctx.fillStyle = "#eeeeee";
    ctx.fillRect(x, 240, 5, 125);

    ctx.fillStyle = "#ffdc28";

    ctx.beginPath();
    ctx.moveTo(x + 5, 240);
    ctx.lineTo(x + 55, 255);
    ctx.lineTo(x + 5, 270);
    ctx.fill();
}

// -------------------------------
// GAME LOOP
// -------------------------------

function gameLoop(timestamp) {

    if (!lastTime) {
        lastTime = timestamp;
    }

    const delta = Math.min(timestamp - lastTime, 50);
    const step = delta / (1000 / 60);

    lastTime = timestamp;

    if (!gameOver) {

        timerCounter += delta;

        if (timerCounter >= 1000) {

            const seconds = Math.floor(timerCounter / 1000);
            timerCounter -= seconds * 1000;

            timeLeft = Math.max(0, timeLeft - seconds);

            updateUI();

            if (timeLeft <= 0) {
                endGame("TIME UP!", "Final Score: " + score);
            }
        }

        if (!gameOver) {
            movePlayer(step);
            if (!gameOver) moveEnemies(step);
            if (!gameOver) collectStars();
        }
    }

    cameraX = player.x - W / 3;

    cameraX = Math.max(
        0,
        Math.min(cameraX, worldWidth - W)
    );

    ctx.clearRect(0, 0, W, H);

    drawBackground();

    ctx.save();

    ctx.translate(-cameraX, 0);

    drawPlatforms();

    stars.forEach(star => {
        if (!star.collected) {
            drawStar(star.x, star.y);
        }
    });

    drawEnemies();
    drawPlayer();
    drawFinish();

    ctx.restore();

    requestAnimationFrame(gameLoop);
}

// -------------------------------
// START GAME
// -------------------------------

createLevel();
requestAnimationFrame(gameLoop);