/**
 * main.js — Habib Tegar Portfolio
 * Handles: Theme Toggle, Navbar, Hamburger, Scroll Spy, Typing Effect, Scroll Reveal, Stats Counter
 */

/* =============================
   0. THEME TOGGLE (Dark / Light Mode)
   ============================= */
(function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const root = document.documentElement;

    function getSavedTheme() {
        return localStorage.getItem('portfolio-theme') || 'dark';
    }

    function applyTheme(theme, animate = false) {
        if (animate) {
            root.classList.add('theme-transition');
        }
        root.setAttribute('data-theme', theme);
        localStorage.setItem('portfolio-theme', theme);

        if (themeToggle) {
            const isLight = theme === 'light';
            themeToggle.setAttribute('aria-label', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
            themeToggle.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
        }

        if (animate) {
            window.setTimeout(() => {
                root.classList.remove('theme-transition');
            }, 450);
        }
    }

    // Initialize theme state & sync UI
    const currentTheme = getSavedTheme();
    applyTheme(currentTheme, false);

    // Event listener for toggle button
    if (themeToggle) {
        themeToggle.addEventListener('click', (e) => {
            e.preventDefault();
            const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const nextTheme = current === 'light' ? 'dark' : 'light';
            applyTheme(nextTheme, true);
        });
    }
})();

/* =============================
   1. NAVBAR — scroll, hamburger, active indicator & smooth scroll
   ============================= */
