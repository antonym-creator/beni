// Global Variables
let currentUser = null;
let isLoginMode = true;
let gameInstances = {};

// Authentication System
document.addEventListener('DOMContentLoaded', function() {
    // Check for existing session
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainWebsite();
    }

    // Initialize authentication
    initializeAuth();
    
    // Initialize main website functionality
    initializeMainWebsite();
    
    // Initialize games
    initializeGames();
    
    // Initialize other features
    initializeClock();
    initializeCalendar();
    initializeChat();
    initializeAI();
    initializeMail();
});

function initializeAuth() {
    const authForm = document.getElementById('auth-form');
    const switchModeLink = document.getElementById('switch-mode');
    const socialButtons = document.querySelectorAll('.social-btn');

    authForm.addEventListener('submit', handleAuth);
    switchModeLink.addEventListener('click', toggleAuthMode);
    
    socialButtons.forEach(btn => {
        btn.addEventListener('click', handleSocialLogin);
    });
}

function toggleAuthMode(e) {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    
    const title = document.getElementById('login-title');
    const button = document.getElementById('auth-button');
    const switchText = document.getElementById('switch-text');
    const switchLink = document.getElementById('switch-mode');
    const confirmPasswordGroup = document.getElementById('confirm-password-group');

    if (isLoginMode) {
        title.textContent = 'Anmelden';
        button.textContent = 'Anmelden';
        switchText.innerHTML = 'Noch kein Konto? <a href="#" id="switch-mode">Registrieren</a>';
        confirmPasswordGroup.style.display = 'none';
    } else {
        title.textContent = 'Registrieren';
        button.textContent = 'Registrieren';
        switchText.innerHTML = 'Bereits ein Konto? <a href="#" id="switch-mode">Anmelden</a>';
        confirmPasswordGroup.style.display = 'block';
    }
    
    // Re-attach event listener
    document.getElementById('switch-mode').addEventListener('click', toggleAuthMode);
}

