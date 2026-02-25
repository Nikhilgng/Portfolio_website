/* ========================================
   NIKHIL GOUR – 3D PORTFOLIO
   Three.js + GSAP + Interactions
======================================== */

// ================================================
// 1. THREE.JS – ENHANCED PARTICLE BACKGROUND + GLOBE + CONNECTIONS
// ================================================
(function initThreeScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // ---- Particles ----
  const particlesCount = 3000;
  const positions = new Float32Array(particlesCount * 3);
  const colors = new Float32Array(particlesCount * 3);
  const sizes = new Float32Array(particlesCount);

  for (let i = 0; i < particlesCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 25;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 25;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 25;

    const colorChoice = Math.random();
    if (colorChoice < 0.35) {
      colors[i * 3] = 0.22; colors[i * 3 + 1] = 0.74; colors[i * 3 + 2] = 0.97;
    } else if (colorChoice < 0.6) {
      colors[i * 3] = 0.13; colors[i * 3 + 1] = 0.83; colors[i * 3 + 2] = 0.93;
    } else if (colorChoice < 0.8) {
      colors[i * 3] = 0.29; colors[i * 3 + 1] = 0.87; colors[i * 3 + 2] = 0.5;
    } else {
      colors[i * 3] = 0.65; colors[i * 3 + 1] = 0.55; colors[i * 3 + 2] = 0.98;
    }

    sizes[i] = Math.random() * 0.03 + 0.01;
  }

  const particlesGeometry = new THREE.BufferGeometry();
  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particlesMaterial = new THREE.PointsMaterial({
    size: 0.025,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particlesGeometry, particlesMaterial);
  scene.add(particles);

  // ---- Second particle layer (slower, bigger, fewer) ----
  const bgCount = 500;
  const bgPositions = new Float32Array(bgCount * 3);
  for (let i = 0; i < bgCount; i++) {
    bgPositions[i * 3] = (Math.random() - 0.5) * 30;
    bgPositions[i * 3 + 1] = (Math.random() - 0.5) * 30;
    bgPositions[i * 3 + 2] = (Math.random() - 0.5) * 30;
  }
  const bgGeometry = new THREE.BufferGeometry();
  bgGeometry.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
  const bgMaterial = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.04,
    transparent: true,
    opacity: 0.3,
    sizeAttenuation: true,
  });
  const bgParticles = new THREE.Points(bgGeometry, bgMaterial);
  scene.add(bgParticles);

  // ---- Network Globe (wireframe icosahedron) ----
  const globeGeometry = new THREE.IcosahedronGeometry(1.8, 2);
  const globeMaterial = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });
  const globe = new THREE.Mesh(globeGeometry, globeMaterial);
  globe.position.x = 2;
  scene.add(globe);

  // ---- Inner sphere for depth ----
  const innerGeometry = new THREE.IcosahedronGeometry(1.4, 1);
  const innerMaterial = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.06,
  });
  const innerSphere = new THREE.Mesh(innerGeometry, innerMaterial);
  innerSphere.position.x = 2;
  scene.add(innerSphere);

  // ---- Outer ring ----
  const ringGeometry = new THREE.TorusGeometry(2.4, 0.01, 16, 100);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0xa78bfa,
    transparent: true,
    opacity: 0.15,
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.position.x = 2;
  ring.rotation.x = Math.PI / 3;
  scene.add(ring);

  // ---- Node points on globe ----
  const nodeCount = 60;
  const nodeGeometry = new THREE.BufferGeometry();
  const nodePositionsArray = new Float32Array(nodeCount * 3);

  for (let i = 0; i < nodeCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / nodeCount);
    const theta = Math.sqrt(nodeCount * Math.PI) * phi;
    const radius = 1.8;

    nodePositionsArray[i * 3] = radius * Math.cos(theta) * Math.sin(phi) + 2;
    nodePositionsArray[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
    nodePositionsArray[i * 3 + 2] = radius * Math.cos(phi);
  }

  nodeGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositionsArray, 3));

  const nodeMaterial = new THREE.PointsMaterial({
    color: 0x4ade80,
    size: 0.06,
    transparent: true,
    opacity: 0.7,
  });

  const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
  scene.add(nodes);

  // ---- Connection lines between nodes ----
  const linePositions = [];
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      const dx = nodePositionsArray[i * 3] - nodePositionsArray[j * 3];
      const dy = nodePositionsArray[i * 3 + 1] - nodePositionsArray[j * 3 + 1];
      const dz = nodePositionsArray[i * 3 + 2] - nodePositionsArray[j * 3 + 2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < 1.2) {
        linePositions.push(
          nodePositionsArray[i * 3], nodePositionsArray[i * 3 + 1], nodePositionsArray[i * 3 + 2],
          nodePositionsArray[j * 3], nodePositionsArray[j * 3 + 1], nodePositionsArray[j * 3 + 2]
        );
      }
    }
  }

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.06 });
  const connectionLines = new THREE.LineSegments(lineGeometry, lineMaterial);
  scene.add(connectionLines);

  // ---- Mouse interaction ----
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // ---- Animation loop ----
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    targetX += (mouseX * 0.5 - targetX) * 0.02;
    targetY += (mouseY * 0.5 - targetY) * 0.02;

    // Rotate particles
    particles.rotation.y = elapsed * 0.04 + targetX * 0.3;
    particles.rotation.x = targetY * 0.15;

    bgParticles.rotation.y = elapsed * 0.015;
    bgParticles.rotation.x = elapsed * 0.01;

    // Rotate globe
    globe.rotation.y = elapsed * 0.15 + targetX * 0.5;
    globe.rotation.x = elapsed * 0.1 + targetY * 0.3;
    innerSphere.rotation.y = -elapsed * 0.1;
    innerSphere.rotation.x = elapsed * 0.08;
    nodes.rotation.y = globe.rotation.y;
    nodes.rotation.x = globe.rotation.x;
    connectionLines.rotation.y = globe.rotation.y;
    connectionLines.rotation.x = globe.rotation.x;

    ring.rotation.z = elapsed * 0.2;
    ring.rotation.x = Math.PI / 3 + Math.sin(elapsed * 0.3) * 0.1;

    // Pulse particle opacity
    particlesMaterial.opacity = 0.6 + Math.sin(elapsed * 0.5) * 0.15;

    renderer.render(scene, camera);
  }

  animate();

  // ---- Resize ----
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();


