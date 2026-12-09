import { useEffect } from 'react';
import { portfolioData as D } from '../data/portfolioData';
import { useApp } from './ctx';
import ProjectCover from './Covers';
import { ArrowRight, ArrowUpRight, Eyebrow, Lines, PillButton, Reveal } from './ui';

const P = D.profile;
const skillGroup = (name) => D.skills.find((g) => g.category === name);
const flutterProjects = D.projects;
const allProjects = [...D.projects, ...D.extraProjects];

/** Editable page content. Change copy here; nothing is invented beyond what is in portfolioData.js. */
export const PAGES = {
  flutter: {
    title: 'Flutter Development', eyebrow: 'Door 01',
    intro: 'Cross-platform mobile apps with Flutter and Dart: responsive layouts, reusable widgets, REST API integration, Firebase and API testing with Postman.',
    groups: ['Mobile Development', 'API & Backend Integration', 'Authentication & Application Flows'], projects: flutterProjects,
  },
  python: {
    title: 'Python Development', eyebrow: 'Door 02',
    intro: 'Python applications, Streamlit interfaces and SQLite-backed tools.',
    groups: ['Python Development'], projects: D.extraProjects,
  },
  ui: {
    title: 'UI/UX Design', eyebrow: 'Door 03',
    intro: 'Turning Figma designs into clean, reusable and responsive Flutter interfaces.',
    groups: [], projects: [], points: ['Figma designs converted into responsive Flutter screens', 'Reusable UI components with consistent visuals', 'Mobile-friendly layouts and clear form and loading states'],
  },
  projects: {
    title: 'Projects & Experiments', eyebrow: 'Door 04',
    intro: 'Selected apps and experiments, mobile and Python.', groups: [], projects: allProjects,
  },
};

function ProjectBlock({ p, i }) {
  const links = [[p.githubUrl, 'GitHub'], [p.liveDemoUrl, 'Live demo']].filter(([u]) => u);
  return (
    <Reveal as="article" className="pj" y={36} delay={i * 80}>
      <div className="pj-vis">
        <ProjectCover p={p} />
      </div>
      <div className="pj-body">
        <span className="eyebrow">{p.badge}</span>
        <h3>{p.title}</h3>
        <p>{p.summary}</p>
        <ul className="pj-h">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        <div className="tags">{p.technologies.map((t) => <span className="chip dk" key={t}>{t}</span>)}</div>
        <div className="pj-l">
          {links.length ? links.map(([u, l]) => <a key={l} className="pj-a" href={u} target="_blank" rel="noreferrer">{l} <ArrowUpRight /></a>) : <small>Links to be added</small>}
        </div>
      </div>
    </Reveal>
  );
}

export function ServicePage({ slug }) {
  const { backToDoors, openModal } = useApp();
  const pg = PAGES[slug];
  useEffect(() => { document.title = `${pg.title} — ${P.name}`; return () => { document.title = `${P.name} — ${P.title}`; }; }, [pg]);
  return (
    <section className="pg">
      <div className="shell pg-in">
        <button className="pg-back" onClick={backToDoors}>← Back to the doors</button>
        <Reveal><Eyebrow>{pg.eyebrow}</Eyebrow></Reveal>
        <Lines as="h1" text={pg.title} className="h1 pg-h" delay={100} />
        <Reveal as="p" className="pg-p" y={14} delay={200}>{pg.intro}</Reveal>
        {pg.points && <ul className="pg-pts">{pg.points.map((t) => <li key={t}>{t}</li>)}</ul>}
        {pg.groups.map((g) => { const grp = skillGroup(g); return grp && (
          <Reveal key={g} className="pg-g" y={24}>
            <h2>{grp.category}</h2><p>{grp.description}</p>
            <div className="tags">{grp.skills.map((s) => <span className="chip dk" key={s.name}>{s.name}</span>)}</div>
          </Reveal>); })}
        {pg.projects.length > 0 && <div className="pj-list">{pg.projects.map((p, i) => <ProjectBlock key={p.id} p={p} i={i} />)}</div>}
        <Reveal className="pg-cta" y={20}>
          <PillButton arrow="up-right" onClick={openModal}>Get in touch</PillButton>
          <PillButton variant="outline" arrow="right" onClick={backToDoors}>All doors</PillButton>
        </Reveal>
      </div>
    </section>
  );
}

export function StoryPage() {
  const { navigate, backToDoors, openModal } = useApp();
  const items = [
    ...D.experience.map((e) => ({ when: e.period, title: e.role, org: `${e.organization} · ${e.location}`, desc: e.summary })),
    ...D.education.map((e) => ({ when: e.period, title: e.degree, org: `${e.institution} · ${e.location}`, desc: e.description })),
  ];
  useEffect(() => { document.title = `My Story — ${P.name}`; return () => { document.title = `${P.name} — ${P.title}`; }; }, []);
  return (
    <section className="pg">
      <div className="shell pg-in">
        <button className="pg-back" onClick={backToDoors}>← Back to the doors</button>
        <Reveal><Eyebrow>My story</Eyebrow></Reveal>
        <Lines as="h1" text="Let's go back in time." className="h1 pg-h" delay={100} />
        {P.bioParagraphs.map((t, i) => <Reveal key={i} as="p" className="pg-p" y={14} delay={150 + i * 60}>{t}</Reveal>)}
        <ol className="tl" style={{ marginTop: '3rem' }}>
          {items.map((it, i) => (
            <Reveal as="li" key={it.title} y={24} delay={i * 80}>
              <span className="tl-n">{String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
              <span className="tl-w">{it.when}</span>
              <div><h3>{it.title}</h3><p className="tl-o">{it.org}</p><p className="tl-d">{it.desc}</p></div>
            </Reveal>
          ))}
        </ol>
        <Reveal className="certs" y={16}><small>Certifications</small>{D.certifications.map((c) => <span className="chip dk" key={c.id}>{c.title} · {c.issuer}</span>)}</Reveal>
        <Reveal className="pg-cta" y={20}>
          <PillButton arrow="up-right" onClick={openModal}>Hire me</PillButton>
          <PillButton variant="outline" arrow="right" onClick={() => navigate('projects')}>See projects <ArrowRight /></PillButton>
        </Reveal>
      </div>
    </section>
  );
}
