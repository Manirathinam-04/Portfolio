import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import './lumora.css';
import { AppCtx } from './ctx';
import { Loader, NavMenu, RequestModal } from './Overlays';
import { AbilityCard, Doors } from './Extras';
import PullCord from './PullCord';
import { PAGES, ServicePage, StoryPage } from './Pages';
import { About, Experience, Footer, Header, Hero, Portfolio, Skills, Stats } from './Sections';

const P_NAME = 'Manirathinam';
const FONT_BASE = 16, BASE_W = 1920, COEF = 0.6666;
function applyAdaptiveGrid() {
  const reduction = ((BASE_W - window.innerWidth) / BASE_W) * 100;
  const size = FONT_BASE - (FONT_BASE * (reduction * COEF)) / 100;
  if (size > FONT_BASE) document.documentElement.style.fontSize = `${size}px`;
  else document.documentElement.style.removeProperty('font-size');
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenu] = useState(false);
  const [modalOpen, setModal] = useState(false);
  const [abilityOpen, setAbility] = useState(false);
  const lenis = useRef(null);
  const doorMemo = useRef(-1);
  const parse = () => (window.location.hash.startsWith('#/') ? window.location.hash.slice(2) : '');
  const [route, setRoute] = useState(parse);
  const [curtain, setCurtain] = useState(false);
  useEffect(() => { const f = () => setRoute(parse()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('theme', theme); }, [theme]);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    applyAdaptiveGrid();
    window.addEventListener('resize', applyAdaptiveGrid);
    const l = new Lenis({ smoothWheel: true });
    lenis.current = l;
    let raf;
    const loop = (t) => { l.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); l.destroy(); window.removeEventListener('resize', applyAdaptiveGrid); document.documentElement.style.removeProperty('font-size'); };
  }, []);

  const locked = !ready || menuOpen || modalOpen || abilityOpen;
  useEffect(() => {
    const l = lenis.current, h = document.documentElement;
    if (locked) { l?.stop(); h.style.cssText += ';position:relative;overflow:hidden;height:100%'; }
    else { l?.start(); h.style.removeProperty('position'); h.style.removeProperty('overflow'); h.style.removeProperty('height'); }
  }, [locked]);

  const api = useMemo(() => { const api = {
    ready, menuOpen, modalOpen, theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    openMenu: () => setMenu(true), closeMenu: () => setMenu(false),
    openModal: () => setModal(true), closeModal: () => setModal(false),
    abilityOpen, openAbility: () => setAbility(true), closeAbility: () => setAbility(false),
    route, lastDoor: () => doorMemo.current, setLastDoor: (n) => { doorMemo.current = n; },
    backToDoors: () => api.navigate('', () => { const el = document.getElementById('doors'); if (el) lenis.current?.scrollTo(el, { immediate: true, offset: -40 }); }),
    navigate: (r, after) => {
      setCurtain(true); setMenu(false);
      setTimeout(() => {
        window.location.hash = r ? `#/${r}` : '#/';
        lenis.current?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0);
        if (after) setTimeout(after, 150);
        setTimeout(() => setCurtain(false), 120);
      }, 520);
    },
    go: (id) => {
      const scroll = () => { const el = document.getElementById(id); if (el) lenis.current?.scrollTo(el, { duration: 1.2 }); };
      if (parse()) api.navigate('', scroll); else setTimeout(scroll, 120);
    },
  }; return api; }, [ready, menuOpen, modalOpen, abilityOpen, theme, route]);
  const done = useCallback(() => setReady(true), []);

  return (
    <AppCtx.Provider value={api}>
      <a className="skip" href="#main">Skip to content</a>
      <Loader onDone={done} />
      <Header />
      {ready && <PullCord />}
      <main id="main">
        {route === 'story' ? <StoryPage /> : PAGES[route] ? <ServicePage key={route} slug={route} />
          : <><Hero /><About /><Doors /><Portfolio /><Skills /><Experience /><Stats /></>}
      </main>
      <Footer />
      <div className={`curtain ${curtain ? 'on' : ''}`} aria-hidden="true"><span>{P_NAME}</span></div>
      <NavMenu />
      <RequestModal />
      <AbilityCard />
    </AppCtx.Provider>
  );
}
