import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, ArrowLeft, Github } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import useScreenScroll from './useScreenScroll';
import Home from './components/Home';
import LoadingScreen from './components/LoadingScreen';
import ProjectCaseStudy from './components/ProjectCaseStudy';
import reviews from './reviews.json';
import { projects } from './projects';

const Paper = lazy(() => import('./components/Paper'));

const portfolioHash = () => location.hash === '#/index' ? '#projects' : location.hash;

function scrollToSection(hash, behavior) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  // Reveal transforms must not shift the section's scroll destination.
  let top = 0;
  for (let element = target; element; element = element.offsetParent) top += element.offsetTop;
  window.scrollTo({ top, behavior });
}

export default function App() {
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('portfolio-language') === 'en' ? 'en' : 'ko'; } catch { return 'ko'; } });
  const [route, setRoute] = useState(portfolioHash);
  const [opening, setOpening] = useState(true);
  const [activeSection, setActiveSection] = useState('#about');
  const [query, setQuery] = useState('');
  const [cap, setCap] = useState(2);
  const [list, setList] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const positionedView = useRef(null);
  const scrollTarget = useRef(null);
  const reduced = useReducedMotion();
  const ko = lang === 'ko';
  const navItems = [
    { value: '#about', label: ko ? '소개' : 'About' },
    { value: '#projects', label: ko ? '프로젝트' : 'Projects' },
    { value: '#reading', label: ko ? '논문 기록' : 'Reading' },
    { value: '#contact', label: ko ? '연락' : 'Contact' }
  ];
  useEffect(() => { const listener = () => { setRoute(portfolioHash());  }; window.addEventListener('hashchange', listener); return () => window.removeEventListener('hashchange', listener); }, []);
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem('portfolio-language', lang); } catch {} }, [lang]);
  const article = route.startsWith('#/reviews/') ? reviews.find(r => r.slug === route.split('/')[2]) : null;
  const isBlog = route.startsWith('#/reviews');
  const isProjectPage = route.startsWith('#/projects/');
  const caseProject = isProjectPage ? projects.find(project => project.slug === route.split('/')[2]) : null;
  const navigate = value => {

    const inPage = !isBlog && !isProjectPage && !value.startsWith('#/');
    scrollTarget.current = inPage && !reduced ? { value, expires: performance.now() + 2000 } : null;
    if (!value.startsWith('#/')) setActiveSection(value);
    const unchanged = location.hash === value;
    if (!unchanged) {
      history.pushState(null, '', value);
      setRoute(value);
    }
    const behavior = reduced ? 'instant' : 'smooth';
    if (inPage) scrollToSection(value, behavior);
    else if (unchanged) window.scrollTo({ top: 0, behavior });
  };
  useEffect(() => {
    document.documentElement.classList.toggle('is-project-page', isProjectPage);
    return () => document.documentElement.classList.remove('is-project-page');
  }, [isProjectPage]);
  const selectedNav = isBlog ? '#reading' : activeSection;
  const ready = (!isBlog && !isProjectPage) || fontsReady;
  useScreenScroll(ready && !isBlog, caseProject?.slug, reduced);
  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => { if (active) setFontsReady(true); });
    const timeout = setTimeout(() => { if (active) setFontsReady(true); }, 1500);
    return () => { active = false; clearTimeout(timeout); };
  }, []);
  useEffect(() => {
    if (ready) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [ready]);
  useEffect(() => {
    document.title = caseProject ? `${caseProject.name} · Yunseong Bae` : article ? `${article.title} · Study Archive` : 'Yunseong Bae · Aspiring AI Research Engineer';
    if (!ready) return;
    const view = isProjectPage ? 'project/' + caseProject?.slug : isBlog ? 'archive' : 'portfolio';
    const sameCase = isProjectPage && positionedView.current === view;
    const samePortfolio = view === 'portfolio' && positionedView.current === 'portfolio';
    // In-page navigation already owns its scroll; do not interrupt it here.
    if (samePortfolio && route !== '#/') return;
    const frame = requestAnimationFrame(() => {
      positionedView.current = view;
      if (isProjectPage) {
        const section = route.split('/')[3];
        const target = section ? document.getElementById(`case-${section}`) : null;
        if (target) target.scrollIntoView({ behavior: sameCase && !reduced ? 'smooth' : 'instant' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (isBlog || route === '#/') window.scrollTo({ top: 0, behavior: samePortfolio && !reduced ? 'smooth' : 'instant' });
      else if (route.startsWith('#')) scrollToSection(route, 'instant');
    });
    return () => cancelAnimationFrame(frame);
  }, [route, article, isBlog, isProjectPage, caseProject, ready, reduced]);
  useEffect(() => {
    if (!ready || isBlog || isProjectPage) return;
    const sections = [['about', '#about'], ['projects', '#projects'], ['reading', '#reading'], ['contact', '#contact']]
      .map(([id, value]) => ({ element: document.getElementById(id), value }))
      .filter(section => section.element);
    let frame = 0;
    const update = () => {
      frame = 0;
      const aboutTop = sections[0].element.getBoundingClientRect().top;
      setOpening(aboutTop > innerHeight * 0.55);
      const marker = Math.min(innerHeight * 0.35, 320);
      let active = '#about';
      for (const section of sections) {
        if (section.element.getBoundingClientRect().top <= marker) active = section.value;
      }
      if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = '#contact';
      // Keep the clicked destination stable while smooth scrolling past other sections.
      // A previous scrollend may arrive after a new click. Only user input cancels it.
      const pending = scrollTarget.current;
      if (pending && pending.value !== active && performance.now() < pending.expires) return;
      scrollTarget.current = null;
      setActiveSection(active);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const interrupt = () => { scrollTarget.current = null; schedule(); };
    const onKeyDown = event => {
      if (!event.defaultPrevented && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) interrupt();
    };
    const observer = new ResizeObserver(schedule);
    sections.forEach(section => observer.observe(section.element));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('scrollend', schedule);
    window.addEventListener('keydown', onKeyDown);
    for (const type of ['wheel', 'touchstart', 'pointerdown']) window.addEventListener(type, interrupt, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scrollTarget.current = null;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scrollend', schedule);
      window.removeEventListener('keydown', onKeyDown);
      for (const type of ['wheel', 'touchstart', 'pointerdown']) window.removeEventListener(type, interrupt);
    };
  }, [ready, isBlog, isProjectPage]);
  const visibleReviews = reviews.filter(r => (r.title + r.body).toLowerCase().includes(query.toLowerCase()));
  const reviewLink = (r, i) => <a className="review-row" href={`#/reviews/${r.slug}`} key={r.slug}><span className="review-number">{String(i + 1).padStart(2,'0')}</span><div><div className="review-meta">{r.date} <span>{r.draft ? (ko ? '작성 중' : 'In progress') : 'REVIEW'}</span></div><h3>{r.title}</h3></div><ArrowRight /></a>;
  if (isProjectPage) return <><LoadingScreen ready={ready} lang={lang}/><ProjectCaseStudy key={caseProject?.slug || 'not-found'} project={caseProject} projects={projects} lang={lang} setLang={setLang} ready={ready}/></>;
  return <>
    <LoadingScreen ready={ready} lang={lang}/>
    <div className="app-shell" inert={!ready} aria-busy={!ready}>
    <a className="skip" href="#main">{ko ? '본문으로 이동' : 'Skip to content'}</a>
    <div className={isBlog ? "mast" : "mast home-mast"} role="banner" inert={!isBlog && opening}>
      <a className="initials" href="#/" aria-label="Yunseong Bae">yb<span>.</span></a>
      <nav className="dock" aria-label={ko ? '주요 탐색' : 'Main navigation'}>
        {navItems.map(({value, label}) => {
          const current = value === selectedNav;
          return <a key={value} href={value} aria-current={current ? 'location' : undefined}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigate(value);
            }}>
            {current && <motion.span className="dock-thumb" layoutId="nav-thumb"
              transition={{ duration: reduced ? 0 : .32, ease: [.22, .7, .26, 1] }}/>}
            <span>{label}</span>
          </a>;
        })}
      </nav>
      <div className="mast-end">
        <a href="https://github.com/iris112-sung" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><Github size={21}/></a>
        <button type="button" aria-label={ko ? 'Switch to English' : '한국어로 변경'} onClick={() => setLang(ko ? 'en' : 'ko')}>{ko ? 'EN' : 'KR'}</button>
      </div>
    </div>
    <motion.main id="main" key={isBlog ? 'archive' : 'portfolio'} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.2 }}>
    {isBlog ? <div className="archive container">
      <a className="back" href={article ? '#/reviews' : '#reading'}><ArrowLeft size={16}/>{article ? 'Study Archive' : 'Portfolio'}</a>
      {article ? <><div className="article-heading"><p className="eyebrow">PAPER NOTES / {article.date}</p><h1>{article.title}</h1>{article.draft && <p className="draft-notice">{ko ? '작성 중인 학습 노트입니다. 현재까지 작성한 내용을 기록합니다.' : 'A work-in-progress reading note, preserved as written.'}</p>}</div><Suspense fallback={<p role="status">{ko ? '본문을 불러오고 있습니다.' : 'Loading article…'}</p>}><Paper article={article}/></Suspense></> : <><h1>Study Archive<span className="blue">.</span></h1><label className="search"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={ko ? '제목이나 내용으로 검색' : 'Search titles or notes'} aria-label={ko ? '논문 검색' : 'Search papers'}/></label><p className="result-count">{visibleReviews.length} NOTES</p><div>{visibleReviews.map(reviewLink)}</div>{!visibleReviews.length && <p>{ko ? '검색 결과가 없습니다.' : 'No matching notes.'}</p>}</>}
    </div> : <Home lang={lang} reviews={reviews} reviewLink={reviewLink} workView={{ cap, setCap, list, setList }}/>}
    </motion.main>
    </div>
  </>;
}