// ================================================
// 2. GSAP – HERO ANIMATIONS (Enhanced)
// ================================================
gsap.registerPlugin(ScrollTrigger);

// Hero entrance – staggered, dramatic
const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
heroTL
  .to('.hero-badge', { opacity: 1, y: 0, duration: 0.6 }, 0.2)
  .to('.hero-greeting', { opacity: 1, y: 0, duration: 0.7 }, 0.4)
  .to('.hero-name', { opacity: 1, y: 0, duration: 1 }, 0.6)
  .to('.hero-typewriter', { opacity: 1, y: 0, duration: 0.7 }, 1.0)
  .to('.hero-subtext', { opacity: 1, y: 0, duration: 0.7 }, 1.3)
  .to('.hero-cta', { opacity: 1, y: 0, duration: 0.7 }, 1.5)
  .to('.hero-mini-stats', { opacity: 1, y: 0, duration: 0.7 }, 1.7)
  .to('.hero-right', { opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.4)' }, 0.8);


// ================================================
// 2b. TYPEWRITER EFFECT
// ================================================
(function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const words = [
    'EDI Developer',
    'Sterling B2B Expert',
    'AWS Certified',
    'B2B Integration Specialist',
    'ANSI X12 / EDIFACT Pro',
    'Lightwell Framework Dev',
  ];

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 80;

  function type() {
    const current = words[wordIndex];

    if (isDeleting) {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40;
    } else {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 80;
    }

    if (!isDeleting && charIndex === current.length) {
      typeSpeed = 2000; // pause at end
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typeSpeed = 400; // pause before next word
    }

    setTimeout(type, typeSpeed);
  }

  // Start after hero animation
  setTimeout(type, 1500);
})();


// ================================================
// 2c. HERO IMAGE 3D TILT
// ================================================
(function initHeroImageTilt() {
  const wrapper = document.querySelector('.hero-image-wrapper');
  const container = document.getElementById('hero-image-tilt');
  if (!wrapper || !container) return;

  wrapper.addEventListener('mousemove', (e) => {
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    container.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
  });

  wrapper.addEventListener('mouseleave', () => {
    container.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
  });
})();


// ================================================
// 2d. HERO SCROLL PARALLAX with GSAP
// ================================================
gsap.to('.hero-content', {
  scrollTrigger: {
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1,
  },
  y: 100,
  opacity: 0.3,
  ease: 'none',
});

