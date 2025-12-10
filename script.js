// Game State Variables
let gameState = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";   // Player is 'X'
const AI_PLAYER = "O";     // AI is 'O'
const HUMAN_PLAYER = "X";  // Human Player
let gameActive = true;

// DOM Elements & Winning Conditions (Same as before)
const statusDisplay = document.querySelector('#status-message');
const cells = document.querySelectorAll('.cell');
const restartButton = document.querySelector('#restart-button');

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

// Initial status message
statusDisplay.innerHTML = `Player ${HUMAN_PLAYER}'s Turn`;
function handleCellPlayed(clickedCell, clickedCellIndex, player) {
    // 1. Update the JavaScript representation of the board
    gameState[clickedCellIndex] = player;
    // 2. Update the visual (HTML) representation
    clickedCell.innerHTML = player;
}

function handleResultValidation() {
    // This function checks for Win/Draw and stops the game if necessary
    
    // Check for Win
    for (const condition of winningConditions) {
        let [a, b, c] = condition;
        if (gameState[a] !== '' && gameState[a] === gameState[b] && gameState[b] === gameState[c]) {
            statusDisplay.innerHTML = `Player ${gameState[a]} Wins! 🎉`;
            gameActive = false;
            return true; // Game Over
        }
    }

    // Check for Draw
    if (!gameState.includes("")) {
        statusDisplay.innerHTML = 'Game Ended in a Draw! 🤝';
        gameActive = false;
        return true; // Game Over
    }
    
    // Game continues
    return false; 
}

function handlePlayerChange() {
    // Switch the current player
    currentPlayer = currentPlayer === HUMAN_PLAYER ? AI_PLAYER : HUMAN_PLAYER;
    statusDisplay.innerHTML = `Player ${currentPlayer}'s Turn`;
    
    // IMPORTANT: If it's the AI's turn, trigger the AI move
    if (currentPlayer === AI_PLAYER && gameActive) {
        setTimeout(handleAIMove, 500); // Add a small delay for a better user experience
    }
}


function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-cell-index'));

    // Check if the game is active, if it's the human's turn, and if the cell is empty
    if (!gameActive || currentPlayer !== HUMAN_PLAYER || gameState[clickedCellIndex] !== "") {
        return; 
    }

    // 1. Human makes a move
    handleCellPlayed(clickedCell, clickedCellIndex, HUMAN_PLAYER);
    
    // 2. Check result
    if (!handleResultValidation()) {
        // 3. If the game is not over, switch to AI
        handlePlayerChange();
    }
}
function getEmptyIndices(board) {
    // Returns an array of indices (0-8) that are currently empty
    return board
        .map((val, index) => val === "" ? index : null)
        .filter(index => index !== null);
}

function checkWinner(board, player) {
    // Helper function to check if the specified player has won on the given board state
    for (const condition of winningConditions) {
        let [a, b, c] = condition;
        if (board[a] === player && board[b] === player && board[c] === player) {
            return true;
        }
    }
    return false;
}

// --- The Minimax Algorithm ---
// This function determines the best move by simulating all possible future moves
// and assigning a score (+10 for AI win, -10 for Human win, 0 for draw).

function minimax(newBoard, player) {
    const availableSpots = getEmptyIndices(newBoard);

    // Terminal State Checks (Return the score)
    if (checkWinner(newBoard, HUMAN_PLAYER)) {
        return { score: -10 };
    } else if (checkWinner(newBoard, AI_PLAYER)) {
        return { score: 10 };
    } else if (availableSpots.length === 0) {
        return { score: 0 }; // It's a draw
    }

    let moves = [];

    // Loop through all available spots
    for (let i = 0; i < availableSpots.length; i++) {
        let move = {};
        move.index = availableSpots[i]; // Store the index of the spot

        // 1. Make the move on the temporary board
        newBoard[availableSpots[i]] = player;

        // 2. Recursively call minimax for the *other* player
        if (player === AI_PLAYER) {
            let result = minimax(newBoard, HUMAN_PLAYER);
            move.score = result.score;
        } else { // player === HUMAN_PLAYER
            let result = minimax(newBoard, AI_PLAYER);
            move.score = result.score;
        }

        // 3. Reset the spot on the temporary board (Cleanup for the next loop iteration)
        newBoard[availableSpots[i]] = "";

        // 4. Store the calculated move object
        moves.push(move);
    }

    // Find the best move based on the scores
    let bestMove;
    if (player === AI_PLAYER) { // AI tries to MAXIMIZE score
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = moves[i];
            }
        }
    } else { // Human Player (simulation) tries to MINIMIZE AI score
        let bestScore = Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = moves[i];
            }
        }
    }

    return bestMove; // Returns the best move object (index and score)
}


function handleAIMove() {
    // 1. Get the best move index from the Minimax algorithm
    const bestMove = minimax(gameState, AI_PLAYER);
    const moveIndex = bestMove.index;

    // 2. Find the corresponding cell element
    const cellElement = cells[moveIndex];

    // 3. AI plays the best move
    handleCellPlayed(cellElement, moveIndex, AI_PLAYER);

    // 4. Check result
    if (!handleResultValidation()) {
        // 5. If the game is not over, switch back to human player
        handlePlayerChange();
    }
}
// --- Event Listeners and Restart ---

function handleRestartGame() {
    gameActive = true;
    currentPlayer = HUMAN_PLAYER; // Start with Human Player
    gameState = ["", "", "", "", "", "", "", "", ""]; 
    statusDisplay.innerHTML = `Player ${HUMAN_PLAYER}'s Turn`;
    
    cells.forEach(cell => cell.innerHTML = "");
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartButton.addEventListener('click', handleRestartGame);