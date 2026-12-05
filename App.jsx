import { useState, useEffect, useRef, useMemo } from 'react';

// API base: '' = same origin / Vite proxy, null = demo mode (no backend)
// Order: demo mode (null) -> link set in index.html -> VITE_API_URL (set on Vercel) -> '' (local, Vite proxy)
const ENV_API = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || '';
const API = typeof window !== 'undefined' && window.__API__ === null ? null : ((typeof window !== 'undefined' && window.__API__) || ENV_API || '').replace(/\/$/, '');

const DEFAULT_PROFILE = {
  name: 'Hina Rani',
  title: 'MERN Stack Developer',
  tagline: 'MERN stack developer with 1 year of hands-on experience building responsive web apps, real-time interfaces and REST APIs.',
  education: [{ school: 'Islamia Govt. Girls College, Saddar, Karachi', degree: 'Bachelor of Commerce (B.Com)', note: '2024 to 2028, in progress' }],
  certificates: [
    {
      title: 'AI Fundamentals',
      issuer: 'Google, offered through Coursera',
      date: 'Nov 26, 2026',
      verify: 'https://coursera.org/verify/3UNGHFP7A6OB',
      file: 'certificates/google-ai-fundamentals.pdf',
    },
  ],
  skills: {
    Frontend: [['React.js', 78], ['JavaScript', 80], ['HTML5 & CSS3', 90], ['Tailwind CSS', 80], ['TypeScript', 60]],
    Backend: [['Node.js', 65], ['Express.js', 62], ['MongoDB', 62], ['Firebase', 70]],
    Tools: [['Git & GitHub', 72], ['Figma', 60], ['Vercel', 68], ['AI prompting tools', 75]],
  },
  timeline: [
    { year: '2025', title: 'Started at SMIT', text: 'Diploma in Web and Mobile App Development (MERN Stack) at Saylani Mass IT Training.' },
    { year: 'Internship', title: 'Web Development Intern, CodeAlpha', text: 'Built responsive UI components with React.js and Tailwind CSS, and deployed live projects using Git.' },
    { year: 'FemHACK-2026', title: 'Hackathon participant', text: 'Eight hours of coding with a team to build working web solutions under a deadline.' },
    { year: 'Nov 2026', title: 'Google AI Fundamentals', text: 'Completed the Google course on Coursera and earned a verifiable certificate.' },
  ],
  links: {
    github: 'https://github.com/hina-rani875',
    linkedin: 'https://www.linkedin.com/in/hina-rani-58ab33388',
    email: 'hinaranialishare@gmail.com',
  },
};

const DEFAULT_PROJECTS = [
  { _id: 1, title: 'Glide Chat', description: 'Real-time chat app with a messaging interface and status/story updates, built and deployed from scratch.', tech: ['HTML', 'CSS', 'JavaScript'] },
  { _id: 2, title: 'Eduford University Website', description: 'Multi-section university portal with interactive navigation, courses and campus pages.', tech: ['React', 'JavaScript', 'HTML', 'CSS'] },
  { _id: 3, title: 'VYBE Music Player', description: 'Responsive music player with play, pause and track controls.', tech: ['HTML', 'Tailwind CSS', 'JavaScript'] },
  { _id: 4, title: 'All Games App', description: 'Several classic games combined in one responsive interface.', tech: ['JavaScript', 'HTML', 'CSS'] },
  { _id: 5, title: 'Developer Portfolio', description: 'Dark-UI portfolio that shows technical skills and live GitHub projects.', tech: ['React', 'Node', 'Express', 'MongoDB'] },
];

// ====== EDIT HERE: put your real project links ======
// live   = your deployed website (Vercel / Netlify / GitHub Pages link)
// github = your code link. Leave '' if you do not have it yet.
const PROJECT_LINKS = {
  'Glide Chat': { live: '', github: '' },
  'Eduford University Website': { live: '', github: '' },
  'VYBE Music Player': { live: '', github: '' },
  'All Games App': { live: '', github: '' },
  'Developer Portfolio': { live: '', github: '' },
};
const withLinks = (p) => {
  const l = PROJECT_LINKS[p.title] || {};
  return { ...p, live: l.live || p.live || '', github: l.github || p.github || '' };
};

