import { useEffect, useRef, useState } from 'react';
import { portfolioData as D } from '../data/portfolioData';
import { useApp } from './ctx';
import { useClock, useInView } from './hooks';
import LiquidReveal from './LiquidReveal';
import FlipCalendar from './FlipCalendar';
import TechOrbit from './TechOrbit';
import ProjectCover from './Covers';
import { Code2, FileCode, Layers, Mail, Network, Smartphone } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/SocialIcons';
import { AnimLink, ArrowUpRight, CircleDot, Eyebrow, Globe, Lines, MenuIcon, PillButton, Reveal, Words, XIcon } from './ui';

const P = D.profile;
// Transparent cut-out: grayscale by default, colour painted under the cursor.
const HERO_CUTOUT = '/manirathinam-transparent.png';
const SKILLS = ['Flutter Developer', 'Python Developer', 'Mobile App Builder', 'UI/UX Designer'];
const NAV = [
  ['Home', 'home'], ['Flutter', '#/flutter'], ['Python', '#/python'], ['Projects', '#/projects'], ['My Story', '#/story'], ['Contact', 'contact'],
];

export function Header() {
  const { ready, go, navigate, openMenu, openModal } = useApp();
  const pick = (id) => (id === 'contact' ? openModal() : id.startsWith('#/') ? navigate(id.slice(2)) : go(id));
  const { time, date } = useClock();
  return (
    <header className={`hdr rv ${ready ? 'in' : ''}`} style={{ '--y': '-14px', '--d': '150ms' }}>
      <div className="shell hdr-in">
        <span className="hdr-l" aria-hidden="true" />
        <nav className="nav" aria-label="Primary">
          <ul style={{ display: 'flex', gap: '2rem' }}>
            {NAV.map(([n, id]) => (
              <li key={n}><button aria-current={n === 'Home' ? 'page' : undefined} onClick={() => pick(id)}>{n}</button></li>
            ))}
          </ul>
        </nav>
        <div className="hdr-r">
          <div className="clock glass"><span className="l">Local time</span><span className="t">{time}</span><span className="s">•</span><span className="d">{date}</span></div>
          <button className="menu-btn glass" onClick={openMenu} aria-label="Open menu"><span><MenuIcon /> <em>Menu</em></span></button>
        </div>
      </div>
    </header>
  );
}

const STACK = ['Flutter', 'Dart', 'REST API', 'Firebase', 'Postman', 'Git', 'GitHub', 'Figma'];

export function Hero() {
  const { ready, go, openModal, openAbility } = useApp();
  const R = (d, y, s, ex = {}) => ({ '--d': `${d}ms`, '--y': `${y}px`, '--s': s, ...ex });
  const cls = `rv ${ready ? 'in' : ''}`;
  return (
    <section id="home" className="hero">
      <div className="vig" />
      <div className={`stage ${cls}`} style={R(120, 40, 1, { '--d': '120ms' })}>
        <TechOrbit />
        <div className="fig-wm" aria-hidden="true">Mani</div>
        <LiquidReveal src={HERO_CUTOUT} alt="" />
        <button type="button" className="fig-card" onClick={openAbility}>My ability card</button>
      </div>
      <div className="shell hero-grid">
        <div className="hl">
          <div className={cls} style={R(200, 10, 1)}><span className="eyebrow">{P.primaryRole}</span></div>
          <h1 className={`h1 ${ready ? 'in' : ''}`}>
            <span className="sr-only">Hi, I&apos;m Manirathinam. I am a Flutter developer.</span>
            {["Hi, I'm Manirathinam.", 'I am a'].map((l, i) => (
              <span className={`ln ${i ? 'soft' : ''}`} key={l} aria-hidden="true"><span style={{ '--d': `${250 + i * 120}ms` }}>{l}</span></span>
            ))}
            <FlipCalendar words={SKILLS} start={ready} />
          </h1>
          <p className={`hero-p ${cls}`} style={R(650, 14, 1)}>{P.heroTagline}</p>
          <div className={`ctas ${cls}`} style={R(750, 16, 1)}>
            <PillButton arrow="right" onClick={openModal}>Hire me</PillButton>
            <PillButton variant="outline" onClick={() => go('works')}>See my work</PillButton>
          </div>
        </div>
        <div className="hr">
          <div className={`partners ${cls}`} style={R(550, 14, 1)}>
            <p>Tools I work with</p>
            <div className="pgrid">{STACK.map((n) => <span key={n}><CircleDot />{n}</span>)}</div>
          </div>
        </div>
      </div>
      <div className={`shell status ${cls}`} style={R(900, 0, 1)}>
        <span className="avl"><i /> {P.availability}</span><span className="mid">{P.location} · Remote-friendly</span>
        <span className="r">Scroll to explore <span>↓</span></span>
      </div>
    </section>
  );
}

