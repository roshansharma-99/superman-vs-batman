const powers = {
  superbat: "Power: Obliterates opponent setups directly in their winning line.",
  thanos: "Time Stone: Blocks opponent & grants an extra turn instantly.",
  ironman: "Repulsor Burst: Blocks opponent & grants an extra turn.",
  hulk: "Hulk Smash: Violently smashes and resets the entire board!"
};
const descBox = document.getElementById('powerDescription');
const powerText = document.getElementById('powerText');

let selectedP1 = null;
let selectedP2 = null;

const buttons1 = document.querySelectorAll('.side-one .fighter-btn');
const buttons2 = document.querySelectorAll('.side-two .fighter-btn');
const startBtn = document.getElementById('startFightBtn');
const vsTransition = document.getElementById('vsTransition');
const symbolP1 = document.getElementById('symbolP1');
const symbolP2 = document.getElementById('symbolP2');

function checkStartButton() {
  if (selectedP1 && selectedP2) {
    startBtn.classList.remove('hidden');
  }
}

function updatePowerText(hero) {
  descBox.classList.remove('hidden');
  powerText.textContent = powers[hero];
}

buttons1.forEach(btn => {
  btn.addEventListener('click', () => {
    buttons1.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedP1 = btn.dataset.id;
    updatePowerText(selectedP1);
    checkStartButton();
  });
});

buttons2.forEach(btn => {
  btn.addEventListener('click', () => {
    buttons2.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedP2 = btn.dataset.id;
    updatePowerText(selectedP2);
    checkStartButton();
  });
});

startBtn.addEventListener('click', () => {
  // Setup symbols
  symbolP1.textContent = selectedP1;
  symbolP2.textContent = selectedP2;
  
  // Show cinematic
  document.getElementById('selectionScreen').classList.add('hidden');
  vsTransition.classList.remove('hidden');
  
  symbolP1.classList.add('vs-slide-left');
  document.querySelector('.transition-vs').classList.add('vs-pop');
  symbolP2.classList.add('vs-slide-right');

  // After animation, navigate to game2.html
  setTimeout(() => {
    window.location.href = `game2.html?p1=${selectedP1}&p2=${selectedP2}`;
  }, 3500);
});

// Three.js Intense Fireball Background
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

  // Fireballs
  const geometry = new THREE.BufferGeometry();
  const particlesCount = 800; // More particles for intensity
  const posArray = new Float32Array(particlesCount * 3);
  const velocityArray = new Float32Array(particlesCount * 3);

  for (let i = 0; i < particlesCount * 3; i+=3) {
    posArray[i] = (Math.random() - 0.5) * 120; // x
    posArray[i+1] = Math.random() * 100 + 20; // y
    posArray[i+2] = (Math.random() - 0.5) * 60; // z
    
    velocityArray[i] = (Math.random() - 0.5) * 0.2; // vx
    velocityArray[i+1] = (Math.random() * 0.7 + 0.3); // vy (rising up)
    velocityArray[i+2] = 0; // vz
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  geometry.setAttribute('velocity', new THREE.BufferAttribute(velocityArray, 3));
  
  const material = new THREE.PointsMaterial({
    size: 1.2,
    color: 0xff4400, // Fire color
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending // Glow effect
  });

  const particlesMesh = new THREE.Points(geometry, material);
  scene.add(particlesMesh);

  let mouseX = 0;
  document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) - 0.5;
  });

  function animate() {
    requestAnimationFrame(animate);
    
    // Animate falling fireballs
    const positions = particlesMesh.geometry.attributes.position.array;
    const velocities = particlesMesh.geometry.attributes.velocity.array;

    for (let i = 0; i < particlesCount * 3; i+=3) {
      positions[i] += velocities[i] + (mouseX * 0.5); // Wind effect from mouse
      positions[i+1] += velocities[i+1];
      
      // Reset position if it rises too high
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