// The CV is a normal file inside frontend/public, so downloading works without the backend.
const CV_FILE = 'Hina-Rani-CV.pdf';

const ROLES = ['MERN Stack Developer', 'React Developer', 'Node.js Learner', 'Problem Solver'];
const NAV = ['about', 'services', 'skills', 'journey', 'certificates', 'projects', 'cv', 'contact'];

/* ---------- hooks ---------- */
function useTyping(words) {
  const [text, setText] = useState('');
  useEffect(() => {
    let w = 0, c = 0, del = false, t;
    const tick = () => {
      const word = words[w];
      c += del ? -1 : 1;
      setText(word.slice(0, c));
      let wait = del ? 40 : 90;
      if (!del && c === word.length) { del = true; wait = 1400; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      t = setTimeout(tick, wait);
    };
    tick();
    return () => clearTimeout(t);
  }, []);
  return text;
}

function Role() {
  return <>{useTyping(ROLES)}</>;
}

function Letters({ text, start = 0 }) {
  return (
    <span aria-label={text}>
      {[...text].map((c, i) => <span key={i} className="ch" aria-hidden="true" style={{ '--i': start + i }}>{c}</span>)}
    </span>
  );
}

function CountUp({ to, suffix = '' }) {
  const [ref, seen] = useInView();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return; }
    let raf, t0;
    const step = (t) => {
      t0 = t0 ?? t;
      const k = Math.min((t - t0) / 1300, 1);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, to]);
  return <b ref={ref}>{n}{suffix}</b>;
}

// Elements below the fold start hidden and fade in when scrolled to; everything else is visible at rest.
// One observer lives for the whole page; new .reveal elements are picked up after every render.
function useReveal() {
  const io = useRef(null);
  useEffect(() => {
    io.current = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.remove('hide'), io.current.unobserve(e.target))),
      { threshold: 0.05 }
    );
    return () => io.current.disconnect();
  }, []);
  useEffect(() => {
    document.querySelectorAll('.reveal:not([data-r])').forEach((el) => {
      el.setAttribute('data-r', '1');
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('hide'); io.current.observe(el); }
    });
  });
}

function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.4 });
    ref.current && io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

/* ---------- small pieces ---------- */
function Photo() {
  const chips = [['React', 'tl'], ['Node.js', 'tr'], ['MongoDB', 'bl'], ['Express', 'br']];
  return (
    <>
      <img className="portrait" src="images/hina.jpg" alt="Portrait of Hina Rani" width="716" height="896" />
      <div className="photo-tint" aria-hidden="true" />
      {chips.map(([t, pos], i) => (
        <span key={t} className={`tech-chip ${pos}`} style={{ animationDelay: `${-i * 1.4}s` }}><i />{t}</span>
      ))}
    </>
  );
}

function Ring({ label, value, go }) {
  const r = 24, c = 2 * Math.PI * r;
  return (
    <div className="skill">
      <svg className="ring" viewBox="0 0 56 56" aria-hidden="true">
        <circle className="track" cx="28" cy="28" r={r} />
        <circle className="bar" cx="28" cy="28" r={r} strokeDasharray={c} strokeDashoffset={go ? c * (1 - value / 100) : c} />
        <text x="28" y="28">{value}</text>
      </svg>
      <div><strong>{label}</strong><small>{value >= 80 ? 'Confident' : value >= 65 ? 'Comfortable' : 'Learning'}</small></div>
    </div>
  );
}

function SkillCard({ group, items }) {
  const [ref, seen] = useInView();
  return (
    <div className="card reveal" ref={ref}>
      <h3>{group}</h3>
      {items.map(([n, v]) => <Ring key={n} label={n} value={v} go={seen} />)}
    </div>
  );
}

