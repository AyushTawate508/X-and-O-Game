const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.querySelector("#score");
const healthText = document.querySelector("#health");
const waveText = document.querySelector("#wave");
const restartBtn = document.querySelector("#restartBtn");

let player;
let zombies = [];
let bullets = [];
let keys = {};

let score = 0;
let health = 100;
let wave = 1;
let gameOver = false;

let mouse = {
    x: 500,
    y: 250
};

let lastShot = 0;
let lastSpawn = 0;
let lastTime = 0;
let animationId;

// PLAYER
function createPlayer() {
    return {
        x: 400,
        y: 250,
        radius: 18,
        speed: 230,
        angle: 0
    };
}

// RESET GAME
function startGame() {
    cancelAnimationFrame(animationId);

    player = createPlayer();

    zombies = [];
    bullets = [];

    score = 0;
    health = 100;
    wave = 1;
    gameOver = false;

    lastShot = 0;
    lastSpawn = 0;
    lastTime = 0;

    keys = {};

    mouse.x = 500;
    mouse.y = 250;

    updateStats();

    animationId = requestAnimationFrame(gameLoop);
}

// UPDATE SCORE AND HEALTH
function updateStats() {
    scoreText.innerText = score;
    healthText.innerText = Math.ceil(health);
    waveText.innerText = wave;
}

// DRAW ROAD BACKGROUND
function drawBackground() {

    ctx.fillStyle = "#555650";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Road markings
    ctx.fillStyle = "white";

    for (let x = 100; x < canvas.width; x += 200) {
        ctx.fillRect(x, 0, 12, 90);
        ctx.fillRect(x, 410, 12, 90);
    }

    // Road cracks
    ctx.strokeStyle = "#42443f";
    ctx.lineWidth = 3;

    for (let i = 0; i < 12; i++) {
        let x = (i * 137 + 40) % 800;
        let y = (i * 91 + 50) % 500;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 15, y + 10);
        ctx.lineTo(x + 8, y + 25);
        ctx.stroke();
    }
}

// DRAW PLAYER
function drawPlayer() {

    ctx.save();

    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Player shadow
    ctx.fillStyle = "#333344";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    // Player body
    ctx.fillStyle = "#293eb5";
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();

    // Player head
    ctx.fillStyle = "#e2a06b";
    ctx.beginPath();
    ctx.arc(5, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    // Gun
    ctx.fillStyle = "#1b1b1b";
    ctx.fillRect(10, -5, 30, 10);

    ctx.fillStyle = "#777";
    ctx.fillRect(29, -3, 12, 6);

    ctx.restore();

    // Health bar
    ctx.fillStyle = "red";
    ctx.fillRect(player.x - 22, player.y + 28, 44, 6);

    ctx.fillStyle = "#00ff00";
    ctx.fillRect(
        player.x - 22,
        player.y + 28,
        44 * (health / 100),
        6
    );
}

// PLAYER MOVEMENT
function movePlayer(dt) {

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) {
        dy -= 1;
    }

    if (keys["s"] || keys["arrowdown"]) {
        dy += 1;
    }

    if (keys["a"] || keys["arrowleft"]) {
        dx -= 1;
    }

    if (keys["d"] || keys["arrowright"]) {
        dx += 1;
    }

    const length = Math.hypot(dx, dy);

    if (length > 0) {
        player.x += (dx / length) * player.speed * dt;
        player.y += (dy / length) * player.speed * dt;
    }

    // Keep player inside the screen
    player.x = Math.max(
        20,
        Math.min(canvas.width - 20, player.x)
    );

    player.y = Math.max(
        20,
        Math.min(canvas.height - 38, player.y)
    );

    // Aim toward mouse
    player.angle = Math.atan2(
        mouse.y - player.y,
        mouse.x - player.x
    );
}

// SHOOT BULLET
function shoot(time) {

    if (gameOver) return;

    if (time - lastShot < 180) return;

    lastShot = time;

    const angle = player.angle;

    bullets.push({
        x: player.x + Math.cos(angle) * 25,
        y: player.y + Math.sin(angle) * 25,
        dx: Math.cos(angle) * 550,
        dy: Math.sin(angle) * 550,
        radius: 5
    });
}

// DRAW AND MOVE BULLETS
function updateBullets(dt) {

    for (let i = bullets.length - 1; i >= 0; i--) {

        let bullet = bullets[i];

        bullet.x += bullet.dx * dt;
        bullet.y += bullet.dy * dt;

        ctx.fillStyle = "#ffff00";

        ctx.beginPath();
        ctx.arc(
            bullet.x,
            bullet.y,
            bullet.radius,
            0,
            Math.PI * 2
        );
        ctx.fill();

        if (
            bullet.x < 0 ||
            bullet.x > canvas.width ||
            bullet.y < 0 ||
            bullet.y > canvas.height
        ) {
            bullets.splice(i, 1);
        }
    }
}

