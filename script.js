const startScreen = document.getElementById("startScreen");
const gameShell = document.getElementById("gameShell");
const heroTransition = document.getElementById("heroTransition");
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const choiceButtons = document.querySelectorAll(".choice-btn");
const supermanCard = document.getElementById("supermanCard");
const batmanCard = document.getElementById("batmanCard");
const scoreSuperman = document.getElementById("scoreSuperman");
const scoreBatman = document.getElementById("scoreBatman");
const chanceSuperman = document.getElementById("chanceSuperman");
const chanceBatman = document.getElementById("chanceBatman");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;
let selectedStarter = "X";
let moveCount = 0;
let supermanWins = 0;
let batmanWins = 0;

let activeVictoryOverlay = null;
let victoryTimer = null;
let isTransitionRunning = false;
let transitionImpactTimer = null;

const playerNames = { X: "Superman", O: "Batman" };
const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function buildMiniCharacterMarkup(type) {
  if (type === "superman") {
    return '<span class="mini-character superman"><span class="cape"></span><span class="head"></span><span class="body"></span><span class="arm"></span><span class="leg"></span></span>';
  }
  return '<span class="mini-character batman"><span class="cape"></span><span class="head"></span><span class="ear ear-left"></span><span class="ear ear-right"></span><span class="body"></span><span class="arm"></span><span class="leg"></span></span>';
}

function placeCharacter(cell, player) {
  if (player === "X") {
    cell.classList.add("mark-superman");
    cell.innerHTML = `${buildMiniCharacterMarkup("superman")}<span class="action action-punch"></span>`;
  } else {
    cell.classList.add("mark-batman");
    cell.innerHTML = `${buildMiniCharacterMarkup("batman")}<span class="action action-batarang"></span>`;
  }
}

function pulseDuelIfNeeded() {
  if (moveCount > 0 && moveCount % 2 === 0) {
    supermanCard.classList.remove("duel-pulse");
    batmanCard.classList.remove("duel-pulse");
    void supermanCard.offsetWidth;
    supermanCard.classList.add("duel-pulse");
    batmanCard.classList.add("duel-pulse");
  }
}

function calculateWinPotential() {
  let xOpen = 0;
  let oOpen = 0;

  for (const [a, b, c] of winPatterns) {
    const line = [board[a], board[b], board[c]];
    const hasX = line.includes("X");
    const hasO = line.includes("O");

    if (!hasO) xOpen += 1;
    if (!hasX) oOpen += 1;
  }

  const total = xOpen + oOpen;
  const xChance = total === 0 ? 50 : Math.round((xOpen / total) * 100);
  const oChance = 100 - xChance;
  return { xChance, oChance };
}

function updateScoreboardVisuals() {
  const { xChance, oChance } = calculateWinPotential();
  chanceSuperman.textContent = `${xChance}%`;
  chanceBatman.textContent = `${oChance}%`;

  const superScale = 0.85 + xChance / 95;
  const batScale = 0.85 + oChance / 95;
  supermanCard.style.setProperty("--iconScale", superScale.toFixed(2));
  batmanCard.style.setProperty("--iconScale", batScale.toFixed(2));
  supermanCard.style.setProperty("--iconGlow", (0.35 + xChance / 160).toFixed(2));
  batmanCard.style.setProperty("--iconGlow", (0.35 + oChance / 160).toFixed(2));
}

function highlightWinningCells(pattern, winner) {
  for (const index of pattern) {
    cells[index].classList.add("win-cell", winner === "X" ? "win-superman" : "win-batman");
  }
}

function showVictoryOverlay(winner) {
  if (activeVictoryOverlay) activeVictoryOverlay.remove();
  if (victoryTimer) clearTimeout(victoryTimer);

  const theme = winner === "X" ? "superman" : "batman";
  const overlay = document.createElement("div");
  overlay.className = `victory-overlay ${theme}`;

  const burst = document.createElement("div");
  burst.className = "victory-burst";
  overlay.appendChild(burst);

  for (let i = 0; i < 5; i++) {
    const actor = document.createElement("div");
    actor.className = `victory-actor actor-${i + 1}`;
    actor.innerHTML = buildMiniCharacterMarkup(theme);
    overlay.appendChild(actor);
  }

  document.body.appendChild(overlay);
  activeVictoryOverlay = overlay;

  victoryTimer = setTimeout(() => {
    if (!activeVictoryOverlay) return;
    activeVictoryOverlay.classList.add("exit");
    setTimeout(() => {
      if (activeVictoryOverlay) {
        activeVictoryOverlay.remove();
        activeVictoryOverlay = null;
      }
    }, 650);
  }, 2600);
}

function clearEffects() {
  if (activeVictoryOverlay) {
    activeVictoryOverlay.remove();
    activeVictoryOverlay = null;
  }
  if (victoryTimer) {
    clearTimeout(victoryTimer);
    victoryTimer = null;
  }
}

function checkResult() {
  let winningPattern = null;
  for (const [a, b, c] of winPatterns) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      winningPattern = [a, b, c];
      break;
    }
  }

  if (winningPattern) {
    gameActive = false;
    statusText.textContent = `${playerNames[currentPlayer]} wins!`;
    highlightWinningCells(winningPattern, currentPlayer);
    showVictoryOverlay(currentPlayer);

    if (currentPlayer === "X") {
      supermanWins += 1;
      scoreSuperman.textContent = String(supermanWins);
    } else {
      batmanWins += 1;
      scoreBatman.textContent = String(batmanWins);
    }
    updateScoreboardVisuals();
    return;
  }

  if (!board.includes("")) {
    gameActive = false;
    statusText.textContent = "It's a draw!";
    playDrawCinematic();
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `${playerNames[currentPlayer]}'s turn`;
  updateScoreboardVisuals();
}