gsap.to('.hero-code-snippet', {
  scrollTrigger: {
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1,
  },
  y: 60,
  opacity: 0,
  ease: 'none',
});


// ================================================
// 3. SCROLL ANIMATIONS (Custom AOS)
// ================================================
function initScrollAnimations() {
  const aosElements = document.querySelectorAll('[data-aos]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-animate');
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  aosElements.forEach(el => observer.observe(el));
}
initScrollAnimations();


// ================================================
// 4. ANIMATED COUNTERS
// ================================================
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        const duration = 2000;
        const start = performance.now();

        function updateCounter(currentTime) {
          const elapsed = currentTime - start;
          const progress = Math.min(elapsed / duration, 1);
          // ease out
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * target);

          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          } else {
            el.textContent = target;
          }
        }
        requestAnimationFrame(updateCounter);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}
initCounters();


// ================================================
// 5. NAVBAR BEHAVIOR
// ================================================
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-links a');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Mobile toggle
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // Active link highlight
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 150;
      if (window.scrollY >= top) {
        current = section.getAttribute('id');
      }
    });
    links.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
})();


// ================================================
// 6. SKILL CARD 3D TILT + GLOW
// ================================================
(function initSkillCards() {
  const cards = document.querySelectorAll('.skill-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;

      // Glow follow
      const percentX = (x / rect.width) * 100;
      const percentY = (y / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${percentX}%`);
      card.style.setProperty('--mouse-y', `${percentY}%`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
})();


// ================================================
// 7. TIMELINE ANIMATIONS
// ================================================
(function initTimeline() {
  const items = document.querySelectorAll('.timeline-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -80px 0px' });

  items.forEach((item, index) => {
    item.style.transitionDelay = `${index * 0.15}s`;
    observer.observe(item);
  });
})();


// ================================================
// 8. PROJECT MODALS
// ================================================
(function initModals() {
  const overlay = document.getElementById('modal-overlay');
  const modalContent = document.getElementById('modal-content');
  const closeBtn = document.querySelector('.modal-close');
  const detailBtns = document.querySelectorAll('.btn-details');
  const allModals = document.querySelectorAll('.modal-data');

  detailBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-modal');
      allModals.forEach(m => m.classList.remove('active'));
      const target = document.getElementById(`modal-${modalId}`);
      if (target) target.classList.add('active');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
      allModals.forEach(m => m.classList.remove('active'));
    }, 400);
  }

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
})();


// ================================================
// 9. EDI FLOW DIAGRAM ANIMATION
// ================================================
(function initFlowDiagram() {
  const nodes = document.querySelectorAll('.flow-node');
  const lines = document.querySelectorAll('.flow-line');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger node reveals
        nodes.forEach((node, i) => {
          setTimeout(() => node.classList.add('visible'), i * 300);
        });
        lines.forEach((line, i) => {
          setTimeout(() => line.classList.add('visible'), i * 300 + 150);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  const section = document.getElementById('experience-flow');
  if (section) observer.observe(section);
})();


// ================================================
// 10. CURSOR GLOW FOLLOW
// ================================================
(function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow || window.innerWidth < 768) return;

  let curX = 0, curY = 0;
  let targetX = 0, targetY = 0;

  document.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  function animateGlow() {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    glow.style.left = curX + 'px';
    glow.style.top = curY + 'px';
    requestAnimationFrame(animateGlow);
  }
  animateGlow();
})();


// ================================================
// 11. CONTACT FORM (UI only)
// ================================================
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;

    btn.innerHTML = '<span>Message Sent! ✅</span>';
    btn.style.background = 'linear-gradient(135deg, #4ade80, #22d3ee)';

    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.style.background = '';
      form.reset();
    }, 3000);
  });
})();


// ================================================
// 12. SMOOTH SCROLL (enhanced)
// ================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


// ================================================
// 13. PARALLAX ON SECTIONS
// ================================================
(function initParallax() {
  const sections = document.querySelectorAll('section:not(#hero)');

  window.addEventListener('scroll', () => {
    sections.forEach(section => {
      const speed = 0.03;
      const rect = section.getBoundingClientRect();
      const offset = rect.top * speed;
      section.style.transform = `translateY(${offset}px)`;
    });
  });
})();


// ================================================
// 14. PAGE LOAD
// ================================================
window.addEventListener('load', () => {
  document.body.style.opacity = '1';
});
