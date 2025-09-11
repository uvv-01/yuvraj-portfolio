// Basic Three.js scene for the portfolio hero background
// Creates a rotating ECE-inspired composition: board plane + sine wave line + particles

(function() {
    const canvas = document.getElementById('webgl');
    const loadingScreen = document.getElementById('loadingScreen');
    const cursorGlow = document.getElementById('cursorGlow');

    // Loading screen management
    function hideLoadingScreen() {
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }

    // Hide loading screen after video loads
    const bgVideo = document.getElementById('bgVideo');
    if (bgVideo) {
        bgVideo.addEventListener('loadeddata', hideLoadingScreen);
        // Fallback: hide after 3 seconds if video doesn't load
        setTimeout(hideLoadingScreen, 3000);
    }

    // Glowing cursor effect
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let rotationAngle = 0;

    function updateCursor() {
        // Smooth cursor following
        cursorX += (mouseX - cursorX) * 0.1;
        cursorY += (mouseY - cursorY) * 0.1;
        
        // Update rotation based on mouse movement
        const deltaX = mouseX - cursorX;
        const deltaY = mouseY - cursorY;
        const speed = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        if (speed > 0.1) {
            rotationAngle += speed * 0.01;
        }

        if (cursorGlow) {
            cursorGlow.style.left = cursorX + 'px';
            cursorGlow.style.top = cursorY + 'px';
            cursorGlow.style.transform = `translate(-50%, -50%) rotate(${rotationAngle}deg)`;
        }
    }

    // Mouse move event
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        if (cursorGlow) {
            cursorGlow.style.opacity = '0';
        }
    });

    // Show cursor when entering window
    document.addEventListener('mouseenter', () => {
        if (cursorGlow) {
            cursorGlow.style.opacity = '1';
        }
    });

    // Animation loop for cursor
    function animateCursor() {
        updateCursor();
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // --- UI behavior (runs even if THREE is missing) ---

    // Smooth scroll for nav links (always enable)
    document.querySelectorAll('.nav a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
            const href = a.getAttribute('href');
            if (!href) return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Scroll reveal animations (always enable)
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('show');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    } else {
        // Fallback: reveal everything
        document.querySelectorAll('.reveal').forEach((el) => el.classList.add('show'));
    }

    // Minimal slider logic
    (function initSlider() {
        const slider = document.querySelector('#project-slide .slider');
        if (!slider) return;
        const slidesContainer = slider.querySelector('.slides');
        const slideEls = Array.from(slidesContainer.querySelectorAll('.slide'));
        if (slideEls.length === 0) return;

        // Wrap slides in a track for transform animation
        const track = document.createElement('div');
        track.className = 'slides-track';
        slideEls.forEach((s) => track.appendChild(s));
        slidesContainer.appendChild(track);

        let current = 0;
        function update() {
            const offset = -current * 100;
            track.style.transform = `translateX(${offset}%)`;
        }
        function goNext() { current = (current + 1) % slideEls.length; update(); }
        function goPrev() { current = (current - 1 + slideEls.length) % slideEls.length; update(); }

        const prevBtn = slider.querySelector('.prev');
        const nextBtn = slider.querySelector('.next');
        prevBtn && prevBtn.addEventListener('click', goPrev);
        nextBtn && nextBtn.addEventListener('click', goNext);

        // Swipe support
        let startX = null;
        slidesContainer.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
        slidesContainer.addEventListener('touchend', (e) => {
            if (startX == null) return;
            const dx = (e.changedTouches[0].clientX - startX);
            if (Math.abs(dx) > 40) { dx < 0 ? goNext() : goPrev(); }
            startX = null;
        });

        // Autoplay every 3 seconds, with pause on hover and when tab hidden
        let autoplayId = null;
        function startAutoplay() {
            stopAutoplay();
            autoplayId = setInterval(goNext, 3000);
        }
        function stopAutoplay() {
            if (autoplayId) {
                clearInterval(autoplayId);
                autoplayId = null;
            }
        }
        // Pause on hover over the whole slider area
        slider.addEventListener('mouseenter', stopAutoplay);
        slider.addEventListener('mouseleave', startAutoplay);
        // Pause when tab not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopAutoplay(); else startAutoplay();
        });
        // Reset autoplay on manual interactions so timing feels natural
        ;[prevBtn, nextBtn].forEach((btn) => btn && btn.addEventListener('click', () => { startAutoplay(); }));
        slidesContainer.addEventListener('touchend', () => { startAutoplay(); });

        update();
        startAutoplay();
    })();

    // Scroll to top functionality
    const scrollToTopBtn = document.getElementById('scrollToTop');
    if (scrollToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                scrollToTopBtn.classList.add('visible');
            } else {
                scrollToTopBtn.classList.remove('visible');
            }
        });

        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // --- 3D background: only if THREE is available ---
    if (canvas && typeof THREE !== 'undefined') {
        const scene = new THREE.Scene();
        scene.fog = new THREE.Fog(0x0b0d12, 10, 60);

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
        camera.position.set(0, 1.6, 8);

        const ambient = new THREE.AmbientLight(0x88aaff, 0.6);
        scene.add(ambient);
        const dir = new THREE.DirectionalLight(0x9fd4ff, 0.8);
        dir.position.set(5, 6, 3);
        scene.add(dir);

        const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(20, 12, 30, 18),
            new THREE.MeshStandardMaterial({ color: 0x14324a, roughness: 0.9, metalness: 0.05, side: THREE.DoubleSide, wireframe: true })
        );
        plane.rotation.x = -Math.PI / 2.2;
        plane.position.y = -1.2;
        scene.add(plane);

        const points = [];
        const waveLen = 200;
        for (let i = 0; i < waveLen; i++) {
            const x = (i / (waveLen - 1)) * 16 - 8;
            const y = Math.sin(i * 0.12) * 0.6 + 0.3;
            const z = 0;
            points.push(new THREE.Vector3(x, y, z));
        }
        const waveGeo = new THREE.BufferGeometry().setFromPoints(points);
        const waveMat = new THREE.LineBasicMaterial({ color: 0x9fd4ff, linewidth: 2 });
        const wave = new THREE.Line(waveGeo, waveMat);
        wave.position.z = -1.2;
        scene.add(wave);

        const count = 600;
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const ix = i * 3;
            pos[ix] = (Math.random() - 0.5) * 30;
            pos[ix + 1] = Math.random() * 6 + 0.2;
            pos[ix + 2] = (Math.random() - 0.5) * 30;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const pMat = new THREE.PointsMaterial({ size: 0.04, color: 0xffffff, opacity: 0.85, transparent: true });
        const pointsMesh = new THREE.Points(pGeo, pMat);
        scene.add(pointsMesh);

        const mouse = new THREE.Vector2(0, 0);
        window.addEventListener('mousemove', (e) => {
            mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        });

        const clock = new THREE.Clock();
        function animate() {
            const t = clock.getElapsedTime();

            const attr = wave.geometry.getAttribute('position');
            for (let i = 0; i < attr.count; i++) {
                const x = attr.getX(i);
                const y = Math.sin((x + t * 2) * 1.2) * 0.6 + 0.3;
                attr.setY(i, y);
            }
            attr.needsUpdate = true;

            camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.05;
            camera.position.y += (1.6 + mouse.y * 0.4 - camera.position.y) * 0.05;
            camera.lookAt(0, 0.3, 0);

            pointsMesh.rotation.y = t * 0.02;
            plane.rotation.z = Math.sin(t * 0.1) * 0.05;

            renderer.render(scene, camera);
            requestAnimationFrame(animate);
        }
        animate();
    }
})();

