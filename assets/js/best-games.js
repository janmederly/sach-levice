// Best Games - Chess Game Viewer
// This script handles the chess game viewer functionality

let board = null;
let game = null;
let currentGameData = null;
let currentMoveIndex = -1;
let moveHistory = [];

// Initialize the chess board
function initializeBoard() {
    const boardElement = document.getElementById('chessboard');
    
    board = Chessboard('chessboard', {
        draggable: false,
        position: 'start',
        pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png',
        appearSpeed: 0
    });
    
    // Make board responsive on window resize
    window.addEventListener('resize', function() {
        if (board) {
            setTimeout(() => {
                board.resize();
            }, 100);
        }
    });
    
    // Initial resize to ensure proper size
    setTimeout(() => {
        if (board) {
            board.resize();
        }
    }, 100);
}

// Load selected game from dropdown
function loadSelectedGame() {
    const select = document.getElementById('gameSelect');
    const index = select.value;
    
    if (index === '') {
        document.getElementById('gameViewer').style.display = 'none';
        return;
    }
    
    loadGame(parseInt(index));
}

// Load a specific game by index
function loadGame(index) {
    currentGameData = gamesData[index];
    game = new Chess();
    
    // Load PGN
    const loaded = game.load_pgn(currentGameData.pgn);
    
    if (!loaded) {
        alert('Chyba pri načítavaní PGN! Prosím skontrolujte formát partie.');
        console.error('Failed to load PGN:', currentGameData.pgn);
        return;
    }
    
    // Get move history
    moveHistory = game.history({ verbose: true });
    
    // Reset to starting position
    game.reset();
    currentMoveIndex = -1;
    
    // Initialize board if not done yet
    if (!board) {
        initializeBoard();
    }
    
    // Update board to starting position
    board.position('start');
    
    // Display game information
    displayGameInfo();
    displayMoves();
    updateButtons();
    
    // Show the game viewer
    document.getElementById('gameViewer').style.display = 'grid';
}

// Display game metadata
function displayGameInfo() {
    const metadata = document.getElementById('gameMetadata');
    let html = `
        <h3>Informácie o partii</h3>
        <p><strong>Biely:</strong> ${currentGameData.white}`;
    
    if (currentGameData.white_elo) {
        html += ` (${currentGameData.white_elo})`;
    }
    
    html += `</p>
        <p><strong>Čierny:</strong> ${currentGameData.black}`;
    
    if (currentGameData.black_elo) {
        html += ` (${currentGameData.black_elo})`;
    }
    
    html += `</p>
        <p><strong>Turnaj:</strong> ${currentGameData.event}</p>
        <p><strong>Dátum:</strong> ${currentGameData.date}</p>
        <p><strong>Výsledok:</strong> ${currentGameData.result}</p>
    `;
    
    metadata.innerHTML = html;
}

// Display moves list
function displayMoves() {
    const movesContent = document.getElementById('movesContent');
    let html = '';
    
    for (let i = 0; i < moveHistory.length; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        const whiteMove = moveHistory[i].san;
        const blackMove = i + 1 < moveHistory.length ? moveHistory[i + 1].san : '';
        
        html += `<div class="move-pair">`;
        html += `<span class="move-number">${moveNum}.</span>`;
        html += `<span class="move ${i === currentMoveIndex ? 'current' : ''}" onclick="goToMove(${i})">${whiteMove}</span>`;
        if (blackMove) {
            html += `<span class="move ${i + 1 === currentMoveIndex ? 'current' : ''}" onclick="goToMove(${i + 1})">${blackMove}</span>`;
        }
        html += `</div>`;
    }
    
    movesContent.innerHTML = html;
}

// Navigate to start position
function goToStart() {
    game.reset();
    currentMoveIndex = -1;
    board.position(game.fen());
    updateButtons();
    displayMoves();
}

// Navigate to previous move
function goToPrevious() {
    if (currentMoveIndex >= 0) {
        game.undo();
        currentMoveIndex--;
        board.position(game.fen());
        updateButtons();
        displayMoves();
    }
}

// Navigate to next move
function goToNext() {
    if (currentMoveIndex < moveHistory.length - 1) {
        currentMoveIndex++;
        game.move(moveHistory[currentMoveIndex]);
        board.position(game.fen());
        updateButtons();
        displayMoves();
    }
}

// Navigate to end position
function goToEnd() {
    while (currentMoveIndex < moveHistory.length - 1) {
        currentMoveIndex++;
        game.move(moveHistory[currentMoveIndex]);
    }
    board.position(game.fen());
    updateButtons();
    displayMoves();
}

// Navigate to specific move
function goToMove(index) {
    // Reset to start
    game.reset();
    currentMoveIndex = -1;
    
    // Play moves up to the selected index
    for (let i = 0; i <= index; i++) {
        game.move(moveHistory[i]);
        currentMoveIndex = i;
    }
    
    board.position(game.fen());
    updateButtons();
    displayMoves();
}

// Flip the board orientation
function flipBoard() {
    board.flip();
}

// Update button states
function updateButtons() {
    document.getElementById('btnStart').disabled = currentMoveIndex < 0;
    document.getElementById('btnPrev').disabled = currentMoveIndex < 0;
    document.getElementById('btnNext').disabled = currentMoveIndex >= moveHistory.length - 1;
    document.getElementById('btnEnd').disabled = currentMoveIndex >= moveHistory.length - 1;
}
