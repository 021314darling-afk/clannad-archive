// CLANNAD 氛围粒子画布：日间飘落樱花 / 夜间升腾光玉
(function () {
  var canvas = document.getElementById('atmosphere-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var enabled = !reducedMotion;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var particles = [];
  var rafId = null;

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'sakura';
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticle(randomY, burstX, burstY) {
    var theme = getTheme();
    if (theme === 'orbs') {
      var orbColors = ['255, 224, 138', '132, 232, 255', '255, 245, 214'];
      return {
        kind: 'orb',
        x: burstX != null ? burstX : Math.random() * width,
        y: burstY != null ? burstY : (randomY ? Math.random() * height : height + 20 + Math.random() * 60),
        r: burstX != null ? (3 + Math.random() * 4) : (3 + Math.random() * 5.5),
        vy: -(0.32 + Math.random() * 0.55),
        vx: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.45,
        rgb: orbColors[Math.floor(Math.random() * orbColors.length)]
      };
    }

    var petalColors = ['#f9b9c8', '#f59eb4', '#fcd2dc', '#f28aa4'];
    return {
      kind: 'petal',
      x: burstX != null ? burstX : Math.random() * width,
      y: burstY != null ? burstY : (randomY ? Math.random() * height : -20 - Math.random() * 60),
      size: burstX != null ? (5 + Math.random() * 4) : (6 + Math.random() * 6),
      vy: 0.65 + Math.random() * 0.85,
      vx: 0.25 + Math.random() * 0.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.035,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.35,
      color: petalColors[Math.floor(Math.random() * petalColors.length)]
    };
  }

  function initParticles() {
    var targetCount = width < 640 ? 18 : 30;
    particles = [];
    for (var i = 0; i < targetCount; i++) {
      particles.push(createParticle(true));
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size * 0.5);
    ctx.bezierCurveTo(p.size * 0.55, -p.size * 0.45, p.size * 0.6, p.size * 0.35, 0, p.size * 0.55);
    ctx.bezierCurveTo(-p.size * 0.6, p.size * 0.35, -p.size * 0.55, -p.size * 0.45, 0, -p.size * 0.5);
    ctx.fill();
    ctx.restore();
  }

  function drawOrb(p) {
    var pulse = 0.78 + 0.22 * Math.sin(p.phase);
    var radius = p.r * pulse;
    var grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 3.2);
    grad.addColorStop(0, 'rgba(' + p.rgb + ', ' + Math.min(1, p.alpha + 0.25) + ')');
    grad.addColorStop(0.35, 'rgba(' + p.rgb + ', ' + (p.alpha * 0.48) + ')');
    grad.addColorStop(1, 'rgba(' + p.rgb + ', 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    if (!enabled) return;

    var theme = getTheme();
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if ((theme === 'orbs' && p.kind !== 'orb') || (theme !== 'orbs' && p.kind !== 'petal')) {
        particles[i] = createParticle(true);
        p = particles[i];
      }

      if (p.kind === 'orb') {
        p.phase += 0.03;
        p.x += p.vx + Math.sin(p.phase * 0.7) * 0.22;
        p.y += p.vy;
        drawOrb(p);
        if (p.y < -30) {
          particles[i] = createParticle(false);
        }
      } else {
        p.sway += 0.025;
        p.x += p.vx + Math.sin(p.sway) * 0.4;
        p.y += p.vy;
        p.angle += p.spin;
        drawPetal(p);
        if (p.y > height + 30 || p.x > width + 40) {
          particles[i] = createParticle(false);
        }
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (!enabled) {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  }

  resize();
  initParticles();
  start();

  window.addEventListener('resize', function () {
    resize();
    initParticles();
  });

  // 点击页面空白或卡片时轻微撒出 3 朵花瓣 / 3 颗小光玉
  document.addEventListener('pointerdown', function (e) {
    if (!enabled || particles.length > 48) return;
    for (var k = 0; k < 3; k++) {
      particles.push(createParticle(false, e.clientX + (Math.random() - 0.5) * 20, e.clientY + (Math.random() - 0.5) * 20));
    }
    while (particles.length > 42) {
      particles.shift();
    }
  });

  window.CLANNAD_PARTICLES = {
    setEnabled: function (flag) {
      enabled = Boolean(flag);
      start();
    },
    isEnabled: function () {
      return enabled;
    },
    refreshTheme: function () {
      initParticles();
    }
  };
})();
