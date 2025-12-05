// Game Variables
let foundKeys = [];
let allKeysFound = false;
const SECRET_CODE = ['↑', '↑', '↓', '↓', '←', '→', '←', '→', '7', '6'];
let enteredCode = [];
let manualEnteredCode = [];
let gameRunning = false;
let gamePaused = false;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let snake = [];
let food = {};
let powerUps = [];
let walls = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let gameLoopId = null;
let gridSize = 20;
let canvas, ctx;
let startTime = Date.now();
let elapsedTime = 0;
let timeInterval = null;

// Mini-game variables
let memoryGameActive = false;
let memorySequence = [];
let playerSequence = [];
let memoryLevel = 1;
let memoryAttempts = 0;
let memoryScore = 0;
let memoryGameWon = false;
let symbols = ['⭐', '🎮', '🔑', '🎯', '⚡', '🌟', '🎨', '🏆', '💎', '🔮'];

// Easter egg variables
let eggCode = '';
let eggAttempts = 5;
let eggCodeCorrect = '1976';

// DOM Elements
const floatingProgress = document.getElementById('floatingProgress');
const progressCount = document.getElementById('progressCount');
const progressPercent = document.getElementById('progressPercent');
const progressFillFull = document.getElementById('progressFillFull');
const progressStats = document.getElementById('progressStats');
const foundKeysCount = document.getElementById('foundKeysCount');
const foundKeysStat = document.getElementById('foundKeysStat');
const keysList = document.getElementById('keysList');
const keysContainer = document.getElementById('keysContainer');
const unlockSection = document.getElementById('unlockSection');
const codeSequence = document.querySelectorAll('#codeSequence .code-slot');
const unlockBtn = document.getElementById('unlockBtn');
const gameModal = document.getElementById('gameModal');
const closeBtn = document.getElementById('closeBtn');
const modalOverlay = document.getElementById('modalOverlay');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const soundToggle = document.getElementById('soundToggle');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toastText');
const keyFoundAnimation = document.getElementById('keyFoundAnimation');
const keyAnimationText = document.getElementById('keyAnimationText');
const hintBtn = document.getElementById('hintBtn');
const dumpKeyBtn = document.getElementById('dumpKeyBtn');
const dumpKeyMessage = document.getElementById('dumpKeyMessage');
const dumpCloseBtn = document.getElementById('dumpCloseBtn');
const progressToggle = document.getElementById('progressToggle');
const timeSpent = document.getElementById('timeSpent');
const heroSection = document.getElementById('heroSection');
const gameOverlay = document.getElementById('gameOverlay');
const finalScore = document.getElementById('finalScore');
const finalBestScore = document.getElementById('finalBestScore');
const playAgainBtn = document.getElementById('playAgainBtn');
const quitBtn = document.getElementById('quitBtn');

// Manual code entry elements
const manualSequence = document.querySelectorAll('#manualSequence .manual-slot');
const manualUnlockBtn = document.getElementById('manualUnlockBtn');
const manualCodeReset = document.getElementById('manualCodeReset');

// Mini-game elements
const startGameBtn = document.getElementById('startGameBtn');
const resetGameBtn = document.getElementById('resetGameBtn');
const symbolsGrid = document.getElementById('symbolsGrid');
const gameStatus = document.getElementById('gameStatus');
const gameLevel = document.getElementById('gameLevel');
const gameAttempts = document.getElementById('gameAttempts');
const gameScore = document.getElementById('gameScore');

// Easter egg elements
const eggDigits = [
    document.getElementById('eggDigit1'),
    document.getElementById('eggDigit2'),
    document.getElementById('eggDigit3'),
    document.getElementById('eggDigit4')
];
const eggAttemptsDisplay = document.getElementById('eggAttempts');
const eggFeedback = document.getElementById('eggFeedback');

// Initialize game
document.addEventListener('DOMContentLoaded', function() {
    // Initialize canvas
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Set high score
    highScoreDisplay.textContent = highScore;
    
    // Create particles background
    createParticles();
    
    // Initialize keys list
    initializeKeysList();
    initializeKeysContainer();
    
    // Start time counter
    startTimeCounter();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize mini-game
    initializeMemoryGame();
    
    // Initialize easter egg game
    initializeEasterEggGame();
    
    // Update progress
    updateProgress();
});

// Create particles for background
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 80;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const size = Math.random() * 4 + 1;
        const delay = Math.random() * 5;
        const duration = Math.random() * 15 + 15;
        
        particle.style.left = `${x}%`;
        particle.style.top = `${y}%`;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        
        const colors = ['#7c3aed', '#a78bfa', '#10b981', '#3b82f6', '#f59e0b'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        particle.style.background = color;
        
        particlesContainer.appendChild(particle);
    }
}

