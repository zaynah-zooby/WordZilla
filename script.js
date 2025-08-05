// --- Wordish: Wordle-style Game --- //

const wordBank = {
    food:    ['pizza', 'apple', 'lemon', 'bread'],
    countries: ['spain', 'egypt', 'india', 'japan'],
    brands:  ['zaraa', 'nikee', 'adida', 'gucci'],
    coding:  ['array', 'float', 'input', 'while']
};

const boardRows = 6, boardCols = 5;
let secretWord = '';
let currentCategory = 'food';
let guesses = [];
let currentGuess = '';
let isGameOver = false;
let wins = 0, losses = 0;

// UI elements
const board = document.getElementById('game-board');
const keyboard = document.getElementById('virtual-keyboard');
const messageEl = document.getElementById('message');
const categorySelect = document.getElementById('category-select');
const resetBtn = document.getElementById('reset-btn');
const winsEl = document.getElementById('wins');
const lossesEl = document.getElementById('losses');

// --- GAME INIT ---

function pickSecretWord() {
    const words = wordBank[currentCategory];
    secretWord = words[Math.floor(Math.random() * words.length)].toLowerCase();
}

function resetGame(newCategory = currentCategory) {
    currentCategory = newCategory;
    pickSecretWord();
    guesses = [];
    currentGuess = '';
    isGameOver = false;
    clearMessage();
    renderBoard();
    updateKeyboardColors();
}

// --- BOARD RENDER ---

function renderBoard() {
    board.innerHTML = '';
    for (let r = 0; r < boardRows; r++) {
        for (let c = 0; c < boardCols; c++) {
            const tile = document.createElement('div');
            tile.classList.add('tile');
            let letter = '';
            let status = '';
            if (guesses[r]) {
                letter = guesses[r][c];
                status = getTileStatus(r, c);
                if (status) tile.classList.add(status);
            } else if (r === guesses.length && currentGuess[c]) {
                letter = currentGuess[c];
                tile.classList.add('filled');
            }
            tile.textContent = letter ? letter.toUpperCase() : '';
            board.appendChild(tile);
        }
    }
}

function getTileStatus(row, col) {
    if (!guesses[row]) return '';
    const guess = guesses[row];
    if (!guess) return '';
    const guessArr = guess.split('');
    const secretArr = secretWord.split('');
    // 1. Mark correct (green)
    let statusArr = Array(boardCols).fill('');
    let used = Array(boardCols).fill(false);
    for (let i = 0; i < boardCols; i++) {
        if (guessArr[i] === secretArr[i]) {
            statusArr[i] = 'correct';
            used[i] = true;
        }
    }
    // 2. Mark present (yellow)
    for (let i = 0; i < boardCols; i++) {
        if (!statusArr[i]) {
            const idx = secretArr.findIndex((ch, j) => ch === guessArr[i] && !used[j]);
            if (idx !== -1) {
                statusArr[i] = 'present';
                used[idx] = true;
            } else {
                statusArr[i] = 'absent';
            }
        }
    }
    return statusArr[col];
}

// --- KEYBOARD ---

const keysLayout = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['Enter','Z','X','C','V','B','N','M','Back']
];
let keyboardColors = {}; // {A: 'correct'|'present'|'absent'}

function renderKeyboard() {
    keyboard.innerHTML = '';
    keysLayout.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'key-row';
        row.forEach(key => {
            const btn = document.createElement('button');
            btn.className = 'key';
            btn.textContent = key === 'Back' ? '⌫' : key;
            btn.setAttribute('data-key', key);
            if (keyboardColors[key.toUpperCase()]) {
                btn.classList.add(keyboardColors[key.toUpperCase()]);
            }
            btn.addEventListener('click', onVirtualKey);
            rowDiv.appendChild(btn);
        });
        keyboard.appendChild(rowDiv);
    });
}

