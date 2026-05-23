/* ═══════════════════════════════════════════════
   FEMINA MOL.N PORTFOLIO — MAIN.JS
   Three.js · GSAP · Typed · Particles · Tilt
════════════════════════════════════════════════ */

'use strict';

/* ── UTILITIES ────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ═══════════════════════════════════════════════
   1. PRELOADER
════════════════════════════════════════════════ */
function initPreloader() {
  const preloader = $('#preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hide');
      document.body.style.overflow = '';
      startHeroAnimations();
    }, 2400);
  });
  document.body.style.overflow = 'hidden';
}

/* ═══════════════════════════════════════════════
   2. CUSTOM CURSOR
════════════════════════════════════════════════ */
function initCursor() {
  const cursor = $('#cursor');
  const follower = $('#cursor-follower');
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Smooth follower
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effect
  const hoverTargets = $$('a, button, .project-card, .skill-card, .service-card, .nav-link');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '18px'; cursor.style.height = '18px';
      follower.style.width = '56px'; follower.style.height = '56px';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '10px'; cursor.style.height = '10px';
      follower.style.width = '36px'; follower.style.height = '36px';
    });
  });
}

/* ═══════════════════════════════════════════════
   3. THREE.JS HERO BACKGROUND
════════════════════════════════════════════════ */
function initThreeJS() {
  const canvas = $('#hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 5;

  // Floating icosahedra
  const geometries = [
    new THREE.IcosahedronGeometry(0.6, 0),
    new THREE.IcosahedronGeometry(0.35, 0),
    new THREE.IcosahedronGeometry(0.25, 0),
    new THREE.OctahedronGeometry(0.5, 0),
    new THREE.OctahedronGeometry(0.3, 0),
    new THREE.TetrahedronGeometry(0.45, 0),
    new THREE.DodecahedronGeometry(0.3, 0),
  ];

  const colors = [0x8b5cf6, 0xc084fc, 0xec4899, 0x22d3ee, 0xa855f7, 0xf472b6, 0x6d28d9];
  const meshes = [];

  geometries.forEach((geo, i) => {
    const mat = new THREE.MeshPhongMaterial({
      color: colors[i % colors.length],
      wireframe: true,
      opacity: 0.2 + (i % 3) * 0.05,
      transparent: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 4 - 3
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    mesh.userData = {
      speedX: (Math.random() - 0.5) * 0.004,
      speedY: (Math.random() - 0.5) * 0.004,
      speedZ: (Math.random() - 0.5) * 0.004,
      floatSpeed: 0.3 + Math.random() * 0.5,
      floatOffset: Math.random() * Math.PI * 2,
    };
    scene.add(mesh);
    meshes.push(mesh);
  });

  // Particle field
  const particleCount = 600;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 30;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x8b5cf6, size: 0.03, transparent: true, opacity: 0.5
  });
  scene.add(new THREE.Points(particleGeo, particleMat));

  // Lighting
  scene.add(new THREE.AmbientLight(0x222244, 1));
  const pLight = new THREE.PointLight(0x8b5cf6, 2, 15);
  pLight.position.set(0, 0, 3);
  scene.add(pLight);
  const pLight2 = new THREE.PointLight(0xec4899, 1.5, 15);
  pLight2.position.set(5, -3, 2);
  scene.add(pLight2);

  // Mouse parallax
  let mouseX3D = 0, mouseY3D = 0;
  document.addEventListener('mousemove', e => {
    mouseX3D = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY3D = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  const clock = new THREE.Clock();
  function animate3D() {
    const t = clock.getElapsedTime();
    meshes.forEach(m => {
      m.rotation.x += m.userData.speedX;
      m.rotation.y += m.userData.speedY;
      m.rotation.z += m.userData.speedZ;
      m.position.y += Math.sin(t * m.userData.floatSpeed + m.userData.floatOffset) * 0.001;
    });
    camera.position.x += (mouseX3D * 0.5 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY3D * 0.3 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
    requestAnimationFrame(animate3D);
  }
  animate3D();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ═══════════════════════════════════════════════
   4. PARTICLES.JS
════════════════════════════════════════════════ */
function initParticles() {
  if (typeof particlesJS === 'undefined') return;
  particlesJS('particles-js', {
    particles: {
      number: { value: 50, density: { enable: true, value_area: 800 } },
      color: { value: ['#8b5cf6', '#ec4899', '#22d3ee'] },
      shape: { type: 'circle' },
      opacity: { value: 0.3, random: true },
      size: { value: 2, random: true },
      line_linked: { enable: true, distance: 120, color: '#8b5cf6', opacity: 0.1, width: 1 },
      move: { enable: true, speed: 1.2, direction: 'none', random: true, out_mode: 'out' }
    },
    interactivity: {
      detect_on: 'canvas',
      events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: true, mode: 'push' }, resize: true },
      modes: { grab: { distance: 140, line_linked: { opacity: 0.4 } }, push: { particles_nb: 3 } }
    },
    retina_detect: true
  });
}

/* ═══════════════════════════════════════════════
   5. TYPED.JS
════════════════════════════════════════════════ */
function initTyped() {
  if (typeof Typed === 'undefined') return;
  new Typed('#typed-text', {
    strings: [
      'digital experiences.',
      'intuitive interfaces.',
      'user journeys.',
      'mobile apps.',
      'visual stories.',
      'seamless flows.'
    ],
    typeSpeed: 55,
    backSpeed: 30,
    backDelay: 1800,
    loop: true,
    smartBackspace: true,
    cursorChar: '|',
  });
}

/* ═══════════════════════════════════════════════
   6. NAVBAR SCROLL & ACTIVE LINKS
════════════════════════════════════════════════ */
function initNavbar() {
  const navbar = $('#navbar');
  const links = $$('.nav-link');
  const sections = $$('section[id]');
  const backToTop = $('#backToTop');
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    // Scrolled class
    navbar.classList.toggle('scrolled', scrollY > 50);

    // Active section
    let current = '';
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    links.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });

    // Back to top
    backToTop.classList.toggle('show', scrollY > 400);
  });

  // Back to top click
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Hamburger
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close mobile nav on link click
  navLinks.addEventListener('click', e => {
    if (e.target.classList.contains('nav-link')) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ═══════════════════════════════════════════════
   7. SCROLL-TRIGGERED ANIMATIONS (lightweight AOS)
════════════════════════════════════════════════ */
function initScrollAnimations() {
  const elements = $$('[data-aos]');
  const delayMap = {};
  elements.forEach(el => {
    const delay = parseInt(el.dataset.aosDelay || '0');
    delayMap.set ? null : (delayMap.set = true);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.aosDelay || '0');
        setTimeout(() => el.classList.add('animated'), delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

/* ═══════════════════════════════════════════════
   8. SKILL BARS ANIMATION
════════════════════════════════════════════════ */
function initSkillBars() {
  const bars = $$('.skill-bar');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const fill = bar.querySelector('.skill-bar-fill');
        const width = bar.dataset.width;
        setTimeout(() => { fill.style.width = width + '%'; }, 200);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(b => observer.observe(b));
}

/* ═══════════════════════════════════════════════
   9. COUNTER ANIMATION
════════════════════════════════════════════════ */
function initCounters() {
  const counters = $$('.stat-num');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = Math.ceil(target / 30);
        const interval = setInterval(() => {
          current += step;
          if (current >= target) { el.textContent = target; clearInterval(interval); }
          else { el.textContent = current; }
        }, 50);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

/* ═══════════════════════════════════════════════
   10. VANILLA TILT
════════════════════════════════════════════════ */
function initTilt() {
  if (typeof VanillaTilt === 'undefined') return;
  VanillaTilt.init($$('[data-tilt]'), { max: 12, speed: 400, glare: true, 'max-glare': 0.2 });
}

/* ═══════════════════════════════════════════════
   11. CONTACT FORM
════════════════════════════════════════════════ */
function initContactForm() {
  const form = $('#contactForm');
  const btn  = $('#submitBtn');
  const successMsg = $('#formSuccess');

  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = $('#name').value.trim();
    const email   = $('#email').value.trim();
    const message = $('#message').value.trim();

    if (!name || !email || !message) {
      // Shake invalid fields
      [name || $('#name'), email || $('#email'), message || $('#message')].forEach(field => {
        if (typeof field === 'string') return;
        field.style.borderColor = '#ec4899';
        setTimeout(() => field.style.borderColor = '', 2000);
      });
      return;
    }

    btn.querySelector('span').textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      btn.querySelector('span').textContent = 'Send Message';
      btn.disabled = false;
      form.reset();
      successMsg.classList.add('show');
      setTimeout(() => successMsg.classList.remove('show'), 5000);
    }, 1500);
  });
}

/* ═══════════════════════════════════════════════
   12. PROFILE IMAGE FALLBACK (use generated one)
════════════════════════════════════════════════ */
function initProfileImages() {
  // Ensure all profile images have a working src
  const profileSrc = 'assets/profile.png';
  $$('#profileImg, #aboutImg, #contactImg, .contact-avatar img').forEach(img => {
    // If src is already profile.png, force reload to clear any cached 404
    if (!img.src || img.naturalWidth === 0) {
      img.src = profileSrc;
    }
    img.addEventListener('error', function() {
      this.src = profileSrc;
    });
  });
}

/* ═══════════════════════════════════════════════
   13. GSAP SCROLL TRIGGERS (optional polish)
════════════════════════════════════════════════ */
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Hero name stagger reveal
  gsap.from('.name-line', {
    y: 80, opacity: 0, duration: 1, stagger: 0.2, ease: 'power3.out', delay: 2.5
  });
  gsap.from('.hero-badge', { y: 30, opacity: 0, duration: .8, ease: 'power3.out', delay: 2.3 });
  gsap.from('.hero-role',  { y: 30, opacity: 0, duration: .8, ease: 'power3.out', delay: 2.7 });
  gsap.from('.hero-description', { y: 30, opacity: 0, duration: .8, ease: 'power3.out', delay: 2.9 });
  gsap.from('.hero-actions',     { y: 30, opacity: 0, duration: .8, ease: 'power3.out', delay: 3.1 });
  gsap.from('.hero-stats',       { y: 30, opacity: 0, duration: .8, ease: 'power3.out', delay: 3.3 });

  // Profile reveal
  gsap.from('.profile-3d-wrapper', {
    scale: 0.7, opacity: 0, duration: 1.2, ease: 'back.out(1.4)', delay: 2.6
  });
  gsap.from('.float-badge', {
    scale: 0, opacity: 0, duration: .6, stagger: .15, ease: 'back.out(2)', delay: 3.2
  });

  // Section reveals
  gsap.utils.toArray('.section-header').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      y: 50, opacity: 0, duration: .9, ease: 'power3.out'
    });
  });
}

