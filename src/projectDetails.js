export const projectDetails = {
  'run-a-b': {
    ko: [
      ['서비스 방향 설정', '팀장으로서 신청 자격을 설명하는 데 초점을 맞춰 공고 탐색, 조건 확인, 리포트 작성의 세 단계로 서비스를 설계했습니다.'],
      ['모델 미세 조정', '정책 문서 해석에 맞춰 PyTorch와 Hugging Face Transformers로 LoRA 파인튜닝을 진행했습니다.'],
      ['추천 검토 기준 통일', '팀원들이 같은 기준으로 검토할 수 있도록 원문과의 일치 여부, 출처 표시, 예외 조건 누락을 별도 항목으로 정리했습니다.']
    ],
    en: [
      ['Set the team’s priorities', 'As team lead, I prioritized explaining eligibility over collecting notices. I mapped three steps: find a notice, check conditions and write a report.'],
      ['Fine-tune the model', 'I applied LoRA with PyTorch and Hugging Face Transformers to adapt the model to policy documents.'],
      ['Define shared review criteria', 'I gave the team three separate checks: whether the reasons match the notice, cite the source and cover exceptions.']
    ]
  },
  'dual-brain': {
    ko: [
      ['비교 조건 설계', '기본 모델과 메모리를 추가한 모델을 기준으로 삼고, 같은 메모리에서 순차 검토와 독립 검토를 비교했습니다.'],
      ['토큰 한도 조절', '시간은 고정하고 단일 세션 13만, 다중 세션 32만 토큰을 기준으로 각각 1배, 1.5배, 2배를 시험했습니다.'],
      ['후속 실험', '독립 검토에 마지막 재확인을 추가해도 두 조건 모두 13개 중 10개를 통과했고, 검토 의견은 20건 중 15건이 반영됐습니다.']
    ],
    en: [
      ['Set the baselines', 'I tested a single agent with and without memory, then compared sequential and independent reviews using the same memory.'],
      ['Vary the token cap', 'I held time fixed and tested 1×, 1.5× and 2× the base caps of 130k and 320k tokens for single and multiple sessions.'],
      ['Run a follow-up', 'With and without a final recheck, both setups passed 10 of 13 tasks and applied 15 of 20 review comments.']
    ]
  },
  speaki: {
    ko: [
      ['요구사항 조율과 역할 분담', '팀장으로서 협력사와 음성 주문 요건을 조율했습니다. 이를 바탕으로 팀원별 역할을 나누고 9~12월 개발 일정을 짰습니다.'],
      ['음성 인식 모델 비교', '같은 한국어 주문 녹음을 Whisper base, small, medium에 입력하고 사투리 인식 결과를 비교했습니다.'],
      ['주문 검증 설계', '사용자가 인식 문장과 주문 후보를 확인한 뒤, 서버가 메뉴와 가격, 재고를 대조하도록 설계했습니다.']
    ],
    en: [
      ['Coordinate the team and partner', 'As team lead, I proposed a voice kiosk to our industry partner. I turned the agreed requirements into team roles and a September to December schedule.'],
      ['Compare speech models', 'I replayed the same Korean orders on Whisper base, small and medium and compared their dialect transcripts.'],
      ['Design order checks', 'I separated customer review of the transcript and order from server checks on menu items, prices and stock.']
    ],
    supplement: {
      ko: ['인식 설정과 서버 구성', '주문용 초기 프롬프트, beam size 5, temperature 0, 이전 문장 참조 해제를 검토했습니다. 키오스크가 녹음한 .m4a 또는 .wav 파일은 HTTP API로 GPU 서버에 보내도록 설계했습니다. faster-whisper와 A4000 16GB에서의 FP16 추론은 도입 검토 단계입니다.'],
      en: ['Recognition settings and server setup', 'I explored order-specific prompts, beam size 5, temperature 0 and disabling previous-text conditioning. The kiosk design sends .m4a or .wav recordings to a GPU server over HTTP. I am evaluating faster-whisper and FP16 inference on a 16GB A4000.']
    }
  }
};
