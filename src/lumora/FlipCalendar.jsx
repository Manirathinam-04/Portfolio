import { useEffect, useRef } from 'react';

const HOLD = 1700, FLIP = 1250;

/** Desk-calendar that flips through `words` (port of the Rishi Thakor skill calendar). */
export default function FlipCalendar({ words, start }) {
  const root = useRef(null);

  useEffect(() => {
    const cal = root.current;
    if (!cal || !start) return undefined;
    const $ = (s, r = cal) => r.querySelector(s);
    const leaf = $('.cal__leaf'), under = $('[data-under]'), face = $('.cal__face');
    const measure = $('.cal__measure'), rings = $('.cal__rings');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = words.length;
    let i = 0, timer = 0, dead = false, resizeT = 0;

    const paint = (page, k) => {
      $('.cal__word', page).textContent = words[k];
      $('.cal__no', page).textContent = `${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    };
    paint(face, 0); paint(under, 1 % n);

    const fit = () => {
      cal.style.fontSize = '';
      const fs = parseFloat(getComputedStyle(cal).fontSize);
      let max = 0;
      for (const w of words) { measure.textContent = w; max = Math.max(max, measure.getBoundingClientRect().width); }
      const wEm = max / fs + 0.86;
      cal.style.setProperty('--cal-w', `${wEm.toFixed(3)}em`);
      const avail = cal.closest('.h1').getBoundingClientRect().width - fs * 0.25;
      if (wEm * fs > avail) cal.style.fontSize = `${((fs * avail) / (wEm * fs)).toFixed(2)}px`;
      const count = Math.max(5, Math.round((wEm - 0.64) / 0.7) + 1);
      rings.innerHTML = '<i></i>'.repeat(count);
      cal.querySelectorAll('.cal__holes').forEach((h) => { h.innerHTML = '<i></i>'.repeat(count); });
    };
    fit();
    document.fonts?.ready.then(fit);
    const onResize = () => { clearTimeout(resizeT); resizeT = setTimeout(fit, 120); };
    window.addEventListener('resize', onResize);

    const flip = () => {
      if (dead) return;
      if (document.hidden) { timer = setTimeout(flip, 600); return; }
      const next = (i + 1) % n;
      if (reduced) { i = next; paint(face, i); paint(under, (i + 1) % n); timer = setTimeout(flip, HOLD + 700); return; }
      face.animate([{ opacity: 1 }, { opacity: 1, offset: 0.285 }, { opacity: 0, offset: 0.295 }, { opacity: 0 }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
      $('.cal__rear', leaf).animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.02)', offset: 0.29 }, { filter: 'brightness(.96)', offset: 0.45 }, { filter: 'brightness(.9)' }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
      const a = leaf.animate([{ transform: 'translateZ(.004em) rotateX(0deg)' }, { transform: 'translateZ(.004em) rotateX(352deg)' }], { duration: FLIP, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'forwards' });
      $('.cal__shade', face).animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.2 }, { opacity: 0, offset: 0.275 }, { opacity: 0 }], { duration: FLIP, easing: 'linear', fill: 'forwards' });
      $('.cal__shade', under).animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: FLIP * 0.9, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
      a.onfinish = () => {
        if (dead) return;
        i = next; paint(face, i);
        leaf.getAnimations({ subtree: true }).forEach((x) => x.cancel());
        cal.querySelectorAll('.cal__shade').forEach((sh) => sh.getAnimations().forEach((x) => x.cancel()));
        paint(under, (i + 1) % n);
        timer = setTimeout(flip, HOLD);
      };
    };
    timer = setTimeout(flip, 1300);
    return () => {
      dead = true; clearTimeout(timer); clearTimeout(resizeT);
      window.removeEventListener('resize', onResize);
      cal.getAnimations({ subtree: true }).forEach((x) => x.cancel());
    };
  }, [words, start]);

  return (
    <span className="cal-line">
      <span className="cal" ref={root} aria-hidden="true">
        <span className="cal__body">
          <span className="cal__stand" />
          <span className="cal__stack">
            <span className="cal__back"><span className="cal__holes" /></span>
            <span className="cal__page" data-under><span className="cal__holes" /><span className="cal__word" /><span className="cal__no" /><span className="cal__shade" /></span>
            <span className="cal__leaf">
              <span className="cal__face"><span className="cal__holes" /><span className="cal__word" /><span className="cal__no" /><span className="cal__shade" /></span>
              <span className="cal__rear"><span className="cal__holes" /></span>
            </span>
          </span>
          <span className="cal__rings" />
        </span>
        <span className="cal__measure" />
      </span>
    </span>
  );
}
