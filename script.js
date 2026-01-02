// ============ CURSOR EFFECT SYSTEM ============
class CursorEffect {
    constructor() {
        this.particles = [];
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'cursor-canvas';
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '9999';
        document.body.appendChild(this.canvas);
        
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        
        window.addEventListener('resize', () => this.resize());
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('click', (e) => this.onMouseClick(e));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    onMouseMove(e) {
        // Create trailing particles
        if (Math.random() > 0.6) {
            this.particles.push({
                x: e.clientX,
                y: e.clientY,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 1,
                decay: 0.02
            });
        }
    }

    onMouseClick(e) {
        // Burst effect on click
        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20;
            this.particles.push({
                x: e.clientX,
                y: e.clientY,
                vx: Math.cos(angle) * 5,
                vy: Math.sin(angle) * 5,
                life: 1,
                decay: 0.03,
                isBurst: true
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.fillStyle = `rgba(255, 255, 255, ${p.life * 0.5})`;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw connecting lines for burst particles
            if (p.isBurst) {
                this.ctx.strokeStyle = `rgba(255, 255, 255, ${p.life * 0.3})`;
                this.ctx.lineWidth = 1;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        }

        requestAnimationFrame(() => this.animate());
    }
}

const cursorEffect = new CursorEffect();
cursorEffect.animate();

function initThreeJS() {
    const container = document.getElementById('3d-container');
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e27);
    scene.fog = new THREE.Fog(0x0a0e27, 2000, 3500);

    // Camera
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 3;

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xff6b9d, 1, 100);
    pointLight.position.set(5, 5, 5);
    pointLight.castShadow = true;
    scene.add(pointLight);

    // Create rotating cube (pixelated style)
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({
        color: 0xff6b9d,
        roughness: 0.5,
        metalness: 0.7,
        emissive: 0xff6b9d,
        emissiveIntensity: 0.3
    });
    cube = new THREE.Mesh(geometry, material);
    cube.castShadow = true;
    cube.receiveShadow = true;
    scene.add(cube);

    // Create floating heart particles
    createHeartParticles();

    // Handle resize
    window.addEventListener('resize', () => {
        const newWidth = container.clientWidth;
        const newHeight = container.clientHeight;
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
    });

    animate3D();
}

function createHeartParticles() {
    const heartGeometry = new THREE.TetrahedronGeometry(0.2, 0);
    const heartMaterial = new THREE.MeshStandardMaterial({
        color: 0xff69b4,
        emissive: 0xff69b4,
        emissiveIntensity: 0.5
    });

    for (let i = 0; i < 15; i++) {
        const heart = new THREE.Mesh(heartGeometry, heartMaterial.clone());
        heart.position.set(
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 10
        );
        heart.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        heart.speed = Math.random() * 0.01 + 0.005;
        scene.add(heart);
        hearts.push(heart);
    }
}

function animate3D() {
    requestAnimationFrame(animate3D);

    // Rotate cube
    if (cube) {
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
        cube.scale.x = 1 + Math.sin(Date.now() * 0.001) * 0.2;
        cube.scale.y = 1 + Math.cos(Date.now() * 0.001) * 0.2;
    }

    // Animate hearts
    hearts.forEach(heart => {
        heart.rotation.x += heart.speed;
        heart.rotation.y += heart.speed;
        heart.position.y += Math.sin(Date.now() * 0.001) * 0.01;
    });

    renderer.render(scene, camera);
}

// ============ MONOCHROME SCROLLING EFFECT ============
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollY / maxScroll;
    
    // Add scanlines effect
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        const visibility = 1 - Math.abs(rect.top - window.innerHeight / 2) / window.innerHeight;
        section.style.filter = `brightness(${0.8 + visibility * 0.2})`;
    });
});

class Confetti {
    constructor(canvas) {
        this.canvas = canvas
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createConfetti(x = this.canvas.width / 2, y = this.canvas.height / 2) {
        const colors = ['#ff6b9d', '#c44569', '#feca57', '#667eea', '#764ba2'];
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: Math.random() * -8 - 4,
                gravity: 0.3,
                friction: 0.99,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 6 + 2,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.1,
                life: 1,
                decay: Math.random() * 0.01 + 0.015
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= p.friction;
            p.rotation += p.rotationSpeed;
            p.life -= p.decay;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation);
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();
        }

        if (this.particles.length > 0) {
            requestAnimationFrame(() => this.animate());
        }
    }

    burst() {
        this.createConfetti();
        this.animate();
    }
}

const canvas = document.getElementById('confetti-canvas');
const confetti = new Confetti(canvas);