function ParticleField() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, raf = 0, frames = 0, visible = true, dot = '#ff9e6d', line = '#5eead4';
    let pts = [];
    const mouse = { x: -999, y: -999 };
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      dot = cs.getPropertyValue('--accent').trim() || dot;
      line = cs.getPropertyValue('--mint').trim() || line;
    };
    const resize = () => {
      const b = cv.parentElement.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = b.width; h = b.height;
      cv.width = w * d; cv.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / 16000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4 }));
    };
    const onMove = (e) => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (frames++ % 60 === 0) readColors();
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        if (dx * dx + dy * dy < 14000) { p.x += dx * 0.02; p.y += dy * 0.02; }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        ctx.globalAlpha = 0.75; ctx.fillStyle = dot;
        ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, 7); ctx.fill();
        ctx.strokeStyle = line;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < 11000) { ctx.globalAlpha = (1 - d / 11000) * 0.35; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const mx = a.x - mouse.x, my = a.y - mouse.y, md = mx * mx + my * my;
        if (md < 20000) { ctx.globalAlpha = (1 - md / 20000) * 0.6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    };
    readColors(); resize(); io.observe(cv);
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    frame();
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', onMove); };
  }, []);
  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}

function LiveModal({ project, onClose }) {
  const [loaded, setLoaded] = useState(false);
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, []);
  const host = project.live.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <div className="live-bg" onClick={onClose}>
      <div className="live" role="dialog" aria-modal="true" aria-label={`${project.title} live project`} onClick={(e) => e.stopPropagation()}>
        <div className="live-bar">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="live-url" title={project.live}>{host}</span>
          <button className="chip sm" aria-pressed={phone} onClick={() => setPhone((p) => !p)}>Phone size</button>
          <a className="btn sm" href={project.live} target="_blank" rel="noreferrer">Open in new tab</a>
          <button className="icon-btn" autoFocus onClick={onClose} aria-label="Close live project">✕</button>
        </div>
        <div className={`live-stage ${phone ? 'phone' : ''} ${loaded ? 'ready' : ''}`}>
          {!loaded && <div className="live-load"><i />Loading {project.title}…</div>}
          <iframe title={project.title} src={project.live} onLoad={() => setLoaded(true)} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="no-referrer" />
        </div>
        <p className="live-note">If the project does not appear here, that website blocks previews. Use “Open in new tab”.</p>
      </div>
    </div>
  );
}

function ProjectCard({ p, i, onOpen }) {
  const ref = useRef(null);
  const move = (e) => {
    const b = ref.current.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    ref.current.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  };
  const hues = [['--accent', '--accent2'], ['--accent2', '--mint'], ['--mint', '--accent'], ['--accent', '--mint']][i % 4];
  const initials = p.title.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase();
  return (
    <article className="card project reveal" ref={ref} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = '')}>
      <div className="art" style={{ '--c1': `var(${hues[0]})`, '--c2': `var(${hues[1]})` }}>
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
        <b>{initials}</b>
      </div>
      <h3>{p.title}</h3>
      <p style={{ color: 'var(--muted)' }}>{p.description}</p>
      <div className="proj-links">
        {p.live
          ? <button className="btn primary sm" data-mag onClick={() => onOpen(p)}>Open live project</button>
          : <span className="soon">Live link not added yet</span>}
        {p.github && <a href={p.github} target="_blank" rel="noreferrer">Code</a>}
      </div>
      <div className="tags">{p.tech.map((t) => <span key={t}>{t}</span>)}</div>
    </article>
  );
}

