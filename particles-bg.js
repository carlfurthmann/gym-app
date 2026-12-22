// Lightweight canvas particle system for background animation
(function () {
  let canvas = null;
  let ctx = null;
  let particles = [];
  let raf = 0;
  let alive = false;
  const COUNT = 55;

  function getThemeRgb() {
    const hex = getComputedStyle(document.documentElement).getPropertyValue('--gym-primary').trim();
    const m = hex.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    // fallback: probe via canvas
    const probe = document.createElement('canvas').getContext('2d');
    probe.fillStyle = hex || '#7C3AED';
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }

  function makeParticle(w, h) {
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.2 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      alpha: 0.08 + Math.random() * 0.28,
    };
  }

  function loop() {
    if (!alive || !canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const [r, g, b] = getThemeRgb();
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -p.r) p.x = w + p.r;
      if (p.x > w + p.r) p.x = -p.r;
      if (p.y < -p.r) p.y = h + p.r;
      if (p.y > h + p.r) p.y = -p.r;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.startParticlesBackground = function () {
    if (alive) return;
    canvas = document.getElementById('particlesBg');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    alive = true;
    canvas.classList.remove('hidden');
    resize();
    window.addEventListener('resize', resize, { passive: true });
    particles = Array.from({ length: COUNT }, () => makeParticle(canvas.width, canvas.height));
    loop();
  };

  window.stopParticlesBackground = function () {
    alive = false;
    cancelAnimationFrame(raf);
    if (canvas) canvas.classList.add('hidden');
    window.removeEventListener('resize', resize);
    canvas = null;
    ctx = null;
  };
})();
