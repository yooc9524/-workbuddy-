/* ===========================
   作品集数据
   =========================== */
const works = [
  {
    title: '光影叙事',
    category: 'WEB DESIGN',
    year: '2026',
    gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    accent: '#e94560'
  },
  {
    title: '数据之诗',
    category: 'DATAVIZ',
    year: '2025',
    gradient: 'linear-gradient(135deg, #2d0a31 0%, #6f1e51 50%, #ff5e7e 100%)',
    accent: '#fbbf24'
  },
  {
    title: '无界之境',
    category: 'BRANDING',
    year: '2025',
    gradient: 'linear-gradient(135deg, #0c0c0c 0%, #1f1f1f 50%, #404040 100%)',
    accent: '#f5f5f5'
  },
  {
    title: '城市脉动',
    category: 'INTERACTIVE',
    year: '2024',
    gradient: 'linear-gradient(135deg, #134e5e 0%, #238a6b 50%, #71b280 100%)',
    accent: '#4ade80'
  },
  {
    title: '静谧之间',
    category: 'UI/UX',
    year: '2024',
    gradient: 'linear-gradient(135deg, #2c1810 0%, #5c3a1e 50%, #b07d42 100%)',
    accent: '#fde68a'
  },
  {
    title: '回声计划',
    category: 'INSTALLATION',
    year: '2023',
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #6366f1 100%)',
    accent: '#a78bfa'
  }
];

/* ===========================
   渲染作品卡片
   =========================== */
const track = document.getElementById('worksTrack');
works.forEach((w, i) => {
  const card = document.createElement('article');
  card.className = 'work-card';
  card.dataset.index = i;
  card.innerHTML = `
    <div class="work-image">
      <div class="work-image-inner" style="background:${w.gradient}">
        <svg style="position:absolute;inset:0;width:100%;height:100%;opacity:0.5" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="g${i}" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="${w.accent}" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="${w.accent}" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#g${i})"/>
          ${generateShape(i, w.accent)}
        </svg>
      </div>
      <div class="work-overlay">
        <span>查看详情 →</span>
      </div>
    </div>
    <div class="work-info">
      <div class="work-text">
        <h3 class="work-title">${w.title}</h3>
        <span class="work-cat">${w.category}</span>
      </div>
      <span class="work-year">${w.year}</span>
    </div>
  `;
  track.appendChild(card);
});

function generateShape(i, color) {
  const shapes = [
    `<circle cx="200" cy="150" r="80" fill="none" stroke="${color}" stroke-width="1" opacity="0.4"/>
     <circle cx="200" cy="150" r="60" fill="none" stroke="${color}" stroke-width="1" opacity="0.3"/>
     <circle cx="200" cy="150" r="100" fill="none" stroke="${color}" stroke-width="1" opacity="0.2"/>`,
    `<path d="M 100 200 Q 200 50 300 200 T 500 200" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.5"/>
     <path d="M 80 220 Q 180 80 280 220" fill="none" stroke="${color}" stroke-width="1" opacity="0.3"/>`,
    `<rect x="120" y="80" width="160" height="160" fill="none" stroke="${color}" stroke-width="1" opacity="0.4" transform="rotate(15 200 160)"/>
     <rect x="140" y="100" width="120" height="120" fill="none" stroke="${color}" stroke-width="1" opacity="0.3" transform="rotate(30 200 160)"/>`,
    `<line x1="80" y1="150" x2="320" y2="150" stroke="${color}" stroke-width="1" opacity="0.4"/>
     <line x1="200" y1="40" x2="200" y2="260" stroke="${color}" stroke-width="1" opacity="0.3"/>
     <circle cx="200" cy="150" r="40" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.5"/>`,
    `<polygon points="200,80 280,220 120,220" fill="none" stroke="${color}" stroke-width="1" opacity="0.4"/>
     <polygon points="200,120 260,210 140,210" fill="none" stroke="${color}" stroke-width="1" opacity="0.3"/>`,
    `<path d="M 100 100 L 200 200 L 300 100 L 200 250 Z" fill="none" stroke="${color}" stroke-width="1" opacity="0.4"/>
     <circle cx="200" cy="150" r="30" fill="none" stroke="${color}" stroke-width="1" opacity="0.5"/>`
  ];
  return shapes[i % shapes.length];
}

