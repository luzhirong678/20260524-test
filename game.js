/**
 * 贪吃蛇游戏
 * 功能完整的贪吃蛇小游戏实现
 */

class SnakeGame {
    constructor() {
        // 游戏配置
        this.config = {
            gridSize: 20,
            canvasWidth: 400,
            canvasHeight: 400,
            speed: 150, // 蛇移动速度（毫秒）
        };

        // 游戏状态
        this.state = {
            snake: [],
            food: null,
            direction: 'right',
            nextDirection: 'right',
            score: 0,
            highScore: 0,
            isRunning: false,
            gameLoop: null,
        };

        // DOM元素
        this.elements = {
            canvas: document.getElementById('game-canvas'),
            startScreen: document.getElementById('start-screen'),
            gameScreen: document.getElementById('game-screen'),
            gameOverScreen: document.getElementById('game-over-screen'),
            startBtn: document.getElementById('start-btn'),
            restartBtn: document.getElementById('restart-btn'),
            backBtn: document.getElementById('back-btn'),
            currentScore: document.getElementById('current-score'),
            highScore: document.getElementById('high-score'),
            highScoreStart: document.getElementById('high-score-start'),
            finalScore: document.getElementById('final-score'),
            finalHighScore: document.getElementById('final-high-score'),
        };

        // 初始化
        this.init();
    }

    /**
     * 初始化游戏
     */
    init() {
        // 获取历史最高分
        this.loadHighScore();
        
        // 设置画布尺寸
        this.elements.canvas.width = this.config.canvasWidth;
        this.elements.canvas.height = this.config.canvasHeight;
        
        // 获取绘图上下文
        this.ctx = this.elements.canvas.getContext('2d');
        
        // 绑定事件
        this.bindEvents();
        
        // 更新显示的最高分
        this.updateHighScoreDisplay();
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 开始按钮
        this.elements.startBtn.addEventListener('click', () => this.startGame());
        
        // 重新开始按钮
        this.elements.restartBtn.addEventListener('click', () => this.startGame());
        
        // 返回首页按钮
        this.elements.backBtn.addEventListener('click', () => this.showStartScreen());
        
        // 键盘方向键控制
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    /**
     * 处理键盘输入
     */
    handleKeyPress(e) {
        if (!this.state.isRunning) return;
        
        // 方向键映射
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
        };
        
        const newDirection = keyMap[e.key];
        if (!newDirection) return;
        
        // 防止蛇反向移动
        const oppositeDirections = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left',
        };
        
        if (newDirection !== oppositeDirections[this.state.direction]) {
            this.state.nextDirection = newDirection;
        }
        
