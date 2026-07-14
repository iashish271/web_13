/* ============================================
   THE MASQUERADE OF TALAT - COMPLETE SCRIPT
   ============================================ */

// ---- Global State ----
let currentChapter = 1;
const totalChapters = 10;
let musicStarted = false;
let musicPlaying = false;
let interactionStarted = false;

// ---- DOM Elements ----
const musicControl = document.getElementById('music-control');
const bgMusic = document.getElementById('bg-music');
const particleCanvas = document.getElementById('particle-canvas');
const fireworksCanvas = document.getElementById('fireworks-canvas');
const navDots = document.querySelectorAll('.dot');

// ---- Chapter Elements ----
const chapters = [];
for (let i = 1; i <= totalChapters; i++) {
  chapters.push(document.getElementById(`chapter-${i}`));
}
chapters.push(document.getElementById('chapter-10'));

// ============================================
// MUSIC SYSTEM
// ============================================
function initMusic() {
  musicControl.classList.remove('hidden');
  musicControl.addEventListener('click', toggleMusic);
}

function startMusic() {
  if (!musicStarted) {
    musicStarted = true;
    bgMusic.volume = 0.5;
    bgMusic.play().then(() => {
      musicPlaying = true;
      musicControl.classList.add('playing');
    }).catch(() => {
      // Autoplay blocked - will retry on next interaction
      musicStarted = false;
    });
  }
}

function toggleMusic() {
  if (!musicStarted) {
    startMusic();
    return;
  }
  if (musicPlaying) {
    bgMusic.pause();
    musicControl.classList.remove('playing');
    musicPlaying = false;
  } else {
    bgMusic.play();
    musicControl.classList.add('playing');
    musicPlaying = true;
  }
}

function enableMusic() {
  if (!interactionStarted) {
    interactionStarted = true;
    initMusic();
    startMusic();
  }
}

// Add global interaction listener for first interaction
document.addEventListener('click', enableMusic, { once: true });
document.addEventListener('touchstart', enableMusic, { once: true });

// ============================================
// PARTICLE SYSTEM (Canvas)
// ============================================
const pCtx = particleCanvas.getContext('2d');
let particles = [];
let particleAnimationId = null;

function resizeCanvas() {
  particleCanvas.width = window.innerWidth;
  particleCanvas.height = window.innerHeight;
  fireworksCanvas.width = window.innerWidth;
  fireworksCanvas.height = window.innerHeight;
}

function createParticle() {
  return {
    x: Math.random() * particleCanvas.width,
    y: particleCanvas.height + 10,
    size: Math.random() * 3 + 1,
    speedY: Math.random() * 0.8 + 0.2,
    speedX: (Math.random() - 0.5) * 0.5,
    opacity: Math.random() * 0.6 + 0.2,
    life: Math.random() * 400 + 200,
    age: 0,
    hue: Math.random() > 0.8 ? 45 : Math.random() > 0.6 ? 15 : 50 // gold/amber
  };
}

function initParticles() {
  particles = [];
  for (let i = 0; i < 50; i++) {
    const p = createParticle();
    p.y = Math.random() * particleCanvas.height;
    particles.push(p);
  }
}

function updateParticles() {
  pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

  if (particles.length < 50 && Math.random() > 0.9) {
    particles.push(createParticle());
  }

  particles.forEach((p, i) => {
    p.y -= p.speedY;
    p.x += p.speedX + Math.sin(p.age * 0.01) * 0.3;
    p.age++;

    const fadeOut = p.life - p.age < 60 ? (p.life - p.age) / 60 : 1;
    const fadeIn = p.age < 30 ? p.age / 30 : 1;
    const alpha = p.opacity * fadeOut * fadeIn;

    if (p.age >= p.life || p.y < -10) {
      particles[i] = createParticle();
      return;
    }

    pCtx.beginPath();
    pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    pCtx.fillStyle = `hsla(${p.hue}, 80%, 65%, ${alpha})`;
    pCtx.fill();

    // Glow
    pCtx.beginPath();
    pCtx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
    pCtx.fillStyle = `hsla(${p.hue}, 80%, 65%, ${alpha * 0.15})`;
    pCtx.fill();
  });

  particleAnimationId = requestAnimationFrame(updateParticles);
}

// ============================================
// FIREWORKS SYSTEM
// ============================================
const fCtx = fireworksCanvas.getContext('2d');
let fireworks = [];
let fireworkAnimationId = null;

