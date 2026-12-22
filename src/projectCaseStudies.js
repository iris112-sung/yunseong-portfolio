const copy = (ko, en) => ({ ko, en });

export const projectCaseStudies = {
  'run-a-b': {
    accent: '#006da5', wash: '#e6f6ff',
    status: copy('기획 · LLM 파인튜닝', 'Planning · LLM fine-tuning'),
    period: copy('정책 분석 서비스', 'Policy analysis service'),
    premise: copy('공고를 찾는 일에서,\n내 사업의 가능성을 읽는 일로.', 'From finding a notice\nto understanding an opportunity.'),
    intro: copy('지원사업은 많지만, 나에게 해당하는 조건을 읽어내는 일은 여전히 어렵습니다. Run a B는 정책 원문과 사업자의 상황 사이를 연결하는 AI 서비스를 고민한 프로젝트입니다.', 'There is no shortage of policy notices. Understanding which conditions apply to a business is harder. Run a B explores an AI service that connects source documents with the circumstances of small business owners.'),
    question: copy('정책을 요약하는 것만으로, 신청 여부를 결정할 수 있을까?', 'Is a summary enough to decide whether to apply?'),
    answer: copy('공고를 모으는 기능에 더해 지원 조건을 해석하고, 사업자에게 필요한 정보를 추천과 리포트로 연결하는 방향을 잡았습니다. 핵심은 답변의 유창함보다 정책 원문과의 연결입니다.', 'The direction combines discovery, eligibility interpretation and business-relevant recommendations and reports. The important part is the connection to the source, not just a fluent answer.'),
    flow: [
      { title: copy('정책 탐색', 'Discover'), body: copy('통합 허브에서 지원사업 공고를 살펴봅니다.', 'Browse support-program notices in a unified hub.') },
      { title: copy('원문 해석', 'Interpret'), body: copy('정책 문서의 대상과 조건을 AI 분석 과제로 다룹니다.', 'Interpret the intended applicants and conditions in the source document.') },
      { title: copy('추천과 리포트', 'Recommend'), body: copy('사업 조건에 맞는 정보를 선택과 검토로 이어줍니다.', 'Bring business-relevant information into a recommendation and report.') }
    ],
    issues: [
      {
        problem: copy('모델 전체를 재학습하지 않고 정책 문서에 맞춰야 했습니다.', 'We needed to adapt to policy documents without retraining the whole model.'),
        decision: copy('기존 가중치를 고정하고 LoRA로 일부만 학습했습니다.', 'I froze the base weights and trained LoRA adapters.'),
        result: copy('전체 재학습은 피했지만 절감률은 측정하지 않았습니다.', 'This avoided a full retrain. Savings were not measured.')
      },
      {
        problem: copy('요약에서 지원 조건이 빠질 수 있었습니다.', 'Summaries could omit eligibility rules.'),
        decision: copy('추천 전에 원문에서 조건과 예외를 따로 추리도록 설계했습니다.', 'I separated rule and exception extraction from recommendations.'),
        result: copy('추천 근거를 원문과 대조하도록 설계했습니다.', 'The design links each reason back to the notice.')
      },
      {
        problem: copy('문장이 자연스러워도 추천이 틀릴 수 있습니다.', 'A fluent report can still be wrong.'),
        decision: copy('조건 일치, 출처, 예외 누락을 별도 평가 항목으로 나눴습니다.', 'I defined checks for eligibility, evidence and exceptions.'),
        result: copy('평가 기준을 정했고 추천 정확도는 아직 검증 전입니다.', 'The criteria are set. Accuracy still needs testing.')
      }
    ],
    benchmarks: [
      { name: '기업마당', url: 'https://www.bizinfo.go.kr/sii/siia/selectSIIA200View.do', observation: copy('분야별 지원사업 공고를 탐색하는 정책 정보 서비스.', 'A policy-information service for browsing support-program notices.'), lesson: copy('공고를 찾는 경험 다음에, 내 사업과 조건을 비교하는 해석 단계를 연결합니다.', 'Connect notice discovery to an interpretation step that compares conditions with the business.') },
      { name: '소상공인24', url: 'https://www.sbiz24.kr/', observation: copy('소상공인 지원사업 조회와 신청을 한곳에 모은 통합 플랫폼.', 'An integrated platform for discovering and applying to small-business support programs.'), lesson: copy('추천 리포트가 실제 공고 확인과 신청 검토로 이어져야 한다는 기준을 얻습니다.', 'A recommendation report should lead back to the actual notice and application review.') }
    ],
    takeaway: copy('좋은 정책 AI는 답을 길게 쓰기보다, 판단할 근거를 남겨야 합니다.', 'A useful policy AI should leave a basis for judgment, not just a longer answer.'),
    next: copy(['추천 조건과 원문 근거의 일치 여부 평가', '예외·제외 조건을 포함한 테스트 사례 정리', '리포트에서 원문으로 돌아가는 검토 흐름 구체화'], ['Evaluate consistency between recommendations and source evidence', 'Build cases covering exceptions and exclusions', 'Refine the review path from a report back to the source'])
  },
  'dual-brain': {
    accent: '#006eaa', wash: '#e5f5ff',
    status: copy('논문 연구 준비 중', 'Research in progress'),
    period: copy('2026.11 · 예비 실험', 'Nov 2026 · Pilot study'),
    premise: copy('끝낸 과제가 많으면, 채점도 더 많이 통과할까?', 'Does finishing more tasks mean passing more tests?'),
    intro: copy('토큰 상한을 두 배로 늘리자 독립 검토 구성은 13개 과제를 모두 끝냈습니다. 하지만 채점을 통과한 과제는 7개였습니다. 한 에이전트가 두 관점에서 검토했을 때는 12개를 끝내고 10개를 통과했습니다.', 'At twice the baseline cap, independent reviewers finished all 13 tasks but passed 7. A single agent reviewing both perspectives finished 12 and passed 10.'),
    question: copy('검토에서 찾은 문제는 최종 답변에 반영됐을까?', 'Did the findings reach the final answer?'),
    answer: copy('검토자가 발견한 내용과 최종 답변을 항목별로 대조했습니다. 검토를 나누는 방식뿐 아니라 검토 결과를 종합하는 과정도 따로 살펴볼 필요가 있었습니다.', 'I compared each finding with the final response to separate review quality from how findings were integrated.'),
    flow: [
      { title: copy('1배', '1×'), body: copy('두 구성 모두 5개를 끝냈고, 그 5개가 모두 채점을 통과했습니다.', 'Both completed five tasks and passed all five.') },
      { title: copy('1.5배', '1.5×'), body: copy('완료한 과제는 각각 10개로 같았지만 순차 검토는 9개, 독립 검토는 7개를 통과했습니다.', 'Both finished ten; sequential review passed nine and independent review passed seven.') },
      { title: copy('2배', '2×'), body: copy('독립 검토는 13개를 모두 끝냈지만 통과 건수는 7개로 그대로였습니다.', 'Independent review completed all thirteen but still passed seven.') }
    ],
    issues: [
      {
        problem: copy('끝낸 과제만 세면 두 방식 모두 정답률 100%였습니다.', 'Both scored 100% on finished tasks.'),
        decision: copy('기본 한도에서 미완료 8개를 포함해 전체 13개를 분모로 삼았습니다.', 'I included all 13 tasks, even the 8 unfinished at the base cap.'),
        result: copy('실제로 두 방식이 해결한 과제는 각각 5개였습니다.', 'Both solved only 5 of 13 tasks.')
      },
      {
        problem: copy('같은 조건에서도 실행마다 결과가 달랐습니다.', 'Repeated runs produced different results.'),
        decision: copy('반복 실행과 후속 실험을 예산별 비교에서 분리했습니다.', 'I kept repeat runs and follow-ups separate from the budget comparison.'),
        result: copy('한 번의 결과로 우열을 정하지 않고 예비 관찰로 남겼습니다.', 'I reported pilot observations rather than a general ranking.')
      }
    ],
    benchmarks: [
      {name:'AI Agents That Matter', url:'https://arxiv.org/abs/2407.01502', observation:copy('정확도와 비용을 함께 비교합니다.', 'Evaluates accuracy alongside cost.'), lesson:copy('채점 통과 건수와 토큰 사용량을 함께 기록했습니다.', 'Track passes and token use together.')},
      {name:'Towards a Science of Scaling Agent Systems', url:'https://arxiv.org/abs/2512.08296', observation:copy('에이전트 조율 구조에 따른 성능 차이를 분석합니다.', 'Examines how coordination affects performance.'), lesson:copy('검토 기준을 유지하고 역할을 나누는 방식을 바꿨습니다.', 'Keep review criteria fixed while varying delegation.')}
    ],
    takeaway: copy('더 많은 과제를 끝내는 조건과 더 많은 정답을 내는 조건은 달랐습니다.', 'The setup that finished the most tasks did not pass the most.'),
    next: copy(['과제별 반복 횟수를 늘려 결과의 변동 폭 추정', '동일한 절대 토큰 상한에서 재비교', '검토 의견이 누락되는 단계별 사례 분석'], ['Repeat each task to estimate variability', 'Compare at equal absolute token caps', 'Trace where review findings are lost'])
  },
  speaki: {
    accent: '#007bb4', wash: '#ecf8ff',
    status: copy('개발 진행 중', 'In progress'),
    period: copy('2026.08 ~ 진행 중', 'August 2026–present'),
    premise: copy('터치 대신 목소리로.\n주문이 끝나는 순간까지.', 'From a spoken request\nto a confirmed order.'),
    intro: copy('메뉴를 보고 화면을 누르는 일이 모두에게 쉽지는 않습니다. Speaki는 음성 인식에 머무르지 않고, 주문 의도를 구조화하고 실제 메뉴 정보와 대조하는 배리어프리 키오스크를 만들고 있습니다.', 'Reading a menu and using a touchscreen is not easy for everyone. Speaki is building a barrier-free kiosk that goes beyond transcription to structure order intent and check it against actual menu data.'),
    question: copy('말을 알아듣는 것과, 올바른 주문을 만드는 것은 같은 일일까?', 'Is recognizing speech the same as creating a correct order?'),
    answer: copy('아닙니다. 인식 문장 확인, 메뉴·수량·옵션 구조화, 주문 후보 확인, Backend DB 검증을 분리했습니다. 모델이 틀릴 수 있다는 전제가 주문 파이프라인의 출발점입니다.', 'No. Transcript confirmation, menu/quantity/option structuring, candidate confirmation and backend validation are separate steps. The pipeline starts from the assumption that the model can be wrong.'),
    flow: [
      { title: copy('음성 → STT', 'Audio → STT'), body: copy('녹음 파일을 HTTP API로 전송하고 음성을 텍스트로 바꿉니다.', 'Send a recording through HTTP and transcribe the audio.') },
      { title: copy('확인 → 구조화', 'Confirm → Structure'), body: copy('인식 문장 확인 후 메뉴·수량·옵션을 해석하는 설계입니다.', 'Confirm the transcript, then interpret menu items, quantities and options.') },
      { title: copy('검증 → 주문', 'Validate → Order'), body: copy('실제 DB의 메뉴·가격·재고·판매 여부를 검증하도록 설계했습니다.', 'The design checks actual menu, price, stock and availability data.') }
    ],
    issues: [
      {
        problem: copy('같은 사투리 주문도 다르게 들렸습니다.', 'Dialect transcripts varied by model.'),
        decision: copy('녹음은 고정하고 Whisper 모델 크기만 바꿔 비교했습니다.', 'I replayed identical clips on three Whisper sizes.'),
        result: copy('테스트한 음성에서는 medium이 비교적 안정적이었습니다.', 'Medium was more consistent on the samples tested.')
      },
      {
        problem: copy('화면 개발을 기다리면 실험이 늦어집니다.', 'Waiting for the UI would delay testing.'),
        decision: copy('녹음 파일 전송과 GPU 서버 추론을 분리했습니다.', 'I separated file upload from GPU inference.'),
        result: copy('화면 없이도 음성 파일로 시험할 수 있게 설계했습니다.', 'The design allows testing without the UI.')
      },
      {
        problem: copy('말을 정확히 알아들어도 품절일 수 있습니다.', 'A correctly heard item may be sold out.'),
        decision: copy('사용자 확인과 메뉴 DB 검증을 나눴습니다.', 'I separated user confirmation from database checks.'),
        result: copy('재고 확인 후 확정하는 흐름을 설계했고 연동은 남아 있습니다.', 'The stock check is designed but not yet integrated.')
      }
    ],
    benchmarks: [
      { name: 'CLOVA Speech', url: 'https://guide.ncloud-docs.com/docs/en/clovaspeech-overview', observation: copy('단문·장문·스트리밍 음성 인식과 결과 편집을 제공하는 음성 API 서비스.', 'A speech API service with short-form, long-form and streaming recognition and transcript editing.'), lesson: copy('인식 결과를 수정하고 확인하는 단계를 음성 주문 경험에도 분리해 둡니다.', 'Keep a distinct correction and confirmation step in the voice-ordering experience.') },
      { name: 'Google Cloud Speech-to-Text', url: 'https://docs.cloud.google.com/speech-to-text/docs/overview', observation: copy('음성을 받아 텍스트 전사 결과를 반환하며 여러 요청 방식을 제공합니다.', 'Accepts audio and returns transcriptions through several recognition request types.'), lesson: copy('STT의 출력과 실제 주문의 성공은 다릅니다. 주문 구조화와 DB 검증을 별도 책임으로 둡니다.', 'Transcription output and a successful order are different; structuring and database validation need separate responsibilities.') }
    ],
    takeaway: copy('모델이 잘 듣는 것보다, 사용자가 틀린 주문을 확정하지 않게 만드는 것이 중요합니다.', 'Preventing an incorrect confirmation matters as much as recognizing speech well.'),
    next: copy(['한국어·사투리 음성의 정확도와 추론 시간 정량화', 'faster-whisper·CUDA·FP16과 A4000 16GB 환경 검토', 'RAG / SLM 해석 및 Backend DB 검증 연결', '수정·취소·메뉴 품절을 포함한 주문 시나리오 검증'], ['Quantify accuracy and inference time on Korean/dialect recordings', 'Evaluate faster-whisper, CUDA, FP16 and the A4000 16GB environment', 'Connect RAG/SLM interpretation with backend validation', 'Validate correction, cancellation and unavailable-menu scenarios'])
  }
};
