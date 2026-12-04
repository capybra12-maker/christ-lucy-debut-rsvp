(function () {
  const canvas = document.getElementById('cinderella-snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode = prefersReduced ? 'gentle' : 'on'; // 'on' | 'gentle' | 'off'

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Subtle interactive breeze pointer state
  const pointer = { x: -9999, y: -9999, vx: 0, lastX: null };

  function createCrystalSprite(variant) {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;

    g.translate(half, half);

    // Soft ice-blue outer aura
    const aura = g.createRadialGradient(0, 0, 2, 0, 0, half - 2);
    aura.addColorStop(0, 'rgba(225, 248, 255, 0.9)');
    aura.addColorStop(0.35, 'rgba(130, 218, 255, 0.35)');
    aura.addColorStop(1, 'rgba(91, 200, 255, 0)');
    g.fillStyle = aura;
    g.beginPath();
    g.arc(0, 0, half - 2, 0, Math.PI * 2);
    g.fill();

    // Crisp 6-pointed Cinderella crystal filigree
    g.strokeStyle = 'rgba(245, 252, 255, 0.96)';
    g.lineCap = 'round';

    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((Math.PI / 3) * i);

      g.lineWidth = variant === 2 ? 1.5 : 1.75;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -21);
      g.stroke();

      // Inner crystal chevron
      g.lineWidth = 1.25;
      g.beginPath();
      g.moveTo(-4.5, -10);
      g.lineTo(0, -6.2);
      g.lineTo(4.5, -10);
      g.stroke();

      // Outer crystal chevron
      g.beginPath();
      g.moveTo(-5.5, -16.5);
      g.lineTo(0, -12.5);
      g.lineTo(5.5, -16.5);
      g.stroke();

      if (variant === 1) {
        // Delicate diamond tips
        g.fillStyle = 'rgba(225, 248, 255, 0.95)';
        g.beginPath();
        g.arc(0, -21.5, 1.5, 0, Math.PI * 2);
        g.fill();
      }

      g.restore();
    }

    // Center jewel dot
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(0, 0, 2.2, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  function createBokehSprite() {
    const size = 48;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;

    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.28, 'rgba(182, 238, 255, 0.58)');
    grad.addColorStop(0.65, 'rgba(98, 198, 255, 0.16)');
    grad.addColorStop(1, 'rgba(98, 198, 255, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(half, half, half, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  function createStarSprite() {
    const size = 36;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;

    const glow = g.createRadialGradient(half, half, 0, half, half, half);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(0.35, 'rgba(165, 232, 255, 0.35)');
    glow.addColorStop(1, 'rgba(165, 232, 255, 0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(half, half, half, 0, Math.PI * 2);
    g.fill();

    // 4-point Cinderella sparkle star
    g.fillStyle = 'rgba(255, 255, 255, 0.96)';
    g.beginPath();
    g.moveTo(half, 4);
    g.quadraticCurveTo(half + 1.4, half - 1.4, size - 4, half);
    g.quadraticCurveTo(half + 1.4, half + 1.4, half, size - 4);
    g.quadraticCurveTo(half - 1.4, half + 1.4, 4, half);
    g.quadraticCurveTo(half - 1.4, half - 1.4, half, 4);
    g.closePath();
    g.fill();

    return c;
  }

  const crystalSprites = [createCrystalSprite(0), createCrystalSprite(1), createCrystalSprite(2)];
  const bokehSprite = createBokehSprite();
  const starSprite = createStarSprite();

  let flakes = [];
  let stars = [];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function spawnFlake(randomY) {
    const depth = Math.random(); // 0 = far, 1 = close
    const isCrystal = depth > 0.34 && Math.random() < 0.62;
    const size = isCrystal
      ? rand(12, 28) * (0.65 + depth * 0.6)
      : rand(6, 18) * (0.65 + depth * 0.75);

    return {
      x: rand(-40, width + 40),
      y: randomY ? rand(-40, height + 40) : rand(-60, -15),
      size,
      vy: rand(16, 44) * (0.55 + depth * 0.75),
      vxBase: rand(-6, 8),
      vxImpulse: 0,
      swayAmp: rand(10, 32) * (0.6 + depth * 0.5),
      swayFreq: rand(0.45, 1.15),
      phase: rand(0, Math.PI * 2),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.45, 0.45),
      alpha: isCrystal ? rand(0.42, 0.88) : rand(0.24, 0.66),
      twinkleSpeed: rand(0.8, 2.2),
      sprite: isCrystal ? crystalSprites[Math.floor(Math.random() * crystalSprites.length)] : bokehSprite
    };
  }

  function spawnStar() {
    return {
      x: rand(0, width),
      y: rand(0, height),
      size: rand(10, 24),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.9, 2.4),
      baseAlpha: rand(0.18, 0.62)
    };
  }

  function populate() {
    const areaFactor = Math.max(0.65, Math.min(1.6, (width * height) / (1280 * 800)));
    const densityScale = mode === 'gentle' ? 0.45 : 1;
    const flakeCount = Math.round(92 * areaFactor * densityScale);
    const starCount = Math.round(32 * areaFactor * densityScale);

    flakes = Array.from({ length: flakeCount }, () => spawnFlake(true));
    stars = Array.from({ length: starCount }, () => spawnStar());
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    populate();
  }

  let lastTs = performance.now();
  let elapsed = 0;

  function render(now) {
    const rawDt = (now - lastTs) / 1000;
    lastTs = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    elapsed += dt;

    ctx.clearRect(0, 0, width, height);

    if (mode !== 'off') {
      // Twinkling Cinderella diamond stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const pulse = 0.45 + 0.55 * Math.sin(elapsed * s.speed + s.phase);
        ctx.globalAlpha = s.baseAlpha * pulse;
        const drawSize = s.size * (0.85 + 0.2 * pulse);
        ctx.drawImage(starSprite, s.x - drawSize / 2, s.y - drawSize / 2, drawSize, drawSize);
      }

      // Smooth falling crystalline snowflakes & fairy dust
      const speedMult = mode === 'gentle' ? 0.55 : 1;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        // Gentle pointer breeze interaction
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 18000 && Math.abs(pointer.vx) > 0.2) {
          const factor = (1 - distSq / 18000) * 0.08;
          f.vxImpulse += pointer.vx * factor;
        }
        f.vxImpulse *= 0.94;

        const sway = Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp * dt;
        f.x += (f.vxBase * dt + sway + f.vxImpulse * dt) * speedMult;
        f.y += f.vy * dt * speedMult;
        f.angle += f.spin * dt * speedMult;

        if (f.y > height + 40) {
          flakes[i] = spawnFlake(false);
          continue;
        }
        if (f.x < -50) f.x = width + 45;
        if (f.x > width + 50) f.x = -45;

        const shimmer = 0.8 + 0.2 * Math.sin(elapsed * f.twinkleSpeed + f.phase);
        ctx.globalAlpha = f.alpha * shimmer;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    pointer.vx *= 0.86;
    requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    if (pointer.lastX !== null) {
      pointer.vx = Math.max(-90, Math.min(90, (e.clientX - pointer.lastX) * 2.2));
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.lastX = e.clientX;
  }, { passive: true });

  // Snow toggle button wiring
  const toggleBtn = document.getElementById('snow-toggle-btn');
  const toggleLabel = document.getElementById('snow-toggle-label');
  function syncToggleUI() {
    if (!toggleBtn || !toggleLabel) return;
    if (mode === 'on') {
      toggleLabel.textContent = 'Snow: On';
      toggleBtn.setAttribute('aria-pressed', 'true');
    } else if (mode === 'gentle') {
      toggleLabel.textContent = 'Snow: Gentle';
      toggleBtn.setAttribute('aria-pressed', 'true');
    } else {
      toggleLabel.textContent = 'Snow: Off';
      toggleBtn.setAttribute('aria-pressed', 'false');
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      mode = mode === 'on' ? 'gentle' : mode === 'gentle' ? 'off' : 'on';
      populate();
      syncToggleUI();
    });
  }

  resize();
  syncToggleUI();
  requestAnimationFrame(render);
})();
