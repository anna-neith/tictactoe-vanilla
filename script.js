console.log("JS Loaded");
const screens = {
  intro: document.getElementById('intro-screen'),
  setup: document.getElementById('setup-screen'),
  theme: document.getElementById('theme-screen'),
  game: document.getElementById('game-screen'),
};

const playBtn = document.getElementById('play-btn');
const modeButtons = document.querySelectorAll('.mode-btn');
const playerForm = document.getElementById('player-form');
const nameForm = document.getElementById('name-form');
const nameFields = document.getElementById('name-fields');
const difficultyLabel = document.getElementById('difficulty-label');
const difficultySelect = document.getElementById('difficulty');

const darkModeBtn =
document.getElementById("dark-mode-toggle");

darkModeBtn.addEventListener("click", () => {

    console.log("Dark mode clicked");

    document.body.classList.toggle("dark-mode");

});

const boxColorPicker = document.getElementById('box-color-picker');
const bgColorPicker = document.getElementById('bg-color-picker');
const startGameBtn = document.getElementById('start-game');

const gameBoard = document.getElementById('game-board');
const turnIndicator = document.getElementById('turn-indicator');
const resetBtn = document.getElementById('reset-btn');
const nextRoundBtn = document.getElementById('next-round-btn');

const player1NameEl = document.getElementById('player1-name');
const player2NameEl = document.getElementById('player2-name');
const player1ScoreEl = document.getElementById('player1-score');
const player2ScoreEl = document.getElementById('player2-score');
const gamesPlayedEl =
document.getElementById('games-played');

const drawCountEl =
document.getElementById('draw-count');

const clickSound = document.getElementById('click-sound');
const winSound = document.getElementById('win-sound');

let player1 = '';
let player2 = '';
let mode = '';
let currentPlayer = '';
let board = [];

let scores =
JSON.parse(localStorage.getItem('tttScores')) ||
{ X: 0, O: 0 };

let gamesPlayed = 0;
let draws = 0;

let aiEnabled = false, aiDifficulty = 'easy', isGameOver = false;

function showScreen(screen) {
  Object.values(screens).forEach(s => s.classList.add('hidden'));
  screen.classList.remove('hidden');
}

function setupIntroAnimation() {
  console.log("Animation started");

  const canvas = document.getElementById('intro-canvas');
  console.log(canvas);

  const ctx = canvas.getContext('2d');

  canvas.width = 300;
  canvas.height = 300;

  ctx.clearRect(0, 0, 300, 300);

  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 4;

  setTimeout(() => {
    ctx.strokeRect(50, 50, 200, 200);
  }, 300);

  setTimeout(() => {
    ctx.beginPath();

    ctx.moveTo(50, 116);
    ctx.lineTo(250, 116);

    ctx.moveTo(50, 183);
    ctx.lineTo(250, 183);

    ctx.moveTo(116, 50);
    ctx.lineTo(116, 250);

    ctx.moveTo(183, 50);
    ctx.lineTo(183, 250);

    ctx.stroke();
  }, 800);

  setTimeout(() => {
    ctx.font = 'bold 40px Arial';
    ctx.fillStyle = '#FBBF24';

    ctx.fillText('X', 70, 100);
    ctx.fillText('O', 135, 165);
    ctx.fillText('X', 200, 230);

    ctx.beginPath();
    ctx.moveTo(50, 50);
    ctx.lineTo(250, 250);
    ctx.stroke();
  }, 1200);
}

playBtn.addEventListener('click', () => {
  showScreen(screens.setup);
});

modeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    aiEnabled = mode === 'vs-ai';
    nameFields.innerHTML = '';

    const input1 = `<input type="text" name="player1" placeholder="Player 1 Name" required>`;
    const input2 = aiEnabled
      ? ''
      : `<input type="text" name="player2" placeholder="Player 2 Name" required>`;
    
    nameFields.innerHTML = input1 + input2;
    difficultyLabel.classList.toggle('hidden', !aiEnabled);
    playerForm.classList.remove('hidden');
  });
});

nameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(nameForm);
  player1 = formData.get('player1');
  player2 = aiEnabled ? 'Computer' : formData.get('player2');

  aiDifficulty = difficultySelect.value;

  showScreen(screens.theme);
});

startGameBtn.addEventListener('click', () => {

  document.body.style.background =
    bgColorPicker.value;

  showScreen(screens.game);

  initializeGame();
});

function initializeGame() {
  board = Array(9).fill('');
  isGameOver = false;
  currentPlayer = 'X';
  updateScores();
  turnIndicator.textContent = `${player1}'s Turn`;
  gameBoard.innerHTML = '';

  board.forEach((_, i) => {
    const cell = document.createElement('div');
    cell.classList.add('cell');
    cell.dataset.index = i;
    cell.style.backgroundColor = boxColorPicker.value;
    cell.addEventListener('click', handleMove);
    gameBoard.appendChild(cell);
  });
}