class Firework {
  constructor() {
    this.x = Math.random() * fireworksCanvas.width * 0.8 + fireworksCanvas.width * 0.1;
    this.y = fireworksCanvas.height;
    this.targetY = Math.random() * fireworksCanvas.height * 0.4 + fireworksCanvas.height * 0.1;
    this.speed = Math.random() * 3 + 4;
    this.hue = Math.random() * 60 + 15; // gold range
    this.exploded = false;
    this.particles = [];
    this.dead = false;
  }

  update() {
    if (!this.exploded) {
      this.y -= this.speed;
      if (this.y <= this.targetY) {
        this.explode();
      }
    } else {
      this.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05; // gravity
        p.life -= 0.015;
        p.size *= 0.98;
      });
      this.particles = this.particles.filter(p => p.life > 0);
      if (this.particles.length === 0) this.dead = true;
    }
  }

  explode() {
    this.exploded = true;
    const particleCount = Math.random() * 30 + 30;
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
      const velocity = Math.random() * 3 + 2;
      this.particles.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: 1,
        size: Math.random() * 3 + 2,
        hue: this.hue + (Math.random() - 0.5) * 30
      });
    }
  }

  draw() {
    if (!this.exploded) {
      fCtx.beginPath();
      fCtx.arc(this.x, this.y, 3, 0, Math.PI * 2);
      fCtx.fillStyle = `hsla(${this.hue}, 100%, 70%, 1)`;
      fCtx.fill();
      // Trail
      fCtx.beginPath();
      fCtx.arc(this.x, this.y + 10, 2, 0, Math.PI * 2);
      fCtx.fillStyle = `hsla(${this.hue}, 100%, 60%, 0.5)`;
      fCtx.fill();
    } else {
      this.particles.forEach(p => {
        fCtx.beginPath();
        fCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fCtx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${p.life})`;
        fCtx.fill();
        // Glow
        fCtx.beginPath();
        fCtx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
        fCtx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${p.life * 0.2})`;
        fCtx.fill();
      });
    }
  }
}

function launchFireworks() {
  fireworksCanvas.classList.add('active');
  fireworks = [];

  const launchInterval = setInterval(() => {
    if (currentChapter !== 5) {
      clearInterval(launchInterval);
      return;
    }
    if (fireworks.length < 8) {
      fireworks.push(new Firework());
    }
  }, 600);

  function animateFireworks() {
    if (currentChapter !== 5) {
      fireworksCanvas.classList.remove('active');
      fCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
      return;
    }

    fCtx.fillStyle = 'rgba(10, 10, 12, 0.15)';
    fCtx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

    fireworks.forEach(fw => {
      fw.update();
      fw.draw();
    });

    fireworks = fireworks.filter(fw => !fw.dead);

    fireworkAnimationId = requestAnimationFrame(animateFireworks);
  }
  animateFireworks();
}

// ============================================
// CHAPTER NAVIGATION
// ============================================
function goToChapter(num) {
  if (num < 1 || num > totalChapters) return;

  chapters.forEach((ch, i) => {
    ch.classList.remove('active');
    if (i === num - 1) {
      ch.classList.add('active');
    }
  });

  navDots.forEach((dot, i) => {
    dot.classList.toggle('active', i === num - 1);
  });

  currentChapter = num;

  // Trigger chapter-specific effects
  if (num === 3) initRoseGarden();
  if (num === 4) initMirrors();
  if (num === 5) initCelebration();
  if (num === 6) initLetter();
  if (num === 7) initStarfield();
  if (num === 8) initGarden();
  if (num === 9) initCoronation();
  if (num === 10) initPostCredits();
}

function nextChapter() {
  goToChapter(currentChapter + 1);
}

// ---- Touch/Swipe Navigation ----
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', e => {
  touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

document.addEventListener('touchend', e => {
  touchEndY = e.changedTouches[0].screenY;
  handleSwipe();
}, { passive: true });

function handleSwipe() {
  const diff = touchStartY - touchEndY;
  if (Math.abs(diff) > 60) {
    if (diff > 0) {
      // Swipe up - next chapter (unless in interactive chapters)
      if (![3, 4, 6].includes(currentChapter)) {
        nextChapter();
      }
    } else {
      // Swipe down - previous chapter
      if (currentChapter > 1) goToChapter(currentChapter - 1);
    }
  }
}

// ---- Nav Dots ----
navDots.forEach(dot => {
  dot.addEventListener('click', () => {
    goToChapter(parseInt(dot.dataset.chapter));
  });
});

// ============================================
// CHAPTER 1: INVITATION
// ============================================
const envelope = document.getElementById('envelope');
const waxSeal = document.getElementById('wax-seal');

