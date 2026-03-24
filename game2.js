// Game 2 Logic with Special Powers
const urlParams = new URLSearchParams(window.location.search);
const p1Id = urlParams.get('p1') || 'superbat';
const p2Id = urlParams.get('p2') || 'ironman';

// Elements
const p1Avatar = document.getElementById('p1AvatarDisplay');
const p2Avatar = document.getElementById('p2AvatarDisplay');
const p1Name = document.getElementById('p1NameDisplay');
const p2Name = document.getElementById('p2NameDisplay');
const statusText = document.getElementById('status');
const cells = document.querySelectorAll(".cell");
const boardContainer = document.getElementById('board');
const resetBtn = document.getElementById('resetBtn');

// State
let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "P1"; // "P1" or "P2"
let gameActive = true;
let p1Wins = 0;
let p2Wins = 0;

const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

// Helper to generate HTML for a character
function getCharHTML(id) {
  if (id === 'superbat') return '<span class="mini-character superbat"><span class="cape superbat-cape"></span><span class="head"></span><span class="ear ear-left"></span><span class="ear ear-right"></span><span class="body superbat-body"></span><span class="arm superbat-arm"></span><span class="leg superbat-leg"></span></span>';
  if (id === 'thanos') return '<span class="mini-character thanos"><span class="head"></span><span class="body"></span><span class="arm gauntlet"></span><span class="leg"></span></span>';
  if (id === 'ironman') return '<span class="mini-character ironman"><span class="head"></span><span class="body"><span class="arc-reactor"></span></span><span class="arm"></span><span class="leg"></span></span>';
  if (id === 'hulk') return '<span class="mini-character hulk"><span class="head"></span><span class="body"></span><span class="arm"></span><span class="leg"></span></span>';
  return '';
}

// Setup Scoreboard UI
p1Name.textContent = p1Id.toUpperCase();
p2Name.textContent = p2Id.toUpperCase();
p1Avatar.innerHTML = getCharHTML(p1Id);
p2Avatar.innerHTML = getCharHTML(p2Id);
statusText.textContent = `${p1Name.textContent}'s Turn`;

// Sound Engine
function playCharSound(id) {
  const fileName = `${id}-sound.mp3`;
  const audio = new Audio(fileName);
  audio.volume = 0.5;
  audio.play().catch(() => console.log(`Please add ${fileName} to the directory!`));
}

function updateCellVisual(cell, playerMark) {
  const charId = playerMark === 'P1' ? p1Id : p2Id;
  cell.classList.add(`mark-${charId}`);
  cell.innerHTML = getCharHTML(charId);
}

function checkWin() {
  for (const [a, b, c] of winPatterns) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return { winner: board[a], pattern: [a, b, c] };
    }
  }
  return null;
}

// Check if a move blocks the opponent from winning. Returns the opponent's winning line if so.
function findOpponentWinningPatternBlockedBy(index, player) {
  const opponent = player === 'P1' ? 'P2' : 'P1';
  let blockedPattern = null;
  // Test if placing opponent's piece there would cause opponent to win
  board[index] = opponent;
  for (const [a, b, c] of winPatterns) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      blockedPattern = [a, b, c];
      break;
    }
  }
  // revert
  board[index] = "";
  return blockedPattern;
}

// Apply Special Powers!
function applyPower(player, index, blockedPattern) {
  const charId = player === 'P1' ? p1Id : p2Id;
  const opponent = player === 'P1' ? 'P2' : 'P1';

  if (charId === 'superbat') {
    // SUPERBAT power: Empty opponent's blocked pieces in that line
    console.log("Superbat blocks! Clearing opponents pieces!");
    for (const i of blockedPattern) {
      if (board[i] === opponent) {
        board[i] = ""; // clear logical state
        cells[i].innerHTML = ""; // clear visual
        cells[i].className = "cell"; // clear styling classes
      }
    }
    statusText.textContent = "SUPERBAT COUNTER! Opponent blocks destroyed!";
  } 
  else if (charId === 'thanos') {
    // THANOS power: Block + extra turn
    console.log("Thanos snaps! Extra turn.");
    statusText.textContent = "THANOS SNAP! The flow of time shifts. Extra Turn!";
    return true; // Return true to signify "keep turn"
  }
  else if (charId === 'ironman') {
    // IRONMAN power: Extra turn
    console.log("Ironman reacts! Extra turn.");
    statusText.textContent = "REPULSOR BOOST! Extra Turn!";
    return true;
  }
  else if (charId === 'hulk') {
    // HULK power: Smash the board (reset game but keep score)
    console.log("Hulk SMASH! Board reset.");
    boardContainer.classList.add('shake-board');
    setTimeout(() => {
      boardContainer.classList.remove('shake-board');
      // Complete reset
      board = ["", "", "", "", "", "", "", "", ""];
      for (const c of cells) {
        c.className = "cell";
        c.innerHTML = "";
      }
    }, 600);
    statusText.textContent = "HULK SMASH! Board Annihilated!";
  }
  
  return false; // Turn passes normally
}

