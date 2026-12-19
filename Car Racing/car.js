const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const positionText = document.querySelector("#position");
const lapText = document.querySelector("#lap");
const timerText = document.querySelector("#timer");
const speedText = document.querySelector("#speed");

const overlay = document.querySelector("#overlay");
const overlayTitle = document.querySelector("#overlayTitle");
const overlayText = document.querySelector("#overlayText");

const startBtn = document.querySelector("#startBtn");
const pauseBtn = document.querySelector("#pauseBtn");
const restartBtn = document.querySelector("#restartBtn");
const countdownText = document.querySelector("#countdown");

const W = canvas.width;
const H = canvas.height;

const ROAD_WIDTH = 76;
const TOTAL_LAPS = 3;

const keys = {
    up: false,
    down: false,
    left: false,
    right: false
};

let state = "ready";
let elapsed = 0;
let countdown = 0;
let lastFrame = 0;
let position = 1;
let currentLap = 1;

// --------------------------------
// TRACK SHAPE
// --------------------------------

const controlPoints = [
    {x: 130, y: 390},
    {x: 80, y: 310},
    {x: 100, y: 170},
    {x: 190, y: 85},
    {x: 315, y: 100},
    {x: 390, y: 180},
    {x: 450, y: 105},
    {x: 590, y: 80},
    {x: 730, y: 130},
    {x: 770, y: 260},
    {x: 700, y: 370},
    {x: 580, y: 405},
    {x: 460, y: 335},
    {x: 335, y: 410},
    {x: 220, y: 360}
];

let track = [];
let trackLength = 0;

// Catmull-Rom curve creates smooth corners.
function createTrack() {

    track = [];
    trackLength = 0;

    const n = controlPoints.length;

    for (let i = 0; i < n; i++) {

        const p0 = controlPoints[(i - 1 + n) % n];
        const p1 = controlPoints[i];
        const p2 = controlPoints[(i + 1) % n];
        const p3 = controlPoints[(i + 2) % n];

        for (let j = 0; j < 30; j++) {

            const t = j / 30;
            const t2 = t * t;
            const t3 = t2 * t;

            const x = 0.5 * (
                2 * p1.x +
                (-p0.x + p2.x) * t +
                (2*p0.x - 5*p1.x + 4*p2.x - p3.x)*t2 +
                (-p0.x + 3*p1.x - 3*p2.x + p3.x)*t3
            );

            const y = 0.5 * (
                2 * p1.y +
                (-p0.y + p2.y) * t +
                (2*p0.y - 5*p1.y + 4*p2.y - p3.y)*t2 +
                (-p0.y + 3*p1.y - 3*p2.y + p3.y)*t3
            );

            track.push({x, y, distance: 0});
        }
    }

    for (let i = 1; i < track.length; i++) {

        const a = track[i - 1];
        const b = track[i];

        trackLength += Math.hypot(
            b.x - a.x,
            b.y - a.y
        );

        track[i].distance = trackLength;
    }

    const first = track[0];
    const last = track[track.length - 1];

    trackLength += Math.hypot(
        first.x - last.x,
        first.y - last.y
    );
}

createTrack();

// --------------------------------
// HELPER FUNCTIONS
// --------------------------------

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function pointAt(distance) {

    let d = ((distance % trackLength) + trackLength)
        % trackLength;

    for (let i = 0; i < track.length; i++) {

        const a = track[i];
        const b = track[(i + 1) % track.length];

        const start = a.distance;

        const end = i === track.length - 1
            ? trackLength
            : b.distance;

        if (d <= end) {

            const t = clamp(
                (d - start) / Math.max(0.001, end - start),
                0,
                1
            );

            return {
                x: a.x + (b.x - a.x) * t,
                y: a.y + (b.y - a.y) * t,
                angle: Math.atan2(
                    b.y - a.y,
                    b.x - a.x
                ) + Math.PI / 2
            };
        }
    }

    return {...track[0], angle: 0};
}