waxSeal.addEventListener('click', (e) => {
  e.stopPropagation();
  waxSeal.classList.add('broken');

  // Create burst particles
  for (let i = 0; i < 12; i++) {
    const particle = document.createElement('div');
    particle.className = 'seal-particle';
    const angle = (Math.PI * 2 * i) / 12;
    const dist = 60 + Math.random() * 40;
    particle.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    particle.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    particle.style.left = '50%';
    particle.style.top = '50%';
    waxSeal.appendChild(particle);
  }

  // Open envelope and transition
  setTimeout(() => {
    envelope.classList.add('open');
  }, 300);

  setTimeout(() => {
    // Flash transition
    const flash = document.createElement('div');
    flash.className = 'flash-transition active';
    document.body.appendChild(flash);

    setTimeout(() => {
      goToChapter(2);
      // Open palace gates after entering
      setTimeout(() => {
        document.getElementById('gate-left').classList.add('open');
        document.getElementById('gate-right').classList.add('open');
        document.getElementById('enter-hint').textContent = 'Entering...';
        setTimeout(() => {
          goToChapter(3);
        }, 2500);
      }, 2000);
    }, 800);

    setTimeout(() => flash.remove(), 1500);
  }, 800);
});

// ============================================
// CHAPTER 2: PALACE
// ============================================
document.getElementById('enter-hint').addEventListener('click', () => {
  document.getElementById('gate-left').classList.add('open');
  document.getElementById('gate-right').classList.add('open');
  setTimeout(() => goToChapter(3), 2500);
});

// ============================================
// CHAPTER 3: HALL OF ROSES
// ============================================
const roseWishes = [
  "May your smile shine brighter than a thousand stars...",
  "Wishing you a year filled with love, laughter and magical moments...",
  "You deserve all the happiness this world can offer...",
  "May every dream you hold close come true...",
  "Your presence makes the world a more beautiful place...",
  "May this year be your most wonderful adventure yet...",
  "You are loved more than words can ever express...",
  "May joy follow you wherever you go...",
  "Your kindness lights up every room you enter...",
  "Wishing you endless reasons to smile today and always...",
  "May your heart always know how truly special you are...",
  "Here's to another year of beautiful memories together...",
];

let rosesCreated = false;

function initRoseGarden() {
  if (rosesCreated) return;
  rosesCreated = true;

  const garden = document.getElementById('rose-garden');
  const roseEmojis = ['🌹', '❤️', '✨', '🌸', '💫', '💛'];

  for (let i = 0; i < 20; i++) {
    const rose = document.createElement('div');
    rose.className = 'rose-item';
    rose.textContent = roseEmojis[Math.floor(Math.random() * roseEmojis.length)];
    rose.style.left = `${Math.random() * 90 + 5}%`;
    rose.style.top = `${Math.random() * 80 + 10}%`;
    rose.style.setProperty('--float-duration', `${3 + Math.random() * 4}s`);
    rose.style.setProperty('--float-delay', `${Math.random() * 3}s`);
    rose.style.setProperty('--rot', `${Math.random() * 30 - 15}deg`);
    rose.style.fontSize = `${20 + Math.random() * 20}px`;
    rose.style.animationDelay = `${Math.random() * 4}s`;

    rose.addEventListener('click', (e) => {
      e.stopPropagation();
      if (rose.classList.contains('blooming')) return;

      rose.classList.add('blooming');

      // Show wish
      const wishDisplay = document.getElementById('wish-display');
      const wishText = document.getElementById('wish-text');
      wishText.textContent = roseWishes[Math.floor(Math.random() * roseWishes.length)];
      wishDisplay.classList.add('show');

      // Sparkles
      for (let s = 0; s < 8; s++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = rose.style.left;
        sparkle.style.top = rose.style.top;
        sparkle.style.marginLeft = `${Math.random() * 40 - 20}px`;
        sparkle.style.marginTop = `${Math.random() * 40 - 20}px`;
        garden.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1000);
      }

      setTimeout(() => {
        wishDisplay.classList.remove('show');
        rose.style.display = 'none';
      }, 3000);
    });

    garden.appendChild(rose);
  }
}

// Tap anywhere to proceed after roses
let roseTapCount = 0;
document.getElementById('chapter-3').addEventListener('click', (e) => {
  if (e.target.closest('.rose-item') || e.target.closest('.wish-display')) return;
  roseTapCount++;
  if (roseTapCount >= 2) {
    goToChapter(4);
  }
});

// ============================================
// CHAPTER 4: HALL OF MIRRORS
// ============================================
let mirrorsInitialized = false;

