const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
let health = 100;
let gameActive = true;

// Player (rocket launcher)
const player = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    width: 30,
    height: 40,
    angle: 0,
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        // Rocket body
        ctx.fillStyle = '#ff4444';
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        
        // Rocket tip
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2 - 10);
        ctx.lineTo(this.width / 2, -this.height / 2);
        ctx.lineTo(-this.width / 2, -this.height / 2);
        ctx.fill();
        
        ctx.restore();
    }
};

// Arrays for game objects
let rockets = [];
let enemies = [];
let explosions = [];

// Mouse tracking
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const dx = mouseX - player.x;
    const dy = mouseY - player.y;
    player.angle = Math.atan2(dy, dx) + Math.PI / 2;
});

// Click to shoot
document.addEventListener('click', () => {
    if (gameActive) {
        shootRocket();
    }
});

function shootRocket() {
    const speed = 7;
    const rocket = {
        x: player.x,
        y: player.y,
        vx: Math.sin(player.angle) * speed,
        vy: -Math.cos(player.angle) * speed,
        radius: 5,
        life: 100,
        draw() {
            ctx.fillStyle = '#ffaa00';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Trail
            ctx.strokeStyle = 'rgba(255, 170, 0, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - this.vx * 5, this.y - this.vy * 5);
            ctx.stroke();
        },
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.life--;
        }
    };
    rockets.push(rocket);
}

function spawnEnemy() {
    const size = Math.random() * 15 + 10;
    const x = Math.random() * (canvas.width - size * 2) + size;
    const y = -size;
    const speed = Math.random() * 2 + 1;
    
    const enemy = {
        x: x,
        y: y,
        width: size,
        height: size,
        vx: (Math.random() - 0.5) * 2,
        vy: speed,
        health: Math.ceil(size / 10),
        draw() {
            ctx.fillStyle = '#2ecc71';
            ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
            
            // Enemy eyes
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(this.x - this.width / 4, this.y - this.height / 4, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x + this.width / 4, this.y - this.height / 4, 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Health bar
            ctx.fillStyle = '#e74c3c';
            ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2 - 8, this.width, 4);
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2 - 8, (this.health / Math.ceil(this.width / 10)) * this.width, 4);
        },
        update() {
            this.x += this.vx;
            this.y += this.vy;
        }
    };
    enemies.push(enemy);
}

function createExplosion(x, y) {
    const explosion = {
        x: x,
        y: y,
        life: 20,
        maxLife: 20,
        draw() {
            ctx.fillStyle = `rgba(255, 100, 0, ${this.life / this.maxLife})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, (this.maxLife - this.life) * 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = `rgba(255, 200, 0, ${this.life / this.maxLife})`;
            ctx.lineWidth = 2;
            ctx.stroke();
        },
        update() {
            this.life--;
        }
    };
    explosions.push(explosion);
}

function checkCollisions() {
    // Rocket-enemy collisions
    for (let i = rockets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            const dx = rockets[i].x - enemies[j].x;
            const dy = rockets[i].y - enemies[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < rockets[i].radius + enemies[j].width / 2) {
                enemies[j].health--;
                createExplosion(rockets[i].x, rockets[i].y);
                rockets.splice(i, 1);
                
                if (enemies[j].health <= 0) {
                    score += Math.floor(enemies[j].width);
                    createExplosion(enemies[j].x, enemies[j].y);
                    createExplosion(enemies[j].x, enemies[j].y);
                    enemies.splice(j, 1);
                }
                break;
            }
        }
    }
    
    // Enemy-player collisions
    for (let i = enemies.length - 1; i >= 0; i--) {
        const dx = enemies[i].x - player.x;
        const dy = enemies[i].y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < enemies[i].width / 2 + player.width / 2) {
            health -= 10;
            createExplosion(player.x, player.y);
            enemies.splice(i, 1);
        }
    }
}

function update() {
    // Update rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
        rockets[i].update();
        if (rockets[i].life <= 0 || rockets[i].y < 0) {
            rockets.splice(i, 1);
        }
    }
    
    // Update enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].update();
        if (enemies[i].y > canvas.height) {
            health -= 5;
            enemies.splice(i, 1);
        }
    }
    
    // Update explosions
    for (let i = explosions.length - 1; i >= 0; i--) {
        explosions[i].update();
        if (explosions[i].life <= 0) {
            explosions.splice(i, 1);
        }
    }
    
    checkCollisions();
    
    // Update HUD
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('health').textContent = `Health: ${Math.max(0, health)}`;
    
    // Check game over
    if (health <= 0) {
        gameActive = false;
        document.getElementById('gameOver').style.display = 'block';
        document.getElementById('finalScore').textContent = `Final Score: ${score}`;
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(135, 206, 235, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw game objects
    player.draw();
    
    for (let rocket of rockets) {
        rocket.draw();
    }
    
    for (let enemy of enemies) {
        enemy.draw();
    }
    
    for (let explosion of explosions) {
        explosion.draw();
    }
}

let spawnCounter = 0;
function gameLoop() {
    update();
    draw();
    
    // Spawn enemies
    spawnCounter++;
    if (spawnCounter > Math.max(30 - score / 100, 15)) {
        spawnEnemy();
        spawnCounter = 0;
    }
    
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