// Detect closest position on the road.
function nearestTrack(x, y) {

    let bestDistance = Infinity;
    let bestProgress = 0;

    for (let i = 0; i < track.length; i++) {

        const a = track[i];
        const b = track[(i + 1) % track.length];

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const lengthSquared = dx*dx + dy*dy;

        const t = clamp(
            ((x-a.x)*dx + (y-a.y)*dy) /
            Math.max(0.001, lengthSquared),
            0,
            1
        );

        const px = a.x + dx*t;
        const py = a.y + dy*t;

        const distance = Math.hypot(x-px, y-py);

        if (distance < bestDistance) {

            bestDistance = distance;

            const segmentLength = Math.sqrt(lengthSquared);

            bestProgress =
                a.distance + segmentLength*t;
        }
    }

    return {
        distance: bestDistance,
        progress: bestProgress % trackLength
    };
}

// --------------------------------
// PLAYER CAR
// --------------------------------

const car = {
    x: 0,
    y: 0,
    angle: 0,
    speed: 0,
    maxSpeed: 270,
    acceleration: 175,
    brakeForce: 260,
    progress: 0,
    totalProgress: 0,
    onRoad: true
};

let opponents = [];

// --------------------------------
// RESET RACE
// --------------------------------

function resetRace() {

    const start = pointAt(0);

    car.x = start.x;
    car.y = start.y;
    car.angle = start.angle;

    car.speed = 0;
    car.progress = 0;
    car.totalProgress = 0;
    car.onRoad = true;

    elapsed = 0;
    currentLap = 1;
    position = 1;

    opponents = [
        {
            color: "#ff4545",
            progress: -35,
            speed: 175,
            offset: -17
        },
        {
            color: "#ffcc00",
            progress: -70,
            speed: 188,
            offset: 16
        },
        {
            color: "#ac65ff",
            progress: -105,
            speed: 180,
            offset: -12
        }
    ];

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    updateDashboard();
}

// --------------------------------
// DRAW GRASS
// --------------------------------

function drawGrass() {

    ctx.fillStyle = "#829d3d";
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 130; i++) {

        const x = (i * 137 + 71) % W;
        const y = (i * 89 + 45) % H;

        ctx.fillStyle = i % 2
            ? "#789537"
            : "#92aa48";

        ctx.beginPath();
        ctx.arc(
            x,
            y,
            5 + i % 11,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

// --------------------------------
// DRAW ROAD
// --------------------------------

function makeTrackPath() {

    ctx.beginPath();

    track.forEach((point, index) => {

        if (index === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }
    });

    ctx.closePath();
}

function drawRoad() {

    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Dark outer border
    makeTrackPath();

    ctx.setLineDash([]);
    ctx.strokeStyle = "#202020";
    ctx.lineWidth = ROAD_WIDTH + 24;
    ctx.stroke();

    // Red curb
    makeTrackPath();

    ctx.strokeStyle = "#cf2525";
    ctx.lineWidth = ROAD_WIDTH + 18;
    ctx.stroke();

    // Alternating white curb
    makeTrackPath();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = ROAD_WIDTH + 18;
    ctx.setLineDash([22, 22]);
    ctx.stroke();

    // Asphalt
    makeTrackPath();

    ctx.setLineDash([]);
    ctx.strokeStyle = "#33383d";
    ctx.lineWidth = ROAD_WIDTH;
    ctx.stroke();

    // Subtle asphalt center
    makeTrackPath();

    ctx.strokeStyle = "#3e4348";
    ctx.lineWidth = ROAD_WIDTH - 15;
    ctx.stroke();

    // Road markings
    makeTrackPath();

    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 25]);
    ctx.stroke();

    ctx.setLineDash([]);
}

// --------------------------------
// DRAW TREES
// --------------------------------

const trees = [];

for (let i = 0; i < 150; i++) {

    const x = (i * 179 + 43) % W;
    const y = (i * 127 + 67) % H;

    const size = 8 + (i % 11);

    const road = nearestTrack(x, y);

    if (road.distance > ROAD_WIDTH / 2 + size + 18) {

        trees.push({x, y, size});
    }
}