document.getElementById('workTotal').textContent = String(works.length).padStart(2, '0');

/* ===========================
   加载动画
   =========================== */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    document.body.style.overflow = 'auto';
    triggerReveals(document.querySelector('.hero'));
  }, 1600);
});
document.body.style.overflow = 'hidden';

/* ===========================
   导航栏滚动效果
   =========================== */
const nav = document.getElementById('nav');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
  // 高亮当前导航
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    if (window.scrollY >= top) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}, { passive: true });

/* ===========================
   滚动渐入动画 (IntersectionObserver)
   =========================== */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      triggerReveals(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

document.querySelectorAll('section').forEach(s => observer.observe(s));

function triggerReveals(container) {
  const items = container.querySelectorAll('.reveal-text, .reveal-up, .reveal-zoom');
  items.forEach(el => {
    const delay = parseInt(el.dataset.delay || '0', 10);
    setTimeout(() => el.classList.add('in'), delay * 100);
  });
}

/* ===========================
   数字计数动画
   =========================== */
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 40));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = current;
      }, 30);
      statObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num').forEach(el => statObserver.observe(el));

/* ===========================
   作品横向滚动控制
   =========================== */
const prevBtn = document.getElementById('prevWork');
const nextBtn = document.getElementById('nextWork');
const workCurrent = document.getElementById('workCurrent');

function scrollWorks(dir) {
  const cardWidth = track.querySelector('.work-card').offsetWidth + 32;
  track.scrollBy({ left: cardWidth * dir, behavior: 'smooth' });
}
prevBtn.addEventListener('click', () => scrollWorks(-1));
nextBtn.addEventListener('click', () => scrollWorks(1));

track.addEventListener('scroll', () => {
  const cardWidth = track.querySelector('.work-card').offsetWidth + 32;
  const idx = Math.round(track.scrollLeft / cardWidth);
  workCurrent.textContent = String(Math.min(idx + 1, works.length)).padStart(2, '0');
}, { passive: true });

// 拖拽滚动
let isDown = false, startX, scrollLeft;
track.addEventListener('mousedown', (e) => {
  isDown = true;
  startX = e.pageX - track.offsetLeft;
  scrollLeft = track.scrollLeft;
  track.style.cursor = 'grabbing';
});
track.addEventListener('mouseleave', () => { isDown = false; track.style.cursor = ''; });
track.addEventListener('mouseup', () => { isDown = false; track.style.cursor = ''; });
track.addEventListener('mousemove', (e) => {
  if (!isDown) return;
  e.preventDefault();
  const x = e.pageX - track.offsetLeft;
  track.scrollLeft = scrollLeft - (x - startX) * 1.5;
});

/* ===========================
   自定义光标
   =========================== */
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top = mouseY + 'px';
});

function animateCursor() {
  cursorX += (mouseX - cursorX) * 0.15;
  cursorY += (mouseY - cursorY) * 0.15;
  cursor.style.left = cursorX + 'px';
  cursor.style.top = cursorY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

// 悬停可点击元素时放大
document.querySelectorAll('a, button, .work-card, .connect-item, .badge-3d').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});

/* ===========================
   平滑锚点跳转
   =========================== */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.offsetTop - 0;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ===========================
   视差: Hero 背景与 3D 元素随鼠标移动
   =========================== */
const heroBg = document.querySelector('.hero-gradient');
const visualCard = document.querySelector('.visual-card');
const visualSmile = document.querySelector('.visual-smile');
const visualShapes = document.querySelector('.visual-shapes');
document.querySelector('.hero').addEventListener('mousemove', (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  if (heroBg) heroBg.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
  if (visualCard) visualCard.style.transform = `rotate(2deg) translate(${x * -12}px, ${y * -12}px)`;
  if (visualSmile) visualSmile.style.transform = `translate(${x * -20}px, ${y * -16}px)`;
  if (visualShapes) visualShapes.style.transform = `translate(${x * -24}px, ${y * -8}px)`;
});
document.querySelector('.hero').addEventListener('mouseleave', () => {
  if (visualCard) visualCard.style.transform = '';
  if (visualSmile) visualSmile.style.transform = '';
  if (visualShapes) visualShapes.style.transform = '';
});