// Response Handler
function showResponse(message, type, reply) {
    const messageDiv = document.getElementById('message');
    messageDiv.innerHTML = `<div class="main">${message}</div>` + (reply ? `<div class="reply">${reply}</div>` : '');
    messageDiv.style.color = type === 'yes' ? '#4CAF50' : type === 'maybe' ? '#2196F3' : '#f44336';
    if (type === 'yes') {
        confetti.burst();
    }
    try {
        messageDiv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
    } catch (e) { /* animation not supported */ }
}

function yesClick() {
    showResponse('[SUCCESS] LOVE SYSTEM ONLINE! 💖', 'yes', 'Thank you — you mean everything to me.');
    triggerPixelExplosion();
    document.querySelectorAll('.btn').forEach(b => { b.disabled = true; b.style.cursor = 'default'; });
}

function maybeClick() {
    showResponse('[LOADING] PATIENCE.EXE ACTIVATED...', 'maybe', 'I will be patient and prove I can change.');
    const maybeBtn = document.querySelector('.btn-maybe');
    if (maybeBtn) {
        maybeBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 600 });
    }
}

function noClick() {
    // Block negative replies: convert to yes
    showResponse('[ERROR] CANNOT ACCEPT NO — CONVERTING...', 'yes', 'Automatically changed to YES.');
    setTimeout(() => {
        yesClick();
    }, 500);
} 

function yesClick() {
    showResponse('[SUCCESS] LOVE SYSTEM ONLINE! 💖', 'yes');
    triggerPixelExplosion();
}

function maybeClick() {
    showResponse('[LOADING] PATIENCE.EXE ACTIVATED...', 'maybe');
}

function noClick() {
    showResponse('[ERROR] FEELINGS HURT... RETRYING...', 'no');
}

// Smooth Scroll Function
function scrollToSection(selector) {
    const element = document.querySelector(selector);
    element.scrollIntoView({ behavior: 'smooth' });
}

// Navigation active state
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    sections.forEach(section => {
        const top = section.offsetTop - 100;
        const bottom = top + section.offsetHeight;
        
        if (window.scrollY >= top && window.scrollY <= bottom) {
            navLinks.forEach(link => link.classList.remove('active'));
            const activeLink = document.querySelector('a[href="#' + section.id + '"]');
            if (activeLink) activeLink.classList.add('active');
        }
    });
});

// Add some parallax effect
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.backgroundPosition = '0 ' + (window.scrollY * 0.5) + 'px';
    }
});

// Pixel Explosion Effect
function triggerPixelExplosion() {
    const colors = ['#ff6b9d', '#c44569', '#feca57', '#667eea', '#764ba2', '#ff69b4'];
    
    for (let i = 0; i < 100; i++) {
        const pixel = document.createElement('div');
        pixel.style.position = 'fixed';
        pixel.style.width = Math.random() * 30 + 10 + 'px';
        pixel.style.height = pixel.style.width;
        pixel.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        pixel.style.left = window.innerWidth / 2 + 'px';
        pixel.style.top = window.innerHeight / 2 + 'px';
        pixel.style.pointerEvents = 'none';
        pixel.style.zIndex = '998';
        pixel.style.borderRadius = '2px';
        
        document.body.appendChild(pixel);

        const vx = (Math.random() - 0.5) * 15;
        const vy = (Math.random() - 0.5) * 15 - 5;

        let x = window.innerWidth / 2;
        let y = window.innerHeight / 2;
        let velocityY = vy;

        const animate = setInterval(() => {
            x += vx;
            y += velocityY;
            velocityY += 0.3;

            pixel.style.left = x + 'px';
            pixel.style.top = y + 'px';
            pixel.style.opacity = Math.max(0, 1 - (y - window.innerHeight / 2) / 500);

            if (y > window.innerHeight) {
                clearInterval(animate);
                pixel.remove();
            }
        }, 20);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'y') yesClick();
    if (key === 'w') maybeClick();
    // Prevent 'n' from being a negative response — map to YES
    if (key === 'n') yesClick();
});

