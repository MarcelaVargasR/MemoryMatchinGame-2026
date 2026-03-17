document.addEventListener("DOMContentLoaded", () => {
  const cardEmojis = ["🐒", "🦍", "🐅", "🐄", "🐏", "🦒", "🐪", "🐿️"];

  let cards = [];
  let hasFlippedCard = false;
  let lockBoard = false;
  let firstCard = null;
  let secondCard = null;
  let moves = 0;
  let pairsFound = 0;

  const gameBoard = document.getElementById("game-board");
  const movesDisplay = document.getElementById("moves");
  const pairsDisplay = document.getElementById("pairs");
  const restartButton = document.getElementById("restart");
  const winMessage = document.getElementById("win-message");
  const finalMoves = document.getElementById("final-moves");
  const playAgainButton = document.getElementById("play-again");

  // duplicates and shuffles the emojis
  // resets score values
  // rebuilds the board dynamically in the DOM <<<<<-----------
  function initGame() {
    cards = shuffleArray([...cardEmojis, ...cardEmojis]);

    moves = 0;
    pairsFound = 0;
    updateStats();

    gameBoard.innerHTML = "";
    winMessage.classList.add("hidden");

    hasFlippedCard = false;
    lockBoard = false;
    firstCard = null;
    secondCard = null;

    // Build each card element dynamically and insert it into the board.
    cards.forEach((emoji) => {
      const card = document.createElement("div");
      card.classList.add("card");
      card.dataset.emoji = emoji;

      const cardInner = document.createElement("div");
      cardInner.classList.add("card-inner");

      const cardFront = document.createElement("div");
      cardFront.classList.add("card-front");

      const cardBack = document.createElement("div");
      cardBack.classList.add("card-back");
      cardBack.textContent = emoji;

      cardInner.appendChild(cardFront);
      cardInner.appendChild(cardBack);
      card.appendChild(cardInner);

      // Each card listens for a click so the player can flip it.
      card.addEventListener("click", flipCard);

      gameBoard.appendChild(card);
    });
  }

  // Randomly reorders the cards using the Fisher-Yates shuffle algorithm. <<<<<-----------
  function shuffleArray(array) {
    const newArray = [...array];

    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }

    return newArray;
  }

   // Handles the logic when a user clicks a card.
  // Prevents invalid flips and stores the first and second selections. <<<<<-----------
  function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;
    if (this.classList.contains("flipped")) return;

    this.classList.add("flipped");

    // If this is the first card selected, store it and wait for the second one.
    if (!hasFlippedCard) {
      hasFlippedCard = true;
      firstCard = this;
      return;
    }

    // If this is the second card, count the move and check for a match.
    secondCard = this;
    moves++;
    updateStats();
    checkForMatch();
  }

   // Compares the two selected cards using the emoji stored in data attributes. <<<<<-----------
  function checkForMatch() {
    const isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;

    if (isMatch) {
      disableCards();
      return;
    }

    unflipCards();
  }

  // Keeps matching cards face up and marks them as solved.
  function disableCards() {
    firstCard.removeEventListener("click", flipCard);
    secondCard.removeEventListener("click", flipCard);

    firstCard.classList.add("matched");
    secondCard.classList.add("matched");

    const allCards = Array.from(document.querySelectorAll(".card"));

    // Recursively count how many cards have already been matched. <<<<<-----------
    const matchedCardsCount = countMatchedCardsRecursively(allCards);
    pairsFound = matchedCardsCount / 2;
    updateStats();

    // Use the ES6 every() function to verify if all cards are matched.  <<<<<-----------
    const hasWon = allCards.every((card) => card.classList.contains("matched"));

    if (hasWon) {
      setTimeout(showWinMessage, 500);
    }

    resetBoard();
  }

  // Flips two incorrect cards back over after a short delay.
  function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      resetBoard();
    }, 1000);
  }

  // Resets temporary selection values so the player can continue playing.
  function resetBoard() {
    hasFlippedCard = false;
    lockBoard = false;
    firstCard = null;
    secondCard = null;
  }

    // Updates the counters for moves and matched pairs.
  function updateStats() {
    movesDisplay.textContent = moves;
    pairsDisplay.textContent = pairsFound;
  }

   // Displays the winning message and launches the celebration effect.
  function showWinMessage() {
    finalMoves.textContent = moves;
    winMessage.classList.remove("hidden");
    launchFireworksConfetti();
  }

  // external canvas-confetti library display a fireworks effect. <<<<<-----------
  function launchFireworksConfetti() {
    const duration = 10 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = {
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      zIndex: 9999
    };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: {
          x: randomInRange(0.1, 0.3),
          y: Math.random() - 0.2
        }
      });

      confetti({
        ...defaults,
        particleCount,
        origin: {
          x: randomInRange(0.7, 0.9),
          y: Math.random() - 0.2
        }
      });
    }, 250);
  }

  // Recursively counts how many cards contain the "matched" class.
  function countMatchedCardsRecursively(cardsArray, index = 0) {
    if (index >= cardsArray.length) {
      return 0;
    }

    const currentCard = cardsArray[index];
    const currentValue = currentCard.classList.contains("matched") ? 1 : 0;

    return currentValue + countMatchedCardsRecursively(cardsArray, index + 1);
  }

  // Restart button starts a new game immediately.
  restartButton.addEventListener("click", initGame);

  // Play Again closes the modal and starts a fresh game.
  playAgainButton.addEventListener("click", () => {
    winMessage.classList.add("hidden");
    initGame();
  });

   // Start the first game when the page loads.
  initGame();
});