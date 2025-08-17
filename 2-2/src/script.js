// スキンの設定（新キャラクター5体追加！）
const SKINS = {
    ninja: { emoji: '🥷', color: '#4a4a4a', bullet: '⭐' },
    knight: { emoji: '🛡️', color: '#silver', bullet: '⚔️' },
    wizard: { emoji: '🧙‍♂️', color: '#9932cc', bullet: '✨' },
    robot: { emoji: '🤖', color: '#708090', bullet: '⚡' },
    pirate: { emoji: '🏴‍☠️', color: '#8b4513', bullet: '💀' },
    superhero: { emoji: '🦸‍♂️', color: '#ff0000', bullet: '💥' },
    vampire: { emoji: '🧛‍♂️', color: '#800080', bullet: '🩸' },
    zombie: { emoji: '🧟‍♂️', color: '#228b22', bullet: '🧠' },
    alien: { emoji: '👽', color: '#00ff00', bullet: '🛸' },
    fairy: { emoji: '🧚‍♀️', color: '#ffc0cb', bullet: '🌟' },
    // 新しいキャラクター5体！
    samurai: { emoji: '🗾', color: '#8b0000', bullet: '🗡️' },
    astronaut: { emoji: '👨‍🚀', color: '#4169e1', bullet: '🚀' },
    detective: { emoji: '🕵️‍♂️', color: '#2f4f4f', bullet: '🔍' },
    dragon: { emoji: '🐉', color: '#ff4500', bullet: '🔥' },
    ghost: { emoji: '👻', color: '#dcdcdc', bullet: '💨' }
};

let game;

// ボタンを押した時の関数
function changeSkin(playerNum, skinType) {
    console.log(`プレイヤー${playerNum}のスキンを${skinType}に変更！`);
    
    if (game) {
        if (playerNum === 1) {
            game.player1.setSkin(skinType);
            document.getElementById('player1-skin').textContent = SKINS[skinType].emoji;
        } else {
            game.player2.setSkin(skinType);
            document.getElementById('player2-skin').textContent = SKINS[skinType].emoji;
        }
    }
}