function drawTrees() {

    trees.forEach(tree => {

        const {x, y, size} = tree;

        // Tree shadow
        ctx.fillStyle = "#253d1b77";

        ctx.beginPath();
        ctx.arc(
            x + 5,
            y + 7,
            size + 3,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Tree canopy
        ctx.fillStyle = "#315c2b";

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#598c35";

        ctx.beginPath();
        ctx.arc(
            x - size * 0.25,
            y - size * 0.25,
            size * 0.65,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#8bab49";

        ctx.beginPath();
        ctx.arc(
            x - size * 0.4,
            y - size * 0.45,
            size * 0.22,
            0,
            Math.PI * 2
        );
        ctx.fill();
    });
}

// --------------------------------
// START / FINISH LINE
// --------------------------------

function drawFinishLine() {

    const start = pointAt(0);

    ctx.save();

    ctx.translate(start.x, start.y);

    ctx.rotate(start.angle - Math.PI / 2);

    const square = 8;
    const rows = 2;
    const columns = 10;

    for (let row = 0; row < rows; row++) {

        for (let col = 0; col < columns; col++) {

            ctx.fillStyle = (row + col) % 2
                ? "#111"
                : "#fff";

            ctx.fillRect(
                row * square - square,
                col * square - 40,
                square,
                square
            );
        }
    }

    ctx.restore();
}

// --------------------------------
// DRAW RACING CARS
// --------------------------------

function drawCar(x, y, angle, color, isPlayer = false) {

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(angle);

    // Shadow
    ctx.fillStyle = "#0008";
    ctx.fillRect(-10 + 4, -18 + 5, 20, 36);

    // Tires
    ctx.fillStyle = "#111";

    ctx.fillRect(-14, -13, 6, 11);
    ctx.fillRect(8, -13, 6, 11);

    ctx.fillRect(-14, 8, 6, 11);
    ctx.fillRect(8, 8, 6, 11);

    // Car body
    ctx.fillStyle = color;
    ctx.fillRect(-10, -19, 20, 38);

    // Bonnet
    ctx.fillStyle = "#ffffff55";
    ctx.fillRect(-8, -15, 16, 9);

    // Windshield
    ctx.fillStyle = "#96dcf5";
    ctx.fillRect(-8, -5, 16, 10);

    // Roof
    ctx.fillStyle = "#17283f";
    ctx.fillRect(-7, 5, 14, 7);

    // Rear spoiler
    ctx.fillStyle = "#222";
    ctx.fillRect(-12, 15, 24, 5);

    // Headlights
    ctx.fillStyle = "#ffffaa";

    ctx.fillRect(-9, -19, 5, 3);
    ctx.fillRect(4, -19, 5, 3);

    if (isPlayer) {

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.strokeRect(-10, -19, 20, 38);

        // Player indicator
        ctx.fillStyle = "#fff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText("YOU", 0, -30);
    }

    ctx.restore();
}

// --------------------------------
// PLAYER PHYSICS
// --------------------------------

function updatePlayer(dt) {

    const roadBefore = nearestTrack(car.x, car.y);

    car.onRoad = roadBefore.distance < ROAD_WIDTH / 2 - 5;

    const maxSpeed = car.onRoad ? 270 : 95;

    if (keys.up) {
        car.speed += car.acceleration * dt;
    }

    if (keys.down) {
        car.speed -= car.brakeForce * dt;
    }

    // Natural friction
    if (!keys.up && !keys.down) {
        car.speed *= Math.exp(-1.5 * dt);
    }

    car.speed = clamp(car.speed, -85, maxSpeed);

    // Off-road resistance
    if (!car.onRoad) {
        car.speed *= Math.exp(-2.2 * dt);
    }

    // Steering effectiveness depends on speed
    const steeringPower = Math.min(
        1,
        Math.abs(car.speed) / 90
    );

    const steering = 2.7 * steeringPower * dt;

    const direction = car.speed >= 0 ? 1 : -1;

    if (keys.left) {
        car.angle -= steering * direction;
    }

    if (keys.right) {
        car.angle += steering * direction;
    }

    // Forward movement
    car.x += Math.sin(car.angle) * car.speed * dt;
    car.y -= Math.cos(car.angle) * car.speed * dt;

    car.x = clamp(car.x, 10, W - 10);
    car.y = clamp(car.y, 10, H - 10);

    updateProgress();
}

// --------------------------------
// LAP PROGRESS
// --------------------------------

function updateProgress() {

    const road = nearestTrack(car.x, car.y);

    let difference = road.progress - car.progress;

    if (difference > trackLength / 2) {
        difference -= trackLength;
    }

    if (difference < -trackLength / 2) {
        difference += trackLength;
    }

    // Don't award lap progress for shortcuts off-road.
    if (
        road.distance < ROAD_WIDTH / 2 &&
        Math.abs(difference) < 35
    ) {
        car.totalProgress = Math.max(
            0,
            car.totalProgress + difference
        );
    }

    car.progress = road.progress;

    currentLap = Math.min(
        TOTAL_LAPS,
        Math.floor(car.totalProgress / trackLength) + 1
    );

    if (car.totalProgress >= trackLength * TOTAL_LAPS) {
        finishRace();
    }
}

// --------------------------------
// COMPUTER OPPONENTS
// --------------------------------

function updateOpponents(dt) {

    opponents.forEach((enemy, index) => {

        const curveSpeed = 0.96 +
            Math.sin(enemy.progress / 140 + index) * 0.04;

        enemy.progress += enemy.speed * curveSpeed * dt;
    });
}

function drawOpponents() {

    opponents.forEach(enemy => {

        const point = pointAt(enemy.progress);

        const sideX = Math.cos(point.angle);
        const sideY = Math.sin(point.angle);

        const x = point.x + sideX * enemy.offset;
        const y = point.y + sideY * enemy.offset;

        drawCar(x, y, point.angle, enemy.color);
    });
}

// --------------------------------
// COLLISIONS
// --------------------------------

function checkCollisions() {

    opponents.forEach(enemy => {

        const point = pointAt(enemy.progress);

        const x = point.x +
            Math.cos(point.angle) * enemy.offset;

        const y = point.y +
            Math.sin(point.angle) * enemy.offset;

        const distance = Math.hypot(
            car.x - x,
            car.y - y
        );

        if (distance < 23) {

            car.speed *= 0.93;

            const dx = car.x - x;
            const dy = car.y - y;

            const length = Math.max(1, distance);

            car.x += dx / length * 1.5;
            car.y += dy / length * 1.5;
        }
    });
}

// --------------------------------
// SKID MARKS
// --------------------------------

let skidMarks = [];

function updateSkids(dt) {

    if (
        car.onRoad &&
        Math.abs(car.speed) > 120 &&
        (keys.left || keys.right)
    ) {

        skidMarks.push({
            x: car.x,
            y: car.y,
            angle: car.angle,
            life: 1
        });
    }

    skidMarks.forEach(mark => {
        mark.life -= dt * 0.18;
    });

    skidMarks = skidMarks.filter(mark => mark.life > 0);

    if (skidMarks.length > 250) {
        skidMarks.shift();
    }
}

function drawSkids() {

    skidMarks.forEach(mark => {

        ctx.save();

        ctx.translate(mark.x, mark.y);
        ctx.rotate(mark.angle);

        ctx.globalAlpha = mark.life * 0.4;
        ctx.fillStyle = "#111";

        ctx.fillRect(-11, 13, 3, 9);
        ctx.fillRect(8, 13, 3, 9);

        ctx.restore();
    });

    ctx.globalAlpha = 1;
}

// --------------------------------
// DASHBOARD
// --------------------------------

function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const tenths = Math.floor((seconds % 1) * 10);

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(secs).padStart(2, "0") +
        "." +
        tenths
    );
}