// Start time counter
function startTimeCounter() {
    timeInterval = setInterval(() => {
        elapsedTime = Date.now() - startTime;
        const minutes = Math.floor(elapsedTime / 60000);
        const seconds = Math.floor((elapsedTime % 60000) / 1000);
        timeSpent.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

// Initialize keys list in floating progress
function initializeKeysList() {
    keysList.innerHTML = '';
    
    SECRET_CODE.forEach((key, index) => {
        const keyIndicator = document.createElement('div');
        keyIndicator.classList.add('key-indicator', 'missing');
        keyIndicator.textContent = '?';
        keyIndicator.dataset.index = index;
        keyIndicator.dataset.key = key;
        keysList.appendChild(keyIndicator);
    });
}

// Initialize keys container in main progress section
function initializeKeysContainer() {
    keysContainer.innerHTML = '';
    
    SECRET_CODE.forEach((key, index) => {
        const keyItem = document.createElement('div');
        keyItem.classList.add('key-item');
        keyItem.dataset.key = key;
        keyItem.dataset.index = index;
        
        keyItem.innerHTML = `
            <div class="key-icon">?</div>
            <div class="key-label">Clé ${index + 1}</div>
            <div class="key-status"><i class="fas fa-lock"></i></div>
        `;
        
        keysContainer.appendChild(keyItem);
    });
}

// Get human-readable label for a key
function getKeyLabel(key) {
    switch(key) {
        case '↑': return 'Flèche Haut';
        case '↓': return 'Flèche Bas';
        case '←': return 'Flèche Gauche';
        case '→': return 'Flèche Droite';
        case '7': return 'Chiffre 7';
        case '6': return 'Chiffre 6';
        default: return key;
    }
}

// Set up event listeners
function setupEventListeners() {
    // Keyboard events for code entry
    document.addEventListener('keydown', handleKeyEntry);
    
    // Manual code entry events
    manualUnlockBtn.addEventListener('click', checkManualCode);
    manualCodeReset.addEventListener('click', resetManualCode);
    
    // Unlock button
    unlockBtn.addEventListener('click', checkCode);
    
    // Modal controls
    closeBtn.addEventListener('click', closeGame);
    modalOverlay.addEventListener('click', closeGame);
    
    // Game controls
    pauseBtn.addEventListener('click', togglePause);
    restartBtn.addEventListener('click', restartGame);
    soundToggle.addEventListener('click', toggleSound);
    
    // Game overlay controls
    playAgainBtn.addEventListener('click', restartGame);
    quitBtn.addEventListener('click', closeGame);
    
    // Hint button
    hintBtn.addEventListener('click', showHint);
    
    // Dump key button
    dumpKeyBtn.addEventListener('click', showDumpMessage);
    dumpCloseBtn.addEventListener('click', () => {
        dumpKeyMessage.classList.remove('active');
        // Show hero section and scroll to top
        heroSection.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Progress toggle
    progressToggle.addEventListener('click', () => {
        floatingProgress.classList.toggle('collapsed');
        progressToggle.textContent = floatingProgress.classList.contains('collapsed') ? '+' : '−';
    });
    
    // Key 1: Click on logo N2I (first ↑)
    document.getElementById('logo').addEventListener('click', function() {
        if (!foundKeys.includes('↑')) {
            // Check if we already have the first ↑
            const upKeys = foundKeys.filter(k => k === '↑');
            if (upKeys.length < 2) {
                findKey('↑', null);
            }
        }
    });
    
    // Key 2: Click on "Jeu Secret Snake" text (second ↑)
    document.querySelector('.preview-label').addEventListener('click', function() {
        if (!foundKeys.includes('↑')) {
            // Check if we already have the first ↑
            const upKeys = foundKeys.filter(k => k === '↑');
            if (upKeys.length < 2) {
                findKey('↑', null);
            }
        }
    });
    
    // Key 3: Click on first instruction card (first ↓)
    document.querySelector('.instruction-card:nth-child(1)').addEventListener('click', function() {
        if (!foundKeys.includes('↓')) {
            // Check if we already have the first ↓
            const downKeys = foundKeys.filter(k => k === '↓');
            if (downKeys.length < 2) {
                findKey('↓', null);
            }
        }
    });
    
    // Key 4: Click on email in footer (second ↓)
    document.querySelector('.email-address').addEventListener('click', function() {
        if (!foundKeys.includes('↓')) {
            // Check if we already have the first ↓
            const downKeys = foundKeys.filter(k => k === '↓');
            if (downKeys.length < 2) {
                findKey('↓', null);
            }
        }
    });
    
    // Key 5: Click on the title (first ←)
    document.querySelector('.title-gradient').addEventListener('click', function() {
        if (!foundKeys.includes('←')) {
            // Check if we already have the first ←
            const leftKeys = foundKeys.filter(k => k === '←');
            if (leftKeys.length < 2) {
                findKey('←', null);
            }
        }
    });
    
    // Key 7: Click on first feature card icon (second ←)
    document.querySelector('.feature-card:nth-child(1) .feature-icon').addEventListener('click', function() {
        if (!foundKeys.includes('←')) {
            // Check if we already have the first ←
            const leftKeys = foundKeys.filter(k => k === '←');
            if (leftKeys.length < 2) {
                findKey('←', null);
            }
        }
    });
    
    // Key 8: Click on music icon in feature card (first →)
    document.querySelector('.feature-card:nth-child(4) .feature-icon').addEventListener('click', function() {
        if (!foundKeys.includes('→')) {
            // Check if we already have the first →
            const rightKeys = foundKeys.filter(k => k === '→');
            if (rightKeys.length < 2) {
                findKey('→', null);
            }
        }
    });
    
    // Key 9: Double click on gamepad decoration (7)
    document.querySelector('.decoration').addEventListener('dblclick', function() {
        if (!foundKeys.includes('7')) {
            findKey('7', null);
        }
    });
    
    // Email text in about section
    document.querySelector('.email-text').addEventListener('click', function() {
        // Just for visual feedback, not a key
        showToast("Contactez-nous à n2i@autocut.com");
    });
}

// Find a key
function findKey(key, element) {
    if (foundKeys.includes(key)) {
        // Check if we need a second instance of this key
        const keyCount = foundKeys.filter(k => k === key).length;
        const neededCount = SECRET_CODE.filter(k => k === key).length;
        
        if (keyCount >= neededCount) {
            showToast(`Vous avez déjà trouvé toutes les clés "${key}"`);
            return;
        }
    }
    
    // Add to found keys
    foundKeys.push(key);
    
    // Show animation
    showKeyFoundAnimation(key);
    
    // Update UI
    updateProgress();
    
    // Check if all keys are found
    if (foundKeys.length === 10) {
        allKeysFound = true;
        setTimeout(() => {
            showToast("Félicitations ! Vous avez trouvé toutes les clés");
            setTimeout(() => {
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
                // Show unlock section
                unlockSection.classList.remove('hidden');
            }, 1000);
        }, 1500);
    }
}

// Update progress UI
function updateProgress() {
    const progress = (foundKeys.length / 10) * 100;
    
    // Update progress bar
    progressFillFull.style.width = `${progress}%`;
    
    // Update progress circle
    const circle = document.querySelector('.progress-ring-circle');
    const circumference = 2 * Math.PI * 44;
    const offset = circumference - (progress / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    
    // Update counts
    progressCount.textContent = `${foundKeys.length}/10`;
    progressPercent.textContent = `${Math.round(progress)}%`;
    progressStats.textContent = `${foundKeys.length} clés trouvées sur 10`;
    foundKeysCount.textContent = `${foundKeys.length}/10`;
    foundKeysStat.textContent = foundKeys.length;
    
    // Update key indicators
    const keyIndicators = document.querySelectorAll('.key-indicator');
    keyIndicators.forEach((indicator, index) => {
        const key = SECRET_CODE[index];
        const keyCount = foundKeys.filter(k => k === key).length;
        
        // Check if this specific instance of the key is found
        let isFound = false;
        let foundCount = 0;
        
        for (let i = 0; i <= index; i++) {
            if (SECRET_CODE[i] === key) {
                foundCount++;
                if (i === index) {
                    isFound = foundCount <= keyCount;
                }
            }
        }
        
        if (isFound) {
            indicator.classList.remove('missing');
            indicator.classList.add('found');
            indicator.textContent = key;
        } else {
            indicator.classList.remove('found');
            indicator.classList.add('missing');
            indicator.textContent = '?';
        }
    });
    
    // Update key items
    const keyItems = document.querySelectorAll('.key-item');
    keyItems.forEach((item, index) => {
        const key = SECRET_CODE[index];
        const keyCount = foundKeys.filter(k => k === key).length;
        
        // Check if this specific instance of the key is found
        let isFound = false;
        let foundCount = 0;
        
        for (let i = 0; i <= index; i++) {
            if (SECRET_CODE[i] === key) {
                foundCount++;
                if (i === index) {
                    isFound = foundCount <= keyCount;
                }
            }
        }
        
        if (isFound) {
            item.classList.add('found');
            const icon = item.querySelector('.key-icon');
            const status = item.querySelector('.key-status');
            icon.textContent = key;
            icon.style.background = 'linear-gradient(135deg, var(--accent), #6d28d9)';
            icon.style.color = 'white';
            icon.style.boxShadow = '0 5px 20px rgba(124, 58, 237, 0.4)';
            status.innerHTML = '<i class="fas fa-check"></i>';
            status.style.color = 'var(--success)';
        }
    });
}

// Show key found animation
function showKeyFoundAnimation(key) {
    keyAnimationText.textContent = `Clé "${key}" découverte !`;
    
    keyFoundAnimation.classList.add('active');
    
    setTimeout(() => {
        keyFoundAnimation.classList.remove('active');
    }, 2000);
    
    // Show toast
    showToast(`Clé "${key}" trouvée ! (${foundKeys.length}/10)`);
}

// Handle key entry for code
function handleKeyEntry(e) {
    const key = e.key;
    let displayKey = '';
    
    // Convert key to display format
    switch (key) {
        case 'ArrowUp':
            displayKey = '↑';
            break;
        case 'ArrowDown':
            displayKey = '↓';
            break;
        case 'ArrowLeft':
            displayKey = '←';
            break;
        case 'ArrowRight':
            displayKey = '→';
            break;
        case '7':
            displayKey = '7';
            break;
        case '6':
            displayKey = '6';
            break;
        default:
            return; // Ignore other keys
    }
    
    // Handle manual code entry
    if (manualEnteredCode.length < 10) {
        manualEnteredCode.push(displayKey);
        updateManualCodeDisplay();
        
        if (manualEnteredCode.length === 10) {
            checkManualCode();
        }
    }
    
    // Handle auto code entry (when all keys found)
    if (allKeysFound && enteredCode.length < 10) {
        enteredCode.push(displayKey);
        updateCodeDisplay();
        
        if (enteredCode.length === 10) {
            checkCode();
        }
    }
}

// Update manual code display
function updateManualCodeDisplay() {
    manualSequence.forEach((slot, index) => {
        if (index < manualEnteredCode.length) {
            slot.textContent = manualEnteredCode[index];
            slot.classList.add('filled');
        } else {
            slot.textContent = '?';
            slot.classList.remove('filled', 'correct', 'incorrect');
        }
    });
}

// Reset manual code
function resetManualCode() {
    manualEnteredCode = [];
    updateManualCodeDisplay();
    showToast("Code manuel réinitialisé");
}

// Check manual code
function checkManualCode() {
    if (manualEnteredCode.length !== 10) {
        showToast("Vous devez entrer les 10 touches !");
        return;
    }
    
    // Check if code matches secret code
    let correct = true;
    for (let i = 0; i < 10; i++) {
        if (manualEnteredCode[i] !== SECRET_CODE[i]) {
            correct = false;
            break;
        }
    }
    
    if (correct) {
        // Code is correct!
        showToast("Code correct ! Débloquage du jeu...");
        setTimeout(() => {
            activateGame();
        }, 1500);
    } else {
        // Code is incorrect
        showToast("Code incorrect ! Réessayez.");
        
        // Flash incorrect slots
        manualSequence.forEach((slot, index) => {
            if (manualEnteredCode[index] !== SECRET_CODE[index]) {
                slot.classList.add('incorrect');
                
                setTimeout(() => {
                    slot.classList.remove('incorrect');
                }, 1000);
            }
        });
        
        // Reset after delay
        setTimeout(() => {
            manualEnteredCode = [];
            updateManualCodeDisplay();
        }, 2000);
    }
}

// Update code display
function updateCodeDisplay() {
    codeSequence.forEach((slot, index) => {
        if (index < enteredCode.length) {
            slot.textContent = enteredCode[index];
            slot.classList.add('filled');
        } else {
            slot.textContent = '?';
            slot.classList.remove('filled', 'correct', 'incorrect');
        }
    });
}

// Check if entered code is correct
function checkCode() {
    if (enteredCode.length !== 10) {
        showToast("Vous devez entrer les 10 touches !");
        return;
    }
    
    // Check if code matches secret code
    let correct = true;
    for (let i = 0; i < 10; i++) {
        if (enteredCode[i] !== SECRET_CODE[i]) {
            correct = false;
            break;
        }
    }
    
    if (correct) {
        // Code is correct!
        showToast("Code correct ! Débloquage du jeu...");
        setTimeout(() => {
            activateGame();
        }, 1500);
    } else {
        // Code is incorrect
        showToast("Code incorrect ! Réessayez.");
        
        // Reset after delay
        setTimeout(() => {
            enteredCode = [];
            updateCodeDisplay();
        }, 2000);
    }
}

// Activate the game
function activateGame() {
    // Show success animation
    const unlockHeader = document.querySelector('.unlock-header');
    if (unlockHeader) {
        unlockHeader.innerHTML = '<i class="fas fa-check-circle"></i><h3>Jeu débloqué avec succès !</h3>';
    }
    
    // Open game modal after delay
    setTimeout(() => {
        gameModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        initializeGame();
    }, 1000);
}

// Initialize the game
function initializeGame() {
    // Reset game state
    score = 0;
    scoreDisplay.textContent = score;
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    gamePaused = false;
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    gameOverlay.classList.add('hidden');
    
    // Initialize snake
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    
    // Create walls
    createWalls();
    
    // Create first food
    createFood();
    
    // Create power-ups
    powerUps = [];
    createPowerUp();
    
    // Start game loop
    if (gameLoopId) clearInterval(gameLoopId);
    gameRunning = true;
    gameLoopId = setInterval(gameUpdate, 100);
    
    // Draw initial state
    drawGame();
    
    // Add keyboard controls for game
    document.addEventListener('keydown', handleGameControls);
}

// Create walls
function createWalls() {
    walls = [];
    
    // Create border walls
    for (let x = 0; x < canvas.width / gridSize; x++) {
        walls.push({ x: x, y: 0 });
        walls.push({ x: x, y: (canvas.height / gridSize) - 1 });
    }
    
    for (let y = 1; y < (canvas.height / gridSize) - 1; y++) {
        walls.push({ x: 0, y: y });
        walls.push({ x: (canvas.width / gridSize) - 1, y: y });
    }
    
    // Create inner walls
    const wallPositions = [
        { x: 8, y: 8 }, { x: 9, y: 8 }, { x: 10, y: 8 },
        { x: 8, y: 16 }, { x: 9, y: 16 }, { x: 10, y: 16 },
        { x: 20, y: 10 }, { x: 20, y: 11 }, { x: 20, y: 12 },
        { x: 30, y: 10 }, { x: 30, y: 11 }, { x: 30, y: 12 },
        { x: 15, y: 5 }, { x: 16, y: 5 }, { x: 17, y: 5 },
        { x: 15, y: 19 }, { x: 16, y: 19 }, { x: 17, y: 19 }
    ];
    
    walls.push(...wallPositions);
}

// Create food at random position
function createFood() {
    let foodOnSnake;
    let foodOnWall;
    let foodOnPowerUp;
    
    do {
        foodOnSnake = false;
        foodOnWall = false;
        foodOnPowerUp = false;
        
        food = {
            x: Math.floor(Math.random() * (canvas.width / gridSize - 4)) + 2,
            y: Math.floor(Math.random() * (canvas.height / gridSize - 4)) + 2
        };
        
        // Check if food is on snake
        for (let segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
                foodOnSnake = true;
                break;
            }
        }
        
        // Check if food is on wall
        for (let wall of walls) {
            if (wall.x === food.x && wall.y === food.y) {
                foodOnWall = true;
                break;
            }
        }
        
        // Check if food is on power-up
        for (let powerUp of powerUps) {
            if (powerUp.x === food.x && powerUp.y === food.y) {
                foodOnPowerUp = true;
                break;
            }
        }
        
    } while (foodOnSnake || foodOnWall || foodOnPowerUp);
}

// Create power-up at random position
function createPowerUp() {
    if (powerUps.length >= 2) return;
    
    let powerUpOnSnake;
    let powerUpOnWall;
    let powerUpOnFood;
    let powerUpOnOtherPowerUp;
    
    do {
        powerUpOnSnake = false;
        powerUpOnWall = false;
        powerUpOnFood = false;
        powerUpOnOtherPowerUp = false;
        
        const powerUp = {
            x: Math.floor(Math.random() * (canvas.width / gridSize - 4)) + 2,
            y: Math.floor(Math.random() * (canvas.height / gridSize - 4)) + 2,
            type: Math.random() > 0.5 ? 'speed' : 'growth'
        };
        
        // Check if power-up is on snake
        for (let segment of snake) {
            if (segment.x === powerUp.x && segment.y === powerUp.y) {
                powerUpOnSnake = true;
                break;
            }
        }
        
        // Check if power-up is on wall
        for (let wall of walls) {
            if (wall.x === powerUp.x && wall.y === powerUp.y) {
                powerUpOnWall = true;
                break;
            }
        }
        
        // Check if power-up is on food
        if (food.x === powerUp.x && food.y === powerUp.y) {
            powerUpOnFood = true;
        }
        
        // Check if power-up is on other power-up
        for (let existingPowerUp of powerUps) {
            if (existingPowerUp.x === powerUp.x && existingPowerUp.y === powerUp.y) {
                powerUpOnOtherPowerUp = true;
                break;
            }
        }
        
        if (!powerUpOnSnake && !powerUpOnWall && !powerUpOnFood && !powerUpOnOtherPowerUp) {
            powerUps.push(powerUp);
            break;
        }
    } while (true);
}

// Main game update loop
function gameUpdate() {
    if (!gameRunning || gamePaused) return;
    
    direction = { ...nextDirection };
    
    const head = { ...snake[0] };
    head.x += direction.x;
    head.y += direction.y;
    
    // Check collision with walls
    for (let wall of walls) {
        if (head.x === wall.x && head.y === wall.y) {
            gameOver();
            return;
        }
    }
    
    // Check collision with self
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    let snakeGrow = false;
    
    // Check collision with food
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreDisplay.textContent = score;
        snakeGrow = true;
        
        if (score > highScore) {
            highScore = score;
            highScoreDisplay.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        createFood();
    }
    
    // Check collision with power-ups
    for (let i = powerUps.length - 1; i >= 0; i--) {
        const powerUp = powerUps[i];
        if (head.x === powerUp.x && head.y === powerUp.y) {
            if (powerUp.type === 'speed') {
                // Speed up the game
                clearInterval(gameLoopId);
                gameLoopId = setInterval(gameUpdate, 70);
                setTimeout(() => {
                    clearInterval(gameLoopId);
                    gameLoopId = setInterval(gameUpdate, 100);
                }, 5000);
                score += 20;
            } else if (powerUp.type === 'growth') {
                // Add extra growth
                snakeGrow = true;
                score += 15;
            }
            
            scoreDisplay.textContent = score;
            if (score > highScore) {
                highScore = score;
                highScoreDisplay.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            powerUps.splice(i, 1);
            createPowerUp();
            break;
        }
    }
    
    if (!snakeGrow) {
        snake.pop();
    } else {
        // Add extra segment for growth
        const tail = snake[snake.length - 1];
        snake.push({ ...tail });
    }
    
    // Randomly create new power-up
    if (Math.random() < 0.02 && powerUps.length < 2) {
        createPowerUp();
    }
    
    drawGame();
}

// Draw game on canvas
function drawGame() {
    ctx.fillStyle = '#0a0e17';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawGrid();
    
    // Draw walls
    ctx.fillStyle = '#3b82f6';
    ctx.shadowColor = 'rgba(59, 130, 246, 0.5)';
    ctx.shadowBlur = 10;
    
    for (let wall of walls) {
        ctx.fillRect(
            wall.x * gridSize, 
            wall.y * gridSize, 
            gridSize, 
            gridSize
        );
        
        // Add inner detail to walls
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(
            wall.x * gridSize + 2, 
            wall.y * gridSize + 2, 
            gridSize - 4, 
            gridSize - 4
        );
        ctx.fillStyle = '#3b82f6';
    }
    
    // Draw snake
    snake.forEach((segment, index) => {
        if (index === 0) {
            ctx.fillStyle = '#10b981';
            ctx.shadowColor = 'rgba(16, 185, 129, 0.5)';
        } else {
            const gradient = ctx.createLinearGradient(
                segment.x * gridSize, 
                segment.y * gridSize, 
                segment.x * gridSize + gridSize, 
                segment.y * gridSize + gridSize
            );
            gradient.addColorStop(0, '#7c3aed');
            gradient.addColorStop(1, '#a78bfa');
            ctx.fillStyle = gradient;
            ctx.shadowColor = 'rgba(124, 58, 237, 0.3)';
        }
        
        ctx.shadowBlur = 15;
        ctx.fillRect(
            segment.x * gridSize + 1, 
            segment.y * gridSize + 1, 
            gridSize - 2, 
            gridSize - 2
        );
        
        if (index === 0) {
            // Draw snake head details
            ctx.fillStyle = '#34d399';
            ctx.beginPath();
            ctx.arc(
                segment.x * gridSize + gridSize/2,
                segment.y * gridSize + gridSize/2,
                gridSize/3,
                0,
                Math.PI * 2
            );
            ctx.fill();
            
            ctx.fillStyle = '#0a0e17';
            
            let eyeX = segment.x * gridSize + gridSize/3;
            let eyeY = segment.y * gridSize + gridSize/3;
            
            if (direction.x === 1) {
                eyeX = segment.x * gridSize + gridSize - gridSize/3;
                eyeY = segment.y * gridSize + gridSize/3;
            } else if (direction.x === -1) {
                eyeX = segment.x * gridSize + gridSize/3;
                eyeY = segment.y * gridSize + gridSize/3;
            } else if (direction.y === 1) {
                eyeX = segment.x * gridSize + gridSize/2;
                eyeY = segment.y * gridSize + gridSize - gridSize/3;
            } else if (direction.y === -1) {
                eyeX = segment.x * gridSize + gridSize/2;
                eyeY = segment.y * gridSize + gridSize/3;
            }
            
            ctx.beginPath();
            ctx.arc(eyeX, eyeY, gridSize/8, 0, Math.PI * 2);
            ctx.fill();
            
            if (direction.x === 1 || direction.x === -1) {
                ctx.beginPath();
                ctx.arc(eyeX, eyeY + gridSize/3, gridSize/8, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.arc(eyeX + gridSize/3, eyeY, gridSize/8, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    });
    
    // Draw food
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(239, 68, 68, 0.7)';
    
    const foodGradient = ctx.createRadialGradient(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        0,
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        gridSize/2
    );
    foodGradient.addColorStop(0, '#ef4444');
    foodGradient.addColorStop(1, '#f87171');
    
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        gridSize/2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // Draw power-ups
    ctx.shadowBlur = 15;
    for (let powerUp of powerUps) {
        if (powerUp.type === 'speed') {
            ctx.shadowColor = 'rgba(245, 158, 11, 0.7)';
            const speedGradient = ctx.createRadialGradient(
                powerUp.x * gridSize + gridSize/2,
                powerUp.y * gridSize + gridSize/2,
                0,
                powerUp.x * gridSize + gridSize/2,
                powerUp.y * gridSize + gridSize/2,
                gridSize/2
            );
            speedGradient.addColorStop(0, '#f59e0b');
            speedGradient.addColorStop(1, '#fbbf24');
            
            ctx.fillStyle = speedGradient;
            ctx.beginPath();
            ctx.arc(
                powerUp.x * gridSize + gridSize/2,
                powerUp.y * gridSize + gridSize/2,
                gridSize/2 - 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
            
            // Draw lightning bolt inside
            ctx.fillStyle = '#0a0e17';
            ctx.beginPath();
            ctx.moveTo(powerUp.x * gridSize + gridSize/2, powerUp.y * gridSize + gridSize/4);
            ctx.lineTo(powerUp.x * gridSize + gridSize/2 - 3, powerUp.y * gridSize + gridSize/2);
            ctx.lineTo(powerUp.x * gridSize + gridSize/2, powerUp.y * gridSize + gridSize/2 + 3);
            ctx.lineTo(powerUp.x * gridSize + gridSize/2 - 3, powerUp.y * gridSize + gridSize - gridSize/4);
            ctx.lineTo(powerUp.x * gridSize + gridSize/2 + 3, powerUp.y * gridSize + gridSize/2);
            ctx.lineTo(powerUp.x * gridSize + gridSize/2, powerUp.y * gridSize + gridSize/2 - 3);
            ctx.closePath();
            ctx.fill();
        } else if (powerUp.type === 'growth') {
            ctx.shadowColor = 'rgba(16, 185, 129, 0.7)';
            const growthGradient = ctx.createRadialGradient(
                powerUp.x * gridSize + gridSize/2,
                powerUp.y * gridSize + gridSize/2,
                0,
                powerUp.x * gridSize + gridSize/2,
                powerUp.y * gridSize + gridSize/2,
                gridSize/2
            );
            growthGradient.addColorStop(0, '#10b981');
            growthGradient.addColorStop(1, '#34d399');
            
            ctx.fillStyle = growthGradient;
            ctx.beginPath();
            ctx.arc(
                powerUp.x * gridSize + gridSize/2,
                powerUp.y * gridSize + gridSize/2,
                gridSize/2 - 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
            
            // Draw plus sign inside
            ctx.fillStyle = '#0a0e17';
            ctx.fillRect(
                powerUp.x * gridSize + gridSize/2 - 2,
                powerUp.y * gridSize + gridSize/4 + 2,
                4,
                gridSize/2 - 4
            );
            ctx.fillRect(
                powerUp.x * gridSize + gridSize/4 + 2,
                powerUp.y * gridSize + gridSize/2 - 2,
                gridSize/2 - 4,
                4
            );
        }
    }
    
    ctx.shadowBlur = 0;
}

// Draw grid on canvas
function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// Handle game controls
function handleGameControls(e) {
    if (!gameRunning) return;
    
    if ([37, 38, 39, 40].includes(e.keyCode)) {
        e.preventDefault();
    }
    
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'z':
            if (direction.y === 0) nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
        case 's':
            if (direction.y === 0) nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
        case 'a':
        case 'q':
            if (direction.x === 0) nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
        case 'd':
            if (direction.x === 0) nextDirection = { x: 1, y: 0 };
            break;
    }
}

// Game over
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoopId);
    
    // Update final scores
    finalScore.textContent = score;
    finalBestScore.textContent = highScore;
    
    // Show game over overlay
    setTimeout(() => {
        gameOverlay.classList.remove('hidden');
    }, 500);
}

// Toggle pause
function togglePause() {
    gamePaused = !gamePaused;
    
    if (gamePaused) {
        pauseBtn.innerHTML = '<i class="fas fa-play"></i> Reprendre';
        showToast('Jeu en pause');
    } else {
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
        showToast('Jeu repris');
    }
}

// Toggle sound
function toggleSound() {
    const icon = soundToggle.querySelector('i');
    if (icon.classList.contains('fa-volume-up')) {
        icon.classList.remove('fa-volume-up');
        icon.classList.add('fa-volume-mute');
        showToast('Son désactivé');
    } else {
        icon.classList.remove('fa-volume-mute');
        icon.classList.add('fa-volume-up');
        showToast('Son activé');
    }
}

// Restart game
function restartGame() {
    if (gameLoopId) clearInterval(gameLoopId);
    gameOverlay.classList.add('hidden');
    initializeGame();
    showToast('Jeu redémarré');
}

// Close game modal
function closeGame() {
    gameModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'auto';
    
    if (gameLoopId) {
        clearInterval(gameLoopId);
        gameLoopId = null;
        gameRunning = false;
    }
}

// Show toast notification
function showToast(message) {
    toastText.textContent = message;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Show hint
function showHint() {
    if (foundKeys.length < 3) {
        showToast("Explorez chaque section de la page ! Les clés sont cachées dans des endroits inattendus.");
    } else if (foundKeys.length < 7) {
        showToast("Certaines clés nécessitent des interactions spécifiques (cliquer, double-cliquer, etc.)");
    } else if (foundKeys.length < 10) {
        showToast("Les dernières clés sont bien cachées. Essayez le mini-jeu et l'énigme du code à 4 chiffres !");
    } else {
        showToast("Vous avez toutes les clés ! Maintenant, entrez la séquence secrète : ↑ ↑ ↓ ↓ ← → ← → 7 6");
    }
}

// Show dump key message
function showDumpMessage() {
    dumpKeyMessage.classList.add('active');
}

// Initialize memory game
function initializeMemoryGame() {
    symbolsGrid.innerHTML = '';
    
    for (let i = 0; i < 12; i++) {
        const symbolBtn = document.createElement('button');
        symbolBtn.classList.add('symbol-btn');
        symbolBtn.textContent = symbols[i % symbols.length];
        symbolBtn.dataset.index = i;
        symbolBtn.addEventListener('click', () => handleSymbolClick(i));
        symbolsGrid.appendChild(symbolBtn);
    }
    
    startGameBtn.addEventListener('click', startMemoryGame);
    resetGameBtn.addEventListener('click', resetMemoryGame);
}

// Start memory game
function startMemoryGame() {
    if (memoryGameActive) return;
    
    memoryGameActive = true;
    memorySequence = [];
    playerSequence = [];
    memoryLevel = 1;
    memoryAttempts = 0;
    memoryScore = 0;
    memoryGameWon = false;
    
    updateMemoryGameUI();
    gameStatus.innerHTML = '<i class="fas fa-eye"></i><span>Observez la séquence...</span>';
    
    generateSequence();
    showSequence();
}

// Reset memory game
function resetMemoryGame() {
    memoryGameActive = false;
    memorySequence = [];
    playerSequence = [];
    memoryLevel = 1;
    memoryAttempts = 0;
    memoryScore = 0;
    memoryGameWon = false;
    
    updateMemoryGameUI();
    gameStatus.innerHTML = '<i class="fas fa-hourglass-start"></i><span>Prêt à jouer ! Cliquez sur "Démarrer le Mini-Jeu"</span>';
    
    const symbolBtns = document.querySelectorAll('.symbol-btn');
    symbolBtns.forEach(btn => {
        btn.classList.remove('active', 'correct', 'incorrect');
    });
}

// Generate memory sequence
function generateSequence() {
    memorySequence = [];
    for (let i = 0; i < memoryLevel + 2; i++) {
        memorySequence.push(Math.floor(Math.random() * 12));
    }
}

// Show sequence to player
function showSequence() {
    let delay = 0;
    
    memorySequence.forEach((symbolIndex, i) => {
        setTimeout(() => {
            const symbolBtn = document.querySelector(`.symbol-btn[data-index="${symbolIndex}"]`);
            symbolBtn.classList.add('active');
            
            setTimeout(() => {
                symbolBtn.classList.remove('active');
                
                if (i === memorySequence.length - 1) {
                    setTimeout(() => {
                        gameStatus.innerHTML = '<i class="fas fa-hand-pointer"></i><span>À vous ! Répétez la séquence...</span>';
                        playerSequence = [];
                    }, 500);
                }
            }, 800);
        }, delay);
        
        delay += 1000;
    });
}

// Handle symbol click in memory game
function handleSymbolClick(index) {
    if (!memoryGameActive || playerSequence.length >= memorySequence.length) return;
    
    playerSequence.push(index);
    const symbolBtn = document.querySelector(`.symbol-btn[data-index="${index}"]`);
    
    if (index === memorySequence[playerSequence.length - 1]) {
        symbolBtn.classList.add('correct');
        setTimeout(() => symbolBtn.classList.remove('correct'), 300);
        
        if (playerSequence.length === memorySequence.length) {
            memoryScore += memoryLevel * 10;
            memoryAttempts++;
            
            if (memoryLevel >= 3 && !memoryGameWon) {
                memoryGameWon = true;
                // Key 6: Win the memory game (second →)
                if (!foundKeys.includes('→')) {
                    const rightKeys = foundKeys.filter(k => k === '→');
                    if (rightKeys.length < 2) {
                        findKey('→', null);
                    }
                }
                gameStatus.innerHTML = '<i class="fas fa-trophy"></i><span>Félicitations ! Vous avez gagné une clé secrète !</span>';
                showToast("Bravo ! Vous avez gagné une clé secrète en complétant le mini-jeu !");
                return;
            }
            
            memoryLevel++;
            playerSequence = [];
            
            setTimeout(() => {
                generateSequence();
                showSequence();
                updateMemoryGameUI();
            }, 1000);
        }
    } else {
        symbolBtn.classList.add('incorrect');
        setTimeout(() => symbolBtn.classList.remove('incorrect'), 300);
        
        memoryAttempts++;
        gameStatus.innerHTML = '<i class="fas fa-times"></i><span>Séquence incorrecte ! Essayez encore.</span>';
        
        setTimeout(() => {
            playerSequence = [];
            showSequence();
            updateMemoryGameUI();
        }, 1500);
    }
    
    updateMemoryGameUI();
}

// Update memory game UI
function updateMemoryGameUI() {
    gameLevel.textContent = memoryLevel;
    gameAttempts.textContent = memoryAttempts;
    gameScore.textContent = memoryScore;
}

// Initialize easter egg game
function initializeEasterEggGame() {
    const numBtns = document.querySelectorAll('.num-btn:not(.clear):not(.submit)');
    const clearBtn = document.querySelector('.num-btn.clear');
    const submitBtn = document.querySelector('.num-btn.submit');
    
    numBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (eggCode.length < 4) {
                eggCode += btn.getAttribute('data-digit');
                updateEggCodeDisplay();
            }
        });
    });
    
    clearBtn.addEventListener('click', () => {
        eggCode = '';
        updateEggCodeDisplay();
    });
    
    submitBtn.addEventListener('click', checkEggCode);
    
    updateEggCodeDisplay();
    eggAttemptsDisplay.textContent = eggAttempts;
}

// Update easter egg code display
function updateEggCodeDisplay() {
    eggDigits.forEach((digit, index) => {
        if (index < eggCode.length) {
            digit.textContent = eggCode[index];
            digit.classList.add('filled');
        } else {
            digit.textContent = '_';
            digit.classList.remove('filled');
        }
    });
}

// Check easter egg code
function checkEggCode() {
    if (eggCode.length !== 4) {
        eggFeedback.textContent = "Le code doit contenir 4 chiffres !";
        eggFeedback.style.color = '#f59e0b';
        return;
    }
    
    eggAttempts--;
    eggAttemptsDisplay.textContent = eggAttempts;
    
    if (eggCode === eggCodeCorrect) {
        eggFeedback.textContent = "Code correct ! Vous avez trouvé une clé secrète !";
        eggFeedback.style.color = '#10b981';
        
        // Key 10: Find the easter egg code (6)
        if (!foundKeys.includes('6')) {
            findKey('6', null);
        }
        
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = '0.5';
        });
    } else {
        if (eggAttempts <= 0) {
            eggFeedback.textContent = "Plus de tentatives ! Le code était 1976 (année de création du Snake).";
            eggFeedback.style.color = '#ef4444';
            
            document.querySelectorAll('.num-btn').forEach(btn => {
                btn.disabled = true;
                btn.style.opacity = '0.5';
            });
        } else {
            eggFeedback.textContent = "Code incorrect. Essayez encore !";
            eggFeedback.style.color = '#ef4444';
        }
    }
}