// ボタンにイベントを追加する関数
function setupSkinButtons() {
    const skins = ['ninja', 'knight', 'wizard', 'robot', 'pirate', 'superhero', 'vampire', 'zombie', 'alien', 'fairy', 'samurai', 'astronaut', 'detective', 'dragon', 'ghost'];
    
    // プレイヤー1のボタン
    skins.forEach(skin => {
        const button = document.getElementById(`p1-${skin}`);
        if (button) {
            button.addEventListener('click', () => changeSkin(1, skin));
        }
    });
    
    // プレイヤー2のボタン
    skins.forEach(skin => {
        const button = document.getElementById(`p2-${skin}`);
        if (button) {
            button.addEventListener('click', () => changeSkin(2, skin));
        }
    });
    
    console.log('15体のキャラクターボタン設定完了！');
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.keys = {};
        
        // プレイヤー作成（最初は忍者と騎士）
        this.player1 = new Player(50, this.height/2, 'ninja', {
            left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', shoot: 'Space'
        });
        
        this.player2 = new Player(this.width-80, this.height/2, 'knight', {
            left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', shoot: 'Enter'
        });
        
        this.gameOver = false;
        this.winner = null;
        
        this.setupEventListeners();
        this.gameLoop();
        
        console.log('15体キャラクターゲーム開始！');
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            e.preventDefault();
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            e.preventDefault();
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyR' && this.gameOver) {
                this.restart();
            }
        });
    }
    
    update() {
        if (this.gameOver) return;
        
        this.player1.update(this.keys);
        this.player2.update(this.keys);
        
        this.player1.checkBounds(this.width, this.height);
        this.player2.checkBounds(this.width, this.height);
        
        this.checkBulletCollisions();
        this.updateHP();
        
        if (this.player1.hp <= 0) {
            this.gameOver = true;
            this.winner = `プレイヤー2 ${SKINS[this.player2.skinType].emoji} の勝利！🎉`;
        } else if (this.player2.hp <= 0) {
            this.gameOver = true;
            this.winner = `プレイヤー1 ${SKINS[this.player1.skinType].emoji} の勝利！🎉`;
        }
    }
    
    checkBulletCollisions() {
        // プレイヤー1の弾 vs プレイヤー2
        for (let i = this.player1.bullets.length - 1; i >= 0; i--) {
            const bullet = this.player1.bullets[i];
            if (this.circleRectCollision(bullet, this.player2)) {
                this.player1.bullets.splice(i, 1);
                this.player2.takeDamage(20);
                this.createHitEffect(this.player2.x + 25, this.player2.y + 25);
            }
        }
        
        // プレイヤー2の弾 vs プレイヤー1
        for (let i = this.player2.bullets.length - 1; i >= 0; i--) {
            const bullet = this.player2.bullets[i];
            if (this.circleRectCollision(bullet, this.player1)) {
                this.player2.bullets.splice(i, 1);
                this.player1.takeDamage(20);
                this.createHitEffect(this.player1.x + 25, this.player1.y + 25);
            }
        }
    }
    
    circleRectCollision(circle, rect) {
        const dx = Math.max(rect.x - circle.x, 0, circle.x - (rect.x + rect.width));
        const dy = Math.max(rect.y - circle.y, 0, circle.y - (rect.y + rect.height));
        return (dx * dx + dy * dy) <= (circle.radius * circle.radius);
    }
    
    createHitEffect(x, y) {
        // やられた時のエフェクト
        setTimeout(() => {
            this.ctx.save();
            this.ctx.font = '40px Arial';
            this.ctx.fillStyle = '#ff0000';
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 2;
            this.ctx.strokeText('💥', x, y);
            this.ctx.fillText('💥', x, y);
            this.ctx.restore();
        }, 0);
    }
    
    updateHP() {
        const hp1Fill = document.getElementById('hp1');
        const hp1Text = document.getElementById('hp-text1');
        const hp2Fill = document.getElementById('hp2');
        const hp2Text = document.getElementById('hp-text2');
        
        hp1Fill.style.width = `${(this.player1.hp / this.player1.maxHp) * 100}%`;
        hp1Text.textContent = `${this.player1.hp}/${this.player1.maxHp}`;
        
        hp2Fill.style.width = `${(this.player2.hp / this.player2.maxHp) * 100}%`;
        hp2Text.textContent = `${this.player2.hp}/${this.player2.maxHp}`;
    }
    
    draw() {
        // 背景グラデーション
        const gradient = this.ctx.createLinearGradient(0, 0, this.width, this.height);
        gradient.addColorStop(0, '#1e3c72');
        gradient.addColorStop(0.5, '#2a5298');
        gradient.addColorStop(1, '#1e3c72');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // 動く星
        this.drawMovingStars();
        
        this.player1.draw(this.ctx);
        this.player2.draw(this.ctx);
        
        if (this.gameOver) {
            this.drawGameOver();
        }
        
        const statusDiv = document.getElementById('game-status');
        if (this.gameOver) {
            statusDiv.innerHTML = `${this.winner}<br><span style="font-size:14px;">Rキーでもう一度遊ぶ</span>`;
            statusDiv.className = 'winner-announcement';
        } else {
            statusDiv.textContent = '戦闘中... がんばって！';
            statusDiv.className = '';
        }
    }
    
    drawMovingStars() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        const time = Date.now() * 0.001;
        
        for (let i = 0; i < 100; i++) {
            const x = ((i * 137) + time * 20) % this.width;
            const y = ((i * 73) + Math.sin(time + i) * 10) % this.height;
            const size = Math.sin(time * 2 + i) * 1.5 + 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawGameOver() {
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#ffff00';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 2;
        this.ctx.strokeText(this.winner, this.width/2, this.height/2);
        this.ctx.fillText(this.winner, this.width/2, this.height/2);
        
        this.ctx.font = '20px Arial';
        this.ctx.strokeText('Rキーでもう一度遊ぶ', this.width/2, this.height/2 + 50);
        this.ctx.fillText('Rキーでもう一度遊ぶ', this.width/2, this.height/2 + 50);
        this.ctx.restore();
    }
    
    restart() {
        const p1Skin = this.player1.skinType;
        const p2Skin = this.player2.skinType;
        
        this.player1 = new Player(50, this.height/2, p1Skin, {
            left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', shoot: 'Space'
        });
        
        this.player2 = new Player(this.width-80, this.height/2, p2Skin, {
            left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', shoot: 'Enter'
        });
        
        this.gameOver = false;
        this.winner = null;
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

class Player {
    constructor(x, y, skinType, controls) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 50;
        this.skinType = skinType;
        this.controls = controls;
        this.speed = 4.5;
        this.hp = 100;
        this.maxHp = 100;
        this.bullets = [];
        this.lastShot = 0;
        this.shotCooldown = 350;
    }
    
    setSkin(skinType) {
        this.skinType = skinType;
        console.log(`スキンを${skinType}に変更しました！`);
    }
    
    update(keys) {
        this.move(keys);
        this.shoot(keys);
        this.updateBullets();
    }
    
    move(keys) {
        let dx = 0, dy = 0;
        
        if (keys[this.controls.left]) dx = -this.speed;
        if (keys[this.controls.right]) dx = this.speed;
        if (keys[this.controls.up]) dy = -this.speed;
        if (keys[this.controls.down]) dy = this.speed;
        
        // 斜め移動の調整
        if (dx !== 0 && dy !== 0) {
            dx *= 0.707;
            dy *= 0.707;
        }
        
        this.x += dx;
        this.y += dy;
    }
    
    shoot(keys) {
        const now = Date.now();
        if (keys[this.controls.shoot] && now - this.lastShot > this.shotCooldown) {
            let dx = 0, dy = 0;
            
            if (keys[this.controls.left]) dx = -1;
            if (keys[this.controls.right]) dx = 1;
            if (keys[this.controls.up]) dy = -1;
            if (keys[this.controls.down]) dy = 1;
            
            if (dx === 0 && dy === 0) {
                dx = this.x < 400 ? 1 : -1;
            }
            
            const bullet = new Bullet(
                this.x + this.width/2,
                this.y + this.height/2,
                dx, dy, this.skinType
            );
            
            this.bullets.push(bullet);
            this.lastShot = now;
        }
    }
    
    updateBullets() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            bullet.update();
            
            if (bullet.x < 0 || bullet.x > 800 || bullet.y < 0 || bullet.y > 600) {
                this.bullets.splice(i, 1);
            }
        }
    }
    
    checkBounds(width, height) {
        this.x = Math.max(0, Math.min(width - this.width, this.x));
        this.y = Math.max(0, Math.min(height - this.height, this.y));
    }
    
    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
    }
    
    draw(ctx) {
        const skin = SKINS[this.skinType];
        
        // キャラクターの後ろに光る円
        ctx.save();
        ctx.fillStyle = skin.color;
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + this.height/2, 35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // キャラクターを大きく濃く描く
        ctx.save();
        ctx.font = 'bold 55px Arial';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.strokeText(skin.emoji, this.x + this.width/2, this.y + this.height - 5);
        ctx.fillText(skin.emoji, this.x + this.width/2, this.y + this.height - 5);
        ctx.restore();
        
        // 弾を描く
        this.bullets.forEach(bullet => bullet.draw(ctx));
    }
}

class Bullet {
    constructor(x, y, dx, dy, skinType) {
        this.x = x;
        this.y = y;
        this.radius = 12;
        this.speed = 7;
        this.skinType = skinType;
        
        const length = Math.sqrt(dx*dx + dy*dy);
        this.dx = (dx / length) * this.speed;
        this.dy = (dy / length) * this.speed;
    }
    
    update() {
        this.x += this.dx;
        this.y += this.dy;
    }
    
    draw(ctx) {
        const skin = SKINS[this.skinType];
        ctx.save();
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(skin.bullet, this.x, this.y + 8);
        ctx.fillText(skin.bullet, this.x, this.y + 8);
        ctx.restore();
    }
}

// ゲーム開始
window.addEventListener('load', () => {
    console.log('15体キャラクター読み込み完了！');
    setupSkinButtons(); // ボタンの設定
    game = new Game(); // ゲーム開始
});