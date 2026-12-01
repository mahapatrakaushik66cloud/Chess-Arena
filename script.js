// ==================================================
// CHESSARENA — TWO PLAYER CHESS
// Built with JavaScript + Chess.js
// ==================================================

// 1. INITIALIZE GAME
const game = new Chess();

// 2. GET HTML ELEMENTS
const board = document.getElementById("chessboard");
const turnDisplay = document.getElementById("turn-display");
const gameStatus = document.getElementById("game-status");
const restartBtn = document.getElementById("restart-btn");
const undoBtn = document.getElementById("undo-btn");

// 3. PIECE SYMBOLS
const pieces = {
    w: {
        k: "♔",
        q: "♕",
        r: "♖",
        b: "♗",
        n: "♘",
        p: "♙"
    },
    b: {
        k: "♚",
        q: "♛",
        r: "♜",
        b: "♝",
        n: "♞",
        p: "♟"
    }
};

// 4. GAME VARIABLES
let selectedSquare = null;
let legalMoves = [];

// ==================================================
// 5. CREATE THE BOARD
// ==================================================

function createBoard() {

    board.innerHTML = "";

    for (let row = 0; row < 8; row++) {

        for (let col = 0; col < 8; col++) {

            const square = document.createElement("div");

            square.classList.add("square");

            // Alternate square colors
            if ((row + col) % 2 === 0) {
                square.classList.add("light");
            } else {
                square.classList.add("dark");
            }

            // Generate chess coordinates
            const file = "abcdefgh"[col];
            const rank = 8 - row;

            square.dataset.square = file + rank;

            // Click event
            square.addEventListener("click", handleSquareClick);

            board.appendChild(square);
        }
    }

    renderBoard();
}

// ==================================================
// 6. DISPLAY PIECES
// ==================================================

function renderBoard() {

    const squares = document.querySelectorAll(".square");

    squares.forEach(square => {

        const position = square.dataset.square;
        const piece = game.get(position);

        // Display piece or empty square
        square.textContent = piece
            ? pieces[piece.color][piece.type]
            : "";

        // Remove previous highlights
        square.classList.remove(
            "selected",
            "possible-move",
            "capture-move"
        );

        // Highlight selected piece
        if (position === selectedSquare) {
            square.classList.add("selected");
        }

        // Highlight legal destinations
        const move = legalMoves.find(
            m => m.to === position
        );

        if (move) {

            square.classList.add("possible-move");

            // Highlight capture destinations
            if (move.captured) {
                square.classList.add("capture-move");
            }
        }
    });

    updateStatus();
}

// ==================================================
// 7. HANDLE SQUARE CLICK
// ==================================================

function handleSquareClick(event) {

    // Prevent moves after game ends
    if (game.game_over()) {
        return;
    }

    const square = event.currentTarget.dataset.square;
    const piece = game.get(square);

    // If a piece is already selected
    if (selectedSquare !== null) {

        // Check if clicked square is a legal destination
        const move = legalMoves.find(
            m => m.to === square
        );

        if (move) {

            makeMove(selectedSquare, square);

            return;
        }
    }

    // Select a piece belonging to the current player
    if (piece && piece.color === game.turn()) {

        selectedSquare = square;

        legalMoves = game.moves({
            square: square,
            verbose: true
        });

    } else {

        selectedSquare = null;
        legalMoves = [];
    }

    renderBoard();
}

// ==================================================
// 8. EXECUTE MOVE
// ==================================================

function makeMove(from, to) {

    try {

        // Automatically promote pawns to queens
        const move = game.move({
            from: from,
            to: to,
            promotion: "q"
        });

        if (!move) {
            return;
        }

        selectedSquare = null;
        legalMoves = [];

        renderBoard();

    } catch (error) {

        console.error("Move error:", error);

        selectedSquare = null;
        legalMoves = [];

        renderBoard();
    }
}

// ==================================================
// 9. UPDATE GAME STATUS
// ==================================================

function updateStatus() {

    const turn = game.turn() === "w"
        ? "White"
        : "Black";

    turnDisplay.textContent = turn + " to move";

    if (game.in_checkmate()) {

        const winner = game.turn() === "w"
            ? "Black"
            : "White";

        gameStatus.textContent =
            "Checkmate! " + winner + " wins!";

    }

    else if (game.in_stalemate()) {

        gameStatus.textContent = "Draw — Stalemate!";

    }

    else if (game.in_threefold_repetition()) {

        gameStatus.textContent = "Draw — Threefold repetition!";

    }

    else if (game.insufficient_material()) {

        gameStatus.textContent = "Draw — Insufficient material!";

    }

    else if (game.in_draw()) {

        gameStatus.textContent = "Draw!";

    }

    else if (game.in_check()) {

        gameStatus.textContent = turn + " is in check!";

    }

    else {

        gameStatus.textContent = "Game in progress";

    }
}

// ==================================================
// 10. UNDO MOVE
// ==================================================

undoBtn.addEventListener("click", function () {

    game.undo();

    selectedSquare = null;
    legalMoves = [];

    renderBoard();
});

// ==================================================
// 11. RESTART GAME
// ==================================================

restartBtn.addEventListener("click", function () {

    game.reset();

    selectedSquare = null;
    legalMoves = [];

    renderBoard();
});

// ==================================================
// 12. START CHESSARENA
// ==================================================

createBoard();

console.log("ChessArena successfully initialized!");