function handleCellClick(event) {
  const cell = event.currentTarget;
  const index = Number(cell.getAttribute("data-index"));
  if (board[index] || !gameActive) return;

  board[index] = currentPlayer;
  moveCount += 1;
  placeCharacter(cell, currentPlayer);
  playMoveSound(currentPlayer);
  cell.setAttribute("aria-label", `Cell ${index + 1}: ${playerNames[currentPlayer]}`);
  pulseDuelIfNeeded();
  checkResult();
}

function resetGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  moveCount = 0;
  gameActive = true;
  currentPlayer = selectedStarter;
  statusText.textContent = `${playerNames[currentPlayer]}'s turn`;
  clearEffects();

  for (const cell of cells) {
    cell.classList.remove("mark-superman", "mark-batman", "win-cell", "win-superman", "win-batman");
    cell.removeAttribute("aria-label");
    cell.innerHTML = "";
  }

  updateScoreboardVisuals();
}

function startGameWith(hero) {
  if (isTransitionRunning) return;
  isTransitionRunning = true;
  selectedStarter = hero;
  startScreen.classList.add("hidden");

  heroTransition.classList.remove("hidden");
  heroTransition.classList.remove("show-batman", "show-superman", "impact");
  heroTransition.classList.add(hero === "X" ? "show-superman" : "show-batman");
  playTransitionSound(hero);

  if (transitionImpactTimer) {
    clearTimeout(transitionImpactTimer);
  }
  transitionImpactTimer = setTimeout(() => {
    heroTransition.classList.add("impact");
    document.body.classList.add("cinematic-shake");
  }, 1550);

  setTimeout(() => {
    if (transitionImpactTimer) {
      clearTimeout(transitionImpactTimer);
      transitionImpactTimer = null;
    }
    document.body.classList.remove("cinematic-shake");
    heroTransition.classList.add("hidden");
    heroTransition.classList.remove("show-batman", "show-superman", "impact");
    gameShell.classList.remove("hidden");
    document.body.classList.add("in-game");
    resetGame();
    isTransitionRunning = false;
  }, 2600);
}

function playTransitionSound(hero) {
  const file = hero === "X" ? "superman-whoosh.mp3" : "batman-impact.mp3";
  const audio = new Audio(file);
  audio.volume = 0.35;
  audio.play().catch(() => {
    // Optional cinematic audio files; silently skip if missing.
  });
}

setTimeout(() => {
  const splash = document.getElementById('splashScreen');
  if(splash) splash.remove();
}, 3000);

for (const button of choiceButtons) {
  button.addEventListener("click", () => startGameWith(button.dataset.start));
}
for (const cell of cells) {
  cell.addEventListener("click", handleCellClick);
}
resetBtn.addEventListener("click", resetGame);

function playMoveSound(hero) {
  const file = hero === "X" ? "superman-whoosh.mp3" : "batman-impact.mp3";
  const audio = new Audio(file);
  audio.volume = 0.5;
  audio.play().catch(() => {});
}

function playDrawCinematic() {
  const cinematic = document.getElementById('drawCinematic');
  const drawSuperman = document.getElementById('drawSuperman');
  const drawBatman = document.getElementById('drawBatman');
  const drawSuperbat = document.getElementById('drawSuperbat');
  const superbatIcon = drawSuperbat.querySelector('.superbat');

  cinematic.classList.remove('hidden');

  setTimeout(() => {
    drawSuperman.classList.add('hidden');
    drawBatman.classList.add('hidden');
    
    drawSuperbat.classList.remove('hidden');
    superbatIcon.classList.add('flip-grow');

    setTimeout(() => {
      window.location.href = 'newPage.html';
    }, 3100);
  }, 4100);
}

// Three.js interactive bright background setup for initial screen
function initThreeJS() {
  const container = document.getElementById('canvas-container');
  if (!container || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  // Bright background
  scene.background = new THREE.Color(0xf4f7fb);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  // Add some bright floating particles
  const geometry = new THREE.BufferGeometry();
  const particlesCount = 500;
  const posArray = new Float32Array(particlesCount * 3);

  for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 100;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  
  const material = new THREE.PointsMaterial({
    size: 0.8,
    color: 0x2563eb,
    transparent: true,
    opacity: 0.6
  });

  const particlesMesh = new THREE.Points(geometry, material);
  scene.add(particlesMesh);

  // Mouse interaction
  let mouseX = 0;
  let mouseY = 0;
  document.addEventListener('mousemove', (event) => {
    mouseX = event.clientX / window.innerWidth - 0.5;
    mouseY = event.clientY / window.innerHeight - 0.5;
  });

  function animate() {
    requestAnimationFrame(animate);
    
    // Smooth interaction
    particlesMesh.rotation.y += 0.002;
    particlesMesh.rotation.x += 0.001;
    
    particlesMesh.position.x += (mouseX * 10 - particlesMesh.position.x) * 0.05;
    particlesMesh.position.y += (-mouseY * 10 - particlesMesh.position.y) * 0.05;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

initThreeJS();