function updateDashboard() {

    position = 1;

    opponents.forEach(enemy => {

        if (enemy.progress > car.totalProgress) {
            position++;
        }
    });

    positionText.innerText = position + " / 4";

    lapText.innerText = currentLap + " / 3";

    timerText.innerText = formatTime(elapsed);

    speedText.innerText = Math.round(
        Math.abs(car.speed) * 0.9
    );
}

// --------------------------------
// FINISH RACE
// --------------------------------

function finishRace() {

    if (state !== "racing") return;

    state = "finished";
    car.speed = 0;

    updateDashboard();

    overlay.hidden = false;

    overlayTitle.innerText =
        position === 1
        ? "🏆 CHAMPION!"
        : "🏁 RACE FINISHED!";

    overlayText.innerText =
        "Position: " + position + "/4" +
        " | Time: " + formatTime(elapsed);

    startBtn.innerText = "RACE AGAIN";
}

// --------------------------------
// START RACE
// --------------------------------

function startRace() {

    resetRace();

    skidMarks = [];

    state = "countdown";

    countdown = 3.8;

    countdownText.hidden = false;

    overlay.hidden = true;

    pauseBtn.innerText = "⏸ PAUSE";
}

// --------------------------------
// BUTTON EVENTS
// --------------------------------

startBtn.addEventListener("click", startRace);

