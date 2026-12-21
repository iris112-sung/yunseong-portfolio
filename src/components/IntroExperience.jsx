import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import { projects } from '../projects';
import './Opening.css';

const sequence = ['speaki','run-a-b','dual-brain'].map(slug => projects.find(p => p.slug === slug));

// Three silhouettes: sound peaks, stacked notices, and paired signals.
function signal(slug, t) {
  const wave = angle => Math.sin(angle);
  if (slug === 'run-a-b') return 0.22 + (1 - Math.abs((t * 6) % 2 - 1)) ** .65 * .72;
  if (slug === 'dual-brain') return .13 + .84 * (wave(t * Math.PI * 2) ** 2);
  return .08 + Math.sin(Math.PI * t) ** 2 * (.45 + .26 * wave(t * 38) + .20 * wave(t * 207));
}

export default function IntroExperience({ ko, reduced }) {
  const root = useRef(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const playing = visible && !paused && !reduced;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % sequence.length), 2800);
    return () => clearInterval(timer);
  }, [playing]);
  const toggle = paused ? (ko ? '재생' : 'Play') : (ko ? '일시 정지' : 'Pause');
  return <section ref={root} className="opening" aria-label={ko ? '프로젝트 인트로' : 'Selected projects'}>
    <div className="opening-top folio-width">
      <span className="initials">yb<span>.</span></span>
      <span>Yunseong Bae</span>
    </div>
    <div className="opening-sequence">
      {sequence.map(({slug,name,...project}, i) =>
        <div className={'opening-mark opening-' + slug} key={slug} aria-hidden={i !== index}>
          <div className="opening-type"><span>{name}</span></div>
          <span>{project[ko ? 'ko' : 'en'][0]}</span>
          <div className="opening-signal" aria-hidden="true">
            {Array.from({length:161}, (_, j) => <i key={j} style={{height: signal(slug, j/160) * 100 + '%', animationDelay: (j * 2) + 'ms'}}/>)}
          </div>
        </div>)}
    </div>
    <div className="opening-bottom folio-width">
      <div>{sequence.map(({name}, i) => <button key={name} type="button" aria-pressed={i === index}
        onClick={() => { setIndex(i); setPaused(true); }} aria-label={name} title={name}>0{i + 1}</button>)}</div>
      <a href="#about" aria-label={ko ? '자기소개로 이동' : 'Go to introduction'}><ArrowDown size={24}/></a>
      {!reduced && <button type="button" title={toggle} aria-label={toggle} onClick={() => setPaused(!paused)}>
        {paused ? <Play size={19}/> : <Pause size={19}/>}
      </button>}
    </div>
  </section>;
}