/* ═══════════════════════════════════════════════
   14. HERO ANIMATIONS (called after preloader)
════════════════════════════════════════════════ */
function startHeroAnimations() {
  initTyped();
  initParticles();
}

/* ═══════════════════════════════════════════════
   15. MOUSE TRAIL (optional sparkle)
════════════════════════════════════════════════ */
function initMouseTrail() {
  const colors = ['#8b5cf6', '#ec4899', '#22d3ee', '#c084fc'];
  document.addEventListener('mousemove', e => {
    if (Math.random() > 0.85) {
      const spark = document.createElement('div');
      spark.style.cssText = `
        position:fixed; left:${e.clientX}px; top:${e.clientY}px;
        width:5px; height:5px; border-radius:50%;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        pointer-events:none; z-index:9997; opacity:.8;
        transform:translate(-50%,-50%);
        transition:all .6s ease;
      `;
      document.body.appendChild(spark);
      requestAnimationFrame(() => {
        spark.style.opacity = '0';
        spark.style.transform = `translate(-50%,-50%) scale(3)`;
      });
      setTimeout(() => spark.remove(), 600);
    }
  });
}

/* ═══════════════════════════════════════════════
   INIT
════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCursor();
  initThreeJS();
  initNavbar();
  initScrollAnimations();
  initSkillBars();
  initCounters();
  initTilt();
  initContactForm();
  initProfileImages();
  initGSAP();
  initMouseTrail();
});
