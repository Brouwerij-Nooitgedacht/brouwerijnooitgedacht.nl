<script>
  import { onMount } from 'svelte';

  let {
    density = 1,
    speed = 1,
    variant = 'dark',
    interactive = true,
    class: className = '',
  } = $props();

  let canvas = $state(null);
  let host = $state(null);

  onMount(() => {
    if (!canvas || !host) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const palettes = {
      // Colours of the brand bubble artwork (Design System/bubbels.svg):
      // #FFD100, #FFDE69, #FFEEB6 and white, white the most common
      dark: {
        fill: [
          [255, 209, 0],
          [255, 222, 105],
          [255, 238, 182],
          [255, 255, 255],
          [255, 255, 255],
        ],
        particle: [
          [255, 209, 0],
          [255, 255, 255],
        ],
      },
      // On paper: text-safe Kelder yellow and ink
      light: {
        fill: [
          [122, 91, 0],
          [17, 17, 17],
        ],
        particle: [
          [122, 91, 0],
          [17, 17, 17],
        ],
      },
    };

    const palette = palettes[variant] ?? palettes.dark;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let bubbles = [];
    let particles = [];
    let raf = 0;
    let last = 0;
    let visible = true;
    let running = false;

    const rand = (min, max) => min + Math.random() * (max - min);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    class Bubble {
      constructor(initial = false) {
        this.reset(initial);
      }

      reset(initial = false) {
        this.r = (Math.random() < 0.25 ? rand(12, 22) : rand(3, 10)) * Math.min(1.5, Math.max(0.7, width / 900));
        this.x = rand(this.r, Math.max(this.r + 1, width - this.r));
        this.y = initial
          ? rand(0, height)
          : height + rand(this.r, height * 0.5);
        this.vy = rand(8, 26) * speed;
        this.drift = rand(0.25, 0.85) * speed;
        this.phase = rand(0, Math.PI * 2);
        this.wobble = rand(6, 22);
        this.alpha = rand(0.45, 0.9);
        this.fill = pick(palette.fill);
        this.wobbleSpeed = rand(0.35, 0.9);
        this.popped = false;
        this.popAt = 0;
        this.spawnAt = 0;
        this.life = 0;
      }

      update(dt, t) {
        if (this.popped) {
          if (t - this.popAt > this.spawnAt) this.reset(false);
          return;
        }
        this.life += dt;
        this.y -= this.vy * dt;
        this.x += Math.sin(t * this.wobbleSpeed + this.phase) * this.drift * dt * 8;
        if (this.x < -this.r * 2) this.x = width + this.r;
        if (this.x > width + this.r * 2) this.x = -this.r;
        if (this.y + this.r < -20) this.reset(false);
      }

      // Flat ring like the brand bubbles: solid colour, ring about a fifth of the radius
      draw() {
        if (this.popped) return;
        const [r, g, b] = this.fill;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r * 0.9, 0, Math.PI * 2);
        ctx.strokeStyle = `rgb(${r},${g},${b})`;
        ctx.lineWidth = Math.max(1.2, this.r * 0.2);
        ctx.stroke();
      }
    }

    class Particle {
      constructor(x, y, r) {
        const angle = rand(0, Math.PI * 2);
        const force = rand(30, 130);
        this.x = x;
        this.y = y;
        this.vx = Math.cos(angle) * force;
        this.vy = Math.sin(angle) * force - 20;
        this.r = rand(1, Math.max(2.2, r * 0.22));
        this.life = 1;
        this.decay = rand(1.4, 2.6);
        this.color = pick(palette.particle);
      }

      update(dt) {
        this.life -= dt * this.decay;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vy += 120 * dt;
        this.vx *= 0.98;
      }

      draw() {
        if (this.life <= 0) return;
        const [r, g, b] = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(0.4, this.r * this.life), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${Math.max(0, this.life) * 0.8})`;
        ctx.fill();
      }
    }

    function resize() {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.max(
        12,
        Math.min(72, Math.round(((width * height) / 22000) * density))
      );
      if (bubbles.length > target) bubbles.length = target;
      while (bubbles.length < target) bubbles.push(new Bubble(true));

      if (reduceMotion.matches) drawStatic();
    }

    function drawStatic() {
      ctx.clearRect(0, 0, width, height);
      for (const bubble of bubbles) {
        if (!bubble.popped) bubble.draw();
      }
    }

    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (const bubble of bubbles) {
        bubble.update(dt, t);
        bubble.draw();
      }

      if (particles.length) {
        particles = particles.filter((p) => p.life > 0);
        for (const particle of particles) {
          particle.update(dt);
          particle.draw();
        }
      }

      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduceMotion.matches || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function popAt(clientX, clientY) {
      if (!interactive) return;
      const rect = host.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > width || y > height) return;

      let hit = null;
      for (const bubble of bubbles) {
        if (bubble.popped) continue;
        const dx = bubble.x - x;
        const dy = bubble.y - y;
        if (dx * dx + dy * dy <= (bubble.r + 12) ** 2) {
          hit = bubble;
          break;
        }
      }
      if (!hit) return;

      hit.popped = true;
      hit.popAt = performance.now() / 1000;
      hit.spawnAt = rand(1.2, 4.5);
      for (let i = 0; i < 9; i++) particles.push(new Particle(hit.x, hit.y, hit.r));

      if (reduceMotion.matches) {
        drawStatic();
        ctx.clearRect(0, 0, width, height);
        for (const bubble of bubbles) if (!bubble.popped) bubble.draw();
        for (const particle of particles) particle.draw();
        particles = [];
      }
    }

    function onPointerDown(event) {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const target = event.target;
      if (target instanceof Element && target.closest('a, button, input, textarea, select, label, [role="button"]')) {
        return;
      }
      popAt(event.clientX, event.clientY);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { rootMargin: '100px' }
    );
    io.observe(host);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const onMotionChange = () => {
      if (reduceMotion.matches) {
        stop();
        drawStatic();
      } else {
        start();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    reduceMotion.addEventListener('change', onMotionChange);

    resize();
    if (reduceMotion.matches) drawStatic();
    else start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('pointerdown', onPointerDown);
      reduceMotion.removeEventListener('change', onMotionChange);
    };
  });
</script>

<div class={`bubble-field ${className}`} bind:this={host} aria-hidden="true">
  <canvas bind:this={canvas}></canvas>
</div>

<style>
  .bubble-field {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 0;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