function updateKeyboardColors() {
    keyboardColors = {};
    guesses.forEach((guess, rowIdx) => {
        if (!guess) return;
        const guessArr = guess.split('');
        const secretArr = secretWord.split('');
        let used = Array(boardCols).fill(false);

        // Correct
        guessArr.forEach((ch, i) => {
            const key = ch.toUpperCase();
            if (ch === secretArr[i]) {
                keyboardColors[key] = 'correct';
                used[i] = true;
            }
        });
        // Present/Absent
        guessArr.forEach((ch, i) => {
            const key = ch.toUpperCase();
            if (!keyboardColors[key]) {
                const idx = secretArr.findIndex((sc, j) => sc === ch && !used[j]);
                if (idx !== -1) {
                    keyboardColors[key] = 'present';
                    used[idx] = true;
                } else {
                    keyboardColors[key] = 'absent';
                }
            }
        });
    });
    renderKeyboard();
}

// --- INPUT HANDLING ---

function addLetter(letter) {
    if (isGameOver || currentGuess.length >= boardCols) return;
    if (!/^[a-z]$/i.test(letter)) return;
    currentGuess += letter.toLowerCase();
    renderBoard();
}

function removeLetter() {
    if (isGameOver || !currentGuess) return;
    currentGuess = currentGuess.slice(0, -1);
    renderBoard();
}

function submitGuess() {
    if (isGameOver) return;
    if (currentGuess.length !== boardCols) {
        showMessage('Not enough letters');
        return;
    }
    if (!isWordInBank(currentGuess)) {
        showMessage('Not in word list');
        return;
    }
    guesses.push(currentGuess);
    updateKeyboardColors();
    renderBoard();

    if (currentGuess === secretWord) {
        winGame();
        return;
    } else if (guesses.length >= boardRows) {
        loseGame();
        return;
    }
    currentGuess = '';
}

function isWordInBank(word) {
    return wordBank[currentCategory].includes(word);
}

// --- GAME END ---

function winGame() {
    isGameOver = true;
    showMessage('🎉 You Win! The word was ' + secretWord.toUpperCase());
    wins++;
    updateScoreboard();
}

function loseGame() {
    isGameOver = true;
    showMessage('❌ Out of guesses! Word was ' + secretWord.toUpperCase());
    losses++;
    updateScoreboard();
}

function showMessage(msg) {
    messageEl.textContent = msg;
    messageEl.style.color = msg.includes('Win') ? '#81ff81' : msg.includes('guesses') ? '#ff7f7f' : '#ffeb3b';
}

function clearMessage() {
    messageEl.textContent = '';
}

// --- SCOREBOARD ---

function updateScoreboard() {
    localStorage.setItem('wordishWins', wins);
    localStorage.setItem('wordishLosses', losses);
    winsEl.textContent = `Wins: ${wins}`;
    lossesEl.textContent = `Losses: ${losses}`;
}

function loadScoreboard() {
    wins = parseInt(localStorage.getItem('wordishWins')) || 0;
    losses = parseInt(localStorage.getItem('wordishLosses')) || 0;
    updateScoreboard();
}

// --- VIRTUAL KEYBOARD HANDLER ---

function onVirtualKey(e) {
    if (isGameOver) return;
    const key = e.target.getAttribute('data-key');
    if (!key) return;
    if (key === 'Enter') {
        submitGuess();
    } else if (key === 'Back') {
        removeLetter();
    } else {
        addLetter(key);
    }
}

// --- PHYSICAL KEYBOARD HANDLING ---

document.addEventListener('keydown', (e) => {
    if (isGameOver && e.code !== 'Enter') return;
    if (/^[a-zA-Z]$/.test(e.key)) {
        addLetter(e.key);
    } else if (e.key === 'Backspace') {
        removeLetter();
    } else if (e.key === 'Enter') {
        submitGuess();
    }
});

// --- CATEGORY SELECTION ---

categorySelect.addEventListener('change', (e) => {
    resetGame(e.target.value);
});

// --- RESET / REPLAY ---

resetBtn.addEventListener('click', () => {
    resetGame(currentCategory);
});

// --- INIT ---

function init() {
    loadScoreboard();
    resetGame(currentCategory);
    renderKeyboard();
}

init();