restartBtn.addEventListener("click", startRace);

pauseBtn.addEventListener("click", () => {

    if (state === "racing") {

        state = "paused";
        pauseBtn.innerText = "▶ RESUME";

        overlay.hidden = false;
        overlayTitle.innerText = "⏸ RACE PAUSED";
        overlayText.innerText = "Press Resume to continue.";
        startBtn.hidden = true;

    } else if (state === "paused") {

        state = "racing";
        pauseBtn.innerText = "⏸ PAUSE";

        overlay.hidden = true;
        startBtn.hidden = false;
    }
});

// --------------------------------
// KEYBOARD CONTROLS
// --------------------------------

const keyMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    s: "down",
    a: "left",
    d: "right"
};

document.addEventListener("keydown", (e) => {

    const key = e.key.toLowerCase();
    const action = keyMap[e.key] || keyMap[key];

    if (action) {
        e.preventDefault();
        keys[action] = true;
    }
});

document.addEventListener("keyup", (e) => {

    const key = e.key.toLowerCase();
    const action = keyMap[e.key] || keyMap[key];

    if (action) {
        keys[action] = false;
    }
});

// --------------------------------
// MOBILE CONTROLS
// --------------------------------

function setupControl(id, key) {

    const button = document.querySelector(id);

    button.addEventListener("pointerdown", (e) => {

        e.preventDefault();
        keys[key] = true;

        button.setPointerCapture(e.pointerId);
    });

    function release() {
        keys[key] = false;
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
}

setupControl("#leftBtn", "left");
setupControl("#rightBtn", "right");
setupControl("#accelerateBtn", "up");
setupControl("#brakeBtn", "down");

window.addEventListener("blur", () => {

    Object.keys(keys).forEach(key => keys[key] = false);

    if (state === "racing") {

        state = "paused";
        overlay.hidden = false;
        overlayTitle.innerText = "⏸ RACE PAUSED";
        overlayText.innerText = "Press Resume to continue.";
        startBtn.hidden = true;
        pauseBtn.innerText = "▶ RESUME";
    }
});

// --------------------------------
// DRAW GAME
// --------------------------------

function drawGame() {

    ctx.clearRect(0, 0, W, H);

    drawGrass();
    drawRoad();
    drawTrees();
    drawFinishLine();
    drawSkids();
    drawOpponents();

    drawCar(
        car.x,
        car.y,
        car.angle,
        "#168dff",
        true
    );
}

// --------------------------------
// MAIN GAME LOOP
// --------------------------------

function gameLoop(timestamp) {

    const dt = lastFrame
        ? Math.min((timestamp - lastFrame) / 1000, 0.05)
        : 0;

    lastFrame = timestamp;

    if (state === "countdown") {

        countdown -= dt;

        if (countdown > 0.8) {

            countdownText.innerText =
                Math.ceil(countdown - 0.8);

        } else if (countdown > 0) {

            countdownText.innerText = "GO!";

        } else {

            countdownText.hidden = true;
            state = "racing";
        }
    }

    if (state === "racing") {

        elapsed += dt;

        updatePlayer(dt);

        if (state === "racing") {

            updateOpponents(dt);
            checkCollisions();
            updateSkids(dt);
        }

        updateDashboard();
    }

    drawGame();

    requestAnimationFrame(gameLoop);
}

// --------------------------------
// INITIALIZE
// --------------------------------

resetRace();

drawGame();

requestAnimationFrame(gameLoop);