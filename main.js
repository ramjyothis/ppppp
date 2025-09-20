
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// --- Load images ---
const bg = new Image();
bg.src = "bg.png"; // background image
const birdImg = new Image();
birdImg.src = "bird.png"; // bird image

// --- Load sounds ---
const flapSound = new Audio("flap.wav"); // add your flap sound file
const hitSound = new Audio("hit.wav");   // add your hit sound file

// --- Game variables ---
const SCREEN_WIDTH = canvas.width;
const SCREEN_HEIGHT = canvas.height;
let gravity = 0.3;
let bird;
let pipes = [];
let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let state = "start"; // start, play, game_over

// --- Bird class ---
class Bird {
    constructor() {
        this.x = 100;
        this.y = SCREEN_HEIGHT / 2;
        this.width = 40;
        this.height = 30;
        this.velocity = 0;
    }

    flap() {
        this.velocity = -8;
        flapSound.play();
    }

    move() {
        this.velocity += gravity;
        this.y += this.velocity;
        
    }

    draw() {
        ctx.drawImage(birdImg, this.x, this.y, this.width, this.height);
    }

    getRect() {
        return {x: this.x, y: this.y, width: this.width, height: this.height};
    }
}

// --- Pipe class ---
class Pipe {
    constructor(x) {
        this.x = x;
        this.width = 50;
        this.height = Math.floor(Math.random() * 300) + 100;
        this.gap = 200;
    }

    move() {
        this.x -= 2;
    }

    draw() {
        ctx.fillStyle = "green";
        ctx.fillRect(this.x, 0, this.width, this.height);
        ctx.fillRect(this.x, this.height + this.gap, this.width, SCREEN_HEIGHT - this.height - this.gap);
    }

    getRects() {
        return [
            {x: this.x, y: 0, width: this.width, height: this.height},
            {x: this.x, y: this.height + this.gap, width: this.width, height: SCREEN_HEIGHT - this.height - this.gap}
        ];
    }
}

// --- Utility functions ---
function resetGame() {
    bird = new Bird();
    pipes = [new Pipe(SCREEN_WIDTH)];
    score = 0;
    state = "start";
}

function rectCollision(r1, r2) {
    return r1.x < r2.x + r2.width &&
           r1.x + r1.width > r2.x &&
           r1.y < r2.y + r2.height &&
           r1.y + r1.height > r2.y;
}

// --- Input ---
document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
        if (state === "start") state = "play";
        else if (state === "play") bird.flap();
    } else if (e.code === "KeyR" && state === "game_over") {
        resetGame();
    }
});

canvas.addEventListener("mousedown", () => {
    if (state === "start") state = "play";
    else if (state === "play") bird.flap();
    else if (state === "game_over") resetGame();
});

// --- Game loop ---
function gameLoop() {
    ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    // Draw background
    if(bg.complete) ctx.drawImage(bg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    if (state === "start") {
        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        ctx.fillText("Flappy Bird", 80, 200);
        ctx.fillText("Tap / Press SPACE", 40, 300);
        ctx.fillText(`High Score: ${highScore}`, 60, 400);
    } else if (state === "play") {
        bird.move();
        bird.draw();

        // Pipes
        pipes.forEach(pipe => {
            pipe.move();
            pipe.draw();
        });

        // Add new pipe
        if (pipes[pipes.length - 1].x < 200) pipes.push(new Pipe(SCREEN_WIDTH));

        // Remove offscreen pipes
        if (pipes[0].x < -50) pipes.shift();

        // Collision
        for (let pipe of pipes) {
            for (let rect of pipe.getRects()) {
                if (rectCollision(bird.getRect(), rect)) {
                    hitSound.play();
                    state = "game_over";
                    if(score > highScore){
                        highScore = score;
                        localStorage.setItem("highScore", highScore);
                    }
                }
            }
        }

        if (bird.y <= 0 || bird.y + bird.height >= SCREEN_HEIGHT) {
            hitSound.play();
            state = "game_over";
            if(score > highScore){
                highScore = score;
                localStorage.setItem("highScore", highScore);
            }
        }

        // Score
        pipes.forEach(pipe => {
            if (pipe.x + pipe.width === bird.x) score++;
        });

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        ctx.fillText(score, SCREEN_WIDTH/2, 50);

    } else if (state === "game_over") {
        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        ctx.fillText("Game Over", 80, 250);
        ctx.fillText("Tap / Press R", 60, 320);
        ctx.fillText(`High Score: ${highScore}`, 60, 400);
    }

    requestAnimationFrame(gameLoop);
}

// Start game
resetGame();
gameLoop();