function initMirrors() {
  if (mirrorsInitialized) return;
  mirrorsInitialized = true;

  document.querySelectorAll('.mirror-card').forEach(card => {
    card.addEventListener('click', () => {
      if (card.classList.contains('revealed')) return;
      card.classList.add('revealed');

      // Sparkle effect
      const rect = card.getBoundingClientRect();
      for (let i = 0; i < 12; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = `${rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width}px`;
        sparkle.style.top = `${rect.top + rect.height / 2 + (Math.random() - 0.5) * rect.height}px`;
        sparkle.style.position = 'fixed';
        sparkle.style.zIndex = '1000';
        document.body.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1000);
      }
    });
  });
}

// Tap to proceed after mirrors
let mirrorTapCount = 0;
document.getElementById('chapter-4').addEventListener('click', (e) => {
  if (e.target.closest('.mirror-card')) return;
  mirrorTapCount++;
  if (mirrorTapCount >= 2) {
    goToChapter(5);
  }
});

// ============================================
// CHAPTER 5: ROYAL CELEBRATION
// ============================================
let celebrationInitialized = false;

function initCelebration() {
  if (celebrationInitialized) return;
  celebrationInitialized = true;

  // Animate number counting
  const numberEl = document.getElementById('golden-number');
  let count = 0;
  const target = 19;
  const countInterval = setInterval(() => {
    if (count >= target) {
      clearInterval(countInterval);
      numberEl.textContent = target;
      return;
    }
    count++;
    numberEl.textContent = count;
  }, 100);

  // Launch fireworks
  setTimeout(() => {
    launchFireworks();
  }, 500);

  // Confetti
  createConfetti();

  // Auto proceed
  setTimeout(() => {
    goToChapter(6);
  }, 8000);
}

function createConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#D4AF37', '#FFD700', '#DC143C', '#FF69B4', '#FFF8DC', '#FF8C00'];

  for (let i = 0; i < 60; i++) {
    setTimeout(() => {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.setProperty('--drift', `${Math.random() * 100 - 50}px`);
      piece.style.animationDuration = `${2 + Math.random() * 3}s`;
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      piece.style.width = `${6 + Math.random() * 8}px`;
      piece.style.height = `${6 + Math.random() * 8}px`;
      container.appendChild(piece);

      setTimeout(() => piece.remove(), 5000);
    }, i * 80);
  }
}

// ============================================
// CHAPTER 6: SECRET CHAMBER / LETTER
// ============================================
const letterLines = [
  "To the one who makes every moment magical,",
  "On this special day, I just want you to know...",
  "You're my best friend, my greatest blessing,",
  "And the most beautiful soul I've ever known.",
  "From the first day we met,",
  "To every moment since,",
  "You've filled my life with colors",
  "I never knew existed.",
  "May this year bring you endless joy,",
  "Unforgettable memories, and all the love you deserve.",
  "You are my sunshine on cloudy days,",
  "And my starlight in the darkest nights.",
];

let letterInitialized = false;
let letterOpened = false;

function initLetter() {
  if (letterInitialized) return;
  letterInitialized = true;

  const envelope = document.getElementById('letter-envelope');
  const paper = document.getElementById('letter-paper');

  envelope.addEventListener('click', () => {
    if (letterOpened) return;
    letterOpened = true;

    envelope.classList.add('open');

    setTimeout(() => {
      envelope.style.display = 'none';
      paper.classList.add('show');
      typeLetter();
    }, 800);
  });
}

function typeLetter() {
  const lineEls = document.querySelectorAll('.letter-line');
  let lineIndex = 0;
  let charIndex = 0;

  function typeNextChar() {
    if (lineIndex >= letterLines.length) return;

    const line = letterLines[lineIndex];
    const el = lineEls[lineIndex];

    if (!el.classList.contains('typing')) {
      el.classList.add('typing');
    }

    if (charIndex <= line.length) {
      el.textContent = line.substring(0, charIndex);
      charIndex++;
      setTimeout(typeNextChar, 45 + Math.random() * 30);
    } else {
      el.classList.remove('typing');
      charIndex = 0;
      lineIndex++;
      setTimeout(typeNextChar, 300);
    }
  }

  setTimeout(typeNextChar, 500);

  // Auto proceed after letter finishes
  const totalTime = letterLines.reduce((sum, line) => sum + line.length * 70 + 400, 0);
  setTimeout(() => {
    goToChapter(7);
  }, totalTime + 2000);
}

// ============================================
// CHAPTER 7: DANCE OF STARS
// ============================================
let starfieldInitialized = false;