function handleMove(e) {
  const index = e.target.dataset.index;

  if (board[index] || isGameOver) {
    shakeBoard();
    return;
  }

  board[index] = currentPlayer;
  e.target.textContent = currentPlayer;

  if (currentPlayer === 'X') {
    e.target.classList.add('x');
  } else {
    e.target.classList.add('o');
  }

  clickSound.play();

  if (checkWinner()) {
    isGameOver = true;
    winSound.play();
    scores[currentPlayer]++;
    gamesPlayed++;
    updateScores();
    updateStats();
    localStorage.setItem('tttScores', JSON.stringify(scores));
    turnIndicator.textContent = `${currentPlayer === 'X' ? player1 : player2} Wins!`;
    nextRoundBtn.classList.remove('hidden');
    return;
  }

  if (board.every(cell => cell)) {
    isGameOver = true;
    draws++;
    gamesPlayed++;
    updateStats();
    turnIndicator.textContent = "It's a draw!";
    nextRoundBtn.classList.remove('hidden');
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  turnIndicator.textContent = `${currentPlayer === 'X' ? player1 : player2}'s Turn`;

  if (aiEnabled && currentPlayer === 'O') {
    setTimeout(makeAIMove, 500);
  }
}


function makeAIMove() {

  console.log("Difficulty:", aiDifficulty);

  let index;

  if (aiDifficulty === 'easy') {

    index = getRandomMove();

  } else if (aiDifficulty === 'medium') {

    index = getMediumMove();

  } else {

  index = getBestMove();

}

  const cell =
    document.querySelector(
      `.cell[data-index="${index}"]`
    );

  if (cell) {
    cell.click();
  }

}

function getRandomMove() {

  const empty = board
    .map((value, index) =>
      value === '' ? index : null
    )
    .filter(v => v !== null);

  return empty[
    Math.floor(Math.random() * empty.length)
  ];

}

function getMediumMove() {

  // 1. Try to win

  let move = findWinningMove('O');

  if (move !== null) {
    return move;
  }

  // 2. Block player win

  move = findWinningMove('X');

  if (move !== null) {
    return move;
  }

  // 3. Take center

  if (board[4] === '') {
    return 4;
  }

  // 4. Random fallback

  return getRandomMove();

}

function getBestMove() {

  let bestScore = -Infinity;
  let move = null;

  for (let i = 0; i < board.length; i++) {

    if (board[i] === '') {

      board[i] = 'O';

      let score =
        minimax(board, 0, false);

      board[i] = '';

      if (score > bestScore) {

        bestScore = score;
        move = i;

      }
    }
  }

  return move;

}

function minimax(boardState, depth, isMaximizing) {

  const result =
    evaluateBoard(boardState);

  if (result !== null) {

    return result;

  }

  if (isMaximizing) {

    let bestScore = -Infinity;

    for (let i = 0; i < boardState.length; i++) {

      if (boardState[i] === '') {

        boardState[i] = 'O';

        let score =
          minimax(
            boardState,
            depth + 1,
            false
          );

        boardState[i] = '';

        bestScore =
          Math.max(score, bestScore);

      }
    }

    return bestScore;

  } else {

    let bestScore = Infinity;

    for (let i = 0; i < boardState.length; i++) {

      if (boardState[i] === '') {

        boardState[i] = 'X';

        let score =
          minimax(
            boardState,
            depth + 1,
            true
          );

        boardState[i] = '';

        bestScore =
          Math.min(score, bestScore);

      }
    }

    return bestScore;

  }
}
function evaluateBoard(boardState) {

  const wins = [
    [0,1,2],
    [3,4,5],
    [6,7,8],
    [0,3,6],
    [1,4,7],
    [2,5,8],
    [0,4,8],
    [2,4,6]
  ];

  for (let combo of wins) {

    const [a,b,c] = combo;

    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {

      if (boardState[a] === 'O') {
        return 10;
      }

      if (boardState[a] === 'X') {
        return -10;
      }
    }
  }

  if (
    boardState.every(cell => cell !== '')
  ) {
    return 0;
  }

  return null;
}

function findWinningMove(player) {

  const wins = [
    [0,1,2],
    [3,4,5],
    [6,7,8],
    [0,3,6],
    [1,4,7],
    [2,5,8],
    [0,4,8],
    [2,4,6]
  ];

  for (let combo of wins) {

    const values =
      combo.map(index => board[index]);

    const playerCount =
      values.filter(v => v === player).length;

    const emptyCount =
      values.filter(v => v === '').length;

    if (
      playerCount === 2 &&
      emptyCount === 1
    ) {

      const emptyIndex =
        combo.find(index =>
          board[index] === ''
        );

      return emptyIndex;
    }

  }

  return null;

}

function checkWinner() {

  const wins = [
    [0,1,2],
    [3,4,5],
    [6,7,8],
    [0,3,6],
    [1,4,7],
    [2,5,8],
    [0,4,8],
    [2,4,6]
  ];

  for (let combo of wins) {

    const [a,b,c] = combo;

    if (
      board[a] &&
      board[a] === board[b] &&
      board[a] === board[c]
    ) {

      highlightWinningCells(combo);

      return true;
    }
  }

  return false;
}

function highlightWinningCells(combo) {

  combo.forEach(index => {

    const cell =
      document.querySelector(
        `.cell[data-index="${index}"]`
      );

    cell.classList.add('winner');

  });

}

function updateScores() {
  player1NameEl.textContent = player1;
  player2NameEl.textContent = player2;
  player1ScoreEl.textContent = scores['X'];
  player2ScoreEl.textContent = scores['O'];
}

function updateStats() {

  gamesPlayedEl.textContent =
    gamesPlayed;

  drawCountEl.textContent =
    draws;

}

function shakeBoard() {
  gameBoard.classList.add('shake');
  setTimeout(() => gameBoard.classList.remove('shake'), 300);
}

resetBtn.addEventListener('click', () => {

  scores = { X: 0, O: 0 };
  gamesPlayed = 0;
draws = 0;

updateStats();

  localStorage.removeItem('tttScores');

  updateScores();

  showScreen(screens.setup);

});

nextRoundBtn.addEventListener('click', () => {
  nextRoundBtn.classList.add('hidden');
  initializeGame();
});

setupIntroAnimation();
showScreen(screens.intro);
