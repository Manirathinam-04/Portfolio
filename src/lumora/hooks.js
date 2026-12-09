import { useEffect, useRef, useState } from 'react';

export function useInView(enabled = true, threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || inView) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); io.disconnect(); }
    }, { threshold, rootMargin: '0px 0px -6% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, inView, threshold]);
  return [ref, inView && enabled];
}

const pad = (n) => String(n).padStart(2, '0');
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export function useClock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return { time: '9:41am', date: '12 March, 2025', live: false };
  const h = now.getHours();
  return {
    time: `${h % 12 || 12}:${pad(now.getMinutes())}${h >= 12 ? 'pm' : 'am'}`,
    date: `${now.getDate()} ${MONTHS[now.getMonth()]}, ${now.getFullYear()}`,
    live: true,
  };
}

/** Keeps a component mounted while it animates out. Returns [mounted, visible]. */
export function useMount(open, ms = 320) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let t, r;
    if (open) {
      setMounted(true);
      r = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    } else {
      setVisible(false);
      t = setTimeout(() => setMounted(false), ms);
    }
    return () => { clearTimeout(t); cancelAnimationFrame(r); };
  }, [open, ms]);
  return [mounted, visible];
}