function initStarfield() {
  if (starfieldInitialized) return;
  starfieldInitialized = true;

  const starfield = document.getElementById('starfield');

  // Create stars
  for (let i = 0; i < 150; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 70}%`;
    star.style.setProperty('--twinkle-duration', `${2 + Math.random() * 3}s`);
    star.style.setProperty('--twinkle-delay', `${Math.random() * 3}s`);
    star.style.setProperty('--min-opacity', `${0.2 + Math.random() * 0.3}`);
    star.style.width = `${1 + Math.random() * 2}px`;
    star.style.height = star.style.width;
    starfield.appendChild(star);
  }

  // Launch lanterns
  const lanternContainer = document.getElementById('lanterns-container');
  let lanternCount = 0;
  const lanternInterval = setInterval(() => {
    if (currentChapter !== 7) {
      clearInterval(lanternInterval);
      return;
    }
    if (lanternCount > 20) return;

    const lantern = document.createElement('div');
    lantern.className = 'lantern';
    lantern.style.left = `${Math.random() * 80 + 10}%`;
    lantern.style.bottom = '0';
    lantern.style.setProperty('--rise-duration', `${8 + Math.random() * 6}s`);
    lanternContainer.appendChild(lantern);

    setTimeout(() => lantern.remove(), 15000);
    lanternCount++;
  }, 800);

  // Auto proceed
  setTimeout(() => {
    goToChapter(8);
  }, 10000);
}

// ============================================
// CHAPTER 8: ROYAL GARDEN
// ============================================
let gardenInitialized = false;

function initGarden() {
  if (gardenInitialized) return;
  gardenInitialized = true;

  const container = document.getElementById('fireflies-container');

  for (let i = 0; i < 25; i++) {
    const firefly = document.createElement('div');
    firefly.className = 'firefly';
    firefly.style.left = `${Math.random() * 100}%`;
    firefly.style.top = `${Math.random() * 100}%`;
    firefly.style.setProperty('--move-duration', `${5 + Math.random() * 8}s`);
    firefly.style.animationDelay = `${Math.random() * 5}s`;
    container.appendChild(firefly);
  }

  // Auto proceed
  setTimeout(() => {
    goToChapter(9);
  }, 10000);
}

// ============================================
// CHAPTER 9: THE CORONATION
// ============================================
let coronationInitialized = false;

function initCoronation() {
  if (coronationInitialized) return;
  coronationInitialized = true;

  // Petal rain
  const petalContainer = document.getElementById('petal-rain');
  let petalCount = 0;
  const petalInterval = setInterval(() => {
    if (currentChapter !== 9) {
      clearInterval(petalInterval);
      return;
    }
    if (petalCount > 80) return;

    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.style.left = `${Math.random() * 100}%`;
    petal.innerHTML = '🌹';
    petal.style.fontSize = `${12 + Math.random() * 16}px`;
    petal.style.animationDuration = `${4 + Math.random() * 4}s`;
    petalContainer.appendChild(petal);

    setTimeout(() => petal.remove(), 8000);
    petalCount++;
  }, 150);

  // Auto proceed to post credits
  setTimeout(() => {
    goToChapter(10);
  }, 12000);
}

// ============================================
// POST CREDITS
// ============================================
let postCreditsInitialized = false;

function initPostCredits() {
  if (postCreditsInitialized) return;
  postCreditsInitialized = true;

  // Gentle fade out music
  const fadeInterval = setInterval(() => {
    if (bgMusic.volume > 0.05) {
      bgMusic.volume -= 0.02;
    } else {
      bgMusic.pause();
      clearInterval(fadeInterval);
    }
  }, 200);
}

// ============================================
// FLOATING GOLD PARTICLES (CSS-based)
// ============================================
function createFloatingParticles() {
  const container = document.body;
  for (let i = 0; i < 15; i++) {
    const particle = document.createElement('div');
    particle.className = 'floating-particle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${8 + Math.random() * 12}s`;
    particle.style.animationDelay = `${Math.random() * 10}s`;
    particle.style.setProperty('--drift', `${Math.random() * 60 - 30}px`);
    particle.style.width = `${2 + Math.random() * 3}px`;
    particle.style.height = particle.style.width;
    container.appendChild(particle);
  }
}

// ============================================
// SPARKLE BURST HELPER
// ============================================
function createSparkleBurst(x, y, count = 10) {
  for (let i = 0; i < count; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    sparkle.style.position = 'fixed';
    sparkle.style.zIndex = '5000';
    const angle = (Math.PI * 2 * i) / count;
    const dist = 30 + Math.random() * 50;
    sparkle.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    sparkle.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 1000);
  }
}

// ============================================
// INITIALIZATION
// ============================================
function init() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  initParticles();
  updateParticles();
  createFloatingParticles();

  // Set chapter 1 as active
  goToChapter(1);
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
