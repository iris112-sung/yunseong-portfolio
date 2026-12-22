import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ArrowUpRight, ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { pilotFindings } from '../projects';
import { projectDetails } from '../projectDetails';
import { projectCaseStudies } from '../projectCaseStudies';
import { briefs } from '../caseBriefs';
import { Comparison, Policy, Voice } from './ProjectArt';
import CaseWalkthrough from './CaseWalkthrough';
import './ProjectCaseStudy.css';

const sections = [
  ['overview', '개요', 'Overview'], ['workflow', '과정', 'Process'],
  ['build', '담당 업무', 'My work'], ['troubleshooting', '문제 해결', 'Troubleshooting'],
  ['benchmark', '참고 자료', 'References'], ['learnings', '회고', 'Reflection']
];

function Index({ slug, ko }) {
  const [page, setPage] = useState(0);
  const active = sections[page][0];
  const nav = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const nodes = sections.map(([id]) => document.getElementById('case-' + id));
    function update() {
      const current = nodes.findLastIndex(node => node.getBoundingClientRect().top <= window.innerHeight * .46);
      setPage(Math.max(0, current));
    }
    // App positions the newly selected case on the next frame.
    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  useEffect(() => {
    const bar = nav.current;
    const tab = bar.querySelector('[aria-current]');
    bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: reduced ? 'instant' : 'smooth' });
  }, [active, ko, reduced]);
  const label = index => sections[index][ko ? 1 : 2];
  const href = index => '#/projects/' + slug + '/' + sections[index][0];
  const next = (page + 1) % sections.length;
  function revisit(event) {
    // Wheel navigation doesn't change the URL, so a repeated hash won't fire hashchange.
    const link = event.target.closest('a');
    if (link?.hash === location.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      document.getElementById('case-' + link.hash.split('/').at(-1))?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
    }
  }
  return <>
    <nav className="case-index" onClick={revisit} ref={nav} aria-label={ko ? '프로젝트 목차' : 'Case study contents'}>
    {sections.map(([id, korean, english]) => <a key={id} href={'#/projects/' + slug + '/' + id}
      aria-current={active === id ? 'location' : undefined}>
      {active === id && <motion.span className="dock-thumb" layoutId="case-tab" transition={{duration: reduced ? 0 : .28}}/>}
      <span>{ko ? korean : english}</span>
    </a>)}
    </nav>
    <div className="case-pager folio-width" onClick={revisit}>
      <strong>0{page + 1} <span>/ 0{sections.length}</span></strong>
      <div aria-hidden="true"><i style={{width: ((page + 1) / sections.length * 100) + '%'}}/></div>
      {page > 0 && <a href={href(page - 1)} aria-label={label(page - 1)} title={label(page - 1)}><ArrowUp size={17}/></a>}
      <a href={href(next)}>{label(next)}{next ? <ArrowDown size={17}/> : <ArrowUp size={17}/>}</a>
    </div>
  </>;
}

function Evidence({ project, lang, brief }) {
  const [cap, setCap] = useState(2);
  const ko = lang === 'ko';
  const research = project.slug === 'dual-brain';
  return <section className="case-section case-hero folio-width" id="case-overview">
    <div className="case-spread">
    <div className="case-title">
      <p>{project[lang][0]}</p>
      <h1>{project.name}<span>.</span></h1>
      <h2>{brief.title}</h2>
      <p>{brief.why}</p>
      <p>{brief.action}</p>
      <strong>{brief.role}</strong>
    </div>
    <div className="case-evidence">
      {research ? <>
        <Comparison ko={ko} cap={cap} setCap={setCap}/>
        <p aria-live="polite">{pilotFindings[cap][lang][0]}</p>
      </> : <>
        {project.slug === 'speaki' ? <Voice ko={ko}/> : <Policy ko={ko} eager/>}
        <a href={'./assets/projects/' + project.slug + '-screen.webp'}>
          {ko ? '실제 작업 화면 보기' : 'View original screen'}<ArrowRight size={16}/>
        </a>
      </>}
    </div>
    </div>
    <div className="case-meta">
      <span>{projectCaseStudies[project.slug].status[lang]}</span>
      <span>{project.tags.join(' · ')}</span>
    </div>
  </section>;
}

function WorkSteps({ slug, lang }) {
  const work = projectDetails[slug];
  const extra = work.supplement?.[lang];
  return <div className="case-records">
    <ol className="work-steps">
      {work[lang].map(([title, body], i) => <li key={i}>
        <span className="step-number" aria-hidden="true">0{i + 1}</span>
        <div><h3>{title}</h3><p>{body}</p></div>
      </li>)}
    </ol>
    {extra && <details>
      <summary>{extra[0]}<ChevronDown size={18}/></summary>
      <p>{extra[1]}</p>
    </details>}
  </div>;
}