(function initNavbar() {
    const navbar    = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks  = document.getElementById('navLinks');
    const overlay   = document.getElementById('navOverlay');

    if (!navbar) return;

    /* --- Sticky navbar on scroll --- */
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    if (!navLinks) return;

    const allNavLinks = Array.from(navLinks.querySelectorAll('.nav-link'));
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const sectionLinks = allNavLinks.filter(link => link.dataset.section);

    /* --- Sliding Cyan Active & Hover Navigation Indicator --- */
    const indicator = document.createElement('span');
    indicator.className = 'nav-active-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    navLinks.appendChild(indicator);

    let hoveredLink = null;

    function positionIndicator(animate = true, explicitTarget = null) {
        const targetLink = explicitTarget || navLinks.querySelector('.nav-link.active');
        if (!targetLink) {
            indicator.style.opacity = '0';
            return;
        }

        // Measure exact text bounds so underline matches label width proportionally
        const range = document.createRange();
        range.selectNodeContents(targetLink);
        const textRect = range.getBoundingClientRect();
        const navRect = navLinks.getBoundingClientRect();

        if (!textRect.width || !navRect.width) return;

        const x = Math.round(textRect.left - navRect.left - navLinks.clientLeft);
        const y = Math.round(textRect.bottom - navRect.top - navLinks.clientTop + 3);
        const w = Math.round(textRect.width);

        if (!animate) {
            indicator.style.transition = 'none';
        }

        indicator.style.width = `${w}px`;
        indicator.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        indicator.style.opacity = '1';

        if (!animate) {
            void indicator.offsetWidth;
            indicator.style.transition = '';
        }
    }

    let scrollSpyLockedUntil = 0;

    function setActiveLink(targetLink, animate = true) {
        if (!targetLink) return;
        let changed = false;
        allNavLinks.forEach(link => {
            const isTarget = link === targetLink;
            if (link.classList.contains('active') !== isTarget) {
                link.classList.toggle('active', isTarget);
                changed = true;
            }
        });
        if (!hoveredLink && (changed || indicator.style.opacity !== '1')) {
            positionIndicator(animate);
        }
    }

    // Initial indicator placement (desktop & standalone pages)
    positionIndicator(false);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => positionIndicator(false, hoveredLink));
    }

    /* --- Open / Close helpers --- */
    function openMenu() {
        if (!hamburger) return;
        hamburger.classList.add('open');
        navLinks.classList.add('open');
        if (overlay) overlay.classList.add('show');
        hamburger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(() => positionIndicator(false, hoveredLink));
    }

    function closeMenu() {
        if (!hamburger) return;
        hoveredLink = null;
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        if (overlay) overlay.classList.remove('show');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    /* --- Hamburger toggle --- */
    if (hamburger) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = hamburger.classList.contains('open');
            isOpen ? closeMenu() : openMenu();
        });
    }

    /* --- Close on overlay click --- */
    if (overlay) overlay.addEventListener('click', closeMenu);

    /* --- Nav link hover, focus & click interactions --- */
    allNavLinks.forEach(link => {
        link.addEventListener('mouseenter', () => {
            hoveredLink = link;
            positionIndicator(true, link);
        });

        link.addEventListener('focusin', () => {
            hoveredLink = link;
            positionIndicator(true, link);
        });

        link.addEventListener('click', (e) => {
            hoveredLink = null;
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    setActiveLink(link, true);
                    scrollSpyLockedUntil = Date.now() + 950;
                    closeMenu();
                    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
                    if (window.lenis) {
                        window.lenis.scrollTo(target, { offset: -(navH - 10) });
                    } else {
                        const top = target.getBoundingClientRect().top + window.scrollY - navH + 10;
                        window.scrollTo({ top, behavior: 'smooth' });
                    }
                }
            } else {
                closeMenu();
            }
        });
    });

    /* --- Restore indicator back to active link when hover/focus ends --- */
    navLinks.addEventListener('mouseleave', () => {
        hoveredLink = null;
        positionIndicator(true);
    });

    navLinks.addEventListener('focusout', (e) => {
        if (!navLinks.contains(e.relatedTarget)) {
            hoveredLink = null;
            positionIndicator(true);
        }
    });

    /* --- Scroll Spy — highlight active nav link & glide indicator --- */
    if (sections.length && sectionLinks.length) {
        function updateScrollSpy() {
            if (Date.now() < scrollSpyLockedUntil) return;

            const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
            const scrollY = window.scrollY + navH + 80;

            let current = sections[0].id;
            sections.forEach(section => {
                if (scrollY >= section.offsetTop) {
                    current = section.id;
                }
            });

            // Ensure last section becomes active at bottom of page even on tall displays
            const atBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 24);
            if (atBottom) {
                current = sections[sections.length - 1].id;
            }

            const matchedLink = sectionLinks.find(link => link.dataset.section === current);
            if (matchedLink) {
                setActiveLink(matchedLink, true);
            }
        }

        let ticking = false;
        function onScrollThrottled() {
            if (!ticking) {
                requestAnimationFrame(() => {
                    updateScrollSpy();
                    ticking = false;
                });
                ticking = true;
            }
        }

        // Release click-lock immediately if user manually interacts with wheel/touch
        const releaseLock = () => { scrollSpyLockedUntil = 0; };
        window.addEventListener('wheel', releaseLock, { passive: true });
        window.addEventListener('touchstart', releaseLock, { passive: true });
        window.addEventListener('scroll', onScrollThrottled, { passive: true });
        updateScrollSpy();
    }

    /* --- Close on Escape key --- */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && hamburger && hamburger.classList.contains('open')) {
            closeMenu();
            hamburger.focus();
        }
    });

    /* --- Close mobile menu & recalculate indicator on window resize --- */
    window.addEventListener('resize', () => {
        if (window.innerWidth > 820) closeMenu();
        requestAnimationFrame(() => positionIndicator(false, hoveredLink));
    }, { passive: true });

    /* --- Prevent nav-links panel click from closing --- */
    navLinks.addEventListener('click', (e) => e.stopPropagation());
})();

/* =============================
   3. TYPING ANIMATION (Hero Role)
   ============================= */
(function initTyping() {
    const el = document.getElementById('typedText');
    if (!el) return;

    const words   = ['Laravel Developer', 'Web Developer', 'Frontend Enthusiast', 'PPLG Student'];
    let wi        = 0;
    let ci        = 0;
    let deleting  = false;

    function type() {
        const word    = words[wi];
        const display = deleting ? word.slice(0, ci - 1) : word.slice(0, ci + 1);
        el.textContent = display;

        if (!deleting) ci++;
        else           ci--;

        let delay = deleting ? 45 : 90;

        if (!deleting && ci === word.length + 1) {
            deleting = true;
            delay    = 2000;
        } else if (deleting && ci === 0) {
            deleting = false;
            wi = (wi + 1) % words.length;
            delay = 350;
        }

        setTimeout(type, delay);
    }

    setTimeout(type, 600);
})();

/* =============================
   4. SCROLL REVEAL (IntersectionObserver)
   ============================= */
(function initScrollReveal() {
    if (typeof gsap !== 'undefined') {
        // High fidelity scroll reveal managed by GSAP + ScrollTrigger in js/animations.js
        return;
    }
    const elements = document.querySelectorAll('[data-aos]');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.aosDelay;
                if (delay) {
                    setTimeout(() => entry.target.classList.add('aos-animate'), parseInt(delay));
                } else {
                    entry.target.classList.add('aos-animate');
                }
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    elements.forEach(el => observer.observe(el));
})();