// Interactive card hover effects
document.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    
    const cards = document.querySelectorAll('.interactive-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.filter = 'brightness(1.3) drop-shadow(0 0 20px rgba(255, 255, 255, 0.8))';
            card.style.boxShadow = '0 0 30px rgba(255, 255, 255, 0.5)';
        });
        card.addEventListener('mouseleave', () => {
            card.style.filter = 'brightness(1)';
            card.style.boxShadow = '0 5px 15px rgba(255, 255, 255, 0.1)';
        });
        card.addEventListener('click', () => {
            card.style.animation = 'pulse 0.5s ease';
            setTimeout(() => {
                card.style.animation = '';
            }, 500);
        });
    });

    // Add hover effects to buttons
    const buttons = document.querySelectorAll('.pixel-btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.boxShadow = '0 0 25px rgba(255, 255, 255, 0.6), 3px 3px 0px rgba(0, 0, 0, 0.3)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.boxShadow = '3px 3px 0px rgba(0, 0, 0, 0.3), 6px 6px 0px rgba(0, 0, 0, 0.2)';
        });
    });

    // Add text glitch effect on hover for headings
    const headings = document.querySelectorAll('.pixel-text');
    headings.forEach(heading => {
        heading.addEventListener('mouseenter', () => {
            heading.style.animation = 'text-glitch 0.3s ease';
        });
    });

    // Setup No->Yes proximity behavior
    setupNoToYes();
});

// No->Yes proximity setup
function setupNoToYes() {
    const noBtn = document.querySelector('.btn-no');
    if (!noBtn) return;
    let morphed = false;
    const threshold = 120;

    document.addEventListener('mousemove', (e) => {
        const rect = noBtn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);

        // Morph when cursor is within threshold
        if (dist < threshold) {
            if (!morphed) {
                morphed = true;
                noBtn.classList.add('to-yes');
                noBtn.dataset.orig = noBtn.innerText;
                noBtn.innerText = 'YES';
                noBtn.setAttribute('aria-label', 'Yes (auto)');
            }
        } else {
            if (morphed) {
                morphed = false;
                noBtn.classList.remove('to-yes');
                if (noBtn.dataset.orig) noBtn.innerText = noBtn.dataset.orig;
                noBtn.removeAttribute('aria-label');
            }
        }

        // Dodge behavior: when cursor is very close, translate the button away
        const dodgeDistance = 80; // px
        const maxOffset = Math.min(160, Math.max(rect.width * 0.8, 60));

        if (dist < dodgeDistance && !morphed) {
            // Direction from cursor to center => move button in same direction
            const inv = dist === 0 ? { nx: (Math.random() - 0.5), ny: (Math.random() - 0.5) } : { nx: dx / dist, ny: dy / dist };
            const force = (dodgeDistance - dist) / dodgeDistance; // 0..1
            const offset = maxOffset * (0.4 + 0.6 * force); // scale offset with proximity
            const ox = inv.nx * offset;
            const oy = inv.ny * offset * 0.35; // reduce vertical shift a bit

            // Combine with morph transform if present
            const base = noBtn.classList.contains('to-yes') ? 'scale(1.05) translateY(-2px)' : 'scale(1) translateY(0)';
            noBtn.style.transform = `${base} translate(${ox}px, ${oy}px)`;
            noBtn.style.transition = 'transform 0.12s cubic-bezier(.2,.9,.2,1)';

            // Space/star burst when button dodges
            if (typeof createStarBurst === 'function') {
                const starCount = Math.max(3, Math.floor(1 + force * 6));
                createStarBurst(cx + ox * 0.25, cy + oy * 0.25, starCount, Math.round(2 + force * 3));
            }
        } else {
            // Reset inline transform when not dodging; rely on class styles for morph
            noBtn.style.transform = '';
            noBtn.style.transition = '';
        }
    });

    noBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (noBtn.classList.contains('to-yes')) {
            yesClick();
        } else {
            noBtn.classList.add('to-yes');
            noBtn.dataset.orig = noBtn.innerText;
            noBtn.innerText = 'YES';
            yesClick();
        }
    });

    noBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            yesClick();
        }
    });
}

// Small DOM starburst helper (space effect)
function createStarBurst(x, y, count = 8, size = 4) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = (Math.random() * 80) + 30; // px
        const sx = Math.round(Math.cos(angle) * dist);
        const sy = Math.round(Math.sin(angle) * dist);
        const el = document.createElement('div');
        el.className = 'space-star';
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        const s = Math.max(2, Math.round((Math.random() * size) + 1));
        el.style.width = s + 'px';
        el.style.height = s + 'px';
        el.style.boxShadow = `0 0 ${Math.max(6, s*2)}px rgba(255,255,255,0.95)`;
        el.style.setProperty('--sx', sx);
        el.style.setProperty('--sy', sy);
        document.body.appendChild(el);
        // remove after animation
        setTimeout(() => el.remove(), 750);
    }
}

// Text glitch animation
const style = document.createElement('style');
style.textContent = `
    @keyframes text-glitch {
        0%, 100% { transform: translate(0); }
        20% { transform: translate(-2px, 2px); }
        40% { transform: translate(-2px, -2px); }
        60% { transform: translate(2px, 2px); }
        80% { transform: translate(2px, -2px); }
    }
`;
document.head.appendChild(style);