function Issues({ study, lang }) {
  const labels = lang === 'ko' ? ['문제', '내가 한 일', '결과와 한계'] : ['Problem', 'My decision', 'Result and limits'];
  return <div className="case-issues">
    <div className="issue-headings" aria-hidden="true">
      {labels.map((label, i) => <div key={label}>
        <span className="step-number">0{i + 1}</span>{label}{i < 2 && <ArrowRight size={18}/>}
      </div>)}
    </div>
    {study.issues.map((issue, i) => <dl key={i}>
      {['problem','decision','result'].map((key, j) => <div key={key}>
        <dt>{labels[j]}</dt><dd>{issue[key][lang]}</dd>
      </div>)}
    </dl>)}
  </div>;
}

function Sources({ study, lang, research }) {
  const ko = lang === 'ko';
  return <>
    <h2>{research ? (ko ? '평가 설계에 참고한 연구' : 'Research behind the evaluation') :
      (ko ? '서비스 벤치마킹' : 'Service benchmarks')}</h2>
    <div className="case-sources">
      {study.benchmarks.map(item => <div key={item.name}>
        <a href={item.url} target="_blank" rel="noopener noreferrer">{item.name}<ArrowUpRight size={17}/></a>
        <p>{item.observation[lang]}</p>
        <ArrowRight size={18} aria-hidden="true"/>
        <p>{item.lesson[lang]}</p>
      </div>)}
    </div>
    <small>{research ? (ko ? '논문 게재 전 예비 실험입니다.' : 'Pilot findings, not a published paper.') :
      (ko ? '2026.10.17 공개 문서 기준으로 기능을 비교했습니다. 성능 비교 실험은 아닙니다.' : 'Public documentation reviewed on 17 Oct 2026. Not a performance test.')}</small>
  </>;
}

export default function ProjectCaseStudy({ project, projects, lang, setLang, ready }) {
  const ko = lang === 'ko';
  if (!project) return <div className="case-not-found folio-width">
    <h1>{ko ? '프로젝트를 찾을 수 없습니다.' : 'Project not found.'}</h1>
    <a href="#projects">{ko ? '프로젝트 목록' : 'All projects'}</a>
  </div>;
  const { slug, tags } = project;
  const study = projectCaseStudies[slug];
  const brief = briefs[slug][lang];
  const research = slug === 'dual-brain';
  const returnLabel = ko ? '프로젝트 목록' : 'All projects';

  return <div className="case-study folio" inert={!ready} aria-busy={!ready}>
    <a className="skip" href={'#/projects/' + slug + '/overview'}>{ko ? '본문으로 이동' : 'Skip to content'}</a>
    <div className="case-topbar folio-width" role="banner">
      <a className="initials" href="#/" aria-label="Yunseong Bae">yb<span>.</span></a>
      <a className="case-return" href="#projects" title={returnLabel}><ArrowLeft size={17}/>{returnLabel}</a>
      <label className="case-picker">
        <select aria-label={ko ? '프로젝트 선택' : 'Select project'} value={slug}
          onChange={e => { location.hash = '/projects/' + e.target.value; }}>
          {projects.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select><ChevronDown size={15}/>
      </label>
      <button className="case-lang" onClick={() => setLang(ko ? 'en' : 'ko')}>{ko ? 'EN' : 'KR'}</button>
    </div>
    <main id="project-main">
      <Evidence project={project} lang={lang} brief={brief}/>
      <Index slug={slug} ko={ko}/>
      <section className="case-section case-process folio-width" id="case-workflow">
        <h2>{brief.question}</h2>
        <CaseWalkthrough slug={slug} brief={brief} ko={ko}/>
      </section>
      <section className="case-section case-build folio-width" id="case-build">
        <div>
          <h2>{brief.tech}</h2>
          <p>{study.status[lang]}</p>
          <p>{study.period[lang]}</p>
          <small>{tags.join(' · ')}</small>
        </div>
        <WorkSteps slug={slug} lang={lang}/>
      </section>
      <section className="case-section case-trouble" id="case-troubleshooting">
        <div className="folio-width">
          <h2>{ko ? '문제 해결' : 'Troubleshooting'}</h2>
          <Issues study={study} lang={lang}/>
        </div>
      </section>
      <section className="case-section folio-width" id="case-benchmark">
        <Sources study={study} lang={lang} research={research}/>
      </section>
      <section className="case-section folio-width" id="case-learnings">
        <div className="case-reflection">
        <div>
          {briefs[slug].teamLead && <p className="lead-reflection">{ko ? '팀장으로서 배운 점' : 'What I learned as team lead'}</p>}
          <h2>{study.takeaway[lang]}</h2>
        </div>
        <div><h3>{ko ? '다음 검증 과제' : 'What to validate next'}</h3>
          <ul>{study.next[lang].map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        </div>
      <div className="case-more">
        <div className="band-title"><h2>More work</h2><a className="case-return" href="#projects"><ArrowLeft size={16}/>{returnLabel}</a></div>
        <div className="case-more-grid">{projects.filter(item => item.slug !== slug).map(item =>
          <a href={'#/projects/' + item.slug} key={item.slug}>
            <h3>{item.name}<ArrowUpRight/></h3><p>{briefs[item.slug][lang].title}</p>
          </a>)}</div>
      </div>
      </section>
    </main>
  </div>;
}
