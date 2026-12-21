import { pilot } from '../projects';

export function Comparison({ ko, cap, setCap }) {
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

export function Voice({ ko }) {
  return <div className="voice work-art">
    <div aria-hidden="true">{Array.from({length:105}, (_, i) => {
      const amp = Math.sin(i * .078) ** 2 * Math.cos(i * .128) ** 2;
      return <i key={i} style={{height: (4 + (10 + 86 * amp) * (.66 + .32 * Math.sin(i * 3.6))) + '%'}}/>;
    })}</div>
    <span>{ko ? '“아이스 아메리카노 두 잔 주세요.”' : '“Two iced Americanos, please.”'}</span>
  </div>;
}


export function Policy({ ko, eager = false }) {
  return <div className="policy work-art">
    <img src="./assets/projects/run-a-b-screen.webp" loading={eager ? 'eager' : 'lazy'}
      alt={ko ? 'Run a B 정책 탐색 화면' : 'Run a B policy search'}/>
  </div>;
}
