import Lenis from 'lenis';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Down Button Logic
    const scrollBtn = document.getElementById('scroll-down-btn');
    if (scrollBtn) {
        scrollBtn.addEventListener('click', () => {
            const methodology = document.getElementById('methodology');
            if (methodology) {
                // Using standard smooth scroll, Lenis intercepts it
                methodology.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // 2. DNA Animation Canvas Logic
    function initDna(canvasId, densityMultiplier = 1) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d', { alpha: true });
        let width, height, t = 0;
        const particles = [];
        const bases = ['A', 'T', 'C', 'G'];

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor(y, offset, char) {
                this.y = y;
                this.offset = offset;
                this.char = char;
            }
            update(time) {
                const angle = this.y * 0.05 + time + this.offset;
                const radius = width < 768 ? 80 : 180;
                
                const x3d = Math.sin(angle) * radius;
                const z3d = Math.cos(angle) * radius;
                const fov = 1000;
                const scale = fov / (fov + z3d);
                
                // Static center alignment (0.5)
                this.x = (width * 0.5) + x3d * scale;
                
                // Original Y positioning
                this.screenY = (this.y * 15) * scale + (height * 0.1);
                
                this.size = 14 * scale;
                this.alpha = scale > 1 ? 1 : 0.2;
            }
            draw() {
                ctx.font = `500 ${this.size}px Inter, sans-serif`;
                ctx.fillStyle = `rgba(0,0,0, ${this.alpha})`;
                ctx.textAlign = 'center';
                ctx.fillText(this.char, this.x, this.screenY);
            }
        }

        for (let i = 0; i < (80 * densityMultiplier); i++) {
            let char = bases[i % 4];
            let pairChar = char === 'A' ? 'T' : (char === 'T' ? 'A' : (char === 'C' ? 'G' : 'C'));
            particles.push(new Particle(i, 0, char));
            particles.push(new Particle(i, Math.PI, pairChar));
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            t += 0.008;
            
            ctx.strokeStyle = 'rgba(0,0,0,0.15)';
            ctx.lineWidth = 1;
            
            for (let i = 0; i < particles.length; i += 2) {
                const p1 = particles[i];
                const p2 = particles[i+1];
                p1.update(t);
                p2.update(t);
                
                // Draw connecting line
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.screenY);
                ctx.lineTo(p2.x, p2.screenY);
                ctx.stroke();
                
                p1.draw();
                p2.draw();
            }
            requestAnimationFrame(animate);
        }
        animate();
    }

    // Initialize Hero DNA canvas
    initDna('hero-canvas', 1.5);

    // 3. Lenis Smooth Scroll
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 4. Scroll Reveal Logic (Intersection Observer)
    function initScrollReveal() {
        const revealItems = document.querySelectorAll('.reveal-item, .reveal-scale, .reveal-blur');
        
        const observerOptions = {
            root: null,
            rootMargin: '100px 0px 50px 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Staggered siblings: find siblings with same class in same parent
                    const parent = entry.target.parentElement;
                    const siblings = parent.querySelectorAll('.reveal-item:not(.is-revealed), .reveal-scale:not(.is-revealed), .reveal-blur:not(.is-revealed)');
                    let staggerIndex = 0;
                    siblings.forEach(sib => {
                        if (sib === entry.target || sib.getBoundingClientRect().top < window.innerHeight) {
                            sib.style.transitionDelay = `${staggerIndex * 100}ms`;
                            sib.classList.add('is-revealed');
                            obs.unobserve(sib);
                            staggerIndex++;
                        }
                    });
                    if (!entry.target.classList.contains('is-revealed')) {
                        entry.target.classList.add('is-revealed');
                        obs.unobserve(entry.target);
                    }
                }
            });
        }, observerOptions);

        revealItems.forEach(item => {
            observer.observe(item);
        });
        
        // Ensure items in initial viewport are instantly revealed
        document.querySelectorAll('#hero .reveal-item').forEach(el => {
            el.classList.add('is-revealed');
        });
    }
    
    initScrollReveal();

    // 5. Sparkles Canvas Background
    function initSparkles(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let width, height;
        const particles = [];

        function resize() {
            width = canvas.width = canvas.offsetWidth || window.innerWidth;
            height = canvas.height = canvas.offsetHeight || window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        for (let i = 0; i < 150; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.2,
                vy: (Math.random() - 0.5) * 0.2,
                size: Math.random() * 1.5,
                alpha: Math.random() * 0.5 + 0.1
            });
        }

        function renderSparkles() {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = '#000000'; // Dark sparkles for Light mode
            
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                
                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;
                
                ctx.globalAlpha = p.alpha + (Math.sin(Date.now() * 0.002 + p.x) * 0.3);
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;
            requestAnimationFrame(renderSparkles);
        }
        renderSparkles();
    }
    initSparkles('sparkles-canvas');

    // 6. Spotlight Navigation
    const spotlightNav = document.getElementById('spotlight-nav');
    if (spotlightNav) {
        const navInner = spotlightNav.querySelector('.spotlight-nav-inner');
        const navItems = spotlightNav.querySelectorAll('.nav-item');
        const ambienceLine = spotlightNav.querySelector('.nav-ambience-line');

        // Mouse spotlight tracking
        navInner.addEventListener('mousemove', (e) => {
            const rect = navInner.getBoundingClientRect();
            navInner.style.setProperty('--spotlight-x', `${e.clientX - rect.left}px`);
        });

        // Update ambience line position
        function updateAmbience(activeItem) {
            if (!activeItem || !ambienceLine) return;
            const navRect = navInner.getBoundingClientRect();
            const itemRect = activeItem.getBoundingClientRect();
            const left = itemRect.left - navRect.left;
            navInner.style.setProperty('--ambience-left', `${left}px`);
            navInner.style.setProperty('--ambience-width', `${itemRect.width}px`);
        }

        // Active section tracking
        const sections = document.querySelectorAll('[id]');
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionId = entry.target.id;
                    navItems.forEach(item => {
                        item.classList.toggle('active', item.dataset.section === sectionId);
                        if (item.dataset.section === sectionId) {
                            updateAmbience(item);
                        }
                    });
                }
            });
        }, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });

        sections.forEach(section => {
            if (section.id && spotlightNav.querySelector(`[data-section="${section.id}"]`)) {
                sectionObserver.observe(section);
            }
        });

        // Click handlers for smooth scroll
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = item.getAttribute('href').replace('#', '');
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    lenis.scrollTo(targetSection, { offset: -80 });
                }
            });
        });

        // Initial ambience position
        requestAnimationFrame(() => {
            const activeItem = spotlightNav.querySelector('.nav-item.active');
            updateAmbience(activeItem);
        });
    }

    // 7. 3D Tilt for Glass Cards
    const cards = document.querySelectorAll('.glass-card, .featured-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const tiltX = (y - centerY) / 20;
            const tiltY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
});
