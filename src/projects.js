export const projects = [
  { slug: 'dual-brain', name: 'Dual-Brain', type: 'AI RESEARCH', tags: ['Codex', 'Agent Evaluation', 'Token Budget'], ko: ['AI 에이전트 검토 방식 비교', '논문 연구 준비 · 실험 설계 및 분석', '설계와 구현 검토를 두 에이전트에게 나눠 맡기면 더 많은 과제가 채점을 통과할까요?', '13개 과제에서 네 가지 구성을 비교하고 토큰 예산에 따라 완료율과 성공률이 어떻게 달라지는지 분석했습니다.'], en: ['Comparing AI agent reviews', 'Paper in preparation · Experiment design and analysis', 'Do more tasks pass grading when two agents review design and implementation independently?', 'Compared four configurations on 13 tasks at three token budgets.'] },
  { slug: 'speaki', name: 'Speaki', type: 'VOICE AI · IN PROGRESS', tags: ['Python', 'Whisper', 'HTTP API', 'RAG / SLM'], ko: ['모두를 위한 음성 주문', '팀장 · AI 개발', '터치스크린 사용이 어려운 사용자를 위한 STT 기반 배리어프리 음성 주문 키오스크입니다.', 'Whisper 비교 실험과 AI 파이프라인 설계, 산학협력 요구사항 협의 및 팀 리딩을 담당하고 있습니다.'], en: ['Voice ordering, for everyone', 'Team lead · AI developer', 'A barrier-free STT-powered ordering kiosk for people who find touchscreens difficult to use.', 'Leading Whisper experiments, AI pipeline design, partner requirements and team coordination.'] },
  { slug: 'run-a-b', name: 'Run a B', type: 'LLM ENGINEERING', tags: ['PyTorch', 'LoRA', 'HF Transformers', 'React', 'Spring Boot'], ko: ['소상공인을 위한 정책 분석 AI', '기획 · LLM 엔지니어링 · 팀장', '단순한 공고 나열을 넘어, 사업 조건에 맞는 정책 해석과 리포트를 제공하기 위한 프로젝트입니다.', '통합 정책 허브, 정책 원문 분석, 지원사업 추천 기능을 설계했습니다. 팀장으로 서비스 기획과 LLM 파인튜닝을 담당했습니다.'], en: ['Policy intelligence for small businesses', 'Planning · LLM engineering · Team lead', 'A project to turn policy documents into personalized explanations for small business owners.', 'Designed a policy hub, document analysis and program recommendations. Led planning and LLM fine-tuning.'] }
];

// For each token cap: [completed, passed] for sequential and independent review.
export const pilot = [
  [[5, 5], [5, 5]],
  [[10, 9], [10, 7]],
  [[12, 10], [13, 7]]
];

export const pilotFindings = [
  {
    ko: ['기본 한도에서는 두 방식 모두 5개 통과', '같은 13개 과제를 두고 한 에이전트가 설계와 코드를 차례로 검토하는 방식과 두 에이전트가 따로 검토하는 방식을 비교했습니다. 두 방식 모두 끝낸 5개는 전부 맞혔습니다.'],
    en: ['At the base cap, both passed 5 tasks.', 'I compared one agent reviewing design and code in sequence with two reviewing independently. Both setups passed all 5 tasks they finished out of 13.']
  },
  {
    ko: ['똑같이 10개를 끝냈지만, 통과는 9개와 7개', '각 구성의 토큰 한도를 1.5배로 늘리자 두 방식 모두 13개 중 10개를 끝냈습니다. 한 에이전트가 설계와 코드를 차례로 검토했을 때 2개를 더 맞혔습니다.'],
    en: ['Both finished 10 tasks. One passed 9, the other 7.', 'At 1.5× each setup’s base token cap, both finished 10 of 13 tasks. One agent reviewing design and code in sequence passed 2 more than two independent reviewers.']
  },
  {
    ko: ['혼자 검토한 AI가 3개 더 맞혔습니다.', '두 에이전트가 설계와 코드를 나눠 검토하자 13개 과제를 모두 끝냈지만 채점은 7개만 통과했습니다. 한 에이전트가 차례로 검토했을 때는 12개를 끝내고 10개를 통과했습니다. 각 구성의 토큰 한도를 2배로 둔 예비 실험 결과입니다.'],
    en: ['Two reviewers finished all 13 tasks but passed 3 fewer.', 'I tested whether splitting design and code review helped AI agents. At twice each setup’s base token cap, sequential review passed 10 of 13 tasks; independent review passed 7.']
  }
];

export const findings = {
  'dual-brain': pilotFindings[2],
  speaki: {
    ko: ['Whisper 3종 중 사투리에 강한 모델은?', '터치 대신 말로 주문하는 키오스크를 만들고 있습니다. 같은 주문 음성을 base, small, medium에 들려보니 사투리 샘플에서는 medium이 비교적 안정적이었습니다.'],
    en: ['I tested 3 Whisper models on regional accents.', 'For people who have trouble using touchscreens, I compared base, small and medium on the same spoken orders. Medium was the most consistent on our dialect samples.']
  },
  'run-a-b': {
    ko: ['공고 탐색부터 맞춤 리포트까지 3단계', '소상공인이 공고마다 지원 자격을 찾아보는 수고를 줄이고 싶었습니다. 공고를 찾고 원문을 분석한 뒤, 내 사업에 맞는 이유를 리포트로 보여주도록 설계했습니다. 팀장으로 기획과 LoRA 파인튜닝을 맡았습니다.'],
    en: ['A 3-step path from policy notice to tailored report.', 'To help small business owners check eligibility, I linked discovery, source analysis and recommendations. I led the team and fine-tuned the model with LoRA.']
  }
};
