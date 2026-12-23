const sections = [...document.querySelectorAll('#portfolio > .section')];
const sectionLinks = [...document.querySelectorAll('.section-nav a')];
const header = document.querySelector('header');
const customCursor = document.querySelector('.custom-cursor');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const wheelLayout = window.matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)');
const tolerance = 2;
const gestureGap = 500;

const sectionTop = (section) => section.getBoundingClientRect().top + window.scrollY;
const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
const readEnd = (section) => Math.min(maxScroll(), sectionTop(section) + Math.max(0, section.offsetHeight - window.innerHeight));

function currentSection(y) {
    for (let i = sections.length - 1; i > 0; i--) {
        if (sectionTop(sections[i]) <= y + tolerance) return i;
    }
    return 0;
}

let activeIndex = -1;
function updateNavigation() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 20);
    const index = currentSection(y);
    if (index === activeIndex) return;
    activeIndex = index;
    sectionLinks.forEach((link, i) => {
        if (i === index) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    });
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

if (customCursor) {
    window.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        customCursor.style.left = `${event.clientX}px`;
        customCursor.style.top = `${event.clientY}px`;
        customCursor.classList.add('is-visible');
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
        customCursor.classList.remove('is-visible');
    });
}

function setupMotion() {
    const { gsap, ScrollToPlugin } = window;
    if (!gsap || !ScrollToPlugin) return;
    gsap.registerPlugin(ScrollToPlugin);

    let scrollTween;
    let heldDirection = 0;
    let releaseAt = 0;

    function scrollTo(y) {
        scrollTween?.kill();
        if (reduceMotion.matches) {
            window.scrollTo({ top: Math.min(maxScroll(), y), behavior: 'instant' });
            return;
        }
        scrollTween = gsap.to(window, {
            scrollTo: { y: Math.min(maxScroll(), y), autoKill: true },
            duration: 0.8,
            ease: 'power2.inOut',
        });
    }

    window.addEventListener('wheel', (event) => {
        if (!wheelLayout.matches || !event.cancelable ||
            event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
            !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

        const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
        const direction = Math.sign(delta);
        const now = performance.now();
        // Do not let the momentum from one gesture carry into another section.
        if (scrollTween?.isActive() || (direction === heldDirection && now < releaseAt)) {
            event.preventDefault();
            heldDirection = direction;
            releaseAt = now + gestureGap;
            return;
        }

        const y = window.scrollY;
        const index = currentSection(y);
        const current = sections[index];
        const top = sectionTop(current);
        const end = readEnd(current);
        // Keep the About section's long, sticky profile content natively scrollable.
        const hasReadingSpace = current.id === 'about' && end - top > tolerance;
        const last = index === sections.length - 1;

        if (last && direction > 0) return;
        if (hasReadingSpace) {
            const boundary = direction > 0 ? end : top;
            if ((boundary - y) * direction > tolerance) {
                if ((y + delta - boundary) * direction < 0) return;
                event.preventDefault();
                window.scrollTo({ top: boundary, behavior: 'instant' });
                heldDirection = direction;
                releaseAt = now + gestureGap;
                return;
            }
        }

        const next = sections[index + direction];
        if (!next) return;
        const destination = direction > 0 ? sectionTop(next) :
            !hasReadingSpace && y > top + tolerance ? top : readEnd(next);
        event.preventDefault();
        heldDirection = direction;
        releaseAt = now + gestureGap;
        scrollTo(destination);
    }, { passive: false });

    document.querySelectorAll('header a[href^="#"], .section-nav a, .top-btn').forEach((link) => {
        link.addEventListener('click', (event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey ||
                event.altKey || reduceMotion.matches) return;
            const hash = link.getAttribute('href');
            const target = document.getElementById(hash.slice(1));
            if (!target) return;

            event.preventDefault();
            if (window.location.hash !== hash) history.pushState(null, '', hash);
            target.focus({ preventScroll: true });
            scrollTo(sectionTop(target));
        });
    });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                observer.unobserve(entry.target);
                if (!reduceMotion.matches) {
                    gsap.from(entry.target, { x: -32, opacity: 0.4, duration: 1.6, ease: 'power2.out', clearProps: 'transform,opacity' });
                }
            }
        }, { threshold: 0.25, rootMargin: '-70px 0px 0px 0px' });

        document.querySelectorAll('.section-heading').forEach((heading) => observer.observe(heading));
    }
}

// Let the deferred CDN dependencies finish before enabling GSAP enhancements.
if (document.readyState === 'complete' || window.ScrollToPlugin) setupMotion();
else document.addEventListener('DOMContentLoaded', setupMotion, { once: true });
