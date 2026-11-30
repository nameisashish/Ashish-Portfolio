/* ══════════════════════════════════
   SPATIAL BACKGROUND ENGINE
══════════════════════════════════ */
class SpatialBackground {
  constructor() {
    this.canvas = document.getElementById('mesh-bg');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.orbs = []; this.nodes = [];
    this.animId = null; this.lastFrame = 0; this.interval = 1000/30;
    this.reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.W = 320; this.H = 200; // Fixed small resolution for heavy blurred canvas
    this.mouseX = this.W / 2; this.mouseY = this.H / 2;
    this.init();
  }
  init() {
    this.resize(); this.buildOrbs(); this.buildNodes();
    window.addEventListener('resize', () => { this.resize(); this.draw(); }, { passive: true });
    window.addEventListener('mousemove', e => {
      const rx = (e.clientX / window.innerWidth) * this.W;
      const ry = (e.clientY / window.innerHeight) * this.H;
      this.mouseX += (rx - this.mouseX) * 0.04;
      this.mouseY += (ry - this.mouseY) * 0.04;
    }, { passive: true });
    this.reduced ? this.draw() : this.loop(0);
  }
  resize() {
    this.canvas.width = this.W; this.canvas.height = this.H;
    this.canvas.style.width = '100%'; this.canvas.style.height = '100%';
  }
  buildOrbs() {
    const s = Math.max(this.W, this.H);
    this.orbs = [
      { x:this.W*0.10, y:this.H*0.72, r:s*0.58, cr:[12,5,55],   a:0.60, vx:0.13,  vy:-0.09 },
      { x:this.W*0.88, y:this.H*0.12, r:s*0.52, cr:[5,18,65],   a:0.52, vx:-0.10, vy:0.11  },
      { x:this.W*0.50, y:this.H*0.45, r:s*0.42, cr:[28,5,45],   a:0.38, vx:0.07,  vy:0.06  },
      { x:this.W*0.75, y:this.H*0.65, r:s*0.36, cr:[3,30,52],   a:0.32, vx:-0.12, vy:-0.08 },
      { x:this.W*0.42, y:this.H*0.02, r:s*0.32, cr:[10,28,85],  a:0.28, vx:0.09,  vy:0.13  },
      { x:this.W*0.20, y:this.H*0.30, r:s*0.28, cr:[80,10,140], a:0.20, vx:-0.06, vy:0.08  },
    ];
  }
  buildNodes() {
    const count = 25;
    this.nodes = Array.from({ length: count }, () => ({
      x: Math.random()*this.W, y: Math.random()*this.H,
      vx: (Math.random()-.5)*0.3, vy: (Math.random()-.5)*0.3,
      r: Math.random()*1.8+0.5,
      phase: Math.random()*Math.PI*2,
      speed: 0.012+Math.random()*0.018,
    }));
  }
  drawBase() {
    const g = this.ctx.createLinearGradient(0,0,this.W,this.H);
    g.addColorStop(0,'#0a0a0d'); g.addColorStop(0.5,'#0d0b14'); g.addColorStop(1,'#080810');
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0,0,this.W,this.H);
  }
  drawOrbs() {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = 'screen';
    for (const o of this.orbs) {
      const g = ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);
      g.addColorStop(0,`rgba(${o.cr[0]},${o.cr[1]},${o.cr[2]},${o.a})`);
      g.addColorStop(0.45,`rgba(${o.cr[0]},${o.cr[1]},${o.cr[2]},${o.a*0.4})`);
      g.addColorStop(1,'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(o.x-o.r,o.y-o.r,o.r*2,o.r*2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  drawNodes() {
    const ctx = this.ctx;
    const maxDist = 55;
    const pr=173, pg=198, pb=255;
    for (let i=0;i<this.nodes.length;i++) {
      for (let j=i+1;j<this.nodes.length;j++) {
        const a=this.nodes[i], b=this.nodes[j];
        const dx=a.x-b.x, dy=a.y-b.y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if (d<maxDist) {
          const t=1-d/maxDist;
          ctx.strokeStyle=`rgba(${pr},${pg},${pb},${t*0.13})`;
          ctx.lineWidth=t*0.9;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }
    for (const n of this.nodes) {
      const pulse=(Math.sin(n.phase)*0.5+0.5);
      const alpha=0.18+pulse*0.3;
      ctx.fillStyle=`rgba(${pr},${pg},${pb},${alpha*0.1})`;
      ctx.beginPath(); ctx.arc(n.x,n.y,n.r*4,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=`rgba(${pr},${pg},${pb},${alpha*2.8})`;
      ctx.beginPath(); ctx.arc(n.x,n.y,n.r+pulse*0.6,0,Math.PI*2); ctx.fill();
    }
  }
  update() {
    for (const o of this.orbs) {
      o.x+=o.vx; o.y+=o.vy;
      if (o.x<-o.r*0.3||o.x>this.W+o.r*0.3) o.vx*=-1;
      if (o.y<-o.r*0.3||o.y>this.H+o.r*0.3) o.vy*=-1;
    }
    for (const n of this.nodes) {
      n.x+=n.vx; n.y+=n.vy; n.phase+=n.speed;
      const dx=n.x-this.mouseX, dy=n.y-this.mouseY;
      const d=Math.sqrt(dx*dx+dy*dy);
      if (d>0 && d<30) { const f=(30-d)/30*0.05; n.vx+=dx/d*f; n.vy+=dy/d*f; }
      const sp=Math.sqrt(n.vx*n.vx+n.vy*n.vy);
      if (sp>0.7) { n.vx*=0.7/sp; n.vy*=0.7/sp; }
      if (n.x<0||n.x>this.W) n.vx*=-1;
      if (n.y<0||n.y>this.H) n.vy*=-1;
      n.x=Math.max(0,Math.min(this.W,n.x));
      n.y=Math.max(0,Math.min(this.H,n.y));
    }
  }
  draw() { this.drawBase(); this.drawOrbs(); this.drawNodes(); }
  loop(ts) {
    this.animId=requestAnimationFrame(t=>this.loop(t));
    if (document.hidden || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    if (ts-this.lastFrame<this.interval) return;
    this.lastFrame=ts; this.update(); this.draw();
  }
}

/* ══════════════════════════════════
   HERO NEURAL NETWORK
══════════════════════════════════ */
class HeroNeuralNet {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) return;

    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.frame = 0;
    this.lastFrame = 0;
    this.tick = 0;
    this.visible = false;

    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.syncAnimation();
    }).observe(canvas);
    this.motion.addEventListener('change', () => this.syncAnimation());
    document.addEventListener('visibilitychange', () => this.syncAnimation());
    this.resize();
  }

  resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(width * scale);
    this.canvas.height = Math.round(height * scale);
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.width = width;
    this.height = height;
    this.signals = [];

    const palette = ['103,220,255', '110,190,255', '143,166,255', '174,151,255', '199,170,255'];
    const paddingX = Math.min(55, width * 0.13);
    const rowGap = height * 0.103;
    const nodeRadius = Math.min(13, width / 37, rowGap * 0.34);
    this.layers = [4, 6, 8, 6, 4].map((count, layer) => {
      const x = paddingX + layer * (width - 2 * paddingX) / 4;
      const color = palette[layer];
      const radius = nodeRadius * (0.84 + 0.08 * Math.abs(layer - 2));
      return Array.from({ length: count }, (_, index) => {
        const y = height / 2 + (index - (count - 1) / 2) * rowGap;
        return this.createNeuron(x, y, radius, color, Math.min(radius * 2.45, rowGap * 0.75));
      });
    });

    this.connections = new Path2D();
    for (let layer = 1; layer < this.layers.length; layer++) {
      for (const from of this.layers[layer - 1]) {
        for (const to of this.layers[layer]) {
          const step = (to.x - from.x) / 3;
          this.connections.moveTo(from.x, from.y);
          this.connections.bezierCurveTo(from.x + step, from.y, to.x - step, to.y, to.x, to.y);
        }
      }
    }
    this.connectionColor = this.ctx.createLinearGradient(paddingX, 0, width - paddingX, 0);
    palette.forEach((color, layer) => this.connectionColor.addColorStop(layer / 4, `rgba(${color},.13)`));
    this.draw();
  }

  createNeuron(x, y, radius, color, reach) {
    const rotation = Math.random() * 2 * Math.PI;
    const point = (angle, distance) => [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance];
    const soma = new Path2D();
    const dendrites = new Path2D();
    const lobes = [];

    for (let branch = 0; branch < 5; branch++) {
      const angle = rotation + branch * (2 * Math.PI / 5);
      const length = reach * (0.82 + Math.random() * 0.18);
      const lobe = point(angle, radius * (1.08 + Math.random() * 0.17));
      lobes.push(lobe, point(angle + Math.PI / 5, radius * 0.7));

      const bend = point(angle - 0.11, length * 0.73);
      const joint = point(angle + 0.03, length * 0.75);
      dendrites.moveTo(...lobe);
      dendrites.quadraticCurveTo(...bend, ...joint);
      dendrites.lineTo(...point(angle - 0.16, length));
      dendrites.moveTo(...joint);
      dendrites.quadraticCurveTo(...point(angle + 0.23, length * 0.79), ...point(angle + 0.35, length * 0.95));
    }

    // Connect the wider lobes and narrower valleys into a rounded cell body.
    const midpoint = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2];
    soma.moveTo(...midpoint(lobes.at(-1), lobes[0]));
    lobes.forEach((lobe, index) => {
      soma.quadraticCurveTo(...lobe, ...midpoint(lobe, lobes[(index + 1) % lobes.length]));
    });
    soma.closePath();

    const glowRadius = radius * 3;
    const glow = this.ctx.createRadialGradient(x, y, radius * 0.5, x, y, glowRadius);
    glow.addColorStop(0, `rgba(${color},.65)`);
    glow.addColorStop(1, `rgba(${color},0)`);
    const fill = this.ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.25, 0, x, y, radius * 1.2);
    fill.addColorStop(0, `rgba(${color},.64)`);
    fill.addColorStop(1, `rgba(${color},.17)`);

    return { x, y, radius, color, glow, glowRadius, fill, soma, dendrites, phase: rotation, brightness: 0 };
  }

  sendSignal(from, layer) {
    const destinations = this.layers[layer];
    if (!destinations) return;
    const to = destinations[Math.floor(Math.random() * destinations.length)];
    this.signals.push({ from, to, layer, progress: 0, speed: 0.028 + Math.random() * 0.012 });
    from.brightness = 0.7;
  }

  connectionPoint(from, to, progress) {
    return {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress * progress * (3 - 2 * progress),
    };
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = this.connectionColor;
    ctx.lineWidth = 0.7;
    ctx.stroke(this.connections);

    const completedSignals = [];
    this.signals = this.signals.filter(signal => {
      const { from, to, progress } = signal;
      const trailProgress = Math.max(0, progress - 0.32);
      const head = this.connectionPoint(from, to, progress);
      const tail = this.connectionPoint(from, to, trailProgress);
      const bend = this.connectionPoint(from, to, (progress + trailProgress) / 2);
      const gradient = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      gradient.addColorStop(0, `rgba(${from.color},0)`);
      gradient.addColorStop(1, `rgba(${to.color},.94)`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(bend.x, bend.y);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
      this.drawDot(head.x, head.y, 5, `rgba(${to.color},.25)`);
      this.drawDot(head.x, head.y, 2, '#eef6ff');
      signal.progress += signal.speed;
      if (signal.progress < 1) return true;
      completedSignals.push(signal);
      return false;
    });
    for (const signal of completedSignals) {
      this.sendSignal(signal.to, signal.layer + 1);
      signal.to.brightness = 1;
    }

    for (const layer of this.layers) {
      for (const node of layer) {
        const { x, y, color, radius } = node;
        node.phase += 0.035;
        node.brightness = Math.max(0, node.brightness - 0.033);
        const pulse = (Math.sin(node.phase) + 1) / 2;
        ctx.globalAlpha = 0.28 + pulse * 0.12 + node.brightness * 0.36;
        this.drawDot(x, y, node.glowRadius, node.glow);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(${color},${0.48 + node.brightness * 0.36})`;
        ctx.lineWidth = Math.max(0.8, radius * 0.105);
        ctx.stroke(node.dendrites);
        ctx.fillStyle = '#10182c';
        ctx.fill(node.soma);
        ctx.fillStyle = node.fill;
        ctx.fill(node.soma);
        ctx.strokeStyle = `rgba(${color},${0.72 + node.brightness * 0.23})`;
        ctx.stroke(node.soma);
        this.drawDot(x - radius * 0.1, y - radius * 0.09, radius * 0.34, `rgba(${color},.85)`);
        this.drawDot(x - radius * 0.22, y - radius * 0.21, radius * 0.15, 'rgba(241,247,255,.94)');
      }
    }
  }

  drawDot(x, y, radius, fill) {
    this.ctx.fillStyle = fill;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
    this.ctx.fill();
  }

  syncAnimation() {
    if (!this.visible || this.motion.matches || document.hidden) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      return;
    }
    if (!this.frame) this.frame = requestAnimationFrame(this.animate);
  }

  animate = time => {
    this.frame = 0;
    if (time - this.lastFrame >= 1000 / 30) {
      this.lastFrame = time;
      if (++this.tick % 9 === 0) {
        const layer = Math.floor(Math.random() * 2);
        const nodes = this.layers[layer];
        const from = nodes[Math.floor(Math.random() * nodes.length)];
        this.sendSignal(from, layer + 1);
      }
      this.draw();
    }
    this.syncAnimation();
  };
}

/* ══════════════════════════════════
   NAVBAR — DETACH BEHAVIOR
══════════════════════════════════ */
function initNavbar() {
  const nav = document.getElementById('navbar');

  function update() {
    if (window.scrollY > 50) {
      nav.classList.add('detached');
    } else {
      nav.classList.remove('detached');
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ══════════════════════════════════
   MOBILE MENU
══════════════════════════════════ */
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu');
  const drawer = document.getElementById('mobileDrawer');
  if (!btn || !drawer) return;
  function setMenu(open) {
    btn.classList.toggle('open', open);
    drawer.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) {
      drawer.removeAttribute('inert');
    } else {
      drawer.setAttribute('inert', '');
    }
    document.body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', () => {
    setMenu(!btn.classList.contains('open'));
  });
  window.addEventListener('resize', () => {
    if (innerWidth > 1100 && btn.classList.contains('open')) setMenu(false);
  }, { passive: true });
  drawer.querySelectorAll('.drawer-link').forEach(link => {
    link.addEventListener('click', () => {
      setMenu(false);
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.classList.contains('open')) {
      setMenu(false);
      btn.focus();
    }
  });
}

/* ══════════════════════════════════
   SCROLL FADE-IN
══════════════════════════════════ */
function initScrollAnimations() {
  const els = document.querySelectorAll('.fi');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('vis'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('vis');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.04 });
  els.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════
   COUNTERS
══════════════════════════════════ */
function initCounters() {
  const els = document.querySelectorAll('.stat-n');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const isFloat = String(el.dataset.target).includes('.');
      const decimals = isFloat ? String(el.dataset.target).split('.')[1].length : 0;
      const dur = 1400, steps = 60;
      let cur = 0;
      const inc = target / steps;
      const interval = dur / steps;
      const timer = setInterval(() => {
        cur = Math.min(cur + inc, target);
        el.textContent = (isFloat ? cur.toFixed(decimals) : Math.floor(cur)) + suffix;
        if (cur >= target) clearInterval(timer);
      }, interval);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  els.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════
   SMOOTH SCROLL
══════════════════════════════════ */
function initSmoothScroll() {
  const skipLink = document.querySelector('.skip-link');
  const main = document.getElementById('main-content');
  skipLink?.addEventListener('click', () => requestAnimationFrame(() => main?.focus({ preventScroll: true })));
}

/* ══════════════════════════════════
   HAPTIC LIGHT — Glass hover bloom
══════════════════════════════════ */
function initHapticLight() {
  document.querySelectorAll('.glass, .rc').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(173,198,255,0.07) 0%, rgba(18,17,28,0.55) 60%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });
}

/* ══════════════════════════════════
   CURSOR GLOW
══════════════════════════════════ */
function initCursorGlow() {
  if (window.matchMedia('(pointer:coarse), (prefers-reduced-motion:reduce)').matches) return;
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);
  let mx=0,my=0,cx=0,cy=0;
  document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; }, { passive: true });
  (function animate() {
    if (document.hidden || window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
      glow.style.opacity = '0';
      requestAnimationFrame(animate);
      return;
    }
    glow.style.opacity = '1';
    cx+=(mx-cx)*0.08; cy+=(my-cy)*0.08;
    glow.style.transform = `translate3d(${cx - 150}px, ${cy - 150}px, 0)`;
    requestAnimationFrame(animate);
  })();
  document.addEventListener('mouseleave', () => glow.style.opacity='0');
  document.addEventListener('mouseenter', () => glow.style.opacity='1');
}

function initTerminalSimulation() {
  const terminal = document.querySelector('.terminal');
  if (!terminal) return;

  function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
  }

  const tabs = [...terminal.querySelectorAll('[role="tab"]')];
  function selectTab(selectedTab) {
    for (const tab of tabs) {
      const selected = tab === selectedTab;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.classList.toggle('active', selected);
      panel.hidden = !selected;
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      let nextIndex;
      switch (event.key) {
        case 'ArrowLeft': nextIndex = (index + tabs.length - 1) % tabs.length; break;
        case 'ArrowRight': nextIndex = (index + 1) % tabs.length; break;
        case 'Home': nextIndex = 0; break;
        case 'End': nextIndex = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectTab(tabs[nextIndex]);
      tabs[nextIndex].focus();
    });
  });

  // 2. Interactive CLI input commands handler
  const input = terminal.querySelector('#cli-terminal-input');
  const logStream = terminal.querySelector('#cli-log-stream');

  const promptSpan = terminal.querySelector('.cli-prompt span');
  if (promptSpan) {
    promptSpan.innerHTML = `<span class="log-green terminal-bold">ashish@portfolio</span>:<span class="log-blue">~</span>$`;
  }
  // Virtual Files Database
  const virtualFiles = {
    'about_me.txt': `# Ashish Kishore - Research Portfolio Summary
Role: Decision Scientist - 1 at Mu Sigma
Education: Electronics & Telecommunication Engineering, BIT Bangalore

[Research Publications Overview]
- Authored 2 papers in Q1 journals, 1 in IEEE International Conference.
- Focus Areas: Deep Learning, Affective HRI Robotics, Computer Vision,
  Clinical Decision Support Systems, and Real-Time Embedded AI.

[Core Experience]
1. Mu Sigma - Decision Scientist - 1: Multi-agent optimization and data intelligence.
2. DRDO LRDE - Research Intern: Fire Control Radar target tracking attention networks.
3. ISRO URSC - Research Intern: Assembly, testing, and satellite telemetry.

Keynote Speaker: Presented advanced ML research at Google Bangalore.`,

    'yolov8x_jackfruit.cfg': `# YOLOv8x Jackfruit Yield Estimation Hyperparameters
# Venue: IEEE Conference (ICEI 2025 Swinburne)

model: yolov8x.yaml
epochs: 200
imgsz: 640
batch: 8
optimizer: AdamW
lr0: 0.001
lrf: 1.495e-05
momentum: 0.937
weight_decay: 0.05
warmup_epochs: 3.0
warmup_momentum: 0.8
warmup_bias_lr: 0.1

# Loss Coefficients
box: 7.5      # Complete IoU loss gain
cls: 0.5      # BCE classification loss gain
dfl: 1.5      # Distribution Focal Loss gain

augmentations:
  flipud: 0.5
  fliplr: 0.5
  degrees: 15.0
  scale: 0.5
  shear: 2.0
  blur: 0.2`,

    'hri_cognitive_robot.py': `# Multimodal Empathetic HRI Robot Module (Project ORION)
# Venue: Springer Nature MTAP (Multimedia Tools and Applications)

import torch
from peft import DoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer

class EmpatheticCognitiveCore:
    def __init__(self):
        self.model_id = "google/gemma-2-27b-it"
        self.tokenizer = AutoTokenizer.from_pretrained(self.model_id)
        self.base_model = AutoModelForCausalLM.from_pretrained(
            self.model_id,
            torch_dtype=torch.bfloat16,
            device_map="auto"
        )

        # Configure DoRA for fine-tuning parameter adaptation
        self.peft_config = DoraConfig(
            r=16,
            lora_alpha=32,
            target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],
            lora_dropout=0.05,
            bias="none",
            task_type="CAUSAL_LM"
        )
        self.model = get_peft_model(self.base_model, self.peft_config)

    def generate_response(self, user_affect_state, history_context):
        # Asymmetric GraphRAG memory grounding on causal-temporal EventKG
        prompt = f"System: User affect detected as {user_affect_state}.\\nContext: {history_context}"
        inputs = self.tokenizer(prompt, return_tensors="pt").to("cuda")
        output = self.model.generate(**inputs, max_new_tokens=150)
        return self.tokenizer.decode(output[0])`,

    'edge_traffic_sign.h': `/*
 * Edge Autonomous Control Interface (CTSD/GTSRB Arduino Serial Driver)
 * Venue: Springer Nature MTAP (Multimedia Tools and Applications)
 */
#include <Arduino.h>

const int MOTOR_STEER_PIN = 9;
const int MOTOR_SPEED_PIN = 5;
const unsigned long UART_BAUD = 115200;

enum TrafficSignClass {
  SIGN_SPEED_LIMIT_30 = 1,
  SIGN_SPEED_LIMIT_60 = 2,
  SIGN_STOP           = 14,
  SIGN_NO_ENTRY       = 17,
  SIGN_PEDESTRIAN     = 27,
  SIGN_GO_STRAIGHT    = 35
};

void setup() {
  Serial.begin(UART_BAUD);
  pinMode(MOTOR_STEER_PIN, OUTPUT);
  pinMode(MOTOR_SPEED_PIN, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {
    byte signClass = Serial.read();
    adjustVehicleActuation((TrafficSignClass)signClass);
  }
}

void adjustVehicleActuation(TrafficSignClass sign) {
  switch (sign) {
    case SIGN_STOP:
      analogWrite(MOTOR_SPEED_PIN, 0); // Active braking
      break;
    case SIGN_SPEED_LIMIT_30:
      analogWrite(MOTOR_SPEED_PIN, 100); // 30% duty cycle
      break;
    case SIGN_SPEED_LIMIT_60:
      analogWrite(MOTOR_SPEED_PIN, 180); // 60% duty cycle
      break;
    case SIGN_PEDESTRIAN:
      analogWrite(MOTOR_SPEED_PIN, 50);  // Pre-emptive slow down
      break;
  }
}`,

    'ayuseva_d2b2c_iifnn_model.json': `{
  "model_name": "AyuSeva D2B2C-IIFNN Model",
  "venue": "Springer Nature NCAA (Neural Computing and Applications)",
  "layers": {
    "symptom_input": {
      "shape": [132],
      "type": "BinaryFeatureMap"
    },
    "densenet_encoder": {
      "blocks": 4,
      "growth_rate": 32,
      "dense_features": 256
    },
    "dual_attention": {
      "saliency_weighting": true,
      "heads": 4
    },
    "conv1d_fusion": {
      "kernel_size": 3,
      "filters": 128,
      "fusion_mode": "IntraInterFusion"
    },
    "bilstm_context": {
      "units": 128,
      "bidirectional": true
    },
    "output_classifier": {
      "classes": 41,
      "activation": "softmax",
      "calibration": "PlattScaling"
    }
  },
  "nlp_pipeline": {
    "embedding": 256,
    "spatial_dropout": 0.3,
    "bilstm_units": 128,
    "attention": "DotProduct",
    "classes": 55
  }
}`,

    'drdo_att_lstm_kf.weights': `======================================================
AttLSTM-KF Targets Tracking Framework - LRDE DRDO
======================================================
State Vector:  X_t = [x, y, vx, vy]^T
Measurement:   Z_t = [x_m, y_m]^T

[Transition Matrix F]
| 1  0  dt 0  |
| 0  1  0  dt |
| 0  0  1  0  |
| 0  0  0  1  |

[Dynamic Noise Covariance Q_t (Cholesky Bi-LSTM)]
Q_t = L_t * L_t^T + epsilon * I
Predicted in real-time under CT maneuvers.

[Measurement Noise Covariance R_t (Adaptive)]
R_t = [ [sigma_r^2, 0], [0, sigma_theta^2] ]

[Maneuver Detection Gate]
gamma_t = (Z_t-H*X_pred)^T * S_t^-1 * (Z_t-H*X_pred)
If gamma_t > Gate_Threshold:
  Re-initialize Q_t scaling coefficients (Mitigates Lag)
======================================================
Test Trajectory Evaluation Summary:
- Mean Trajectory Length: 100 steps
- Radar Clutter Level: High (multi-path reflections)
- RMSE position deviation: 0.950m
======================================================`
  };

  // Helper function to colorize code output in the terminal virtual files
  function highlightVirtualFile(filename, content) {
    // Tokenize once so highlighting cannot rewrite generated markup.
    return String(content).split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#[^\n]*|\/\/[^\n]*|\b(?:def|class|import|from|return|print|in|if|else|for|const|int|void|true|false|null)\b|\b\d+(?:\.\d+)?\b)/g).map((token, index) => {
      const escaped = escapeHtml(token);
      if (index % 2 === 0) return escaped;
      const style = /^[#]|^\/\//.test(token) ? 'code-comment' :
        /^["']/.test(token) ? 'code-string' : /^\d/.test(token) ? 'code-number' : 'code-keyword';
      return '<span class="' + style + '">' + escaped + '</span>';
    }).join('');
  }

  const asciiBanner = `
<span class="ascii-banner log-green" aria-label="ASHISH">  █████   ██████  ██   ██ ██  ██████  ██   ██
 ██   ██ ██       ██   ██ ██ ██       ██   ██
 ███████  █████   ███████ ██  █████   ███████
 ██   ██       ██ ██   ██ ██       ██ ██   ██
 ██   ██  ██████  ██   ██ ██  ██████  ██   ██</span>
`;

  if (input && logStream) {
    const welcomeBanner = `${asciiBanner}
======================================================
<span class="log-cyan">RESEARCH PORTFOLIO SHELL</span>
======================================================
* Core: <span class="log-purple">Deep Learning, HRI Robotics, RT Systems</span>
* Journals: <span class="log-purple">MTAP (Q1), NCAA (Q1), IEEE Conf.</span>

Type '<span class="log-green">help</span>' for system commands, or '<span class="log-green">banner</span>'.
======================================================
`;
    logStream.innerHTML = `<div class="log-line">${welcomeBanner}</div>`;

    let cmdHistory = [];
    let historyIndex = -1;
    const commandsList = [
      'help', 'papers', 'internships', 'drdo', 'jackfruit',
      'robot', 'ayuseva', 'traffic', 'neofetch', 'matrix',
      'clear', 'ls', 'cat', 'banner', 'cert'
    ];

    input.addEventListener('keydown', e => {
      // 1. Tab Auto-Completion
      if (e.key === 'Tab' && !e.shiftKey) {
        const currentInput = input.value.trim().toLowerCase();
        if (currentInput === '') return;

        const parts = currentInput.split(' ');
        const prefix = parts[0];

        if (parts.length === 1) {
          const matches = commandsList.filter(c => c.startsWith(prefix));
          if (matches.length === 1) {
            const completion = matches[0] + (['cat', 'cert'].includes(matches[0]) ? ' ' : '');
            if (input.value === completion) return;
            e.preventDefault();
            input.value = completion;
          } else if (matches.length > 1) {
            e.preventDefault();
            const typedLine = document.createElement('div');
            typedLine.className = 'log-line';
            typedLine.innerHTML = `<span class="log-dim">ashish@portfolio:~$</span> ${escapeHtml(input.value)}`;
            logStream.appendChild(typedLine);

            const suggestionsLine = document.createElement('div');
            suggestionsLine.className = 'log-line';
            suggestionsLine.innerHTML = `<span class="log-yellow">Possibilities:</span> ${escapeHtml(matches.join(', '))}`;
            logStream.appendChild(suggestionsLine);
            logStream.scrollTop = logStream.scrollHeight;
          }
        } else if (parts.length === 2 && ['cat', 'cert'].includes(prefix)) {
          const arg = parts[1];
          const targets = prefix === 'cat' ? Object.keys(virtualFiles) : ['drdo', 'isro'];
          const matches = targets.filter(t => t.startsWith(arg));
          if (matches.length === 1) {
            const completion = `${prefix} ${matches[0]}`;
            if (input.value === completion) return;
            e.preventDefault();
            input.value = completion;
          } else if (matches.length > 1) {
            e.preventDefault();
            const typedLine = document.createElement('div');
            typedLine.className = 'log-line';
            typedLine.innerHTML = `<span class="log-dim">ashish@portfolio:~$</span> ${escapeHtml(input.value)}`;
            logStream.appendChild(typedLine);

            const suggestionsLine = document.createElement('div');
            suggestionsLine.className = 'log-line';
            suggestionsLine.innerHTML = `<span class="log-yellow">Possibilities:</span> ${escapeHtml(matches.join(', '))}`;
            logStream.appendChild(suggestionsLine);
            logStream.scrollTop = logStream.scrollHeight;
          }
        }
        return;
      }

      // 2. Up Arrow
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdHistory.length > 0) {
          if (historyIndex === -1) {
            historyIndex = cmdHistory.length - 1;
          } else if (historyIndex > 0) {
            historyIndex--;
          }
          input.value = cmdHistory[historyIndex];
        }
        return;
      }

      // 3. Down Arrow
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex !== -1) {
          if (historyIndex < cmdHistory.length - 1) {
            historyIndex++;
            input.value = cmdHistory[historyIndex];
          } else {
            historyIndex = -1;
            input.value = '';
          }
        }
        return;
      }

      // 4. Enter Key (Execute Command)
      if (e.key === 'Enter') {
        e.preventDefault();
        const cmdVal = input.value.trim();
        const cleanCmd = cmdVal.toLowerCase().split(' ')[0];
        input.value = '';

        const typedLine = document.createElement('div');
        typedLine.className = 'log-line';
        typedLine.innerHTML = `<span class="log-dim">ashish@portfolio:~$</span> ${escapeHtml(cmdVal)}`;
        logStream.appendChild(typedLine);

        if (cmdVal === '') {
          logStream.scrollTop = logStream.scrollHeight;
          return;
        }

        cmdHistory.push(cmdVal);
        historyIndex = -1;

        const resLine = document.createElement('div');
        resLine.className = 'log-line';

        switch (cleanCmd) {
          case 'help':
            resLine.innerHTML = `
<span class="log-cyan">System Navigation Commands:</span>
  <span class="log-green">help</span>         - Display this detailed system command index.
  <span class="log-green">banner</span>       - Render the full high-definition terminal ASCII matrix.
  <span class="log-green">papers</span>       - Core databases indexing two Q1 journal papers and one IEEE conference paper.
  <span class="log-green">internships</span>  - Work chronology (DRDO, ISRO URSC, Mu Sigma).
  <span class="log-green">ls</span>           - Lists virtual project files.
  <span class="log-green">cat [file]</span>   - Displays a virtual project file.
  <span class="log-green">cert [name]</span>  - View an internship certificate (drdo|isro).
  <span class="log-green">clear</span>        - Wipes interactive terminal buffer.

<span class="log-cyan">Specific Technical Modules:</span>
  <span class="log-green">jackfruit</span>    - YOLOv8x Yield estimation (IEEE Conference).
  <span class="log-green">drdo</span>         - Target tracking AttLSTM-KF (LRDE Division).
  <span class="log-green">robot</span>        - Affective Cognitive HRI robot (Springer Nature MTAP).
  <span class="log-green">ayuseva</span>      - AyuSeva Clinical Diagnostics (Springer Nature NCAA).
  <span class="log-green">traffic</span>      - Edge Autonomous Vehicles (Springer Nature MTAP).

<span class="log-cyan">Visualizer Extensions:</span>
  <span class="log-green">neofetch</span>     - Host hardware configuration and research constraints.
  <span class="log-green">matrix</span>       - Digital green binary rain flow cascade.
`;
            break;

          case 'banner':
            resLine.innerHTML = asciiBanner;
            break;

          case 'papers':
            resLine.innerHTML = `
<span class="log-blue">=== PEER-REVIEWED PUBLICATIONS ===</span>

1. <span class="log-yellow">YOLOv8x Yield Estimation</span>
   - <span class="log-cyan">Venue:</span> <span class="log-purple terminal-bold">IEEE Conference</span>
   - <span class="log-cyan">Title:</span> Automated Jackfruit Counting
     & Yield Estimation via YOLOv8x
   - <span class="log-cyan">Metrics:</span> 99.28% Prec, 94.37% mAP
   - Run '<span class="log-green">jackfruit</span>' for details.

2. <span class="log-yellow">Medical AyuSeva D2B2C-IIFNN Model</span>
   - <span class="log-cyan">Venue:</span> <span class="log-purple terminal-bold">Springer NCAA</span>
   - <span class="log-cyan">Title:</span> Multimodal disease
     prediction clinical framework
   - <span class="log-cyan">Metrics:</span> 99.52% symptom classifier
   - Run '<span class="log-green">ayuseva</span>' for details.

3. <span class="log-yellow">Traffic Sign Edge CNN</span>
   - <span class="log-cyan">Venue:</span> <span class="log-purple terminal-bold">Springer MTAP</span>
   - <span class="log-cyan">Title:</span> Real-time traffic sign
     recognition on microcontrollers
   - <span class="log-cyan">Metrics:</span> 99.63% GTSRB, 24ms
   - Run '<span class="log-green">traffic</span>' for details.
`;
            break;

          case 'internships':
            resLine.innerHTML = `
<span class="log-blue">=== RESEARCH CHRONOLOGY ===</span>

1. <span class="log-yellow">DRDO - LRDE (Research Intern)</span>
   - Fire Control Radar Division
   - Topic: AttLSTM-KF target tracking
   - Run '<span class="log-green">drdo</span>' for details.

2. <span class="log-yellow">ISRO - URSC (Research Intern)</span>
   - Assembly and Integration Testing
   - Topic: Space electronics telemetry protocols

3. <span class="log-yellow">Mu Sigma Inc. (Decision Scientist - 1)</span>
   - Multi-agent AI optimization
`;
            break;

          case 'drdo':
            resLine.innerHTML = `
<span class="log-yellow">Project:</span> Deep Attention Networks and Adaptive Kalman Filtering
<span class="log-cyan">Advisor:</span> Sci 'E' Shri Bibhabasu Mondal, Fire Control Radar Division, LRDE - DRDO
------------------------------------------------------
<span class="log-purple">Architecture (AttLSTM-KF):</span>
  - Residual Dual-Scale Temporal CNN with Positional Sinusoidal Embeddings.
  - 3 Causal Self-Attention blocks for multi-radar sequence alignment.
  - 3-Layer LSTM Velocity Predictor (LSTM-F).
  - Differentiable 4D constant-velocity Kalman Filter layer.
  - Adaptive process covariance Q_t via Cholesky Bi-LSTM network.
<span class="log-purple">Key Results:</span>
  - Trajectory tracking RMSE under extreme coordinated turns: <span class="log-green">0.950m</span>.
  - Successfully mitigates severe radar multi-path reflections.
`;
            break;

          case 'jackfruit':
            resLine.innerHTML = `
<span class="log-yellow">Project:</span> YOLOv8x-Based Automated Jackfruit Counting and Yield Estimation
<span class="log-cyan">Venue:</span> IEEE International Conference (ICEI Swinburne)
------------------------------------------------------
<span class="log-purple">Architecture Details:</span>
  - YOLOv8x Deep CNN, efficient C2f modules, Spatial Pyramid Pooling Fast (SPPF).
  - Anchor-free decoupled multi-scale detection head.
  - Custom Composite Loss: Complete IoU (CIoU) + Distribution Focal Loss (DFL) + BCE.
<span class="log-purple">Dataset and Training:</span>
  - 1,634 field images expanded to 6,536 via Albumentations pipeline.
  - Optimizer: Cosine-annealed AdamW (lr0: 0.001, lrf: 1.495e-5) over 200 epochs.
  - Training duration: 619.5 GPU-minutes.
<span class="log-purple">Key Results:</span>
  - <span class="log-green">99.28% Precision</span> | <span class="log-green">85.71% Recall</span>
  - <span class="log-green">94.37% mAP@50</span>   | <span class="log-green">81.01% mAP@50-95</span>
`;
            break;

          case 'robot':
            resLine.innerHTML = `
<span class="log-yellow">Project:</span> Multimodal Empathetic HRI Cognitive Robot Framework
<span class="log-cyan">Venue:</span> Springer Nature MTAP (Multimedia Tools and Applications)
------------------------------------------------------
<span class="log-purple">Neural Pipeline and Layers:</span>
  - <span class="log-cyan">Face Auth:</span> HOG-SVM face detection + ResNet-34 metric embeddings.
  - <span class="log-cyan">Affective Percept:</span> FER-EfficientNetV2-S trained on FER-2013 with CLAHE preprocessing.
  - <span class="log-cyan">Dialogue Core:</span> Gemma-2-27B-IT fine-tuned via DoRA + DPO alignment.
  - <span class="log-cyan">Memory Grounding:</span> Causal-Temporal EventKG GraphRAG traversal.
<span class="log-purple">Key Results:</span>
  - Face Verification Accuracy: <span class="log-green">98.7%</span>
  - Dialog Grounding Recall@1: <span class="log-green">94.8%</span>
  - Edge Inference Performance: <span class="log-green">24.5 tokens/sec</span>, <span class="log-green">180 ms</span> latency.
`;
            break;

          case 'ayuseva':
            resLine.innerHTML = `
<span class="log-yellow">Project:</span> AyuSeva Multimodal D2B2C-IIFNN Model
<span class="log-cyan">Venue:</span> Springer Nature NCAA (Neural Computing and Applications)
------------------------------------------------------
<span class="log-purple">Architecture (D2B2C-IIFNN):</span>
  - DenseNet-121 visual extractor + Dual Attention mechanism.
  - Bidirectional LSTM with 1D Convolutional Intra-Inter Fusion blocks.
  - Mappings across 41 disease symptom groups and 55 clinical NLP categories.
<span class="log-purple">Key Results:</span>
  - Symptom Model Test Accuracy: <span class="log-green">99.52% +/- 1.08%</span> (macro-F1: 0.9935, ROC-AUC: 0.9999).
  - NLP Narrative Model Test Accuracy: <span class="log-green">93.91% +/- 0.94%</span> (macro-F1: 0.9063, ROC-AUC: 0.9975).
`;
            break;

          case 'traffic':
            resLine.innerHTML = `
<span class="log-yellow">Project:</span> Edge CNN Autonomous Vehicle Traffic Sign Control System
<span class="log-cyan">Venue:</span> Springer Nature MTAP (Multimedia Tools and Applications)
------------------------------------------------------
<span class="log-purple">Architecture and Hardware:</span>
  - Conv2D + ReLU + Dropout + MaxPool + Dense (378,023 parameters, 1.44 MB memory weight).
  - Microcontroller integration via high-speed UART Arduino serial interface.
  - Active brake, steer, speed actuation on extreme road environments.
<span class="log-purple">Key Results:</span>
  - GTSRB (German Traffic Sign Dataset) Test Accuracy: <span class="log-green">99.63%</span>
  - CTSD (Chinese Traffic Sign Dataset) Test Accuracy: <span class="log-green">99.68%</span>
  - Microcontroller Execution Latency: <span class="log-green">24-26 ms</span>.
`;
            break;

          case 'neofetch':
            resLine.innerHTML = `
<span class="log-green">      ┌───┐      </span>   <span class="log-yellow">ashish@portfolio</span>
<span class="log-green">  ┌───┤   ├───┐  </span>   ------------------------
<span class="log-green">  │   └─┬─┘   │  </span>   <span class="log-purple">OS:</span> macOS Tahoe 16.0
<span class="log-green">  ├───┐   ┌───┤  </span>   <span class="log-purple">Kernel:</span> Darwin 25.0
<span class="log-green">  │   └─┬─┘   │  </span>   <span class="log-purple">Shell:</span> zsh 5.9
<span class="log-green">  └───┤   ├───┘  </span>   <span class="log-purple">CPU:</span> Apple M1 Pro (10-core)
      <span class="log-green">└───┘      </span>   <span class="log-purple">Memory:</span> 32 GB Unified RAM
                    <span class="log-purple">Research:</span> AI/ML, Cognitive HRI
                    <span class="log-purple">Papers:</span> MTAP, NCAA, IEEE Conf
                    <span class="log-purple">Host URL:</span> nameisashish.github.io
`;
            break;

          case 'matrix': {
            resLine.innerHTML = `<span class="log-green">Entering 3D Digital Rain Overlay Mode... Press ANY KEY to escape.</span><br><br>`;
            input.disabled = true;

            const termBody = document.querySelector('.term-body');
            if (!termBody) {
              input.disabled = false;
              break;
            }

            const mCanvas = document.createElement('canvas');
            mCanvas.className = 'matrix-canvas-overlay';
            termBody.appendChild(mCanvas);

            const rect = termBody.getBoundingClientRect();
            mCanvas.width = rect.width;
            mCanvas.height = rect.height;

            const ctx = mCanvas.getContext('2d');
            const fontSize = 12;
            const columns = Math.floor(mCanvas.width / fontSize);

            const rainDrops = Array(columns).fill(1);
            const chars = "0101010101ABCDEFGHIJKLMNOPQRSTUVWXYZ@#%&*+-<>/?";

            let matrixLoopId;

            function drawMatrix() {
              ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
              ctx.fillRect(0, 0, mCanvas.width, mCanvas.height);

              ctx.fillStyle = '#0f0';
              ctx.font = fontSize + 'px monospace';

              for (let i = 0; i < rainDrops.length; i++) {
                const text = chars.charAt(Math.floor(Math.random() * chars.length));
                const x = i * fontSize;
                const y = rainDrops[i] * fontSize;

                if (Math.random() > 0.98) {
                  ctx.fillStyle = '#fff';
                } else {
                  ctx.fillStyle = '#0f0';
                }

                ctx.fillText(text, x, y);

                if (y > mCanvas.height && Math.random() > 0.975) {
                  rainDrops[i] = 0;
                }
                rainDrops[i]++;
              }

              matrixLoopId = requestAnimationFrame(drawMatrix);
            }

            matrixLoopId = requestAnimationFrame(drawMatrix);

            function exitMatrixRain(e) {
              if (e) {
                e.preventDefault();
                e.stopPropagation();
              }
              cancelAnimationFrame(matrixLoopId);
              mCanvas.remove();
              document.removeEventListener('keydown', exitMatrixRain);
              document.removeEventListener('mousedown', exitMatrixRain);

              input.disabled = false;
              input.focus({ preventScroll: true });

              const escLine = document.createElement('div');
              escLine.className = 'log-line';
              escLine.innerHTML = `<span class="log-cyan">Rain mode terminated. Console ready.</span><br>&nbsp;`;
              logStream.appendChild(escLine);
              logStream.scrollTop = logStream.scrollHeight;
            }

            setTimeout(() => {
              document.addEventListener('keydown', exitMatrixRain);
              document.addEventListener('mousedown', exitMatrixRain);
            }, 100);
            break;
          }

          case 'clear':
            logStream.innerHTML = `<div class="log-line">${welcomeBanner}\n<span class="log-dim terminal-notice">⚡ Terminal cleared successfully. Type 'help' for commands.</span></div>`;
            logStream.scrollTop = 0;
            return;

          case 'ls':
            resLine.innerHTML = `
<span class="log-cyan">Directory: ashish@portfolio:~$ ls</span>
Total 6 virtual files:
-rwxr-xr-x  1 ashish  staff   1.4K May 20 22:27 <span class="log-green terminal-bold">about_me.txt</span>
-rw-r--r--  1 ashish  staff   850B May 20 22:27 <span class="log-blue terminal-bold">yolov8x_jackfruit.cfg</span>
-rw-r--r--  1 ashish  staff   1.1K May 20 22:27 <span class="log-blue terminal-bold">hri_cognitive_robot.py</span>
-rw-r--r--  1 ashish  staff   1.2K May 20 22:27 <span class="log-blue terminal-bold">edge_traffic_sign.h</span>
-rw-r--r--  1 ashish  staff   950B May 20 22:27 <span class="log-blue terminal-bold">ayuseva_d2b2c_iifnn_model.json</span>
-r--r--r--  1 ashish  staff   1.5K May 20 22:27 <span class="log-yellow terminal-bold">drdo_att_lstm_kf.weights</span>

Use '<span class="log-green">cat [filename]</span>' to read any file with full syntax highlighting.
`;
            break;

          case 'cat':
            {
              const parts = cmdVal.split(' ');
              if (parts.length < 2) {
                resLine.innerHTML = `<span class="log-yellow">Usage:</span> cat [filename]`;
              } else {
                const targetFile = parts[1].trim();
                if (Object.hasOwn(virtualFiles, targetFile)) {
                  const rawContent = virtualFiles[targetFile];
                  const highlighted = highlightVirtualFile(targetFile, rawContent);
                  resLine.innerHTML = `<span class="log-dim">File Content: ${escapeHtml(targetFile)}</span><hr class="terminal-file-separator" /><pre class="terminal-file-contents">${highlighted}</pre>`;
                } else {
                  resLine.innerHTML = `<span class="log-yellow">cat: ${escapeHtml(targetFile)}: No such file or directory. Try 'ls' to see files.</span>`;
                }
              }
            }
            break;

          case 'cert':
            {
              const parts = cmdVal.split(' ');
              if (parts.length < 2) {
                resLine.innerHTML = `
<span class="log-yellow">Usage:</span> cert [drdo|isro]

<span class="log-cyan">Available Internship Certificates:</span>
  <span class="log-green">drdo</span>    - DRDO LRDE Fire Control Radar Research Internship Certificate
  <span class="log-green">isro</span>    - ISRO URSC Satellite Assembly & Telemetry Internship Certificate
`;
              } else {
                const target = parts[1].trim().toLowerCase();
                if (target === 'drdo' || target === 'isro') {
                  openDocumentViewer(target);
                  resLine.textContent = 'Opened internship certificate.';
                } else {
                  resLine.innerHTML = `<span class="log-yellow">cert: unknown certificate '${escapeHtml(target)}'. Type 'cert' to view options.</span>`;
                }
              }
            }
            break;

          default:
            resLine.innerHTML = `<span class="log-yellow">Command not found: '${escapeHtml(cmdVal)}'. Type 'help' for available system commands.</span>`;
            break;
        }

        logStream.appendChild(resLine);
        const padLine = document.createElement('div');
        padLine.className = 'log-line';
        padLine.innerHTML = '&nbsp;';
        logStream.appendChild(padLine);

        logStream.scrollTop = logStream.scrollHeight;
      }
    });
  }

  // 4. PAPERS_DB static display list builder
  const papersStaticStream = terminal.querySelector('#papers-static-stream');
  if (papersStaticStream) {
    papersStaticStream.innerHTML = `
<div class="papers-list">
  <div class="papers-entry">
    <div class="papers-entry-header">
      <strong class="papers-entry-title">YOLOv8x Smart Agriculture Yield Estimation</strong>
      <span class="log-purple papers-entry-venue">IEEE CONFERENCE</span>
    </div>
    <div class="log-dim papers-entry-description">Automated Jackfruit Counting and Yield Estimation via YOLOv8x deep CNN. Includes Albumentations pipeline, CIoU/DFL loss.</div>
    <div class="papers-entry-metrics"><span class="log-green">mAP@50: 94.37%</span> | <span class="log-green">Precision: 99.28%</span> | <span class="log-green">Recall: 85.71%</span></div>
  </div>


  <div class="papers-entry">
    <div class="papers-entry-header">
      <strong class="papers-entry-title">AyuSeva Medical D2B2C-IIFNN Model</strong>
      <span class="log-purple papers-entry-venue">SPRINGER NATURE NCAA</span>
    </div>
    <div class="log-dim papers-entry-description">Multimodal Deep Learning AyuSeva Clinical framework (DenseNet, Dual Attention, BiLSTM, Conv1D fusion). Mappings over 55 disease symptom groups.</div>
    <div class="papers-entry-metrics"><span class="log-green">Symptom Acc: 99.52%</span> | <span class="log-green">NLP Clinical Acc: 93.91%</span></div>
  </div>

  <div class="papers-entry">
    <div class="papers-entry-header">
      <strong class="papers-entry-title">Real-time Traffic Sign Control System</strong>
      <span class="log-purple papers-entry-venue">SPRINGER NATURE MTAP 2025</span>
    </div>
    <div class="log-dim papers-entry-description">Real-time traffic sign recognition edge CNN on GTSRB/CTSD with Arduino serial controls. Edge latency 24-26 ms.</div>
    <div class="papers-entry-metrics"><span class="log-green">GTSRB Acc: 99.63%</span> | <span class="log-green">CTSD Acc: 99.68%</span></div>
  </div>
</div>
`;
  }
}
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  new SpatialBackground();
  initNavbar();
  initMobileMenu();
  initScrollAnimations();
  initCounters();
  initSmoothScroll();
  initHapticLight();
  initCursorGlow();
  initTerminalSimulation();
  initDocumentViewer();
  initProjectFilters();
  const heroNetwork = document.getElementById('heroNeuralCanvas');
  if (heroNetwork) new HeroNeuralNet(heroNetwork);
});
const documentTitles = new Map([
  ['drdo', 'DRDO Research Internship Certificate'],
  ['isro', 'ISRO Research Internship Certificate'],
  ['participation', 'Google Cloud Certificate of Participation'],
  ['degree', 'Degree Certificate'],
  ['transcript', 'Official Transcript'],
]);

function openDocumentViewer(key) {
  const title = documentTitles.get(key);
  if (!title) return;
  const dialog = document.getElementById('certModal');
  const image = document.getElementById('certModalImage');
  document.getElementById('certModalTitle').textContent = title;
  dialog.querySelector('.cert-modal-error').hidden = true;
  image.alt = title;
  image.hidden = false;
  image.src = `certificates/${key}.webp`;
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('document-open');
}

function initDocumentViewer() {
  const dialog = document.getElementById('certModal');
  const image = document.getElementById('certModalImage');
  const content = dialog.querySelector('.cert-modal-body');
  const zoom = dialog.querySelector('.cert-modal-zoom');
  document.querySelectorAll('[data-document]').forEach(button => {
    button.addEventListener('click', () => openDocumentViewer(button.dataset.document));
  });
  zoom.addEventListener('click', () => {
    const zoomed = dialog.classList.toggle('is-zoomed');
    zoom.setAttribute('aria-pressed', String(zoomed));
    content.scrollTo({ top: 0, left: zoomed ? (content.scrollWidth - content.clientWidth) / 2 : 0 });
  });
  dialog.querySelector('.cert-modal-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    document.body.classList.remove('document-open');
    dialog.classList.remove('is-zoomed');
    zoom.setAttribute('aria-pressed', 'false');
    image.removeAttribute('src');
  });
  image.addEventListener('error', () => {
    if (!dialog.open) return;
    image.hidden = true;
    dialog.querySelector('.cert-modal-error').hidden = false;
  });
  for (const event of ['contextmenu', 'dragstart']) {
    content.addEventListener(event, event => event.preventDefault());
  }
}

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.projects-list .proj-hero');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const filter = btn.dataset.filter;

      let delay = 0;
      projectCards.forEach(card => {
        const tags = card.dataset.tags ? card.dataset.tags.split(',') : [];
        if (filter === 'all' || tags.includes(filter)) {
          card.style.display = '';
          card.style.opacity = '0';
          card.style.transform = 'translateY(16px)';
          setTimeout(() => {
            card.style.transition = 'opacity 0.4s var(--smooth), transform 0.4s var(--smooth)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, delay);
          delay += 50;
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}
