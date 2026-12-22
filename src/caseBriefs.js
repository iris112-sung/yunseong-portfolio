export const briefs = {
  'dual-brain': {
    ko: {
      title: '검토를 나누면 정답도 늘어날까?',
      why: 'AI가 작업을 끝냈다고 해도 코드가 채점을 통과하는 건 아니었습니다.',
      role: '실험 설계 · 채점 분석',
      action: '같은 과제 13개를 네 가지 설정으로 풀게 하고, 완료 수와 통과 수를 나눠 비교했습니다.',
      steps: ['검토 방식', '채점 기준', '후속 실험'],
      question: '정답을 가르는 지점은 어디일까?',
      explain: [
        '설계와 코드 검토를 한 에이전트가 차례로 할 때와 두 에이전트가 나눠 할 때를 비교했습니다.',
        '기본 한도에서 두 방식 모두 완료한 5개만 세면 전부 정답입니다. 미완료 8개를 포함해야 실제 해결 범위가 보입니다.',
        '독립 검토에 마지막 재확인 단계를 추가했습니다. 별도 후속 실험에서 정답 수와 검토 의견 반영 수는 모두 같았습니다.'
      ],
      tech: '실험 조건과 데이터',
      note: '배수는 각 구성의 기준 한도에 대한 값입니다. 단일 세션은 13만, 다중 세션은 32만 토큰에서 시작했습니다.'
    },
    en: {
      title: 'Do two AI reviewers catch more mistakes?',
      why: 'Finishing a coding task did not always mean passing its tests.',
      role: 'Experiment design · Evaluation',
      action: 'I ran the same 13 tasks under four configurations and counted finished tasks separately from passing answers.',
      steps: ['Reviewers', 'Scoring', 'Follow-up'],
      question: 'What changes the final answer?',
      explain: [
        'I compared one agent reviewing design and code in sequence with two agents reviewing them independently.',
        'At the base cap both setups got all 5 finished tasks right. Counting the 8 unfinished tasks shows how much of the task set they solved.',
        'In a separate follow-up I added a final recheck to independent review. Neither the pass count nor the number of incorporated findings changed.'
      ],
      tech: 'Conditions and data',
      note: 'Each multiplier is relative to its own base cap: 130k tokens for a single session and 320k for multiple sessions.'
    }
  },
  speaki: {
    teamLead: true,
    ko: {
      title: '터치 없이 주문하려면?',
      why: '화면 조작이 어려운 사람도 사투리로 편하게 주문할 수 있는 키오스크를 만들고 있습니다.',
      role: '팀장 · 협력사 소통 · 음성 인식 실험',
      action: '화면 개발을 기다리지 않고 음성 인식을 시험할 수 있도록 작업을 나눴습니다. 같은 주문 녹음으로 Whisper 3종을 비교했습니다.',
      steps: ['음성 인식', '주문 해석', '검증'],
      question: '“두 잔”이 주문서에 담기기까지',
      explain: [
        '키오스크는 녹음만 하고, GPU 서버가 음성을 글로 바꿉니다. 화면이 완성되기 전에도 파일로 인식을 시험할 수 있게 설계했습니다.',
        '인식한 문장을 먼저 사용자에게 보여줍니다. 확인을 거친 문장에서 메뉴와 옵션, 수량을 나눠 주문 후보를 만드는 설계입니다.',
        '사용자가 주문 후보를 확인해도 품절일 수 있습니다. 판매 여부와 가격은 실제 메뉴 DB에서 따로 확인한 뒤 주문을 확정하도록 설계했습니다.'
      ],
      tech: '팀 일정 조율과 음성 인식 실험',
      note: '주문 흐름은 설계 예시입니다. 실제 주문 처리와 모델별 정확도·응답 시간은 검증 중입니다.'
    },
    en: {
      title: 'Can I order without touching a screen?',
      why: 'I wanted people who struggle with touchscreens to be able to order in their own dialect.',
      role: 'Team lead · Partner coordination · Speech recognition',
      action: 'I split the work so testing could start before the interface was ready. I compared three Whisper models on the same recorded orders.',
      steps: ['Speech', 'Parsing', 'Checks'],
      question: 'How “two” reaches the receipt',
      explain: [
        'The kiosk records audio and a GPU server transcribes it. I designed the split so we could test recordings before the screens were ready.',
        'The customer checks the transcript first. The proposed parser separates drink, option and quantity into a candidate order.',
        'A confirmed request can still be out of stock. The design checks availability and price against the menu database before placing the order.'
      ],
      tech: 'Speech recognition and team leadership',
      note: 'Illustrative flow. Live ordering, recognition accuracy and latency are still being validated.'
    }
  },
  'run-a-b': {
    teamLead: true,
    ko: {
      title: '내 가게도 신청할 수 있을까?',
      why: '소상공인이 공고마다 지원 자격과 예외 조건을 직접 대조하는 수고를 줄이고 싶었습니다.',
      role: '팀장 · 서비스 기획 · LLM 파인튜닝',
      action: '팀이 기능의 우선순위를 정할 때, 소상공인이 추천 이유를 직접 확인할 수 있는지를 기준으로 삼았습니다. 리포트에 공고 원문을 연결한 이유입니다.',
      steps: ['공고 탐색', '조건 추출', '리포트'],
      question: '공고 한 줄을 어떻게 판단 근거로 바꿀까?',
      explain: [
        '소상공인이 지역과 업종을 기준으로 공고를 모아 보고, 관심 있는 정책의 원문을 확인하도록 기획했습니다.',
        '요약 한 줄로는 신청 가능 여부를 판단하기 어렵습니다. 지역과 업종, 업력 조건을 분리해 사업자 정보와 대조하도록 설계했습니다.',
        '일치한 조건과 더 확인할 조건을 나눠 보여줍니다. 개업일 정보가 없으면 신청 가능하다고 단정하지 않고 확인을 요청합니다.'
      ],
      tech: '팀의 기획 기준과 모델 학습',
      note: '설계 과정을 설명하는 가상 공고와 사업자 예시입니다. 실제 지원사업이나 추천 성능을 나타내지 않습니다.'
    },
    en: {
      title: 'Does my shop qualify for this program?',
      why: 'Owners had to check conditions and exceptions by hand for each notice.',
      role: 'Team lead · Product planning · LLM fine-tuning',
      action: 'I prioritized features that let owners verify why a program fits their business. That led us to link each recommendation to the original notice.',
      steps: ['Notice', 'Criteria', 'Report'],
      question: 'From one line of policy to a decision',
      explain: [
        'I planned a policy hub where owners can narrow notices by region and industry before opening the source.',
        'A summary alone cannot establish eligibility. I separated region, business type and time in operation for comparison.',
        'The report separates matches from missing evidence. If the opening date is unknown, it asks for verification instead of assuming eligibility.'
      ],
      tech: 'Team priorities and model training',
      note: 'Fictional notice and business for illustration only. This is not a real program or a measured recommendation result.'
    }
  }
};
