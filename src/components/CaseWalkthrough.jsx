import { useState } from 'react';
import { ArrowRight, Check, CircleHelp, FileAudio, Server, AudioLines, FileText, UserRound, Database, Bot, ClipboardCheck } from 'lucide-react';
import { pilot } from '../projects';

function Path({ items }) {
  return <div className="diagram-path">{items.map(([Icon, title, detail]) =>
    <div key={title}><Icon size={32} strokeWidth={1.6}/><b>{title}</b><small>{detail}</small></div>)}</div>;
}

function Fields({ rows }) {
  return <dl className="diagram-fields">{rows.map(([label, value, Icon]) =>
    <div key={label}><dt>{label}</dt><dd>{value}{Icon && <Icon size={19}/>}</dd></div>)}</dl>;
}

function Research({ step, ko }) {
  if (!step) return <div className="review-paths">
    <div><b>C</b><Bot/><span>{ko ? '설계' : 'Design'}</span><ArrowRight/><span>{ko ? '코드' : 'Code'}</span></div>
    <div><b>D</b><Bot/><span>{ko ? '설계' : 'Design'}</span><Bot/><span>{ko ? '코드' : 'Code'}</span></div>
  </div>;
  if (step === 1) {
    const [done, passed] = pilot[0][0];
    return <div className="denominator">
      <div><span>{ko ? '완료 기준' : 'Finished only'}<b>{passed}/{done}</b></span>
        <ArrowRight/><span>{ko ? '전체 기준' : 'All tasks'}<b>{passed}/13</b></span></div>
      <div className="ticks" aria-hidden="true">{Array.from({length:13}, (_, i) => <i key={i} className={i < passed ? 'pass' : ''}/>)}</div>
    </div>;
  }
  return <table className="follow-up">
    <thead><tr><th>{ko ? '구성' : 'Setup'}</th><th>{ko ? '정답' : 'Passes'}</th><th>{ko ? '검토 의견 반영' : 'Applied'}</th></tr></thead>
    <tbody>{['D','D+'].map(key => <tr key={key}><th scope="row">{key}</th><td>10/13</td><td>15/20</td></tr>)}</tbody>
  </table>;
}

function Speech({ step, ko }) {
  if (!step) return <Path items={[
    [FileAudio, ko ? '녹음' : 'Record', '.m4a / .wav'],
    [Server, ko ? '전송' : 'Send', 'HTTP API'],
    [AudioLines, ko ? '인식' : 'Transcribe', 'Whisper']
  ]}/>;
  if (step === 1) return <Fields rows={ko ?
    [['메뉴','아메리카노'],['옵션','아이스'],['수량','2잔']] :
    [['Drink','Americano'],['Option','Iced'],['Quantity','2 cups']]}/>;
  return <Path items={[
    [UserRound, ko ? '사용자' : 'Customer', ko ? '메뉴 · 수량' : 'Item & qty'],
    [Database, ko ? '메뉴 DB' : 'Menu DB', ko ? '재고 · 가격' : 'Stock & price'],
    [ClipboardCheck, ko ? '주문 확정' : 'Confirm', ko ? '검증 후' : 'If valid']
  ]}/>;
}

function Notice({ step, ko }) {
  if (!step) return <div className="source-excerpt">
    <FileText size={32}/><small>{ko ? '예시 공고 / 지원 대상' : 'Example notice / Eligibility'}</small>
    <p>{ko ? <><mark>대구</mark>에서 <mark>음식점</mark>을 운영한 지 <mark>1년 이상</mark>인 소상공인</> :
      <>Small businesses running a <mark>restaurant</mark> in <mark>Daegu</mark> for <mark>at least a year</mark></>}</p>
  </div>;
  if (step === 1) return <Fields rows={ko ?
    [['사업장 소재지','대구'],['업종','음식점'],['영업 기간','1년 이상']] :
    [['Location','Daegu'],['Industry','Restaurant'],['Operating history','1+ year']]}/>;
  return <Fields rows={ko ?
    [['대구','소재지 일치',Check],['음식점','업종 일치',Check],['영업 기간','개업일 확인 필요',CircleHelp]] :
    [['Daegu','Region match',Check],['Restaurant','Type match',Check],['History','Check start date',CircleHelp]]}/>;
}

const scenes = { speaki: Speech, 'run-a-b': Notice, 'dual-brain': Research };

export default function CaseWalkthrough({ slug, brief, ko }) {
  const [step, setStep] = useState(0);
  const Scene = scenes[slug];
  const next = direction => (step + direction + brief.steps.length) % brief.steps.length;
  function onKey(event) {
    if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    const index = next(event.key === 'ArrowRight' ? 1 : -1);
    event.currentTarget.children[index].focus();
    setStep(index);
  }
  return <div className={'walkthrough walk-' + slug}>
    <div className="walk-copy">
      <div className="case-demo-controls">
        <div role="tablist" aria-label={brief.question} onKeyDown={onKey}>
          {brief.steps.map((title, i) => <button key={i} id={'walk-tab-' + i} role="tab"
            aria-controls="walk-panel" aria-selected={i === step} tabIndex={i === step ? 0 : -1}
            onClick={() => setStep(i)}>{title}</button>)}
        </div>
        <button type="button" aria-label={ko ? '다음 단계' : 'Next step'} title={ko ? '다음 단계' : 'Next step'}
          onClick={() => setStep(next(1))}><ArrowRight size={19}/></button>
      </div>
      <p>{brief.explain[step]}</p>
      <small>{brief.note}</small>
    </div>
    <div id="walk-panel" role="tabpanel" aria-labelledby={'walk-tab-' + step} tabIndex={0}>
      <Scene step={step} ko={ko}/>
    </div>
  </div>;
}