function handleAuth(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (!username || !password) {
        showNotification('Bitte fülle alle Felder aus!', 'error');
        return;
    }

    if (!isLoginMode) {
        // Registration
        if (password !== confirmPassword) {
            showNotification('Passwörter stimmen nicht überein!', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users') || '{}');
        
        if (users[username]) {
            showNotification('Benutzername bereits vergeben!', 'error');
            return;
        }

        users[username] = {
            password: password,
            createdAt: new Date().toISOString(),
            stats: {
                visits: 0,
                gamesPlayed: 0,
                lastLogin: null
            }
        };

        localStorage.setItem('users', JSON.stringify(users));
        showNotification('Konto erfolgreich erstellt!', 'success');
        
        // Auto-login after registration
        loginUser(username);
    } else {
        // Login
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        
        if (!users[username] || users[username].password !== password) {
            showNotification('Falscher Benutzername oder Passwort!', 'error');
            return;
        }

        loginUser(username);
    }
}

function handleSocialLogin(e) {
    const platform = e.currentTarget.textContent.includes('Google') ? 'Google' : 'Facebook';
    
    // Simulate social login
    showNotification(`${platform} Login wird simuliert...`, 'info');
    
    setTimeout(() => {
        const socialUser = `${platform}User_${Date.now()}`;
        
        // Create or update social user
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        if (!users[socialUser]) {
            users[socialUser] = {
                password: 'social_login',
                createdAt: new Date().toISOString(),
                isSocialUser: true,
                platform: platform,
                stats: {
                    visits: 0,
                    gamesPlayed: 0,
                    lastLogin: null
                }
            };
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        loginUser(socialUser);
        showNotification(`Erfolgreich mit ${platform} angemeldet!`, 'success');
    }, 1500);
}

function loginUser(username) {
    currentUser = username;
    
    // Update user stats
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    users[username].stats.visits++;
    users[username].stats.lastLogin = new Date().toISOString();
    localStorage.setItem('users', JSON.stringify(users));
    
    // Save current session
    localStorage.setItem('currentUser', JSON.stringify(username));
    
    showMainWebsite();
}

function showMainWebsite() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('main-website').style.display = 'block';
    document.getElementById('current-user').textContent = currentUser;
    
    showNotification(`Willkommen zurück, ${currentUser}!`, 'success');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('main-website').style.display = 'none';
    
    // Reset forms
    document.getElementById('auth-form').reset();
    
    showNotification('Erfolgreich abgemeldet!', 'info');
}

// Main Website Navigation
function initializeMainWebsite() {
    const navLinks = document.querySelectorAll('.nav-link');
    const quickLinks = document.querySelectorAll('.quick-link');
    const logoutBtn = document.getElementById('logout-btn');

    navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    quickLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    logoutBtn.addEventListener('click', logout);
}

function handleNavigation(e) {
    e.preventDefault();
    
    const targetSection = e.currentTarget.dataset.section;
    if (!targetSection) return;

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[data-section="${targetSection}"]`);
    if (activeLink && activeLink.classList.contains('nav-link')) {
        activeLink.classList.add('active');
    }

    // Show target section
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(targetSection).classList.add('active');
}

// Clock Functionality
function initializeClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

function updateClock() {
    const now = new Date();
    const timeElement = document.getElementById('current-time');
    const dateElement = document.getElementById('current-date');
    
    if (timeElement) {
        timeElement.textContent = now.toLocaleTimeString('de-DE');
    }
    
    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString('de-DE', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

// Games System
function initializeGames() {
    const gameCards = document.querySelectorAll('.game-card');
    const closeGameBtn = document.getElementById('close-game');

    gameCards.forEach(card => {
        card.addEventListener('click', startGame);
    });

    if (closeGameBtn) {
        closeGameBtn.addEventListener('click', closeGame);
    }
}

function startGame(e) {
    const gameType = e.currentTarget.dataset.game;
    const gameContainer = document.getElementById('game-container');
    const gameTitle = document.getElementById('game-title');
    const gameContent = document.getElementById('game-content');

    gameContainer.style.display = 'block';
    gameTitle.textContent = getGameTitle(gameType);
    gameContent.innerHTML = '';

    switch (gameType) {
        case 'snake':
            initializeSnakeGame();
            break;
        case 'memory':
            initializeMemoryGame();
            break;
        case 'tictactoe':
            initializeTicTacToeGame();
            break;
        case 'puzzle':
            initializePuzzleGame();
            break;
    }

    // Update game stats
    updateGameStats();
}

function getGameTitle(gameType) {
    const titles = {
        snake: '🐍 Snake Spiel',
        memory: '🧠 Memory Spiel',
        tictactoe: '❌ Tic Tac Toe',
        puzzle: '🧩 Schiebepuzzle'
    };
    return titles[gameType] || 'Spiel';
}

function closeGame() {
    document.getElementById('game-container').style.display = 'none';
    
    // Cleanup game instances
    Object.keys(gameInstances).forEach(key => {
        if (gameInstances[key] && gameInstances[key].cleanup) {
            gameInstances[key].cleanup();
        }
    });
    
    gameInstances = {};
}

function updateGameStats() {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[currentUser]) {
        users[currentUser].stats.gamesPlayed++;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Snake Game
function initializeSnakeGame() {
    const gameContent = document.getElementById('game-content');
    
    gameContent.innerHTML = `
        <div id="snake-game">
            <div class="game-info">
                <div>Score: <span id="snake-score">0</span></div>
                <div>High Score: <span id="snake-high-score">${getHighScore('snake')}</span></div>
            </div>
            <canvas id="snake-canvas" width="400" height="400"></canvas>
            <div class="game-controls">
                <button class="control-btn" onclick="startSnakeGame()">Start</button>
                <button class="control-btn" onclick="pauseSnakeGame()">Pause</button>
                <button class="control-btn" onclick="resetSnakeGame()">Reset</button>
            </div>
            <div style="text-align: center; margin-top: 1rem;">
                Benutze die Pfeiltasten zum Steuern
            </div>
        </div>
    `;

    initSnakeGameLogic();
}

function initSnakeGameLogic() {
    const canvas = document.getElementById('snake-canvas');
    const ctx = canvas.getContext('2d');
    
    gameInstances.snake = {
        canvas: canvas,
        ctx: ctx,
        snake: [{x: 200, y: 200}],
        direction: {x: 0, y: 0},
        food: {x: 0, y: 0},
        score: 0,
        gameRunning: false,
        gameLoop: null,
        
        cleanup: function() {
            if (this.gameLoop) {
                clearInterval(this.gameLoop);
            }
            document.removeEventListener('keydown', this.handleKeyPress);
        }
    };

    const game = gameInstances.snake;
    
    game.handleKeyPress = function(e) {
        if (!game.gameRunning) return;
        
        switch(e.key) {
            case 'ArrowUp':
                if (game.direction.y === 0) game.direction = {x: 0, y: -20};
                break;
            case 'ArrowDown':
                if (game.direction.y === 0) game.direction = {x: 0, y: 20};
                break;
            case 'ArrowLeft':
                if (game.direction.x === 0) game.direction = {x: -20, y: 0};
                break;
            case 'ArrowRight':
                if (game.direction.x === 0) game.direction = {x: 20, y: 0};
                break;
        }
    };
    
    document.addEventListener('keydown', game.handleKeyPress);
    
    generateFood();
    drawSnakeGame();
}

function startSnakeGame() {
    const game = gameInstances.snake;
    if (!game || game.gameRunning) return;
    
    game.gameRunning = true;
    game.direction = {x: 20, y: 0};
    
    game.gameLoop = setInterval(() => {
        moveSnake();
        if (checkSnakeCollision()) {
            endSnakeGame();
        } else {
            drawSnakeGame();
        }
    }, 150);
}

function pauseSnakeGame() {
    const game = gameInstances.snake;
    if (!game) return;
    
    if (game.gameRunning) {
        game.gameRunning = false;
        clearInterval(game.gameLoop);
    } else {
        startSnakeGame();
    }
}

function resetSnakeGame() {
    const game = gameInstances.snake;
    if (!game) return;
    
    game.gameRunning = false;
    if (game.gameLoop) clearInterval(game.gameLoop);
    
    game.snake = [{x: 200, y: 200}];
    game.direction = {x: 0, y: 0};
    game.score = 0;
    document.getElementById('snake-score').textContent = '0';
    
    generateFood();
    drawSnakeGame();
}

function moveSnake() {
    const game = gameInstances.snake;
    if (!game) return;
    
    const head = {
        x: game.snake[0].x + game.direction.x,
        y: game.snake[0].y + game.direction.y
    };
    
    game.snake.unshift(head);
    
    if (head.x === game.food.x && head.y === game.food.y) {
        game.score += 10;
        document.getElementById('snake-score').textContent = game.score;
        generateFood();
    } else {
        game.snake.pop();
    }
}

function checkSnakeCollision() {
    const game = gameInstances.snake;
    if (!game) return false;
    
    const head = game.snake[0];
    
    // Wall collision
    if (head.x < 0 || head.x >= 400 || head.y < 0 || head.y >= 400) {
        return true;
    }
    
    // Self collision
    for (let i = 1; i < game.snake.length; i++) {
        if (head.x === game.snake[i].x && head.y === game.snake[i].y) {
            return true;
        }
    }
    
    return false;
}

function generateFood() {
    const game = gameInstances.snake;
    if (!game) return;
    
    game.food = {
        x: Math.floor(Math.random() * 20) * 20,
        y: Math.floor(Math.random() * 20) * 20
    };
}

function drawSnakeGame() {
    const game = gameInstances.snake;
    if (!game) return;
    
    const ctx = game.ctx;
    
    // Clear canvas
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 400, 400);
    
    // Draw snake
    ctx.fillStyle = '#667eea';
    game.snake.forEach(segment => {
        ctx.fillRect(segment.x, segment.y, 18, 18);
    });
    
    // Draw food
    ctx.fillStyle = '#ff4757';
    ctx.fillRect(game.food.x, game.food.y, 18, 18);
}

function endSnakeGame() {
    const game = gameInstances.snake;
    if (!game) return;
    
    game.gameRunning = false;
    clearInterval(game.gameLoop);
    
    const currentHighScore = getHighScore('snake');
    if (game.score > currentHighScore) {
        setHighScore('snake', game.score);
        document.getElementById('snake-high-score').textContent = game.score;
        showNotification('Neuer Highscore!', 'success');
    }
    
    showNotification(`Spiel beendet! Score: ${game.score}`, 'info');
}

// Memory Game
function initializeMemoryGame() {
    const gameContent = document.getElementById('game-content');
    
    gameContent.innerHTML = `
        <div id="memory-game">
            <div class="game-info">
                <div>Züge: <span id="memory-moves">0</span></div>
                <div>Gefunden: <span id="memory-found">0</span>/8</div>
                <div>Zeit: <span id="memory-time">0</span>s</div>
            </div>
            <div class="memory-board" id="memory-board"></div>
            <div class="game-controls">
                <button class="control-btn" onclick="startMemoryGame()">Neues Spiel</button>
            </div>
        </div>
    `;

    initMemoryGameLogic();
}

function initMemoryGameLogic() {
    const symbols = ['🎮', '🎯', '🎲', '🎨', '🎭', '🎪', '🎸', '🎹'];
    const cards = [...symbols, ...symbols];
    
    gameInstances.memory = {
        cards: cards.sort(() => Math.random() - 0.5),
        flippedCards: [],
        matchedCards: [],
        moves: 0,
        startTime: null,
        gameTimer: null,
        
        cleanup: function() {
            if (this.gameTimer) {
                clearInterval(this.gameTimer);
            }
        }
    };

    createMemoryBoard();
}

function createMemoryBoard() {
    const board = document.getElementById('memory-board');
    const game = gameInstances.memory;
    
    board.innerHTML = '';
    
    game.cards.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = index;
        card.dataset.symbol = symbol;
        card.addEventListener('click', flipMemoryCard);
        board.appendChild(card);
    });
}

function startMemoryGame() {
    const game = gameInstances.memory;
    
    // Reset game state
    game.flippedCards = [];
    game.matchedCards = [];
    game.moves = 0;
    game.startTime = Date.now();
    
    // Shuffle cards
    game.cards = game.cards.sort(() => Math.random() - 0.5);
    
    // Update UI
    document.getElementById('memory-moves').textContent = '0';
    document.getElementById('memory-found').textContent = '0';
    document.getElementById('memory-time').textContent = '0';
    
    // Start timer
    game.gameTimer = setInterval(updateMemoryTimer, 1000);
    
    createMemoryBoard();
}

function flipMemoryCard(e) {
    const game = gameInstances.memory;
    const card = e.target;
    const index = parseInt(card.dataset.index);
    
    if (game.flippedCards.length >= 2 || 
        game.flippedCards.includes(index) || 
        game.matchedCards.includes(index)) {
        return;
    }
    
    card.classList.add('flipped');
    card.textContent = card.dataset.symbol;
    game.flippedCards.push(index);
    
    if (game.flippedCards.length === 2) {
        game.moves++;
        document.getElementById('memory-moves').textContent = game.moves;
        
        setTimeout(checkMemoryMatch, 1000);
    }
}

function checkMemoryMatch() {
    const game = gameInstances.memory;
    const [first, second] = game.flippedCards;
    const firstCard = document.querySelector(`[data-index="${first}"]`);
    const secondCard = document.querySelector(`[data-index="${second}"]`);
    
    if (game.cards[first] === game.cards[second]) {
        // Match found
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        game.matchedCards.push(first, second);
        
        document.getElementById('memory-found').textContent = game.matchedCards.length / 2;
        
        if (game.matchedCards.length === game.cards.length) {
            endMemoryGame();
        }
    } else {
        // No match
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        firstCard.textContent = '';
        secondCard.textContent = '';
    }
    
    game.flippedCards = [];
}

function updateMemoryTimer() {
    const game = gameInstances.memory;
    if (!game.startTime) return;
    
    const elapsed = Math.floor((Date.now() - game.startTime) / 1000);
    document.getElementById('memory-time').textContent = elapsed;
}

function endMemoryGame() {
    const game = gameInstances.memory;
    clearInterval(game.gameTimer);
    
    const totalTime = Math.floor((Date.now() - game.startTime) / 1000);
    showNotification(`Gewonnen! Zeit: ${totalTime}s, Züge: ${game.moves}`, 'success');
}

// Tic Tac Toe Game
function initializeTicTacToeGame() {
    const gameContent = document.getElementById('game-content');
    
    gameContent.innerHTML = `
        <div id="tictactoe-game">
            <div class="game-info">
                <div>Spieler: <span id="current-player">X</span></div>
                <div id="game-status">Dein Zug!</div>
            </div>
            <div class="tictactoe-board" id="tictactoe-board"></div>
            <div class="game-controls">
                <button class="control-btn" onclick="startTicTacToeGame()">Neues Spiel</button>
            </div>
        </div>
    `;

    initTicTacToeLogic();
}

function initTicTacToeLogic() {
    gameInstances.tictactoe = {
        board: Array(9).fill(''),
        currentPlayer: 'X',
        gameOver: false,
        
        cleanup: function() {}
    };

    createTicTacToeBoard();
}

function createTicTacToeBoard() {
    const board = document.getElementById('tictactoe-board');
    const game = gameInstances.tictactoe;
    
    board.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'tictactoe-cell';
        cell.dataset.index = i;
        cell.addEventListener('click', makeTicTacToeMove);
        board.appendChild(cell);
    }
}

function startTicTacToeGame() {
    const game = gameInstances.tictactoe;
    
    game.board = Array(9).fill('');
    game.currentPlayer = 'X';
    game.gameOver = false;
    
    document.getElementById('current-player').textContent = 'X';
    document.getElementById('game-status').textContent = 'Dein Zug!';
    
    createTicTacToeBoard();
}

function makeTicTacToeMove(e) {
    const game = gameInstances.tictactoe;
    const cell = e.target;
    const index = parseInt(cell.dataset.index);
    
    if (game.board[index] !== '' || game.gameOver) {
        return;
    }
    
    game.board[index] = game.currentPlayer;
    cell.textContent = game.currentPlayer;
    cell.classList.add(game.currentPlayer.toLowerCase());
    
    if (checkTicTacToeWin()) {
        document.getElementById('game-status').textContent = `Spieler ${game.currentPlayer} gewinnt!`;
        game.gameOver = true;
        showNotification(`Spieler ${game.currentPlayer} gewinnt!`, 'success');
    } else if (game.board.every(cell => cell !== '')) {
        document.getElementById('game-status').textContent = 'Unentschieden!';
        game.gameOver = true;
        showNotification('Unentschieden!', 'info');
    } else {
        game.currentPlayer = game.currentPlayer === 'X' ? 'O' : 'X';
        document.getElementById('current-player').textContent = game.currentPlayer;
        
        if (game.currentPlayer === 'O') {
            // AI move
            setTimeout(makeAIMove, 500);
        }
    }
}

function makeAIMove() {
    const game = gameInstances.tictactoe;
    if (game.gameOver) return;
    
    const emptyCells = game.board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
    const randomIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    
    if (randomIndex !== undefined) {
        game.board[randomIndex] = 'O';
        const cell = document.querySelector(`[data-index="${randomIndex}"]`);
        cell.textContent = 'O';
        cell.classList.add('o');
        
        if (checkTicTacToeWin()) {
            document.getElementById('game-status').textContent = 'Computer gewinnt!';
            game.gameOver = true;
            showNotification('Computer gewinnt!', 'info');
        } else if (game.board.every(cell => cell !== '')) {
            document.getElementById('game-status').textContent = 'Unentschieden!';
            game.gameOver = true;
            showNotification('Unentschieden!', 'info');
        } else {
            game.currentPlayer = 'X';
            document.getElementById('current-player').textContent = 'X';
            document.getElementById('game-status').textContent = 'Dein Zug!';
        }
    }
}

function checkTicTacToeWin() {
    const game = gameInstances.tictactoe;
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6] // Diagonals
    ];
    
    return winPatterns.some(pattern => {
        const [a, b, c] = pattern;
        return game.board[a] && game.board[a] === game.board[b] && game.board[a] === game.board[c];
    });
}

// Puzzle Game
function initializePuzzleGame() {
    const gameContent = document.getElementById('game-content');
    
    gameContent.innerHTML = `
        <div id="puzzle-game">
            <div class="game-info">
                <div>Züge: <span id="puzzle-moves">0</span></div>
                <div id="puzzle-status">Ordne die Zahlen von 1-8!</div>
            </div>
            <div class="puzzle-board" id="puzzle-board"></div>
            <div class="game-controls">
                <button class="control-btn" onclick="startPuzzleGame()">Mischen</button>
                <button class="control-btn" onclick="solvePuzzle()">Lösen</button>
            </div>
        </div>
    `;

    initPuzzleGameLogic();
}

function initPuzzleGameLogic() {
    gameInstances.puzzle = {
        tiles: [1, 2, 3, 4, 5, 6, 7, 8, 0], // 0 represents empty
        moves: 0,
        
        cleanup: function() {}
    };

    createPuzzleBoard();
}

function createPuzzleBoard() {
    const board = document.getElementById('puzzle-board');
    const game = gameInstances.puzzle;
    
    board.innerHTML = '';
    
    game.tiles.forEach((tile, index) => {
        const tileElement = document.createElement('div');
        tileElement.className = tile === 0 ? 'puzzle-tile empty' : 'puzzle-tile';
        tileElement.textContent = tile === 0 ? '' : tile;
        tileElement.dataset.index = index;
        
        if (tile !== 0) {
            tileElement.addEventListener('click', movePuzzleTile);
        }
        
        board.appendChild(tileElement);
    });
}

function startPuzzleGame() {
    const game = gameInstances.puzzle;
    
    // Shuffle tiles
    do {
        game.tiles = game.tiles.sort(() => Math.random() - 0.5);
    } while (!isPuzzleSolvable() || isPuzzleSolved());
    
    game.moves = 0;
    document.getElementById('puzzle-moves').textContent = '0';
    document.getElementById('puzzle-status').textContent = 'Ordne die Zahlen von 1-8!';
    
    createPuzzleBoard();
}

function movePuzzleTile(e) {
    const game = gameInstances.puzzle;
    const clickedIndex = parseInt(e.target.dataset.index);
    const emptyIndex = game.tiles.indexOf(0);
    
    // Check if move is valid (adjacent to empty space)
    const validMoves = [
        emptyIndex - 1, emptyIndex + 1, // Horizontal
        emptyIndex - 3, emptyIndex + 3  // Vertical
    ].filter(index => {
        if (index < 0 || index > 8) return false;
        // Prevent wrapping around edges
        if (emptyIndex % 3 === 0 && index === emptyIndex - 1) return false;
        if (emptyIndex % 3 === 2 && index === emptyIndex + 1) return false;
        return true;
    });
    
    if (validMoves.includes(clickedIndex)) {
        // Swap tiles
        [game.tiles[clickedIndex], game.tiles[emptyIndex]] = [game.tiles[emptyIndex], game.tiles[clickedIndex]];
        
        game.moves++;
        document.getElementById('puzzle-moves').textContent = game.moves;
        
        createPuzzleBoard();
        
        if (isPuzzleSolved()) {
            document.getElementById('puzzle-status').textContent = `Geschafft in ${game.moves} Zügen!`;
            showNotification(`Puzzle gelöst in ${game.moves} Zügen!`, 'success');
        }
    }
}

function isPuzzleSolved() {
    const game = gameInstances.puzzle;
    const solved = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    
    return game.tiles.every((tile, index) => tile === solved[index]);
}

function isPuzzleSolvable() {
    const game = gameInstances.puzzle;
    let inversions = 0;
    
    for (let i = 0; i < game.tiles.length - 1; i++) {
        for (let j = i + 1; j < game.tiles.length; j++) {
            if (game.tiles[i] !== 0 && game.tiles[j] !== 0 && game.tiles[i] > game.tiles[j]) {
                inversions++;
            }
        }
    }
    
    return inversions % 2 === 0;
}

function solvePuzzle() {
    const game = gameInstances.puzzle;
    game.tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    createPuzzleBoard();
    document.getElementById('puzzle-status').textContent = 'Puzzle gelöst!';
}

// High Score System
function getHighScore(game) {
    const scores = JSON.parse(localStorage.getItem('highScores') || '{}');
    return scores[game] || 0;
}

function setHighScore(game, score) {
    const scores = JSON.parse(localStorage.getItem('highScores') || '{}');
    scores[game] = Math.max(scores[game] || 0, score);
    localStorage.setItem('highScores', JSON.stringify(scores));
}

// Calendar System
function initializeCalendar() {
    const prevBtn = document.getElementById('prev-month');
    const nextBtn = document.getElementById('next-month');
    const addEventBtn = document.getElementById('add-event');

    if (prevBtn) prevBtn.addEventListener('click', () => changeMonth(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => changeMonth(1));
    if (addEventBtn) addEventBtn.addEventListener('click', openEventModal);

    displayCalendar();
}

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

function changeMonth(direction) {
    currentMonth += direction;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    } else if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    displayCalendar();
}

function displayCalendar() {
    const monthElement = document.getElementById('current-month');
    const calendarGrid = document.querySelector('.calendar-grid');
    
    if (!monthElement || !calendarGrid) return;

    const monthNames = [
        'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
        'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
    ];

    monthElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    // Clear existing calendar days
    const existingDays = calendarGrid.querySelectorAll('.calendar-day');
    existingDays.forEach(day => day.remove());

    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startDate = new Date(firstDay);
    
    // Adjust for Monday start
    const dayOfWeek = (firstDay.getDay() + 6) % 7;
    startDate.setDate(startDate.getDate() - dayOfWeek);

    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = date.getDate();
        
        if (date.getMonth() !== currentMonth) {
            dayElement.style.opacity = '0.3';
        }
        
        if (isToday(date)) {
            dayElement.classList.add('today');
        }
        
        if (hasEvent(date)) {
            dayElement.classList.add('has-event');
        }
        
        dayElement.addEventListener('click', () => selectDate(date));
        calendarGrid.appendChild(dayElement);
    }

    displayTodayEvents();
}

function isToday(date) {
    const today = new Date();
    return date.toDateString() === today.toDateString();
}

function hasEvent(date) {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    return events.some(event => {
        const eventDate = new Date(event.date);
        return eventDate.toDateString() === date.toDateString();
    });
}

function selectDate(date) {
    // Optional: Handle date selection
    console.log('Selected date:', date);
}

function displayTodayEvents() {
    const todayEventsElement = document.getElementById('today-events');
    if (!todayEventsElement) return;

    const today = new Date();
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const todayEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        return eventDate.toDateString() === today.toDateString();
    });

    if (todayEvents.length === 0) {
        todayEventsElement.innerHTML = '<p style="color: #666;">Keine Termine heute</p>';
    } else {
        todayEventsElement.innerHTML = todayEvents.map(event => `
            <div class="event-item" style="padding: 0.5rem; background: #f8fafc; border-radius: 5px; margin-bottom: 0.5rem;">
                <strong>${event.title}</strong><br>
                <small>${event.time} - ${event.description}</small>
            </div>
        `).join('');
    }
}

function openEventModal() {
    const modal = document.getElementById('event-modal');
    modal.classList.add('show');
    
    // Setup modal close handlers
    const closeBtn = modal.querySelector('.close-modal');
    const saveBtn = document.getElementById('save-event');
    
    closeBtn.onclick = () => modal.classList.remove('show');
    modal.onclick = (e) => {
        if (e.target === modal) modal.classList.remove('show');
    };
    
    saveBtn.onclick = saveEvent;
}

function saveEvent() {
    const title = document.getElementById('event-title').value;
    const date = document.getElementById('event-date').value;
    const time = document.getElementById('event-time').value;
    const description = document.getElementById('event-description').value;

    if (!title || !date || !time) {
        showNotification('Bitte fülle alle Pflichtfelder aus!', 'error');
        return;
    }

    const events = JSON.parse(localStorage.getItem('events') || '[]');
    events.push({
        id: Date.now(),
        title,
        date,
        time,
        description
    });

    localStorage.setItem('events', JSON.stringify(events));
    
    document.getElementById('event-modal').classList.remove('show');
    displayCalendar();
    
    showNotification('Termin erfolgreich gespeichert!', 'success');
    
    // Clear form
    document.getElementById('event-title').value = '';
    document.getElementById('event-date').value = '';
    document.getElementById('event-time').value = '';
    document.getElementById('event-description').value = '';
}

// Chat System
function initializeChat() {
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-message');
    const chatItems = document.querySelectorAll('.chat-item');

    if (messageInput) {
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }
    
    if (sendButton) {
        sendButton.addEventListener('click', sendChatMessage);
    }

    chatItems.forEach(item => {
        item.addEventListener('click', switchChat);
    });

    loadChatHistory();
}

let currentChat = 'general';

function switchChat(e) {
    const chatId = e.currentTarget.dataset.chat;
    currentChat = chatId;
    
    // Update active chat
    document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
    
    // Update chat name
    const chatName = e.currentTarget.querySelector('.chat-name').textContent;
    document.getElementById('current-chat-name').textContent = chatName;
    
    loadChatHistory();
}

function sendChatMessage() {
    const messageInput = document.getElementById('message-input');
    const message = messageInput.value.trim();
    
    if (!message) return;
    
    addChatMessage(message, true);
    messageInput.value = '';
    
    // Save to localStorage
    saveChatMessage(currentChat, message, true);
    
    // Simulate response after delay
    setTimeout(() => {
        const responses = [
            'Das ist interessant! 🤔',
            'Erzähl mir mehr davon! 😊',
            'Cool! 🎉',
            'Das kann ich gut verstehen!',
            'Hast du schon mal versucht...?',
            'Das erinnert mich an...',
            'Super Idee! 💡'
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        addChatMessage(randomResponse, false);
        saveChatMessage(currentChat, randomResponse, false);
    }, 1000 + Math.random() * 2000);
}

function addChatMessage(message, isOwn) {
    const messagesContainer = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    
    messageDiv.className = `message ${isOwn ? 'own' : ''}`;
    messageDiv.innerHTML = `
        <div class="message-content">${message}</div>
        <div class="message-time">${new Date().toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'})}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function saveChatMessage(chatId, message, isOwn) {
    const chats = JSON.parse(localStorage.getItem('chatHistory') || '{}');
    if (!chats[chatId]) chats[chatId] = [];
    
    chats[chatId].push({
        message,
        isOwn,
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem('chatHistory', JSON.stringify(chats));
}

function loadChatHistory() {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;
    
    messagesContainer.innerHTML = '';
    
    const chats = JSON.parse(localStorage.getItem('chatHistory') || '{}');
    const chatHistory = chats[currentChat] || [];
    
    if (chatHistory.length === 0) {
        // Add welcome message for empty chats
        const welcomeMessages = {
            general: 'Willkommen im allgemeinen Chat! 🎉',
            gaming: 'Bereit für Gaming-Gespräche? 🎮'
        };
        
        addChatMessage(welcomeMessages[currentChat] || 'Willkommen! 👋', false);
    } else {
        chatHistory.forEach(chat => {
            addChatMessage(chat.message, chat.isOwn);
        });
    }
}

// AI Assistant System
function initializeAI() {
    const aiInput = document.getElementById('ai-input');
    const aiSend = document.getElementById('ai-send');
    const aiActions = document.querySelectorAll('.ai-action');

    if (aiInput) {
        aiInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendAIMessage();
        });
    }
    
    if (aiSend) {
        aiSend.addEventListener('click', sendAIMessage);
    }

    aiActions.forEach(action => {
        action.addEventListener('click', handleAIAction);
    });
}

function sendAIMessage() {
    const aiInput = document.getElementById('ai-input');
    const message = aiInput.value.trim();
    
    if (!message) return;
    
    addAIMessage(message, 'user');
    aiInput.value = '';
    
    // Show typing indicator
    setTimeout(() => {
        const response = generateAIResponse(message);
        addAIMessage(response, 'assistant');
    }, 1000 + Math.random() * 1500);
}

function addAIMessage(message, type) {
    const messagesContainer = document.getElementById('ai-messages');
    const messageDiv = document.createElement('div');
    
    messageDiv.className = `ai-message ${type}`;
    messageDiv.innerHTML = `
        <div class="ai-avatar">${type === 'user' ? '👤' : '🤖'}</div>
        <div class="ai-content">${message}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function generateAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Simple keyword-based responses
    if (lowerMessage.includes('wetter')) {
        return 'Das Wetter heute ist sonnig mit 22°C! ☀️ Perfekt für einen Spaziergang!';
    } else if (lowerMessage.includes('zeit') || lowerMessage.includes('uhr')) {
        return `Es ist gerade ${new Date().toLocaleTimeString('de-DE')}. ⏰`;
    } else if (lowerMessage.includes('spiel') || lowerMessage.includes('game')) {
        return 'Ich empfehle dir das Snake-Spiel oder Memory! 🎮 Beide sind super unterhaltsam!';
    } else if (lowerMessage.includes('hallo') || lowerMessage.includes('hi')) {
        return `Hallo ${currentUser}! 👋 Wie kann ich dir heute helfen?`;
    } else if (lowerMessage.includes('hilfe') || lowerMessage.includes('help')) {
        return 'Ich kann dir mit verschiedenen Dingen helfen: Wetter, Zeit, Spielempfehlungen, allgemeine Fragen und vieles mehr! Was beschäftigt dich?';
    } else if (lowerMessage.includes('kalender') || lowerMessage.includes('termin')) {
        return 'Du kannst im Kalender-Bereich neue Termine erstellen und deine Termine verwalten! 📅';
    } else if (lowerMessage.includes('mail') || lowerMessage.includes('email')) {
        return 'Im Mail-Bereich kannst du Nachrichten senden und empfangen! 📧';
    } else {
        const responses = [
            'Das ist eine interessante Frage! 🤔 Kannst du mir mehr Details geben?',
            'Hmm, lass mich darüber nachdenken... 💭',
            'Das kann ich gut verstehen! Wie kann ich dir dabei helfen?',
            'Interessanter Punkt! Was genau möchtest du wissen?',
            'Dazu habe ich eine Idee! Soll ich dir mehr erzählen?',
            'Das erinnert mich an etwas... Möchtest du einen Tipp?'
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }
}

function handleAIAction(e) {
    const action = e.target.dataset.action;
    let response = '';
    
    switch (action) {
        case 'weather':
            response = 'Das aktuelle Wetter: 22°C, sonnig mit leichten Wolken. UV-Index: 6. Perfektes Wetter für Aktivitäten im Freien! ☀️🌤️';
            break;
        case 'time':
            response = `Die aktuelle Zeit ist ${new Date().toLocaleTimeString('de-DE')}. Heute ist ${new Date().toLocaleDateString('de-DE', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}. ⏰📅`;
            break;
        case 'joke':
            const jokes = [
                'Warum nehmen Seeräuber keinen Kreisumfang? Weil sie Pi raten! 🏴‍☠️😄',
                'Was ist grün und klopft an der Tür? Ein Klopfsalat! 🥗😂',
                'Wie nennt man einen Boomerang, der nicht zurückkommt? Stock! 🪃😅',
                'Warum können Geister so schlecht lügen? Weil man durch sie hindurchsehen kann! 👻😄'
            ];
            response = jokes[Math.floor(Math.random() * jokes.length)];
            break;
        case 'fact':
            const facts = [
                'Wusstest du, dass Oktopusse drei Herzen haben? Zwei pumpen Blut zu den Kiemen, eines zum Rest des Körpers! 🐙💙',
                'Honig verdirbt niemals! Archäologen haben 3000 Jahre alten Honig gefunden, der noch essbar war! 🍯⏳',
                'Ein Tag auf der Venus dauert länger als ein Jahr auf der Venus! 🪐🕒',
                'Bananen sind radioaktiv! Aber keine Sorge, die Menge ist völlig harmlos. 🍌☢️'
            ];
            response = facts[Math.floor(Math.random() * facts.length)];
            break;
    }
    
    addAIMessage(response, 'assistant');
}

// Mail System
function initializeMail() {
    const composeBtn = document.getElementById('compose-mail');
    const mailFolders = document.querySelectorAll('.mail-folder');
    const mailItems = document.querySelectorAll('.mail-item');

    if (composeBtn) {
        composeBtn.addEventListener('click', openComposeModal);
    }

    mailFolders.forEach(folder => {
        folder.addEventListener('click', switchMailFolder);
    });

    mailItems.forEach(item => {
        item.addEventListener('click', openMail);
    });
}

function switchMailFolder(e) {
    const folderId = e.currentTarget.dataset.folder;
    
    // Update active folder
    document.querySelectorAll('.mail-folder').forEach(folder => {
        folder.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
    
    loadMailFolder(folderId);
}

function loadMailFolder(folderId) {
    const mailList = document.getElementById('mail-list');
    if (!mailList) return;

    const mails = JSON.parse(localStorage.getItem('mails') || '{}');
    const folderMails = mails[folderId] || [];

    if (folderMails.length === 0) {
        mailList.innerHTML = '<div style="padding: 2rem; text-align: center; color: #666;">Keine Mails in diesem Ordner</div>';
    } else {
        mailList.innerHTML = folderMails.map(mail => `
            <div class="mail-item ${mail.read ? '' : 'unread'}" data-mail-id="${mail.id}">
                <div class="mail-sender">${mail.sender}</div>
                <div class="mail-subject">${mail.subject}</div>
                <div class="mail-preview">${mail.preview}</div>
                <div class="mail-time">${formatMailTime(mail.timestamp)}</div>
            </div>
        `).join('');
        
        // Re-attach event listeners
        mailList.querySelectorAll('.mail-item').forEach(item => {
            item.addEventListener('click', openMail);
        });
    }
}

function openMail(e) {
    const mailId = e.currentTarget.dataset.mailId;
    if (mailId) {
        // Mark as read
        markMailAsRead(mailId);
        e.currentTarget.classList.remove('unread');
    }
    
    // Here you could open a detailed mail view
    showNotification('Mail geöffnet!', 'info');
}

function markMailAsRead(mailId) {
    const mails = JSON.parse(localStorage.getItem('mails') || '{}');
    
    Object.keys(mails).forEach(folder => {
        const mail = mails[folder].find(m => m.id == mailId);
        if (mail) {
            mail.read = true;
        }
    });
    
    localStorage.setItem('mails', JSON.stringify(mails));
}

function openComposeModal() {
    const modal = document.getElementById('compose-modal');
    modal.classList.add('show');
    
    // Setup modal close handlers
    const closeBtn = modal.querySelector('.close-modal');
    const sendBtn = document.getElementById('send-mail');
    
    closeBtn.onclick = () => modal.classList.remove('show');
    modal.onclick = (e) => {
        if (e.target === modal) modal.classList.remove('show');
    };
    
    sendBtn.onclick = sendMail;
}

function sendMail() {
    const to = document.getElementById('mail-to').value;
    const subject = document.getElementById('mail-subject').value;
    const body = document.getElementById('mail-body').value;

    if (!to || !subject || !body) {
        showNotification('Bitte fülle alle Felder aus!', 'error');
        return;
    }

    const mails = JSON.parse(localStorage.getItem('mails') || '{}');
    if (!mails.sent) mails.sent = [];
    
    const newMail = {
        id: Date.now(),
        to,
        subject,
        body,
        preview: body.substring(0, 50) + '...',
        timestamp: new Date().toISOString(),
        sender: currentUser,
        read: true
    };

    mails.sent.push(newMail);
    localStorage.setItem('mails', JSON.stringify(mails));
    
    document.getElementById('compose-modal').classList.remove('show');
    showNotification('Mail erfolgreich gesendet!', 'success');
    
    // Clear form
    document.getElementById('mail-to').value = '';
    document.getElementById('mail-subject').value = '';
    document.getElementById('mail-body').value = '';
    
    // Refresh current folder if it's sent
    const activeFolder = document.querySelector('.mail-folder.active');
    if (activeFolder && activeFolder.dataset.folder === 'sent') {
        loadMailFolder('sent');
    }
}

function formatMailTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    
    if (date.toDateString() === now.toDateString()) {
        return date.toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'});
    } else {
        return date.toLocaleDateString('de-DE', {day: 'numeric', month: 'short'});
    }
}

// Notification System
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">✕</button>
    `;
    
    // Add styles
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: getNotificationColor(type),
        color: 'white',
        padding: '1rem 1.5rem',
        borderRadius: '10px',
        boxShadow: '0 5px 20px rgba(0,0,0,0.2)',
        zIndex: '10000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        minWidth: '300px',
        animation: 'slideInRight 0.3s ease-out',
        backdropFilter: 'blur(10px)'
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Close functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            closeBtn.click();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return 'linear-gradient(135deg, #10ac84, #06d6a0)';
        case 'error': return 'linear-gradient(135deg, #ee5253, #ff3742)';
        case 'warning': return 'linear-gradient(135deg, #feca57, #ff9ff3)';
        default: return 'linear-gradient(135deg, #667eea, #764ba2)';
    }
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex: 1;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        opacity: 0.8;
        transition: opacity 0.3s ease;
    }
    
    .notification-close:hover {
        opacity: 1;
    }
`;

document.head.appendChild(style);

// Initialize default mails on first load
document.addEventListener('DOMContentLoaded', function() {
    const mails = JSON.parse(localStorage.getItem('mails') || '{}');
    
    if (Object.keys(mails).length === 0) {
        const defaultMails = {
            inbox: [
                {
                    id: 1,
                    sender: 'System',
                    subject: 'Willkommen bei Beni\'s Website!',
                    body: 'Vielen Dank für deine Registrierung bei Beni\'s Website! Entdecke alle coolen Features wie Spiele, Chat, AI-Assistent und vieles mehr. Viel Spaß beim Erkunden!',
                    preview: 'Vielen Dank für deine Registrierung...',
                    timestamp: new Date().toISOString(),
                    read: false
                },
                {
                    id: 2,
                    sender: 'Newsletter',
                    subject: 'Neue Features verfügbar',
                    body: 'Entdecke die neuesten Updates und Features auf der Website. Jetzt mit verbessertem Chat-System und neuen Spielen!',
                    preview: 'Entdecke die neuesten Updates...',
                    timestamp: new Date(Date.now() - 3600000).toISOString(),
                    read: false
                },
                {
                    id: 3,
                    sender: 'Support',
                    subject: 'Tipps für bessere Nutzung',
                    body: 'Hier sind einige hilfreiche Tipps, um das Beste aus deiner Website-Erfahrung herauszuholen. Probiere verschiedene Spiele aus und nutze den AI-Assistenten für Fragen!',
                    preview: 'Hier sind einige hilfreiche Tipps...',
                    timestamp: new Date(Date.now() - 86400000).toISOString(),
                    read: true
                }
            ],
            sent: [],
            drafts: [],
            trash: []
        };
        
        localStorage.setItem('mails', JSON.stringify(defaultMails));
    }
});