// SPAWN ZOMBIE
function spawnZombie() {

    let x;
    let y;

    const side = Math.floor(Math.random() * 4);

    if (side === 0) {
        x = Math.random() * canvas.width;
        y = -30;
    } else if (side === 1) {
        x = canvas.width + 30;
        y = Math.random() * canvas.height;
    } else if (side === 2) {
        x = Math.random() * canvas.width;
        y = canvas.height + 30;
    } else {
        x = -30;
        y = Math.random() * canvas.height;
    }

    zombies.push({
        x: x,
        y: y,
        radius: 19,
        speed: 45 + wave * 8,
        damageTimer: 0
    });
}

// DRAW ZOMBIE
function drawZombie(zombie) {

    ctx.save();

    ctx.translate(zombie.x, zombie.y);

    // Body
    ctx.fillStyle = "#253923";
    ctx.beginPath();
    ctx.arc(0, 0, zombie.radius, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#769d62";
    ctx.beginPath();
    ctx.arc(0, -3, 13, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#ff2222";

    ctx.beginPath();
    ctx.arc(-5, -5, 3, 0, Math.PI * 2);
    ctx.arc(5, -5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(-5, 5);
    ctx.lineTo(5, 5);
    ctx.stroke();

    ctx.restore();
}

// MOVE ZOMBIES
function updateZombies(dt, time) {

    for (let i = zombies.length - 1; i >= 0; i--) {

        let zombie = zombies[i];

        let angle = Math.atan2(
            player.y - zombie.y,
            player.x - zombie.x
        );

        zombie.x += Math.cos(angle) * zombie.speed * dt;
        zombie.y += Math.sin(angle) * zombie.speed * dt;

        drawZombie(zombie);

        // Zombie touches player
        let distance = Math.hypot(
            player.x - zombie.x,
            player.y - zombie.y
        );

        if (distance < player.radius + zombie.radius) {

            if (time - zombie.damageTimer > 600) {

                health = Math.max(0, health - 10);

                zombie.damageTimer = time;

                updateStats();

                if (health <= 0) {
                    gameOver = true;
                }
            }
        }

        // Bullet collision
        for (let j = bullets.length - 1; j >= 0; j--) {

            let bullet = bullets[j];

            let bulletDistance = Math.hypot(
                bullet.x - zombie.x,
                bullet.y - zombie.y
            );

            if (bulletDistance < bullet.radius + zombie.radius) {

                zombies.splice(i, 1);
                bullets.splice(j, 1);

                score += 10;

                wave = Math.floor(score / 100) + 1;

                updateStats();

                break;
            }
        }
    }
}

// GAME OVER SCREEN
function drawGameOver() {

    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ff3333";
    ctx.font = "bold 55px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        210
    );

    ctx.fillStyle = "white";
    ctx.font = "28px Arial";

    ctx.fillText(
        "Final Score: " + score,
        canvas.width / 2,
        270
    );

    ctx.font = "20px Arial";

    ctx.fillText(
        "Click Restart Game to play again",
        canvas.width / 2,
        320
    );
}

// MAIN GAME LOOP
function gameLoop(time) {

    if (!lastTime) lastTime = time;

    let dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    drawBackground();

    if (!gameOver) {

        movePlayer(dt);

        if (keys[" "] || keys["mouse"]) {
            shoot(time);
        }

        if (time - lastSpawn > Math.max(350, 1400 - wave * 80)) {
            spawnZombie();
            lastSpawn = time;
        }

        updateBullets(dt);
        updateZombies(dt, time);

        drawPlayer();

        if (gameOver) {
            drawGameOver();
        }

    } else {
        updateBullets(0);
        zombies.forEach(drawZombie);
        drawPlayer();
        drawGameOver();
    }

    if (!gameOver) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", (e) => {

    const key = e.key.toLowerCase();

    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        e.preventDefault();
    }

    keys[key] = true;
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

// MOUSE AIM
canvas.addEventListener("mousemove", (e) => {

    const rect = canvas.getBoundingClientRect();

    mouse.x = (e.clientX - rect.left) * canvas.width / rect.width;
    mouse.y = (e.clientY - rect.top) * canvas.height / rect.height;
});

// MOUSE SHOOT
canvas.addEventListener("mousedown", (e) => {

    if (e.button === 0) {
        keys["mouse"] = true;
    }
});

document.addEventListener("mouseup", () => {
    keys["mouse"] = false;
});

// RESTART BUTTON
restartBtn.addEventListener("click", () => {
    startGame();
});

// START GAME
startGame();