/* =============================
   5. COUNTER ANIMATION (About stats)
   ============================= */
(async function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    try {
        const projectCounter = document.getElementById('projects-done-count');
        if (projectCounter && typeof projectsData !== 'undefined') {
            projectCounter.setAttribute('data-count', projectsData.length);
        }
    } catch (e) {
        console.error("Failed to update projects count:", e);
    }

    if (typeof gsap !== 'undefined') {
        // High-fidelity counter animation is driven by GSAP ScrollTrigger in js/animations.js
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el     = entry.target;
                const target = parseInt(el.getAttribute('data-count')) || 0;

                if (target === 0) {
                    el.textContent = '0+';
                    observer.unobserve(el);
                    return;
                }

                const step   = Math.max(1, Math.ceil(1200 / (target * 10)));
                let current  = 0;

                const timer = setInterval(() => {
                    current++;
                    el.textContent = current + '+';
                    if (current >= target) {
                        clearInterval(timer);
                        el.textContent = target + '+';
                    }
                }, step);

                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
})();

/* =============================
   6. SKILLS MARQUEE (Ultra-wide screen seamless loop helper)
   ============================= */
(function initSkillsMarquee() {
    const rows = document.querySelectorAll('.skills-marquee-row');
    if (!rows.length) return;

    // Duplikasi otomatis jika layar sangat lebar (>2200px) agar marquee tidak memiliki celah kosong
    function ensureWideScreenCoverage() {
        if (window.innerWidth > 2200) {
            rows.forEach(row => {
                const groups = row.querySelectorAll('.skills-marquee-group');
                if (groups.length < 3) {
                    const clone = groups[0].cloneNode(true);
                    clone.setAttribute('aria-hidden', 'true');
                    row.appendChild(clone);
                }
            });
        }
    }

    ensureWideScreenCoverage();
    window.addEventListener('resize', ensureWideScreenCoverage, { passive: true });
})();

/* =============================
   7. PRELOADER / MODERN EDITORIAL TYPOGRAPHY PRELOADER
   ============================= */