        // 阻止默认行为（防止页面滚动）
        e.preventDefault();
    }

    /**
     * 开始游戏
     */
    startGame() {
        // 重置游戏状态
        this.resetGameState();
        
        // 初始化蛇
        this.initSnake();
        
        // 生成第一个食物
        this.generateFood();
        
        // 显示游戏界面
        this.showGameScreen();
        
        // 开始游戏循环
        this.state.isRunning = true;
        this.startGameLoop();
    }

    /**
     * 重置游戏状态
     */
    resetGameState() {
        this.state.snake = [];
        this.state.food = null;
        this.state.direction = 'right';
        this.state.nextDirection = 'right';
        this.state.score = 0;
        this.state.isRunning = false;
        
        if (this.state.gameLoop) {
            clearInterval(this.state.gameLoop);
            this.state.gameLoop = null;
        }
        
        this.updateScoreDisplay();
    }

    /**
     * 初始化蛇
     */
    initSnake() {
        const startX = Math.floor(this.config.canvasWidth / this.config.gridSize / 2);
        const startY = Math.floor(this.config.canvasHeight / this.config.gridSize / 2);
        
        // 创建初始蛇（3节）
        this.state.snake = [
            { x: startX, y: startY },
            { x: startX - 1, y: startY },
            { x: startX - 2, y: startY },
        ];
    }

    /**
     * 生成食物
     */
    generateFood() {
        let food;
        let isOnSnake;
        
        do {
            isOnSnake = false;
            food = {
                x: Math.floor(Math.random() * (this.config.canvasWidth / this.config.gridSize)),
                y: Math.floor(Math.random() * (this.config.canvasHeight / this.config.gridSize)),
            };
            
            // 检查食物是否生成在蛇身上
            for (const segment of this.state.snake) {
                if (segment.x === food.x && segment.y === food.y) {
                    isOnSnake = true;
                    break;
                }
            }
        } while (isOnSnake);
        
        this.state.food = food;
    }

    /**
     * 游戏主循环
     */
    gameLoop() {
        // 更新方向
        this.state.direction = this.state.nextDirection;
        
        // 移动蛇
        this.moveSnake();
        
        // 检查碰撞
        if (this.checkCollision()) {
            this.gameOver();
            return;
        }
        
        // 检查是否吃到食物
        if (this.checkFoodCollision()) {
            this.eatFood();
        }
        
        // 绘制游戏
        this.draw();
    }

    /**
     * 移动蛇
     */
    moveSnake() {
        // 创建新的蛇头
        const head = { ...this.state.snake[0] };
        
        // 根据方向移动蛇头
        switch (this.state.direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }
        
        // 将新蛇头添加到数组开头
        this.state.snake.unshift(head);
        
        // 如果没有吃到食物，移除蛇尾
        if (!this.checkFoodCollision()) {
            this.state.snake.pop();
        }
    }

    /**
     * 检查碰撞
     */
    checkCollision() {
        const head = this.state.snake[0];
        const gridCols = this.config.canvasWidth / this.config.gridSize;
        const gridRows = this.config.canvasHeight / this.config.gridSize;
        
        // 检查边界碰撞
        if (head.x < 0 || head.x >= gridCols || head.y < 0 || head.y >= gridRows) {
            return true;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < this.state.snake.length; i++) {
            if (this.state.snake[i].x === head.x && this.state.snake[i].y === head.y) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * 检查食物碰撞
     */
    checkFoodCollision() {
        const head = this.state.snake[0];
        return this.state.food && head.x === this.state.food.x && head.y === this.state.food.y;
    }

    /**
     * 吃到食物
     */
    eatFood() {
        // 增加分数
        this.state.score += 10;
        this.updateScoreDisplay();
        
        // 更新最高分
        if (this.state.score > this.state.highScore) {
            this.state.highScore = this.state.score;
            this.saveHighScore();
            this.updateHighScoreDisplay();
        }
        
        // 生成新食物
        this.generateFood();
    }

    /**
     * 绘制游戏
     */
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.config.canvasWidth, this.config.canvasHeight);
        
        // 绘制食物
        this.drawFood();
        
        // 绘制蛇
        this.drawSnake();
    }

    /**
     * 绘制蛇
     */
    drawSnake() {
        const gridSize = this.config.gridSize;
        
        this.state.snake.forEach((segment, index) => {
            // 蛇头颜色不同
            if (index === 0) {
                this.ctx.fillStyle = '#667eea';
            } else {
                // 蛇身渐变颜色
                const alpha = 1 - (index / this.state.snake.length) * 0.5;
                this.ctx.fillStyle = `rgba(102, 126, 234, ${alpha})`;
            }
            
            // 绘制蛇身
            this.ctx.fillRect(
                segment.x * gridSize + 1,
                segment.y * gridSize + 1,
                gridSize - 2,
                gridSize - 2
            );
            
            // 添加圆角效果
            this.ctx.beginPath();
            this.ctx.roundRect(
                segment.x * gridSize + 1,
                segment.y * gridSize + 1,
                gridSize - 2,
                gridSize - 2,
                4
            );
            this.ctx.fill();
        });
    }

    /**
     * 绘制食物
     */
    drawFood() {
        if (!this.state.food) return;
        
        const gridSize = this.config.gridSize;
        const centerX = this.state.food.x * gridSize + gridSize / 2;
        const centerY = this.state.food.y * gridSize + gridSize / 2;
        const radius = gridSize / 2 - 2;
        
        // 绘制食物（圆形）
        this.ctx.fillStyle = '#f5576c';
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 添加光晕效果
        const gradient = this.ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, 'rgba(245, 87, 108, 0.8)');
        gradient.addColorStop(1, 'rgba(245, 87, 108, 0.3)');
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius + 3, 0, Math.PI * 2);
        this.ctx.fill();
    }

    /**
     * 游戏结束
     */
    gameOver() {
        this.state.isRunning = false;
        clearInterval(this.state.gameLoop);
        
        // 更新结束界面分数
        this.elements.finalScore.textContent = this.state.score;
        this.elements.finalHighScore.textContent = this.state.highScore;
        
        // 显示结束界面
        this.showGameOverScreen();
    }

    /**
     * 开始游戏循环
     */
    startGameLoop() {
        this.state.gameLoop = setInterval(() => this.gameLoop(), this.config.speed);
    }

    /**
     * 显示开始界面
     */
    showStartScreen() {
        this.elements.startScreen.classList.add('active');
        this.elements.gameScreen.classList.remove('active');
        this.elements.gameOverScreen.classList.remove('active');
    }

    /**
     * 显示游戏界面
     */
    showGameScreen() {
        this.elements.startScreen.classList.remove('active');
        this.elements.gameScreen.classList.add('active');
        this.elements.gameOverScreen.classList.remove('active');
    }

    /**
     * 显示游戏结束界面
     */
    showGameOverScreen() {
        this.elements.startScreen.classList.remove('active');
        this.elements.gameScreen.classList.remove('active');
        this.elements.gameOverScreen.classList.add('active');
    }

    /**
     * 更新分数显示
     */
    updateScoreDisplay() {
        this.elements.currentScore.textContent = this.state.score;
    }

    /**
     * 更新最高分显示
     */
    updateHighScoreDisplay() {
        this.elements.highScore.textContent = this.state.highScore;
        this.elements.highScoreStart.textContent = this.state.highScore;
    }

    /**
     * 从localStorage加载最高分
     */
    loadHighScore() {
        const saved = localStorage.getItem('snakeHighScore');
        if (saved) {
            this.state.highScore = parseInt(saved, 10);
        }
    }

    /**
     * 保存最高分到localStorage
     */
    saveHighScore() {
        localStorage.setItem('snakeHighScore', this.state.highScore.toString());
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});