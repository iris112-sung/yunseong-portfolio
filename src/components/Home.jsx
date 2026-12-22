import { motion, useReducedMotion, useSpring } from 'motion/react';
import { ArrowRight, ArrowUpRight, ArrowUp, LayoutGrid, List } from 'lucide-react';
import { projects, findings, pilotFindings } from '../projects';
import { briefs } from '../caseBriefs';
import IntroExperience from './IntroExperience';
import { Comparison, Voice, Policy } from './ProjectArt';

function rememberSection(event) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#/"]');
  if (!link) return;
  // Wheel navigation can leave the URL pointing at a different home section.
  const hash = '#' + event.currentTarget.id;
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
}

function Work({ lang, cap, setCap, list, setList }) {
  const ko = lang === 'ko';
  return <section id="projects" className="folio-width" onClick={rememberSection}>
    <div className="band-title">
      <h2>Selected work<sup>{String(projects.length).padStart(2, "0")}</sup></h2>
      <div className="view-options" role="group" aria-label={ko ? '보기 방식' : 'View'}>
        {[LayoutGrid, List].map((Icon,i) => {
          const label = (ko ? ['이미지 보기','목록 보기'] : ['Gallery','List'])[i];
          return <button key={label} type="button" title={label} aria-label={label} aria-pressed={list === !!i} onClick={() => setList(!!i)}><Icon size={19}/></button>;
        })}
      </div>
    </div>
    <div className={list ? 'work-list' : 'work-grid'}>
      {projects.map(({slug, name, ...project}) => {
        const research = slug === 'dual-brain';
        const [headline, description] = research && !list ? pilotFindings[cap][lang] : findings[slug][lang];
        return <article key={slug} className="work-piece">
          {!list && (research ? <Comparison ko={ko} cap={cap} setCap={setCap}/> : slug === 'speaki' ? <Voice ko={ko}/> :
            <Policy ko={ko}/>)}
          <div className="piece-body">
            <a className="piece-link" href={'#/projects/' + slug}>
              <h3>{name}</h3><ArrowRight aria-hidden="true"/>
            </a>
            <p className="piece-topic">
              {briefs[slug].teamLead && (ko ? '팀장 · ' : 'Team lead · ')}
              {project[lang][0]}{research && <span>{ko ? ' · 논문 준비 중' : ' · Pilot'}</span>}
            </p>
            <p className="piece-head">{headline}</p>
            {!list && <dl className="piece-story">
              <div><dt>{ko ? '시작점' : 'Why'}</dt><dd>{briefs[slug][lang].why}</dd></div>
              <div><dt>{ko ? '접근' : 'How'}</dt><dd>{description}</dd></div>
            </dl>}
          </div>
        </article>;
      })}
    </div>
  </section>;
}

export default function Home({ lang, reviews, reviewLink, workView }) {
  const ko = lang === 'ko';
  const reduced = useReducedMotion();
  const drift = useSpring(0, { stiffness: 72, damping: 19 });
  const follow = event => {
    if (reduced || event.pointerType !== 'mouse') return;
    const { top, height } = event.currentTarget.getBoundingClientRect();
    drift.set(((event.clientY - top) / height - 0.5) * 32);
  };

  return <div className="folio">
    <IntroExperience ko={ko} reduced={reduced}/>
    <section id="about" className="signature" onPointerMove={follow} onPointerLeave={() => drift.set(0)}>
      <motion.img className="wave" style={{ y: reduced ? 0 : drift }} alt="" src="./assets/wave.webp"
        srcSet="./assets/wave-small.webp 1120w, ./assets/wave.webp 2400w"
        sizes="(max-width: 570px) 112vw, 60vw" fetchPriority="high" width="2400" height="1500"/>
      <div className="folio-width">
        <h1><span>Yunseong</span><br/><em>Bae<span>.</span></em></h1>
        <p className="byline">{ko ? '배윤성' : 'Yunseong Bae'} <i/> AI Engineer</p>
        <div className="bio">
          <p>{ko ? '제한된 컴퓨팅 자원에서도 고효율의 추론이 가능할까?' : 'Can inference be highly efficient with limited computing resources?'}</p>
          {ko ? '양자화와 추론 최적화를 공부하며 무엇을 줄이고 무엇을 지킬지 고민합니다. 두 프로젝트에서 팀장을 맡았을 때도 팀원들과 먼저 할 일과 미룰 일을 정했습니다.' :
            'Studying quantization and inference optimization means deciding what to cut and what to keep. I brought that same thinking to two teams I led as we chose what to build first and what could wait.'}
        </div>
      </div>
    </section>
    <Work lang={lang} {...workView}/>
    <section id="reading" className="folio-width" onClick={rememberSection}>
      <div className="band-title">
        <h2>Reading notes</h2>
        <a href="#/reviews">{ko ? '전체' : 'All'} {reviews.length}<ArrowRight size={18}/></a>
      </div>
      {reviews.filter(r => !r.draft).slice(0,3).reverse().map(reviewLink)}
      <a className="study-blog" href="https://iris112-sung.github.io/" target="_blank" rel="noopener noreferrer">{ko ? '공부 기록 블로그' : 'Study blog'} <ArrowUpRight size={16}/></a>
    </section>
    <section id="contact">
      <div className="folio-width">
        <h2>Contact</h2>
        <a className="email" href="mailto:mineiris@naver.com">mineiris@naver.com<ArrowUpRight/></a>
        <p>{ko ? '경북소프트웨어마이스터고등학교 인공지능소프트웨어개발과' : 'AI Software Development, Gyeongbuk Software Meister High School'}</p>
        <div className="signoff">
          <span>© 2026 Yunseong Bae</span>
          <a href="https://github.com/iris112-sung" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15}/></a>
          <a href="https://www.linkedin.com/in/yunseong-bae-9a964b35b/" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15}/></a>
          <a href="#/" aria-label={ko ? '맨 위로' : 'Back to top'}><ArrowUp size={20}/></a>
        </div>
      </div>
    </section>
  </div>;
}
