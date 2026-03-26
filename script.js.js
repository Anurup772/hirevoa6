document.addEventListener('DOMContentLoaded', () => {

    /* --- GLOBALS & INTERACTIONS --- */

    // Navbar Scrolled State
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if(window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }, {passive:true});

    // Mobile Menu
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if(mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('open');
        });
    }

    // Scroll Animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));


    /* --- GLOBAL MODAL SYSTEM --- */
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    modalOverlay.innerHTML = `
        <div class="modal-content">
            <button class="modal-close"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"></path></svg></button>
            <h3 class="heading-md" id="modal-title">Take Action</h3>
            <p class="text-muted mb-12" id="modal-desc">Complete the short form below.</p>
            <form id="modal-form">
                <input type="text" class="custom-input" placeholder="Your Name" required>
                <input type="email" class="custom-input" placeholder="Email Address" required>
                <button type="submit" class="btn btn-primary" style="width:100%;">Submit Request</button>
            </form>
        </div>
    `;
    document.body.appendChild(modalOverlay);

    const closeModal = () => modalOverlay.classList.remove('active');
    modalOverlay.querySelector('.modal-close').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if(e.target === modalOverlay) closeModal();
    });
    modalOverlay.querySelector('#modal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Action submitted successfully! Welcome to Hirevoa.');
        closeModal();
    });

    // Attach to dynamic buttons (replace dead clicks)
    window.openModal = (title, desc) => {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-desc').textContent = desc || "We'll get back to you shortly.";
        modalOverlay.classList.add('active');
    };


    /* --- CANVAS ANIMATION PRELOAD & RENDER --- */
    
    const canvas = document.getElementById('heroCanvas');
    const scrollContainer = document.querySelector('.hero-scroll-container');
    const preloaderText = document.getElementById('loading-text');
    const preloader = document.getElementById('preloader');

    if (canvas && scrollContainer) {
        const ctx = canvas.getContext('2d');
        const frameCount = 40;
        const frames = [];
        let loadedFrames = 0;
        let isAnimationReady = false;

        // Path formatter (animation-sequence/frame_1.jpg to frame_40.jpg)
        const getFramePath = (index) => `./animation-sequence/frame_${index}.jpg`;

        // Resize Canvas nicely
        const resizeCanvas = (img) => {
            const containerWidth = window.innerWidth;
            const containerHeight = window.innerHeight;
            
            // Maintain aspect ratio or fallback to basic constraints
            const imgAspect = img.width / img.height;
            const containerAspect = containerWidth / containerHeight;
            
            let drawWidth = containerWidth * 0.8;
            let drawHeight = drawWidth / imgAspect;

            if(drawHeight > containerHeight * 0.8) {
                drawHeight = containerHeight * 0.8;
                drawWidth = drawHeight * imgAspect;
            }

            canvas.width = drawWidth;
            canvas.height = drawHeight;
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };

        // Preload Logic
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.onload = () => {
                loadedFrames++;
                if(preloaderText) {
                    preloaderText.textContent = `Loading Hirevoa animation... ${Math.round((loadedFrames/frameCount)*100)}%`;
                }
                if (loadedFrames === frameCount) {
                    initAnimation();
                }
            };
            img.onerror = () => {
                // Ignore missing frames slightly to not stuck UI, but load what we have
                loadedFrames++;
                console.error("Frame failed to load:", img.src);
                if (loadedFrames === frameCount) initAnimation();
            };
            img.src = getFramePath(i);
            console.log("Loading:", img.src);
            frames.push(img);
        }

        const initAnimation = () => {
            isAnimationReady = true;
            if(preloader) {
                preloader.style.opacity = '0';
                setTimeout(() => preloader.style.display = 'none', 500);
            }
            if(frames[0].complete && frames[0].naturalWidth > 0) {
                 resizeCanvas(frames[0]);
            }
            requestAnimationFrame(updateCanvasOnScroll);
        };

        const updateCanvasOnScroll = () => {
            if(!isAnimationReady) return;
            
            const rect = scrollContainer.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            
            let progress = 0;
            if (rect.top <= 0) {
                const maxScroll = Math.max(1, rect.height - viewportHeight);
                progress = Math.abs(rect.top) / maxScroll;
                progress = Math.min(Math.max(progress, 0), 1);
            }

            // Map progress to frame index (0 to 39)
            const frameIndex = Math.max(0, Math.min(
                frameCount - 1,
                Math.floor(progress * frameCount)
            ));

            const img = frames[frameIndex];
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                // Add tiny 3D scale/transform logic if desired based on scroll
                canvas.style.transform = `scale(${1 + (progress * 0.15)}) rotateX(${progress * 5}deg)`;
            }

            // Update hero text opacity based on progress
            const heroText = document.querySelector('.hero-content');
            if(heroText) {
                // Fade in text at the very end of frames (progress > 0.8)
                if (progress > 0.8) {
                    heroText.style.opacity = (progress - 0.8) * 5; // 0 to 1
                    heroText.style.pointerEvents = 'auto';
                } else {
                    heroText.style.opacity = 0;
                    heroText.style.pointerEvents = 'none';
                }
            }
        };

        window.addEventListener('scroll', () => {
            requestAnimationFrame(updateCanvasOnScroll);
        }, {passive: true});

        window.addEventListener('resize', () => {
            if(isAnimationReady && frames[0].complete) {
                resizeCanvas(frames[0]);
            }
        });
    } else {
        // Simple removal of preloader if no canvas present (on subpages)
        if(preloader) {
            preloader.style.opacity = '0';
            setTimeout(() => preloader.style.display = 'none', 500);
        }
    }
});