/* ===========================
   页脚时间
   =========================== */
function updateTime() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('footerTime').textContent = `SHANGHAI / ${hh}:${mm}`;
}
updateTime();
setInterval(updateTime, 30000);

/* ===========================
   移动端菜单
   =========================== */
const menuToggle = document.getElementById('menuToggle');
const navLinksEl = document.querySelector('.nav-links');
menuToggle.addEventListener('click', () => {
  navLinksEl.classList.toggle('open');
  menuToggle.classList.toggle('active');
});

/* ===========================
   3D 工作证拖拽交互
   =========================== */
const badge3d = document.getElementById('badge3d');
const badgeStage = document.getElementById('badgeStage');

if (badge3d) {
  let isDragging = false;
  let startX = 0, startY = 0;
  let rotX = -4, rotY = -8;       // 当前角度
  let velX = 0, velY = 0;          // 速度（用于惯性）
  let lastX = 0, lastY = 0;
  let rafId = null;
  let idleTimer = null;

  function applyTransform() {
    badge3d.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }

  function startDrag(x, y) {
    isDragging = true;
    startX = x; startY = y;
    lastX = x; lastY = y;
    velX = 0; velY = 0;
    badge3d.classList.add('dragging');
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
  }

  function moveDrag(x, y) {
    if (!isDragging) return;
    const dx = x - lastX;
    const dy = y - lastY;
    rotY += dx * 0.5;
    rotX -= dy * 0.5;
    rotX = Math.max(-45, Math.min(45, rotX));
    velX = -dy * 0.5;
    velY = dx * 0.5;
    lastX = x; lastY = y;
    applyTransform();
  }

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    badge3d.classList.remove('dragging');
    inertiaLoop();
  }

  function inertiaLoop() {
    if (Math.abs(velX) < 0.05 && Math.abs(velY) < 0.05) {
      rafId = null;
      idleTimer = setTimeout(() => {
        badge3d.style.transform = '';
      }, 800);
      return;
    }
    rotX += velX;
    rotY += velY;
    rotX = Math.max(-45, Math.min(45, rotX));
    velX *= 0.92;
    velY *= 0.92;
    applyTransform();
    rafId = requestAnimationFrame(inertiaLoop);
  }

  badge3d.addEventListener('mousedown', (e) => {
    startDrag(e.clientX, e.clientY);
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
  document.addEventListener('mouseup', endDrag);

  badge3d.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    startDrag(t.clientX, t.clientY);
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const t = e.touches[0];
    moveDrag(t.clientX, t.clientY);
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('touchend', endDrag);

  badgeStage.addEventListener('mousemove', (e) => {
    if (isDragging) return;
    const rect = badgeStage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    if (!rafId && !idleTimer) {
      badge3d.style.animation = 'none';
      badge3d.style.transform = `rotateX(${-4 - y * 8}deg) rotateY(${-8 + x * 12}deg)`;
    }
  });
  badgeStage.addEventListener('mouseleave', () => {
    if (!isDragging && !rafId) {
      badge3d.style.transform = '';
      badge3d.style.animation = '';
    }
  });

  badge3d.addEventListener('click', () => {
    if (Math.abs(velX) > 1 || Math.abs(velY) > 1) return;
    badge3d.style.animation = 'none';
    let bounce = 0;
    const bounceAnim = () => {
      bounce += 0.1;
      if (bounce >= Math.PI * 2) {
        badge3d.style.transform = '';
        badge3d.style.animation = '';
        return;
      }
      const s = 1 + Math.sin(bounce) * 0.06;
      badge3d.style.transform = `rotateX(-4deg) rotateY(-8deg) scale(${s})`;
      requestAnimationFrame(bounceAnim);
    };
    bounceAnim();
  });
}
