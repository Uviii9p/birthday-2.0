/* ========================================
   🎂 BIRTHDAY WEBSITE – SCRIPT
   Interactive Birthday Experience for Twinkle
   ======================================== */

(function () {
  "use strict";

  // ── STATE ──
  let currentScreen = 0;
  const totalScreens = 11;
  let sujalAnimated = false;
  const screens = document.querySelectorAll(".screen");
  const navDots = document.querySelectorAll(".nav-dot");
  const nextBtn = document.getElementById("next-btn");
  let isTransitioning = false;
  let musicStarted = false;
  let messageTyped = false;
  let candlesBlown = false;
  let reasonsShown = false;
  let galleryInit = false;

  // ── FLOATING HEARTS ──
  function spawnFloatingHearts(containerId, count = 12) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const hearts = ["💕", "💗", "💖", "💓", "🩷", "🤍", "♡", "❤️"];
    for (let i = 0; i < count; i++) {
      const heart = document.createElement("span");
      heart.className = "float-heart";
      heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      heart.style.left = Math.random() * 100 + "%";
      heart.style.fontSize = (10 + Math.random() * 14) + "px";
      heart.style.animationDuration = (6 + Math.random() * 8) + "s";
      heart.style.animationDelay = (Math.random() * 8) + "s";
      container.appendChild(heart);
    }
  }
  // Spawn hearts for all containers
  ["welcome-hearts", "envelope-hearts", "card-hearts", "gallery-hearts",
   "reasons-hearts", "final-hearts", "ending-hearts", "sujal-hearts"].forEach(id => {
    spawnFloatingHearts(id, 15);
  });

  // ── HEART CURSOR TRAIL ──
  const cursorTrail = document.getElementById("cursor-trail");
  let trailThrottle = 0;
  function addTrailHeart(x, y) {
    const now = Date.now();
    if (now - trailThrottle < 80) return;
    trailThrottle = now;
    const h = document.createElement("span");
    h.className = "trail-heart";
    const hearts = ["💕", "💗", "♡", "❤️", "✨"];
    h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    h.style.left = x + "px";
    h.style.top = y + "px";
    h.style.fontSize = (10 + Math.random() * 10) + "px";
    cursorTrail.appendChild(h);
    setTimeout(() => h.remove(), 1000);
  }
  document.addEventListener("mousemove", (e) => addTrailHeart(e.clientX, e.clientY));
  document.addEventListener("touchmove", (e) => {
    const t = e.touches[0];
    addTrailHeart(t.clientX, t.clientY);
  }, { passive: true });

  // ── WELCOME CANVAS (sparkles) ──
  function initWelcomeCanvas() {
    const canvas = document.getElementById("welcome-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const sparkles = [];
    for (let i = 0; i < 50; i++) {
      sparkles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 1,
        speed: Math.random() * 0.5 + 0.2,
        opacity: Math.random(),
        dir: Math.random() > 0.5 ? 1 : -1
      });
    }
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparkles.forEach(s => {
        s.opacity += s.speed * 0.02 * s.dir;
        if (s.opacity >= 1) s.dir = -1;
        if (s.opacity <= 0) { s.dir = 1; s.x = Math.random() * canvas.width; s.y = Math.random() * canvas.height; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 200, 220, ${s.opacity * 0.6})`;
        ctx.fill();
        // cross sparkle
        ctx.strokeStyle = `rgba(255, 180, 200, ${s.opacity * 0.3})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(s.x - s.size * 2, s.y);
        ctx.lineTo(s.x + s.size * 2, s.y);
        ctx.moveTo(s.x, s.y - s.size * 2);
        ctx.lineTo(s.x, s.y + s.size * 2);
        ctx.stroke();
      });
      requestAnimationFrame(animate);
    }
    animate();
    window.addEventListener("resize", () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }
  initWelcomeCanvas();

  // ── SCREEN NAVIGATION ──
  function goToScreen(index, direction) {
    if (isTransitioning || index === currentScreen || index < 0 || index >= totalScreens) return;
    isTransitioning = true;

    const oldScreen = screens[currentScreen];
    const newScreen = screens[index];

    // Hide old
    oldScreen.classList.remove("active");

    // Show new
    setTimeout(() => {
      newScreen.classList.add("active");
      currentScreen = index;
      updateNavDots();
      updateNextBtn();
      triggerScreenEffects(index);
      setTimeout(() => { isTransitioning = false; }, 500);
    }, 400);
  }

  function updateNavDots() {
    navDots.forEach((dot, i) => {
      dot.classList.toggle("active", i === currentScreen);
    });
  }

  function updateNextBtn() {
    if (currentScreen === 0) {
      nextBtn.classList.add("hidden");
    } else if (currentScreen === totalScreens - 1) {
      nextBtn.classList.add("hidden");
    } else {
      nextBtn.classList.remove("hidden");
    }
  }

  // Nav dots click
  navDots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      if (currentScreen === 0 && i !== 0) return; // must tap welcome first
      goToScreen(i);
    });
  });

  // Next button
  nextBtn.addEventListener("click", () => {
    goToScreen(currentScreen + 1);
  });

  // Show nav dots after welcome
  function showNavDots() {
    document.getElementById("nav-dots").classList.add("visible");
  }

  // ── SCREEN 1: WELCOME TAP ──
  document.getElementById("screen-welcome").addEventListener("click", () => {
    if (currentScreen !== 0) return;
    startMusic();
    goToScreen(1);
    showNavDots();
  });

  // ── MUSIC ──
  const bgMusic = document.getElementById("bg-music");
  const musicPlayer = document.getElementById("music-player");
  const musicBtn = document.getElementById("music-btn");

  function startMusic() {
    if (musicStarted) return;
    musicStarted = true;
    musicPlayer.classList.remove("hidden");
    bgMusic.volume = 0.3;
    bgMusic.play().catch(() => {});
    musicBtn.classList.add("playing");
  }

  musicBtn.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play();
      musicBtn.classList.add("playing");
    } else {
      bgMusic.pause();
      musicBtn.classList.remove("playing");
    }
  });

  // ── SCREEN 2: ENVELOPE ──
  const envelopeWrapper = document.getElementById("envelope-wrapper");
  let envelopeOpened = false;

  envelopeWrapper.addEventListener("click", () => {
    if (envelopeOpened) return;
    envelopeOpened = true;

    // Hide hint
    document.getElementById("envelope-hint").style.opacity = "0";

    // Open envelope
    envelopeWrapper.classList.add("opened");

    // Confetti
    setTimeout(() => {
      fireConfetti();
    }, 800);

    // Auto-advance after animation
    setTimeout(() => {
      goToScreen(2);
    }, 2200);
  });

  // ── SCREEN 3: BIRTHDAY CARD ──
  // Card animates via CSS. Trigger GSAP when entering.
  function animateCard() {
    const card = document.getElementById("birthday-card");
    if (!card) return;
    gsap.fromTo(card, 
      { y: 100, opacity: 0, scale: 0.8 },
      { y: 0, opacity: 1, scale: 1, duration: 1, ease: "back.out(1.7)" }
    );
  }

  // ── SCREEN 4: TYPING ANIMATION ──
  const personalMessage = "Every moment with you has made my life brighter. Today is all about celebrating the amazing person you are. You deserve every single bit of happiness this world has to offer. Happy Birthday, Twinkle! 🎂✨";

  function typeMessage() {
    if (messageTyped) return;
    messageTyped = true;
    const container = document.getElementById("message-text");
    container.innerHTML = '<span class="cursor"></span>';
    let i = 0;
    const cursor = container.querySelector(".cursor");

    function typeChar() {
      if (i < personalMessage.length) {
        const char = personalMessage[i];
        const span = document.createTextNode(char);
        container.insertBefore(span, cursor);
        i++;
        const delay = char === "." || char === "!" || char === "?" ? 200 : (30 + Math.random() * 40);
        setTimeout(typeChar, delay);
      } else {
        // Remove cursor, show signature
        setTimeout(() => {
          cursor.remove();
          document.querySelector(".message-signature").classList.add("visible");
        }, 500);
      }
    }
    setTimeout(typeChar, 600);
  }

  // ── SCREEN 5: GALLERY ──
  function initGallery() {
    if (galleryInit) return;
    galleryInit = true;

    const track = document.getElementById("gallery-track");
    const cards = track.querySelectorAll(".polaroid-card");
    const dotsContainer = document.getElementById("gallery-dots");
    let currentSlide = 0;
    let startX = 0;
    let isDragging = false;

    // Create dots
    dotsContainer.innerHTML = "";
    cards.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "gallery-dot" + (i === 0 ? " active" : "");
      dot.addEventListener("click", () => goToSlide(i));
      dotsContainer.appendChild(dot);
    });

    function goToSlide(i) {
      currentSlide = Math.max(0, Math.min(i, cards.length - 1));
      const cardWidth = cards[0].offsetWidth + 20; // gap
      const offset = -(currentSlide * cardWidth);
      track.style.transform = `translateX(${offset}px)`;
      dotsContainer.querySelectorAll(".gallery-dot").forEach((d, idx) => {
        d.classList.toggle("active", idx === currentSlide);
      });
    }

    // Touch/drag
    track.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; isDragging = true; }, { passive: true });
    track.addEventListener("mousedown", (e) => { startX = e.clientX; isDragging = true; });
    track.addEventListener("touchend", (e) => {
      if (!isDragging) return;
      isDragging = false;
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goToSlide(currentSlide + (diff > 0 ? 1 : -1));
    });
    track.addEventListener("mouseup", (e) => {
      if (!isDragging) return;
      isDragging = false;
      const diff = startX - e.clientX;
      if (Math.abs(diff) > 50) goToSlide(currentSlide + (diff > 0 ? 1 : -1));
    });
    track.addEventListener("mouseleave", () => { isDragging = false; });

    // Heart buttons
    track.querySelectorAll(".heart-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const liked = btn.textContent === "❤️";
        btn.textContent = liked ? "🤍" : "❤️";
        btn.classList.add("liked");
        setTimeout(() => btn.classList.remove("liked"), 400);
      });
    });
  }

  // ── SCREEN 6: LOVE LETTER REVEAL ──
  function revealLetterLines() {
    const lines = document.querySelectorAll(".reveal-line");
    lines.forEach((line, i) => {
      setTimeout(() => {
        line.classList.add("visible");
      }, i * 400 + 300);
    });
  }

  // ── SCREEN 7: REASONS ──
  function showReasons() {
    if (reasonsShown) return;
    reasonsShown = true;
    const cards = document.querySelectorAll(".reason-card");
    cards.forEach((card, i) => {
      setTimeout(() => {
        card.classList.add("visible");
      }, i * 250 + 200);
    });
  }

  // ── SCREEN 8: CAKE & CANDLES ──
  const blowBtn = document.getElementById("blow-btn");

  function handleCandleBlow(e) {
    if (e) {
      e.preventDefault();
    }
    if (candlesBlown) return;
    candlesBlown = true;

    // Blow candles
    const flames = document.querySelectorAll(".flame");
    flames.forEach((f, i) => {
      setTimeout(() => f.classList.add("blown"), i * 150);
    });

    // Hide button, show message
    setTimeout(() => {
      blowBtn.classList.add("hidden");
      document.getElementById("blown-msg").classList.remove("hidden");
    }, 800);

    // Confetti + fireworks
    setTimeout(() => {
      const fwCanvas = document.getElementById("fireworks-canvas");
      if (fwCanvas) fwCanvas.classList.add("active");
      fireConfetti();
      fireFireworks();
    }, 1000);
  }

  blowBtn.addEventListener("click", handleCandleBlow);
  blowBtn.addEventListener("touchstart", handleCandleBlow, { passive: false });

  // ── SCREEN 9: GOLDEN PARTICLES ──
  function initGoldenCanvas() {
    const canvas = document.getElementById("golden-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 0.5,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: -(Math.random() * 0.5 + 0.1),
        opacity: Math.random(),
        color: Math.random() > 0.5 ? [245, 213, 160] : [255, 214, 231]
      });
    }
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.opacity += (Math.random() - 0.5) * 0.03;
        p.opacity = Math.max(0.1, Math.min(1, p.opacity));
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color.join(",")}, ${p.opacity * 0.7})`;
        ctx.fill();
        // glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color.join(",")}, ${p.opacity * 0.1})`;
        ctx.fill();
      });
      requestAnimationFrame(animate);
    }
    animate();
    window.addEventListener("resize", () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }

  // ── SCREEN 10: RESTART ──
  function resetAll() {
    // Reset states
    envelopeOpened = false;
    messageTyped = false;
    candlesBlown = false;
    reasonsShown = false;
    galleryInit = false;
    sujalAnimated = false;

    // Reset envelope
    envelopeWrapper.classList.remove("opened");
    document.getElementById("envelope-hint").style.opacity = "1";

    // Reset flames
    document.querySelectorAll(".flame").forEach(f => f.classList.remove("blown"));

    // Reset blow button and canvas
    blowBtn.classList.remove("hidden");
    document.getElementById("blown-msg").classList.add("hidden");
    const fwCanvas = document.getElementById("fireworks-canvas");
    if (fwCanvas) fwCanvas.classList.remove("active");

    // Reset reasons
    document.querySelectorAll(".reason-card").forEach(c => c.classList.remove("visible"));

    // Reset letter
    document.querySelectorAll(".reveal-line").forEach(l => l.classList.remove("visible"));

    // Reset message
    document.getElementById("message-text").innerHTML = "";
    document.querySelector(".message-signature").classList.remove("visible");

    // Reset Sujal screen
    document.querySelector(".heartbeat-container").classList.remove("visible");
    document.querySelector(".heartbeat-line").classList.remove("animate");
    document.getElementById("infinity-wrap").classList.remove("visible");
    document.querySelector(".infinity-path").classList.remove("animate");
    document.getElementById("sujal-card").classList.remove("visible");

    // Go to welcome
    goToScreen(0);
    document.getElementById("nav-dots").classList.remove("visible");
  }

  document.getElementById("restart-btn").addEventListener("click", resetAll);
  document.getElementById("restart-btn-2").addEventListener("click", resetAll);

  // ── SCREEN 11: BY YOUR SUJAL ──
  function initSujalCanvas() {
    const canvas = document.getElementById("sujal-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const stars = [];
    for (let i = 0; i < 120; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.3,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random(),
        opacityDir: Math.random() > 0.5 ? 1 : -1,
        color: [
          [255, 182, 193], // pink
          [221, 160, 221], // plum
          [200, 162, 232], // lavender
          [255, 214, 231], // soft pink
          [245, 213, 160]  // gold
        ][Math.floor(Math.random() * 5)]
      });
    }
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.x += s.speedX;
        s.y += s.speedY;
        s.opacity += s.opacityDir * 0.008;
        if (s.opacity >= 1) s.opacityDir = -1;
        if (s.opacity <= 0.1) { s.opacityDir = 1; }
        if (s.x < 0) s.x = canvas.width;
        if (s.x > canvas.width) s.x = 0;
        if (s.y < 0) s.y = canvas.height;
        if (s.y > canvas.height) s.y = 0;
        // Star dot
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color.join(',')}, ${s.opacity * 0.8})`;
        ctx.fill();
        // Glow
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color.join(',')}, ${s.opacity * 0.06})`;
        ctx.fill();
      });
      requestAnimationFrame(animate);
    }
    animate();
    window.addEventListener("resize", () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }

  function animateSujalScreen() {
    if (sujalAnimated) return;
    sujalAnimated = true;

    initSujalCanvas();

    // Stagger reveals
    const heartbeatContainer = document.querySelector(".heartbeat-container");
    const heartbeatLine = document.querySelector(".heartbeat-line");
    const infinityWrap = document.getElementById("infinity-wrap");
    const infinityPath = document.querySelector(".infinity-path");
    const sujalCard = document.getElementById("sujal-card");

    // Step 1: Heartbeat draws
    setTimeout(() => {
      heartbeatContainer.classList.add("visible");
      heartbeatLine.classList.add("animate");
    }, 300);

    // Step 2: Infinity draws
    setTimeout(() => {
      infinityWrap.classList.add("visible");
      infinityPath.classList.add("animate");
    }, 1200);

    // Step 3: Signature card
    setTimeout(() => {
      sujalCard.classList.add("visible");
    }, 2000);

    // Step 4: Final confetti burst
    setTimeout(() => {
      fireConfetti();
    }, 2700);
  }

  // ── TRIGGER SCREEN EFFECTS ──
  function triggerScreenEffects(index) {
    switch (index) {
      case 2: animateCard(); break;
      case 3: typeMessage(); break;
      case 4: initGallery(); break;
      case 5: revealLetterLines(); break;
      case 6: showReasons(); break;
      case 8: initGoldenCanvas(); break;
      case 10: animateSujalScreen(); break;
    }
  }

  // ── CONFETTI ──
  function fireConfetti() {
    if (typeof confetti === "undefined") return;
    const duration = 2000;
    const end = Date.now() + duration;
    const colors = ["#FFD6E7", "#FF8FAB", "#E8D5F5", "#C8A2E8", "#F5D5A0", "#FFFFFF"];
    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors: colors
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors: colors
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  // ── FIREWORKS (canvas confetti bursts) ──
  function fireFireworks() {
    if (typeof confetti === "undefined") return;
    const colors = ["#FFD6E7", "#FF8FAB", "#E8D5F5", "#F5D5A0", "#FFB6C1", "#DDA0DD"];

    function burst() {
      confetti({
        particleCount: 60,
        spread: 100,
        origin: { x: Math.random(), y: Math.random() * 0.5 },
        colors: colors,
        startVelocity: 30,
        gravity: 0.8,
        ticks: 100,
        shapes: ["circle", "star"]
      });
    }

    // Multiple bursts
    burst();
    setTimeout(burst, 500);
    setTimeout(burst, 1000);
    setTimeout(burst, 1600);
    setTimeout(burst, 2200);
  }

  // ── KEYBOARD NAV ──
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      if (currentScreen === 0) return;
      goToScreen(currentScreen + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      goToScreen(currentScreen - 1);
    }
  });

  // ── TOUCH SWIPE (vertical) ──
  let touchStartY = 0;
  let touchStartX = 0;
  document.addEventListener("touchstart", (e) => {
    // Don't interfere with gallery swipe on screen 4
    if (currentScreen === 4) return;
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  document.addEventListener("touchend", (e) => {
    if (currentScreen === 0 || currentScreen === 4) return;
    const diffY = touchStartY - e.changedTouches[0].clientY;
    const diffX = touchStartX - e.changedTouches[0].clientX;
    // Prefer vertical swipe
    if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > 60) {
      if (diffY > 0) goToScreen(currentScreen + 1);
      else goToScreen(currentScreen - 1);
    }
  });

  // ── MOUSE WHEEL ──
  let wheelDebounce = 0;
  document.addEventListener("wheel", (e) => {
    if (currentScreen === 0) return;
    const now = Date.now();
    if (now - wheelDebounce < 1200) return;
    wheelDebounce = now;
    if (e.deltaY > 0) goToScreen(currentScreen + 1);
    else goToScreen(currentScreen - 1);
  }, { passive: true });

  // ── PREVENT DEFAULT SCROLLING ──
  document.addEventListener("touchmove", (e) => {
    // Allow scroll on letter screen
    if (currentScreen === 5) return;
    e.preventDefault();
  }, { passive: false });

})();