function CommandPalette({ open, setOpen, actions }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const list = actions.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()));
  useEffect(() => { setSel(0); }, [q]);
  if (!open) return null;
  const run = (a) => { setOpen(false); setQ(''); a.run(); };
  return (
    <div className="palette-bg" onClick={() => setOpen(false)}>
      <div className="palette" role="dialog" aria-label="Command palette" onClick={(e) => e.stopPropagation()}>
        <input autoFocus placeholder="Type a command or section…" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setSel((s) => Math.min(s + 1, list.length - 1));
            if (e.key === 'ArrowUp') setSel((s) => Math.max(s - 1, 0));
            if (e.key === 'Enter' && list[sel]) run(list[sel]);
            if (e.key === 'Escape') setOpen(false);
          }} />
        <ul>{list.map((a, i) => <li key={a.label}><button className={i === sel ? 'sel' : ''} onClick={() => run(a)}>{a.label}</button></li>)}
          {!list.length && <li style={{ padding: 14, color: 'var(--muted)' }}>No match. Try “projects” or “theme”.</li>}</ul>
      </div>
    </div>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'dark');
  const [filter, setFilter] = useState('All');
  const [palette, setPalette] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState(null);
  const [active, setActive] = useState('');
  const [live, setLive] = useState(null);
  const [menu, setMenu] = useState(false);
  const ring = useRef(null);
  const progress = useRef(null);
  const glow = useRef(null);

  useReveal();

  // load content from backend when available
  useEffect(() => {
    if (API === null) return;
    fetch(`${API}/api/profile`).then((r) => r.json()).then((p) => {
      const skills = Object.fromEntries(Object.entries(p.skills || {}).map(([g, items]) => [g, items.map((s) => (Array.isArray(s) ? s : [s, 70]))]));
      setProfile((old) => ({ ...old, ...p, skills: Object.keys(skills).length ? skills : old.skills }));
    }).catch(() => {});
    fetch(`${API}/api/projects`).then((r) => r.json()).then((d) => Array.isArray(d) && d.length && setProjects(d)).catch(() => {});
  }, []);

  // theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch (e) {}
  }, [theme]);

  // scroll progress, active section, cursor glow, shortcut
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      progress.current.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
      let cur = '';
      NAV.forEach((id) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < 140) cur = id; });
      setActive(cur);
    };
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let rx = 0, ry = 0, tx = 0, ty = 0, raf = 0, shown = false;
    const loop = () => { rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2; if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`; raf = requestAnimationFrame(loop); };
    if (fine) loop();
    const onMove = (e) => {
      glow.current.style.left = e.clientX + 'px'; glow.current.style.top = e.clientY + 'px';
      if (!fine) return;
      tx = e.clientX; ty = e.clientY;
      if (!shown && ring.current) { shown = true; rx = tx; ry = ty; ring.current.style.opacity = 1; }
      ring.current?.classList.toggle('big', !!e.target.closest?.('a, button, input, textarea, .project'));
      document.querySelectorAll('[data-mag]').forEach((el) => {
        const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = Math.hypot(dx, dy) < 90 ? `translate(${dx * 0.25}px, ${dy * 0.25}px)` : '';
      });
    };
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('keydown', onKey);
    onScroll();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('mousemove', onMove); window.removeEventListener('keydown', onKey); };
  }, []);

  const go = (id) => (id === 'top' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  const techs = ['All', ...Array.from(new Set(projects.flatMap((p) => p.tech)))];
  const shown = filter === 'All' ? projects : projects.filter((p) => p.tech.includes(filter));

  const actions = [
    { label: 'Go to home', run: () => go('top') },
    ...NAV.map((id) => ({ label: `Go to ${id}`, run: () => go(id) })),
    { label: 'Switch theme (dark / light)', run: toggleTheme },
    { label: 'Download CV', run: () => { const a = document.createElement('a'); a.href = CV_FILE; a.download = 'Hina-Rani-CV.pdf'; document.body.appendChild(a); a.click(); a.remove(); } },
    { label: 'Open GitHub', run: () => window.open(profile.links.github, '_blank') },
    { label: 'Open LinkedIn', run: () => window.open(profile.links.linkedin, '_blank') },
    { label: 'Send an email', run: () => (window.location.href = `mailto:${profile.links.email}`) },
  ];

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'wait', text: 'Sending…' });
    if (API === null) { // demo mode
      setTimeout(() => { setStatus({ type: 'ok', text: 'Demo mode: message not saved. With the backend running, it is stored in MongoDB.' }); setForm({ name: '', email: '', message: '' }); }, 700);
      return;
    }
    try {
      const r = await fetch(`${API}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Could not send the message');
      setStatus({ type: 'ok', text: 'Message sent. I will reply soon.' });
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus({ type: 'err', text: `${err.message}. Please try again or email me directly.` });
    }
  };

  const first = profile.name.split(' ')[0];
  const marquee = [...Object.values(profile.skills).flat().map((s) => s[0])];

  return (
    <>
      <div className="progress" ref={progress} />
      <div className="cursor-glow" ref={glow} aria-hidden="true" />
      <div className="cursor-ring" ref={ring} aria-hidden="true" />

      <nav>
        <div className="wrap">
          <a className="logo" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{first}<span>.</span>dev</a>
          <div className="links">{['top', ...NAV].map((id) => <a key={id} href={`#${id}`} className={active === (id === 'top' ? '' : id) ? 'active' : ''} onClick={(e) => { e.preventDefault(); go(id); }}>{id === 'top' ? 'Home' : id === 'cv' ? 'CV' : id[0].toUpperCase() + id.slice(1)}</a>)}</div>
          <div className="nav-actions">
            <button className="kbd-btn" onClick={() => setPalette(true)} aria-label="Open command palette">Ctrl K</button>
            <button className="icon-btn menu-btn" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>{menu ? '✕' : '☰'}</button>
            <button className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? '☀' : '☾'}</button>
          </div>
        </div>
        {menu && (
          <div className="mobile-menu">
            {['top', ...NAV].map((id) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); setMenu(false); go(id); }}>{id === 'top' ? 'Home' : id === 'cv' ? 'CV' : id[0].toUpperCase() + id.slice(1)}</a>)}
          </div>
        )}
      </nav>

      <header className="hero" id="top">
        <ParticleField />
        <div className="wrap hero-grid">
          <div>
            <p style={{ color: 'var(--muted)', fontWeight: 600 }}>Hello, I am</p>
            <h1><Letters text={first} />{' '}<em><Letters text={profile.name.split(' ').slice(1).join(' ')} start={first.length + 1} /></em></h1>
            <p className="role"><Role /><span className="caret" /></p>
            <p className="lead">{profile.tagline}</p>
            <div className="cta-row">
              <a className="btn primary" data-mag href="#projects" onClick={(e) => { e.preventDefault(); go('projects'); }}>See my projects</a>
              <a className="btn" data-mag href={CV_FILE} download="Hina-Rani-CV.pdf">Download CV</a>
              <a className="btn" data-mag href="#contact" onClick={(e) => { e.preventDefault(); go('contact'); }}>Hire me</a>
            </div>
          </div>
          <div className="scene-box">
            <Photo />
            <div className="badge"><b>Hina Rani</b> · MERN Stack Developer · Karachi</div>
          </div>
        </div>
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">{[...marquee, ...marquee, ...marquee, ...marquee].map((m, i) => <span key={i}>{m}</span>)}</div>
          <div className="marquee-track rev">{[...marquee, ...marquee, ...marquee, ...marquee].map((m, i) => <span key={i}>{m}</span>)}</div>
        </div>
      </header>

      <section id="about"><div className="wrap">
        <h2 className="reveal">About me</h2>
        <p className="lead reveal">I started with HTML, CSS and JavaScript, then moved to React and the MERN stack. I like turning an idea into a working product, from the database to the animation.</p>
        <div className="about-grid">
          <div className="card reveal"><h3>Education</h3>
            {profile.education.map((e) => <p key={e.school} style={{ marginTop: 10 }}><strong>{e.degree}</strong>, {e.school}<br /><span style={{ color: 'var(--muted)' }}>{e.note}</span></p>)}
          </div>
          <div className="card reveal"><h3>At a glance</h3>
            <div className="stats">
              <div className="stat"><CountUp to={projects.length} suffix="+" /><span>Projects</span></div>
              <div className="stat"><CountUp to={marquee.length} /><span>Technologies</span></div>
              <div className="stat"><b>MERN</b><span>Main stack</span></div>
            </div>
          </div>
        </div>
      </div></section>

      <section id="services"><div className="wrap">
        <h2 className="reveal">What I do</h2>
        <p className="lead reveal">From the screen your visitors see to the database behind it.</p>
        <div className="svc-grid">
          {[
            ['Responsive frontends', 'React.js, Tailwind CSS and plain JavaScript interfaces that work on phones and laptops.'],
            ['APIs and databases', 'Node.js and Express REST APIs with MongoDB or Firebase to store and serve your data.'],
            ['Full stack MERN apps', 'Login, forms, dashboards and booking flows built end to end and deployed on Vercel.'],
          ].map(([t, d]) => (
            <article key={t} className="card svc reveal"><div className="svc-ico" aria-hidden="true" /><h3>{t}</h3><p style={{ color: 'var(--muted)' }}>{d}</p></article>
          ))}
        </div>
      </div></section>

      <section id="skills"><div className="wrap">
        <h2 className="reveal">Skills</h2>
        <p className="lead reveal">What I work with, and where I am still learning.</p>
        <div className="skills-grid">{Object.entries(profile.skills).map(([g, items]) => <SkillCard key={g} group={g} items={items} />)}</div>
      </div></section>

      <section id="journey"><div className="wrap">
        <h2 className="reveal">My journey</h2>
        <div className="timeline">{profile.timeline.map((t) => <div key={t.title} className="step reveal"><small>{t.year}</small><h3>{t.title}</h3><p style={{ color: 'var(--muted)' }}>{t.text}</p></div>)}</div>
      </div></section>

      <section id="certificates"><div className="wrap">
        <h2 className="reveal">Certificates</h2>
        <p className="lead reveal">Courses I finished and can be verified online.</p>
        <div className="certs">{(profile.certificates || []).map((c) => (
          <article key={c.title} className="card cert reveal">
            <div className="cert-seal" aria-hidden="true">✓</div>
            <div>
              <h3>{c.title}</h3>
              <p style={{ color: 'var(--muted)' }}>{c.issuer}</p>
              <p style={{ color: 'var(--muted)' }}>Completed {c.date}</p>
              <div className="proj-links" style={{ marginTop: 10 }}>
                {c.file && <a href={c.file} target="_blank" rel="noreferrer">View certificate</a>}
                {c.verify && <a href={c.verify} target="_blank" rel="noreferrer">Verify on Coursera</a>}
              </div>
            </div>
          </article>
        ))}</div>
      </div></section>

      <section id="projects"><div className="wrap">
        <h2 className="reveal">Projects</h2>
        <p className="lead reveal">Press “Open live project” to run a project right here, without leaving this page.</p>
        <div className="filters" role="group" aria-label="Filter projects">{techs.map((t) => <button key={t} className="chip" aria-pressed={filter === t} onClick={() => setFilter(t)}>{t}</button>)}</div>
        <div className="projects">{shown.map((p, i) => <ProjectCard key={p._id || p.title} p={withLinks(p)} i={i} onOpen={setLive} />)}</div>
      </div></section>

      <section id="cv"><div className="wrap">
        <h2 className="reveal">Curriculum vitae</h2>
        <div className="cv-wrap">
          <div className="reveal">
            <p className="lead">My one-page CV: experience, projects, skills, education and certificates.</p>
            <div className="cta-row">
              <a className="btn primary" data-mag href={CV_FILE} download="Hina-Rani-CV.pdf">Download CV (PDF)</a>
              <a className="btn" href={CV_FILE} target="_blank" rel="noreferrer">Open full size</a>
            </div>
          </div>
          <a className="cv-shot reveal" href={CV_FILE} target="_blank" rel="noreferrer" aria-label="Open the full CV">
            <img src="images/cv-preview.jpg" alt={`CV of ${profile.name}: ${profile.title}, internship at CodeAlpha, projects, skills, education and certifications`} loading="lazy" />
          </a>
        </div>
      </div></section>

      <section id="contact"><div className="wrap">
        <h2 className="reveal">Contact</h2>
        <p className="lead reveal">Have a project or an opening? Send a message.</p>
        <div className="contact-grid">
          <form className="card reveal" onSubmit={submit}>
            <label>Your name<input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label>Message<textarea required rows={5} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
            <button className="btn primary" type="submit" disabled={status?.type === 'wait'}>Send message</button>
            {status && status.type !== 'wait' && <div className={`msg ${status.type}`} role="status">{status.text}</div>}
          </form>
          <div className="reveal">
            <h3>Or reach me here</h3>
            <div className="contact-list">
              <a href={`mailto:${profile.links.email}`}><span>✉</span>{profile.links.email}</a>
              <a href={profile.links.github} target="_blank" rel="noreferrer"><span>⌘</span>GitHub</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer"><span>in</span>LinkedIn</a>
            </div>
          </div>
        </div>
      </div></section>

      <footer><div className="wrap">© {new Date().getFullYear()} {profile.name}. Built with MongoDB, Express, React and Node.</div></footer>

      {live && <LiveModal project={live} onClose={() => setLive(null)} />}
      <CommandPalette open={palette} setOpen={setPalette} actions={actions} />
    </>
  );
}
