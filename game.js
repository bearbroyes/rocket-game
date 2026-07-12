const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
let health = 100;
let gameActive = true;
let comboDamage = 0;
let comboCounter = 0;

// Funny messages
const funnyMessages = [
    'OWNED! 🔥',
    'REKT!',
    'BOOM! 💥',
    'DELETE THIS! ☠️',
    'GET DUNKED ON! 🏀',
    'OUCH!',
    'BYE FELICIA! 👋',
    'FATALITY! 💀',
    'PWNED! 😂',
    'SENT TO THE SHADOW REALM! 👻',
    'YEET! 🚀',
    'HEADSHOT! 🎯',
    'CRITICAL HIT! ⚡',
    'ULTRA COMBO! 🌟',
    'NO MERCY! 😈',
    'GAME OVER FOR YOU! 🎮',
];

const enemyNames = [
    'Gerald',
    'Steve',
    'Kevin',
    'Susan',
    'Bob',
    'Karen',
    'Chad',
    'Kyle',
    'Brenda',
    'Derek'
];

let floatingTexts = [];

class FloatingText {
    constructor(x, y, text, color = '#ffff00') {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 60;
        this.maxLife = 60;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.text, this.x, this.y);
        ctx.globalAlpha = 1;
    }

    update() {
        this.life--;
        this.y -= 2;
    }
}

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
        
        // Rocket body with gradient
        const gradient = ctx.createLinearGradient(0, -this.height / 2, 0, this.height / 2);
        gradient.addColorStop(0, '#ff6666');
        gradient.addColorStop(1, '#cc0000');
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        
        // Rocket tip - GLOWING
        ctx.fillStyle = '#ffff00';
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2 - 10);
        ctx.lineTo(this.width / 2, -this.height / 2);
        ctx.lineTo(-this.width / 2, -this.height / 2);
        ctx.fill();
        
        // Fire effect
        ctx.fillStyle = 'rgba(255, 150, 0, 0.8)';
        ctx.beginPath();
        ctx.moveTo(-this.width / 3, this.height / 2);
        ctx.lineTo(this.width / 3, this.height / 2);
        ctx.lineTo(0, this.height / 2 + 15);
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
            ctx.shadowColor = '#ffff00';
            ctx.shadowBlur = 8;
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
            ctx.shadowBlur = 0;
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
        maxHealth: Math.ceil(size / 10),
        name: enemyNames[Math.floor(Math.random() * enemyNames.length)],
        wobble: Math.random() * Math.PI * 2,
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(Math.sin(this.wobble) * 0.1);
            
            // Enemy body with angry gradient
            const gradient = ctx.createLinearGradient(-this.width / 2, -this.height / 2, this.width / 2, this.height / 2);
            gradient.addColorStop(0, '#44ff44');
            gradient.addColorStop(1, '#00aa00');
            ctx.fillStyle = gradient;
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
            
            // Enemy outline
            ctx.strokeStyle = '#004400';
            ctx.lineWidth = 2;
            ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);
            
            // ANGRY EYES
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(-this.width / 4, -this.height / 4, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.width / 4, -this.height / 4, 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Angry eyebrows
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-this.width / 3, -this.height / 3);
            ctx.lineTo(-this.width / 6, -this.height / 3.5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(this.width / 3, -this.height / 3);
            ctx.lineTo(this.width / 6, -this.height / 3.5);
            ctx.stroke();
            
            // Angry mouth
            ctx.beginPath();
            ctx.arc(0, this.height / 4, this.width / 3, 0, Math.PI, true);
            ctx.stroke();
            
            ctx.restore();
            
            // Health bar
            ctx.fillStyle = '#e74c3c';
            ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2 - 10, this.width, 4);
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2 - 10, (this.health / this.maxHealth) * this.width, 4);
        },
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.wobble += 0.05;
        }
    };
    enemies.push(enemy);
}

function createExplosion(x, y, size = 1) {
    // Big colorful explosion
    for (let i = 0; i < 8; i++) {
        const explosion = {
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            life: 25,
            maxLife: 25,
            size: Math.random() * 20 * size + 10,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4 - 2,
            color: ['#ff4444', '#ffaa00', '#ffff00', '#ff6600'][Math.floor(Math.random() * 4)],
            draw() {
                ctx.fillStyle = this.color;
                ctx.globalAlpha = this.life / this.maxLife;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            },
            update() {
                this.life--;
                this.x += this.vx;
                this.y += this.vy;
                this.size *= 0.95;
            }
        };
        explosions.push(explosion);
    }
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
                createExplosion(rockets[i].x, rockets[i].y, 1.5);
                comboCounter++;
                
                // Combo messages
                if (comboCounter > 1) {
                    const msg = new FloatingText(rockets[i].x, rockets[i].y, `${comboCounter}x COMBO!`, '#ffff00');
                    floatingTexts.push(msg);
                }
                
                rockets.splice(i, 1);
                
                if (enemies[j].health <= 0) {
                    const points = Math.floor(enemies[j].width) + (comboCounter - 1) * 50;
                    score += points;
                    
                    const msg = new FloatingText(enemies[j].x, enemies[j].y, 
                        funnyMessages[Math.floor(Math.random() * funnyMessages.length)], 
                        '#ffff00');
                    floatingTexts.push(msg);
                    
                    createExplosion(enemies[j].x, enemies[j].y, 2);
                    createExplosion(enemies[j].x, enemies[j].y, 2);
                    enemies.splice(j, 1);
                }
                break;
            }
        }
    }
    
    // Enemy-player collisions (THEY EXPLODE TOO)
    for (let i = enemies.length - 1; i >= 0; i--) {
        const dx = enemies[i].x - player.x;
        const dy = enemies[i].y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < enemies[i].width / 2 + player.width / 2) {
            health -= 10;
            const msg = new FloatingText(player.x, player.y, 'OW! 😵', '#ff0000');
            floatingTexts.push(msg);
            createExplosion(player.x, player.y, 1);
            enemies.splice(i, 1);
        }
    }
}

function update() {
    // Update combo timer
    if (comboCounter > 0) {
        comboCounter--;
    }
    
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
            const msg = new FloatingText(canvas.width / 2, canvas.height / 2, `${enemies[i].name} ESCAPED! 🏃‍♂️`, '#ff0000');
            floatingTexts.push(msg);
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
    
    // Update floating texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        floatingTexts[i].update();
        if (floatingTexts[i].life <= 0) {
            floatingTexts.splice(i, 1);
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
        document.getElementById('finalScore').textContent = `Final Score: ${score} 🎉`;
    }
}

function draw() {
    // Clear canvas with cooler background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87ceeb');
    gradient.addColorStop(1, '#e0f6ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add some stars ⭐
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 20; i++) {
        const x = (Math.sin(i) * 400 + canvas.width / 2) % canvas.width;
        const y = (Math.cos(i * 0.7) * 300) % canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
    }
    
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
    
    for (let text of floatingTexts) {
        text.draw();
    }
}

let spawnCounter = 0;
function gameLoop() {
    update();
    draw();
    
    // Spawn enemies - MORE OFTEN
    spawnCounter++;
    if (spawnCounter > Math.max(25 - Math.floor(score / 100), 10)) {
        spawnEnemy();
        spawnCounter = 0;
    }
    
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