function handleCellClick(e) {
  const cell = e.currentTarget;
  const index = Number(cell.dataset.index);

  if (board[index] || !gameActive) return;

  // 1. Play sound right away
  const charId = currentPlayer === 'P1' ? p1Id : p2Id;
  playCharSound(charId);

  // 2. Check for blocking power BEFORE placing the piece logically permanently.
  const blockedPattern = findOpponentWinningPatternBlockedBy(index, currentPlayer);

  // 3. Mark the spot
  board[index] = currentPlayer;
  updateCellVisual(cell, currentPlayer);

  // 4. Check standard win/draw
  const winState = checkWin();
  if (winState) {
    gameActive = false;
    const winnerName = winState.winner === "P1" ? p1Name.textContent : p2Name.textContent;
    statusText.textContent = `${winnerName} DOMINATES!`;
    
    const winnerDisplayId = winState.winner === "P1" ? 'p1AvatarDisplay' : 'p2AvatarDisplay';
    const avatarContainer = document.getElementById(winnerDisplayId);
    avatarContainer.classList.add('winner-big');
    
    const crown = document.createElement('div');
    crown.className = "win-crown";
    crown.innerText = "👑";
    avatarContainer.appendChild(crown);
    
    if (winState.winner === "P1") {
      p1Wins++;
      document.getElementById('scoreP1').textContent = p1Wins;
    } else {
      p2Wins++;
      document.getElementById('scoreP2').textContent = p2Wins;
    }

    winState.pattern.forEach(i => cells[i].classList.add('win-cell'));
    return;
  }

  if (!board.includes("")) {
    gameActive = false;
    statusText.textContent = "TIE! The cosmos is balanced.";
    return;
  }

  // 5. If no one won, but a block happened, trigger special powers!
  let keepTurn = false;
  if (blockedPattern) {
    keepTurn = applyPower(currentPlayer, index, blockedPattern);
  }

  // 6. Pass turn
  if (!keepTurn) {
    currentPlayer = currentPlayer === "P1" ? "P2" : "P1";
    const nextName = currentPlayer === "P1" ? p1Name.textContent : p2Name.textContent;
    if(!blockedPattern) {
       statusText.textContent = `${nextName}'s Turn`;
    } else {
       // Append next turn info to power text
       setTimeout(() => {
          if (gameActive) statusText.textContent = `${nextName}'s Turn`;
       }, 2000);
    }
  }

  // Re-evaluate game over just in case board cleared (Hulk)
  if (board.every(s => s === "")) {
      // It was wiped by Hulk
      setTimeout(() => {
          if(gameActive) statusText.textContent = `${currentPlayer === "P1" ? p1Name.textContent : p2Name.textContent}'s Turn`;
      }, 1000);
  }
}

cells.forEach(c => c.addEventListener('click', handleCellClick));

resetBtn.addEventListener('click', () => {
  board = ["", "", "", "", "", "", "", "", ""];
  gameActive = true;
  currentPlayer = "P1";
  statusText.textContent = `${p1Name.textContent}'s Turn`;
  
  const p1A = document.getElementById('p1AvatarDisplay');
  const p2A = document.getElementById('p2AvatarDisplay');
  p1A.classList.remove('winner-big');
  p2A.classList.remove('winner-big');
  const oldCrown = document.querySelector('.win-crown');
  if(oldCrown) oldCrown.remove();

  for (const c of cells) {
    c.className = "cell";
    c.innerHTML = "";
  }
});

// Reuse ThreeJS Fireball Function from newPage.js
function initThreeJSFire() {
  const container = document.getElementById('fireball-container');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0505);
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 40;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  const geometry = new THREE.BufferGeometry();
  const particlesCount = 800; 
  const posArray = new Float32Array(particlesCount * 3);
  const velocityArray = new Float32Array(particlesCount * 3);

  for (let i = 0; i < particlesCount * 3; i+=3) {
    posArray[i] = (Math.random() - 0.5) * 120;
    posArray[i+1] = Math.random() * 100 + 20; 
    posArray[i+2] = (Math.random() - 0.5) * 60; 
    velocityArray[i] = (Math.random() - 0.5) * 0.2; 
    velocityArray[i+1] = (Math.random() * 0.7 + 0.3); 
    velocityArray[i+2] = 0; 
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  geometry.setAttribute('velocity', new THREE.BufferAttribute(velocityArray, 3));
  
  const material = new THREE.PointsMaterial({
    size: 1.2, color: 0xff4400, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending 
  });

  const particlesMesh = new THREE.Points(geometry, material);
  scene.add(particlesMesh);

  let mouseX = 0;
  document.addEventListener('mousemove', (event) => mouseX = (event.clientX / window.innerWidth) - 0.5);

  function animate() {
    requestAnimationFrame(animate);
    const positions = particlesMesh.geometry.attributes.position.array;
    const velocities = particlesMesh.geometry.attributes.velocity.array;

    for (let i = 0; i < particlesCount * 3; i+=3) {
      positions[i] += velocities[i] + (mouseX * 0.5); 
      positions[i+1] += velocities[i+1];
      if(positions[i+1] > 100) {
        positions[i+1] = -50;
        positions[i] = (Math.random() - 0.5) * 120;
      }
    }
    particlesMesh.geometry.attributes.position.needsUpdate = true;
    camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
  }

  animate();
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

initThreeJSFire();
