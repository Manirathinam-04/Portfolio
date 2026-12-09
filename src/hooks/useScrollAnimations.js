import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Elements revealed in staggered batches as they enter the viewport.
const BATCH_SELECTORS = [
  '.section-wrapper .card',
  '.timeline-item',
  '.credential-row',
  '.spec-item',
  '.resume-point',
  '.skills-filters',
  '.projects-filter-bar',
  '.contact-card',
  '.edu-meta-item',
  '.footer-top-row',
].join(',');

const clear = { clearProps: 'transform,opacity,filter,transition' };

/**
 * Global scroll-driven motion for every section below the hero:
 *  - section headers (tag, title, description) slide/blur in with a stagger
 *  - cards / timeline items / specs reveal in staggered batches
 *  - top scroll-progress bar
 *  - cursor-follow spotlight on cards
 * All of it is skipped when the user prefers reduced motion.
 */
export default function useScrollAnimations() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Reveal via IntersectionObserver: robust against layout shifts
      // (late-loading images / 3D) and works for any viewport size.
      const headerParts = gsap.utils.toArray(
        '.section-header .section-tag, .section-header .section-title, .section-header .section-description'
      );
      const items = gsap.utils.toArray(BATCH_SELECTORS).filter((el) => !headerParts.includes(el));

      gsap.set(headerParts, { opacity: 0, y: 36, filter: 'blur(8px)', transition: 'none' });
      // transition:none stops CSS `transition: all` on cards from fighting GSAP
      gsap.set(items, { opacity: 0, y: 44, transition: 'none' });

      const reveal = (list, vars) => {
        const visible = list.filter((e) => e.isIntersecting).map((e) => e.target);
        visible.forEach((el, i) => {
          io.unobserve(el);
          gsap.to(el, { opacity: 1, y: 0, filter: 'blur(0px)', ...vars, delay: i * vars.step, ...clear });
        });
      };
      const io = new IntersectionObserver(
        (entries) => {
          const head = entries.filter((e) => headerParts.includes(e.target));
          const rest = entries.filter((e) => !headerParts.includes(e.target));
          reveal(head, { duration: 0.9, ease: 'power3.out', step: 0.12 });
          reveal(rest, { duration: 0.8, ease: 'power3.out', step: 0.1 });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
      );
      [...headerParts, ...items].forEach((el) => io.observe(el));

      // Scroll progress bar
      gsap.to('.scroll-progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      });

      // Cursor spotlight on cards (pure CSS variables, no re-render)
      const onMove = (e) => {
        const card = e.target.closest?.('.card');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      // Images/3D load after first paint and shift layout
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener('load', refresh);

      return () => {
        io.disconnect();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('load', refresh);
      };
    });

    return () => mm.revert();
  }, []);
}
