import { useState } from 'react';
import { motion, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight, ArrowUp, LayoutGrid, List } from 'lucide-react';
import { projects, findings, pilot, pilotFindings } from '../projects';

function Comparison({ ko, cap, setCap }) {
  return <figure className="comparison work-art">
    <figcaption>
      <span>{ko ? '예비 실험 · 채점 통과' : 'Pilot · Tasks passed'}</span>
      <div role="group" aria-label={ko ? '각 구성의 토큰 한도' : 'Token cap per setup'}>
        {[1, 1.5, 2].map((factor, index) => <button key={factor} type="button" aria-pressed={cap === index}
          onClick={() => setCap(index)}>{factor}×</button>)}
      </div>
    </figcaption>
    <div className="scores" aria-live="polite">
      {pilot[cap].map(([done, passed], i) => <div key={i}>
        <div className="score">
          <span>{(ko ? ['순차 검토','독립 검토'] : ['Sequential','Independent'])[i]}</span>
          <small>{ko ? done + '개 완료' : done + ' finished'}</small>
          <b>{passed}<span>/13</span></b>
        </div>
        <div className="ticks" aria-hidden="true">
          {Array.from({length:13}, (_, j) => <i key={j} className={j < passed ? 'pass' : ''}/>)}
        </div>
      </div>)}
    </div>
    <p>{ko ? '각 구성의 기본 토큰 한도 대비' : 'Relative to each setup’s base token cap'}</p>
  </figure>;
}

function Voice({ ko }) {
  return <div className="voice work-art">
    <div aria-hidden="true">{Array.from({length:105}, (_, i) => {
      const amp = Math.sin(i * .078) ** 2 * Math.cos(i * .128) ** 2;
      return <i key={i} style={{height: (4 + (10 + 86 * amp) * (.66 + .32 * Math.sin(i * 3.6))) + '%'}}/>;
    })}</div>
    <span>{ko ? '“아이스 아메리카노 두 잔 주세요.”' : '“Two iced Americanos, please.”'}</span>
  </div>;
}

function Work({ lang }) {
  const [cap, setCap] = useState(2);
  const [list, setList] = useState(false);
  const ko = lang === 'ko';
  return <section id="projects" className="folio-width">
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
            <div className="policy work-art"><img src="./assets/projects/run-a-b-screen.webp" loading="lazy" alt={ko ? 'Run a B 정책 탐색 화면' : 'Run a B policy search'}/></div>)}
          <div className="piece-body">
            <a className="piece-link" href={'#/projects/' + slug} target="_blank" rel="noopener noreferrer">
              <h3>{name}</h3><ArrowUpRight aria-hidden="true"/>
            </a>
            <p className="piece-topic">{project[lang][0]}{research && (ko ? ' · 논문 준비 중' : ' · Paper in preparation')}</p>
            <p className="piece-head">{headline}</p>
            {!list && <p className="piece-text">{description}</p>}
          </div>
        </article>;
      })}
    </div>
  </section>;
}

export default function Home({ lang, reviews, reviewLink }) {
  const ko = lang === 'ko';
  const reduced = useReducedMotion();
  const drift = useSpring(0, { stiffness: 72, damping: 19 });
  const follow = event => {
    if (reduced || event.pointerType !== 'mouse') return;
    const { top, height } = event.currentTarget.getBoundingClientRect();
    drift.set(((event.clientY - top) / height - 0.5) * 32);
  };

  return <div className="folio">
    <section id="about" className="signature" onPointerMove={follow} onPointerLeave={() => drift.set(0)}>
      <motion.img className="wave" style={{ y: reduced ? 0 : drift }} alt="" src="./assets/wave.webp"
        srcSet="./assets/wave-small.webp 1120w, ./assets/wave.webp 2400w"
        sizes="(max-width: 570px) 112vw, 60vw" fetchPriority="high" width="2400" height="1500"/>
      <div className="folio-width">
        <h1><span>Yunseong</span><br/><em>Bae<span>.</span></em></h1>
        <p className="byline">{ko ? '배윤성' : 'Yunseong Bae'} <i/> AI Engineer</p>
        <p className="bio">{ko ? <>사투리로 주문하는 키오스크를 만들고,<br/>AI가 쓴 코드를 어떻게 검토할지 연구합니다.</> :
          <>I build voice kiosks for regional accents and study how AI agents review code.</>}</p>
      </div>
    </section>
    <Work lang={lang}/>
    <section id="reading" className="folio-width">
      <div className="band-title">
        <h2>Reading notes</h2>
        <a href="#/reviews">{ko ? '전체' : 'All'} {reviews.length}<ArrowUpRight size={18}/></a>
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