const SOCIAL = [
  { href: P.github, l: 'GitHub', ac: true, Icon: GithubIcon }, { href: P.linkedin, l: 'LinkedIn', Icon: LinkedinIcon }, { href: `mailto:${P.email}`, l: 'Email', Icon: Mail },
];
export function About() {
  return (
    <section id="about">
      <div className="shell about">
        <div className="globe">
          <div className="ph"><img src="/manirathinam-transparent.png" alt="Manirathinam" loading="lazy" /></div>
          <Reveal as="div"><Eyebrow>About me</Eyebrow></Reveal>
          <Reveal className="note" y={12}><Globe /><span>{P.currentFocus}.</span></Reveal>
        </div>
        <div className="stmt">
          <Words parts={[{ t: 'I build cross-platform mobile apps with Flutter — ' }, { t: 'responsive interfaces, API-driven flows, and the reliable details that make them feel production-ready.', muted: true }]} />
          <Reveal className="frow" y={12} delay={200}>
            <div>
              <small>Find me online</small>
              <div className="soc">
                {SOCIAL.map((s) => (
                  <a key={s.l} className={s.ac ? 'ac' : ''} href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" aria-label={s.l}><s.Icon size={16} /></a>
                ))}
              </div>
            </div>
            <PillButton variant="outline" arrow="right" href={P.resumeUrl} download={P.resumeFilename}>Resume</PillButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Portfolio() {
  const { navigate } = useApp();
  return (
    <section id="works">
      <div className="shell works">
        <div className="c">
          <Reveal><Eyebrow box>Portfolio</Eyebrow></Reveal>
          <Lines text="Selected Work" className="h2" delay={120} />
        </div>
        <ul className="cards">
          {[...D.projects, ...D.extraProjects].map((p, i) => (
            <Reveal as="li" key={p.id} y={48} delay={i * 90}>
              <a className="card" href={`#/${p.mockupType ? 'flutter' : 'python'}`} onClick={(e) => { e.preventDefault(); navigate(p.mockupType ? 'flutter' : 'python'); }}>
                <div className="meta"><span>{p.badge}</span><span className="cb"><ArrowUpRight /></span></div>
                <div className="cover" aria-hidden="true"><ProjectCover p={p} /></div>
                <div className="bt">
                  <h3>{p.title}</h3><p>{p.summary}</p>
                  <div className="tags">{p.technologies.slice(0, 3).map((t) => <span className="chip" key={t}>{t}</span>)}</div>
                </div>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

const GROUP_ICON = { 'Mobile Development': Smartphone, 'API & Backend Integration': Network, 'Authentication & Application Flows': Layers, 'Python Development': FileCode };
const pad2 = (n) => String(n).padStart(2, '0');
function Row({ i, title, sub, desc, href }) {
  const Ic = GROUP_ICON[title] || Code2;
  const body = (
    <div className="row">
      <span className="ix">{Ic ? <Ic size={22} /> : pad2(i + 1)}</span>
      <div className="tt"><h3>{title}</h3>{sub && <p className="sk">{sub}</p>}</div>
      <p className="ds">{desc}</p>
      {href && <span className="rb"><ArrowUpRight /></span>}
    </div>
  );
  return <Reveal as="li" y={24} delay={i * 80}>{href ? <a href={href}>{body}</a> : body}</Reveal>;
}

export function Skills() {
  return (
    <section id="services">
      <div className="shell svc">
        <Reveal><Eyebrow>Skills</Eyebrow></Reveal>
        <Lines text="What I do best" className="h2" delay={120} />
        <ul className="rows">
          {D.skills.map((s, i) => <Row key={s.category} i={i} title={s.category} desc={s.description} sub={s.skills.map((k) => k.name).join(' · ')} />)}
        </ul>
      </div>
    </section>
  );
}

export function Experience() {
  const items = [
    ...D.experience.map((e) => ({ when: e.period, title: e.role, org: `${e.organization} · ${e.location}`, desc: e.summary })),
    ...D.education.map((e) => ({ when: e.period, title: e.degree, org: `${e.institution} · ${e.location}`, desc: e.description })),
  ];
  return (
    <section id="experience">
      <div className="shell svc" style={{ paddingTop: 0 }}>
        <Reveal><Eyebrow>My story</Eyebrow></Reveal>
        <Lines text="Let's go back in time." className="h2" delay={120} />
        <ol className="tl">
          {items.map((it, i) => (
            <Reveal as="li" key={it.title} y={24} delay={i * 80}>
              <span className="tl-n">{pad2(i + 1)} / {pad2(items.length)}</span>
              <span className="tl-w">{it.when}</span>
              <div><h3>{it.title}</h3><p className="tl-o">{it.org}</p><p className="tl-d">{it.desc}</p></div>
            </Reveal>
          ))}
        </ol>
        <Reveal className="certs" y={16}>
          <small>Certifications</small>
          {D.certifications.map((c) => <span className="chip dk" key={c.id}>{c.title} · {c.issuer}</span>)}
        </Reveal>
      </div>
    </section>
  );
}

const STATS = [
  { v: D.projects.length, s: '', l: 'Featured apps' }, { v: D.experience.length, s: '', l: 'Internships' },
  { v: D.skills.reduce((n, s) => n + s.skills.length, 0), s: '+', l: 'Skills & tools' }, { v: D.certifications.length, s: '', l: 'Certifications' },
];
function Counter({ v, s }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = ref.current.getBoundingClientRect(), vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh / 2 + r.height / 2)));
      setN(Math.round(p * v));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [v]);
  return <b ref={ref}>{n}{s}</b>;
}
export function Stats() {
  const { ready } = useApp();
  const [ref, inn] = useInView(ready);
  return (
    <section>
      <div className="shell stats-w">
        <Reveal y={40} s={0.99}>
          <div className="stats" ref={ref}>
            <Eyebrow tone="light">By the numbers</Eyebrow>
            <Lines as="h2" text="Proof in the work, not the words." delay={120} />
            <ul className={`sg ${inn ? '' : ''}`}>
              {STATS.map((s, i) => <Reveal as="li" key={s.l} y={20} delay={i * 90}><Counter v={s.v} s={s.s} /><p>{s.l}</p></Reveal>)}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const { go, navigate, openModal } = useApp();
  const jump = (id) => (e) => { e.preventDefault(); go(id); };
  const to = (r) => (e) => { e.preventDefault(); navigate(r); };
  const cats = [['Flutter Development', 'flutter'], ['Python Development', 'python'], ['Projects & Experiments', 'projects'], ['My Story', 'story']];
  return (
    <footer className="ftr" id="contact">
      <div className="shell ftr-in">
        <div className="cta">
          <Lines as="h2" lines={['Need something built?', "Let's make it happen."]} stagger={100} />
          <PillButton variant="light" arrow="up-right" onClick={openModal}>Get in touch</PillButton>
        </div>
        <div className="cols">
          <div><div className="bn">{P.name}</div><p className="tg">{P.heroTagline}</p>
            <p className="avail"><span className="dot" /> {P.isAvailable ? P.availability : 'Currently unavailable'}</p></div>
          <div><h4>Navigate</h4><ul>{[['Home', 'home'], ['About', 'about'], ['Doors', 'doors'], ['Experience', 'experience']].map(([n, id]) => <li key={n}><AnimLink href={`#${id}`} onClick={jump(id)}>{n}</AnimLink></li>)}</ul></div>
          <div><h4>Portfolio</h4><ul>{cats.map(([n, r]) => <li key={r}><AnimLink href={`#/${r}`} onClick={to(r)}>{n}</AnimLink></li>)}</ul></div>
          <div><h4>Elsewhere</h4><ul>
            <li><AnimLink href={P.github} target="_blank" rel="noreferrer">GitHub</AnimLink></li>
            <li><AnimLink href={P.linkedin} target="_blank" rel="noreferrer">LinkedIn</AnimLink></li>
            <li><AnimLink href={`mailto:${P.email}`}>{P.email}</AnimLink></li>
            <li><AnimLink href={P.resumeUrl} download={P.resumeFilename}>Resume</AnimLink></li>
          </ul></div>
        </div>
        <div className="legal"><span>© {new Date().getFullYear()} {P.name}. All rights reserved.</span>
          <div><span>{P.location}</span> <button className="totop" onClick={() => go('home')}>Back to top ↑</button></div></div>
      </div>
      <div className="wm2" aria-hidden="true">{P.shortName.toUpperCase()}</div>
    </footer>
  );
}

export { XIcon, NAV };