(function initPreloader() {
    const preloader   = document.getElementById('preloader');
    if (!preloader) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progressBar = document.getElementById('preloaderBar');
    const percentEl   = document.getElementById('preloaderPercent');
    const statusEl    = document.getElementById('preloaderStatus');

    // Accessibility check: instant reveal if reduced motion requested
    if (prefersReducedMotion) {
        preloader.setAttribute('aria-hidden', 'true');
        preloader.classList.add('loaded');
        window.__portfolioReady = true;
        window.dispatchEvent(new CustomEvent('portfolio:ready'));
        setTimeout(() => {
            if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
        }, 100);
        return;
    }

    // GSAP Stagger Entrance for Editorial Headline & Metadata
    const chars = preloader.querySelectorAll('.preloader-char');
    const metaTop = preloader.querySelector('.preloader-meta-top');
    const category = preloader.querySelector('.preloader-category');
    const bottomWrap = preloader.querySelector('.preloader-bottom-wrap');

    if (typeof gsap !== 'undefined') {
        if (metaTop) {
            gsap.from(metaTop, {
                y: -14,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out'
            });
        }

        if (chars.length) {
            gsap.from(chars, {
                yPercent: 125,
                opacity: 0,
                rotateZ: 2,
                stagger: 0.032,
                duration: 0.75,
                ease: 'power4.out',
                delay: 0.05
            });
        }

        if (category) {
            gsap.from(category, {
                opacity: 0,
                y: 10,
                duration: 0.55,
                delay: 0.28,
                ease: 'power2.out'
            });
        }

        if (bottomWrap) {
            gsap.from(bottomWrap, {
                y: 14,
                opacity: 0,
                duration: 0.6,
                ease: 'power3.out'
            });
        }
    }

    let currentPercent = 0;
    let targetPercent  = 88;
    let isWindowLoaded = false;
    let isFinished     = false;
    let isExitStarted  = false;

    const stages = [
        { threshold: 0,   text: "INITIALIZING EDITORIAL SYSTEM" },
        { threshold: 30,  text: "CALIBRATING TECH STACK & ASSETS" },
        { threshold: 65,  text: "PREPARING INTERACTIVE SHOWCASE" },
        { threshold: 90,  text: "PORTFOLIO READY" },
        { threshold: 100, text: "WELCOME" }
    ];

    function updateStatus(val) {
        if (!statusEl) return;
        for (let i = stages.length - 1; i >= 0; i--) {
            if (val >= stages[i].threshold) {
                if (statusEl.textContent !== stages[i].text) {
                    statusEl.textContent = stages[i].text;
                }
                break;
            }
        }
    }

    function setPercent(val) {
        currentPercent = Math.min(100, Math.max(0, val));
        if (progressBar) progressBar.style.width = currentPercent + '%';
        if (percentEl) {
            const formatted = String(Math.round(currentPercent)).padStart(2, '0') + '%';
            percentEl.textContent = formatted;
        }
        updateStatus(currentPercent);
    }

    function triggerCurtainExit() {
        if (isExitStarted) return;
        isExitStarted = true;
        preloader.setAttribute('aria-hidden', 'true');

        // Dispatch portfolio:ready right as curtain begins to reveal hero
        window.__portfolioReady = true;
        window.dispatchEvent(new CustomEvent('portfolio:ready'));

        if (typeof gsap !== 'undefined') {
            const exitTl = gsap.timeline({
                onComplete: () => {
                    preloader.classList.add('loaded');
                    setTimeout(() => {
                        if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
                    }, 400);
                }
            });

            // Headline characters lift slightly
            if (chars.length) {
                exitTl.to(chars, {
                    yPercent: -22,
                    opacity: 0.6,
                    duration: 0.35,
                    ease: 'power2.in'
                }, 0);
            }

            // Smooth upward clip-path curtain wipe
            exitTl.to(preloader, {
                clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
                duration: 0.82,
                ease: 'power4.inOut'
            }, 0.08);
        } else {
            preloader.classList.add('loaded');
            setTimeout(() => {
                if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
            }, 850);
        }
    }

    const timer = setInterval(() => {
        if (isFinished) {
            clearInterval(timer);
            return;
        }

        if (!isWindowLoaded) {
            // Progressive smooth increase towards ~88% while awaiting page load
            if (currentPercent < targetPercent) {
                const step = (targetPercent - currentPercent) * 0.12 + 0.8;
                setPercent(currentPercent + step);
            }
        } else {
            // Assets ready: swiftly accelerate to 100% without artificial drag
            if (currentPercent < 100) {
                currentPercent += 5.5;
                setPercent(currentPercent);
            } else {
                setPercent(100);
                isFinished = true;
                clearInterval(timer);

                // Brief pause at 100% (160ms) for high-end perception, then trigger curtain wipe
                setTimeout(triggerCurtainExit, 160);
            }
        }
    }, 22);

    function onAssetsLoaded() {
        isWindowLoaded = true;
    }

    if (document.readyState === 'complete') {
        onAssetsLoaded();
    } else {
        window.addEventListener('load', onAssetsLoaded);
    }

    // Safety timeout: prevents the page from remaining hidden if any external CDN hangs
    setTimeout(() => {
        onAssetsLoaded();
        setTimeout(() => {
            if (!isFinished) {
                setPercent(100);
                isFinished = true;
                clearInterval(timer);
                triggerCurtainExit();
            }
        }, 150);
    }, 2200);
})();



/* =============================
   8. FLOATING BACK TO TOP BUTTON (Smooth Scroll & Auto Visibility)
   ============================= */
(function initFloatingBackToTop() {
    const bttBtn = document.getElementById('floatingBackToTop') || document.getElementById('backToTopBtn');
    if (!bttBtn) return;

    let isVisible = false;
    function checkVisibility() {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        const shouldShow = scrollY > 250;

        if (shouldShow !== isVisible) {
            isVisible = shouldShow;
            bttBtn.classList.toggle('is-visible', isVisible);
        }
    }

    // Scroll listener for auto visibility
    window.addEventListener('scroll', checkVisibility, { passive: true });
    if (window.lenis) {
        window.lenis.on('scroll', checkVisibility);
    }

    // Initial check
    checkVisibility();

    // Click handler for smooth scrolling to top / Home
    bttBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.lenis) {
            window.lenis.scrollTo(0, { duration: 1.15 });
        } else {
            const homeSec = document.getElementById('home');
            if (homeSec) {
                homeSec.scrollIntoView({ behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    });
})();
