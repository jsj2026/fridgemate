/* 내장 레시피 데이터 (DAT-009) — 레시피 추천에 사용 · 담당: 이정남
 *
 * 형식
 * {
 *   name: '요리 이름', emoji: '🍲', servings: '2인분', time: '20분', level: '쉬움' | '보통',
 *   ingredients: [ { name: '두부', amount: '1모 (300g)' }, ... ],  // 냉장고 재료 — 추천할 때 보유 식재료와 비교
 *                                                               // name은 data/foods.js 품목명과 같게 써 주세요
 *   image: 'images/recipes/파일명.jpg' (선택) — 완성 사진. 파일이 없으면 이모지만 보임 (12/10)
 *                                                               // alias: 다른 이름으로 등록된 재료도 같은 재료로 보기 (예: '한우 등심 구이용' → alias '등심')
 *   seasonings:  [ { name: '간장', amount: '3큰술' }, ... ],      // 양념·기본 재료 — 집에 있다고 보고 비교하지 않음
 *   steps: [ '1단계 설명', '2단계 설명', ... ],                    // 요리 순서
 *   tip: '요리 팁',
 *   source: '출처'
 * }
 * 계량: 1큰술 = 밥숟가락 1개(15ml), 1작은술 = 찻숟가락 1개(5ml), 1컵 = 200ml
 * 현재 42개 (11/1 11개 → 12/6 바코드 가상 DB 상품과 품목 사전 재료로 31개 추가). 외부 레시피를 가져올 때는 출처와 이용 조건을 꼭 적어 주세요. */
window.FM_RECIPES = [
  {
    name: '두부조림', emoji: '🍲', servings: '2인분', time: '20분', level: '쉬움',
    ingredients: [
      { name: '두부', amount: '1모 (300g)' },
      { name: '양파', amount: '1/4개' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '간장', amount: '3큰술' }, { name: '물', amount: '6큰술' }, { name: '고춧가루', amount: '1큰술' },
      { name: '설탕', amount: '1/2큰술' }, { name: '다진 마늘', amount: '1/2큰술' }, { name: '식용유', amount: '2큰술' },
      { name: '참기름', amount: '1작은술' }, { name: '소금·깨', amount: '약간' }
    ],
    steps: [
      '두부를 1cm 두께로 썰어 키친타월로 물기를 닦고 소금을 살짝 뿌려요.',
      '양파는 채 썰고, 대파는 송송 썰어요.',
      '간장·물·고춧가루·설탕·다진 마늘을 섞어 양념장을 만들어요.',
      '달군 팬에 식용유를 두르고 두부를 중불에서 앞뒤로 3분씩 노릇하게 구워요.',
      '구운 두부 위에 양파를 올리고 양념장을 골고루 끼얹어요.',
      '뚜껑을 덮고 약불에서 5분 졸이며, 중간에 양념을 한두 번 끼얹어요.',
      '대파를 올려 1분 더 졸이고 불을 끈 뒤 참기름과 깨를 뿌려요.'
    ],
    tip: '두부 물기를 잘 닦아야 기름이 덜 튀고 부서지지 않아요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '계란말이', image: 'images/recipes/gyeranmari.jpg', emoji: '🥚', servings: '2인분', time: '15분', level: '보통',
    ingredients: [
      { name: '계란', amount: '4개' },
      { name: '대파', amount: '10cm' },
      { name: '당근', amount: '1/6개 (30g)' }
    ],
    seasonings: [
      { name: '소금', amount: '2꼬집' }, { name: '맛술', amount: '1작은술 (선택)' }, { name: '식용유', amount: '1큰술' }
    ],
    steps: [
      '대파와 당근을 아주 잘게 다져요.',
      '계란을 풀고 소금·맛술·다진 채소를 넣어 섞어요.',
      '팬을 약불로 달군 뒤 식용유를 키친타월로 얇게 펴 발라요.',
      '계란물의 1/3을 붓고, 가장자리가 익으면 한쪽 끝부터 돌돌 말아요.',
      '말아 둔 계란을 팬 끝으로 밀고, 남은 계란물을 조금씩 부어 이어서 말아요.',
      '다 말면 뒤집개로 눌러 모양을 잡고, 한 김 식힌 뒤 썰어요.'
    ],
    tip: '불이 세면 겉이 타고 잘 안 말려요. 처음부터 끝까지 약불로 하세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '김치볶음밥', image: 'images/recipes/kimchi-bokkeumbap.jpg', emoji: '🍳', servings: '2인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '김치', amount: '1컵 (150g)' },
      { name: '밥', amount: '2공기' },
      { name: '계란', amount: '2개' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '식용유', amount: '2큰술' }, { name: '간장', amount: '1큰술' }, { name: '설탕', amount: '1/2작은술' },
      { name: '고춧가루', amount: '1/2큰술 (선택)' }, { name: '참기름', amount: '1작은술' }, { name: '김가루', amount: '약간 (선택)' }
    ],
    steps: [
      '김치는 잘게 썰고, 대파는 송송 썰어요.',
      '팬에 식용유를 두르고 대파를 중불에서 1분 볶아 파기름을 내요.',
      '김치와 설탕을 넣고 3분 정도 볶아요.',
      '간장을 팬 가장자리에 둘러 살짝 눌린 뒤 섞어요.',
      '밥을 넣고 김치와 고루 섞이도록 2~3분 볶아요.',
      '불을 끄고 참기름을 둘러요.',
      '다른 팬에 계란 프라이를 만들어 볶음밥 위에 올려요.'
    ],
    tip: '찬밥을 쓰면 밥알이 덜 뭉쳐요. 신 김치일수록 설탕을 조금 더 넣어 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '된장찌개', image: 'images/recipes/doenjang-jjigae.jpg', emoji: '🥘', servings: '2인분', time: '25분', level: '쉬움',
    ingredients: [
      { name: '두부', amount: '1/2모 (150g)' },
      { name: '애호박', amount: '1/3개' },
      { name: '감자', amount: '1/2개' },
      { name: '양파', amount: '1/4개' },
      { name: '버섯', amount: '한 줌 (50g)' }
    ],
    seasonings: [
      { name: '된장', amount: '2큰술' }, { name: '물 (또는 멸치육수)', amount: '500ml' },
      { name: '다진 마늘', amount: '1/2큰술' }, { name: '고추장', amount: '1/2작은술 (선택)' },
      { name: '대파·청양고추', amount: '약간 (선택)' }
    ],
    steps: [
      '감자·애호박·양파·두부를 한입 크기로 썰고, 버섯은 먹기 좋게 찢어요.',
      '냄비에 물 500ml를 붓고 된장을 체에 걸러 풀어요.',
      '감자를 먼저 넣고, 끓기 시작하면 중불로 줄여 5분 끓여요.',
      '애호박·양파·버섯·다진 마늘을 넣고 5분 더 끓여요.',
      '두부를 넣고 2~3분 끓여요.',
      '간을 보고 싱거우면 된장을 조금 더 풀고, 대파를 넣어 마무리해요.'
    ],
    tip: '멸치육수를 쓰면 훨씬 깊은 맛이 나요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '제육볶음', emoji: '🥩', servings: '2인분', time: '30분', level: '보통',
    ingredients: [
      { name: '돼지고기', amount: '앞다리살 300g' },
      { name: '양파', amount: '1/2개' },
      { name: '당근', amount: '1/4개' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '고추장', amount: '2큰술' }, { name: '고춧가루', amount: '1큰술' }, { name: '간장', amount: '1큰술' },
      { name: '설탕', amount: '1큰술' }, { name: '다진 마늘', amount: '1큰술' }, { name: '맛술', amount: '1큰술' },
      { name: '식용유', amount: '1큰술' }, { name: '참기름·깨', amount: '약간' }
    ],
    steps: [
      '돼지고기를 한입 크기로 썰어요.',
      '고추장·고춧가루·간장·설탕·다진 마늘·맛술을 섞어 양념장을 만들어요.',
      '고기에 양념장을 넣고 버무려 10분 이상 재워요.',
      '양파와 당근은 채 썰고, 대파는 어슷 썰어요.',
      '팬에 식용유를 두르고 고기를 중불에서 5~6분, 속까지 익을 때까지 볶아요.',
      '양파와 당근을 넣고 2~3분 볶아요.',
      '대파를 넣고 1분 더 볶은 뒤 불을 끄고 참기름과 깨를 뿌려요.'
    ],
    tip: '고추장 양념은 쉽게 타요. 센불보다 중불로 볶아 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '삼겹살 김치볶음', emoji: '🥓', servings: '2인분', time: '20분', level: '쉬움',
    ingredients: [
      { name: '삼겹살', amount: '200g' },
      { name: '김치', amount: '1.5컵 (200g)' },
      { name: '양파', amount: '1/2개' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '고춧가루', amount: '1/2큰술' }, { name: '설탕', amount: '1/2큰술' }, { name: '다진 마늘', amount: '1/2큰술' },
      { name: '간장', amount: '1/2큰술' }, { name: '참기름·깨', amount: '약간' }
    ],
    steps: [
      '삼겹살은 한입 크기, 김치는 2cm 폭으로 썰고, 양파는 채, 대파는 어슷 썰어요.',
      '기름 없이 팬에 삼겹살을 넣고 중불에서 4~5분 노릇하게 구워요.',
      '나온 기름을 키친타월로 조금 덜어 내요.',
      '김치와 설탕을 넣고 3분 볶아요.',
      '양파·다진 마늘·고춧가루·간장을 넣고 2분 더 볶아요.',
      '대파를 넣고 30초 볶은 뒤 참기름과 깨를 뿌려요.'
    ],
    tip: '두부를 데쳐서 곁들이면 두부김치가 돼요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '토마토 달걀볶음', emoji: '🍅', servings: '2인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '토마토', amount: '2개' },
      { name: '계란', amount: '3개' },
      { name: '대파', amount: '1/3대' }
    ],
    seasonings: [
      { name: '식용유', amount: '2큰술' }, { name: '소금', amount: '2꼬집' }, { name: '설탕', amount: '1/2작은술' },
      { name: '굴소스 (없으면 간장)', amount: '1/2큰술' }
    ],
    steps: [
      '토마토는 한입 크기로 썰고, 대파는 송송 썰어요.',
      '계란에 소금 한 꼬집을 넣고 풀어요.',
      '팬에 식용유 1큰술을 두르고 계란을 부어 크게 저으며, 반쯤 익으면 그릇에 덜어 둬요.',
      '같은 팬에 식용유 1큰술을 더 두르고 대파를 30초 볶아 향을 내요.',
      '토마토를 넣고 즙이 나올 때까지 2분 정도 볶아요.',
      '설탕과 굴소스를 넣고, 덜어 둔 계란을 다시 넣어 30초만 가볍게 섞어요.'
    ],
    tip: '계란은 완전히 익히지 말고 촉촉할 때 덜어 내야 부드러워요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '감자조림', emoji: '🥔', servings: '2인분', time: '25분', level: '쉬움',
    ingredients: [
      { name: '감자', amount: '2개 (300g)' },
      { name: '양파', amount: '1/2개' },
      { name: '당근', amount: '1/4개' }
    ],
    seasonings: [
      { name: '간장', amount: '3큰술' }, { name: '설탕', amount: '1큰술' }, { name: '올리고당', amount: '1큰술' },
      { name: '다진 마늘', amount: '1/2큰술' }, { name: '물', amount: '150ml' }, { name: '식용유', amount: '1큰술' },
      { name: '참기름·깨', amount: '약간' }
    ],
    steps: [
      '감자와 당근은 1.5cm 크기로 깍둑 썰고, 양파도 비슷한 크기로 썰어요.',
      '감자를 찬물에 5분 담가 전분을 뺀 뒤 물기를 빼요.',
      '냄비에 식용유를 두르고 감자와 당근을 중불에서 3분 볶아요.',
      '물·간장·설탕·다진 마늘을 넣고 뚜껑을 덮어 10분 정도 졸여요.',
      '양파를 넣고 국물이 거의 없어질 때까지 저으며 졸여요.',
      '올리고당을 넣어 윤기를 내고, 불을 끈 뒤 참기름과 깨를 뿌려요.'
    ],
    tip: '젓가락으로 감자를 찔러 쑥 들어가면 다 익은 거예요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '만둣국', emoji: '🥟', servings: '2인분', time: '20분', level: '쉬움',
    ingredients: [
      { name: '만두', amount: '10개' },
      { name: '계란', amount: '1개' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '물 (또는 사골육수)', amount: '800ml' }, { name: '국간장', amount: '1큰술' },
      { name: '다진 마늘', amount: '1/2작은술' }, { name: '소금·후추', amount: '약간' }, { name: '김가루', amount: '약간 (선택)' }
    ],
    steps: [
      '대파는 어슷 썰고, 계란은 그릇에 풀어 둬요.',
      '냄비에 물(또는 사골육수) 800ml를 붓고 센불에서 끓여요.',
      '물이 끓으면 국간장과 다진 마늘을 넣어요.',
      '만두를 넣고 다시 끓어오르면 중불로 5분 끓여요. (냉동 만두는 1~2분 더)',
      '만두가 떠오르면 계란물을 빙 둘러 붓고, 젓지 말고 30초 기다려요.',
      '대파를 넣고 소금·후추로 간을 맞춰요.'
    ],
    tip: '계란을 넣고 바로 저으면 국물이 탁해져요. 잠깐 기다렸다가 저어 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '프렌치토스트', emoji: '🍞', servings: '2인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '식빵', amount: '4장' },
      { name: '계란', amount: '2개' },
      { name: '우유', amount: '100ml (반 컵)' },
      { name: '버터', amount: '1큰술' }
    ],
    seasonings: [
      { name: '설탕', amount: '1큰술' }, { name: '소금', amount: '1꼬집' }, { name: '꿀·시나몬 가루', amount: '약간 (선택)' }
    ],
    steps: [
      '넓은 그릇에 계란·우유·설탕·소금을 넣고 잘 섞어요.',
      '식빵을 반으로 자르고, 계란물에 앞뒤로 10초씩 적셔요.',
      '팬을 약불로 달구고 버터를 녹여요.',
      '식빵을 올려 앞뒤로 2~3분씩 노릇하게 구워요.',
      '접시에 담고 꿀이나 시나몬 가루를 뿌려요.'
    ],
    tip: '불이 세면 겉만 타고 속이 덜 익어요. 약불로 천천히 구워 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '요거트 과일볼', emoji: '🥣', servings: '1인분', time: '5분', level: '쉬움',
    ingredients: [
      { name: '요거트', amount: '1컵 (150g)' },
      { name: '바나나', amount: '1개' },
      { name: '사과', amount: '1/4개' },
      { name: '딸기', amount: '3개' }
    ],
    seasonings: [
      { name: '꿀', amount: '1큰술' }, { name: '견과류·그래놀라', amount: '약간 (선택)' }
    ],
    steps: [
      '바나나는 동그랗게, 사과와 딸기는 한입 크기로 썰어요.',
      '그릇에 요거트를 담아요.',
      '썰어 둔 과일을 올려요.',
      '꿀을 뿌리고 견과류나 그래놀라를 올려요.'
    ],
    tip: '기한이 다가온 요거트와 과일을 한 번에 쓰기 좋아요. 있는 과일만 넣어도 돼요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  }
  ,
  /* ---------- 12/6 추가 (이정남): 바코드 가상 DB 상품·품목 사전 재료로 만들 수 있는 요리 30개 ---------- */
  {
    name: '소고기뭇국', image: 'images/recipes/sogogi-mutguk.jpg', emoji: '🍲', servings: '3인분', time: '35분', level: '쉬움',
    ingredients: [
      { name: '국거리 소고기', amount: '200g', alias: ['양지', '국거리', '소고기'] },
      { name: '무', amount: '1/4개 (300g)' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '국간장', amount: '2큰술' }, { name: '다진 마늘', amount: '1큰술' }, { name: '참기름', amount: '1큰술' },
      { name: '물', amount: '6컵' }, { name: '소금', amount: '약간' }
    ],
    steps: [
      '소고기는 키친타월로 핏물을 닦고 한입 크기로 썰어요.',
      '무는 나박하게, 대파는 어슷하게 썰어요.',
      '냄비에 참기름을 두르고 소고기를 볶다가 겉이 익으면 무를 넣어 2분 더 볶아요.',
      '물을 붓고 끓어오르면 거품을 걷어 내고 중불에서 20분 끓여요.',
      '국간장과 다진 마늘을 넣고 소금으로 간을 맞춘 뒤 대파를 넣어 마무리해요.'
    ],
    tip: '무를 고기와 함께 먼저 볶으면 국물이 더 시원하고 진해져요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '소불고기', emoji: '🥩', servings: '2인분', time: '25분', level: '쉬움',
    ingredients: [
      { name: '불고기용 소고기', amount: '300g', alias: ['불고기', '소고기', '양념육'] },
      { name: '양파', amount: '1/2개' },
      { name: '대파', amount: '1/2대' },
      { name: '당근', amount: '1/4개 (선택)' }
    ],
    seasonings: [
      { name: '간장', amount: '4큰술' }, { name: '설탕', amount: '2큰술' }, { name: '다진 마늘', amount: '1큰술' },
      { name: '참기름', amount: '1큰술' }, { name: '후추', amount: '약간' }
    ],
    steps: [
      '간장·설탕·다진 마늘·참기름·후추를 섞어 양념장을 만들어요. (양념육이면 생략)',
      '소고기에 양념장을 넣고 15분 재워요.',
      '양파와 당근은 채 썰고, 대파는 어슷하게 썰어요.',
      '달군 팬에 고기와 채소를 넣고 센불에서 국물이 졸아들 때까지 볶아요.'
    ],
    tip: '배나 사과를 조금 갈아 넣으면 고기가 더 부드러워져요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '소고기 등심구이', image: 'images/recipes/deungsim-gui.jpg', emoji: '🥩', servings: '2인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '소 등심', amount: '300g', alias: ['등심', '소고기', '스테이크'] },
      { name: '양파', amount: '1/2개' },
      { name: '버섯', amount: '1줌', alias: ['버섯'] }
    ],
    seasonings: [
      { name: '소금', amount: '약간' }, { name: '후추', amount: '약간' }, { name: '식용유', amount: '1큰술' }
    ],
    steps: [
      '고기를 굽기 20분 전에 냉장고에서 꺼내 두고, 소금·후추를 뿌려요.',
      '팬을 연기가 살짝 날 때까지 달구고 식용유를 둘러요.',
      '고기를 올려 한 면을 2분, 뒤집어 1~2분 구워요.',
      '고기를 꺼내 3분 쉬게 하는 동안 같은 팬에 양파와 버섯을 구워 곁들여요.'
    ],
    tip: '고기를 자주 뒤집지 않아야 겉이 노릇하게 구워져요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '차돌 된장찌개', emoji: '🍲', servings: '2인분', time: '25분', level: '쉬움',
    ingredients: [
      { name: '차돌박이', amount: '150g', alias: ['차돌'] },
      { name: '애호박', amount: '1/3개' },
      { name: '두부', amount: '1/2모' },
      { name: '양파', amount: '1/4개' }
    ],
    seasonings: [
      { name: '된장', amount: '2큰술' }, { name: '고춧가루', amount: '1작은술' }, { name: '다진 마늘', amount: '1작은술' },
      { name: '물', amount: '3컵' }
    ],
    steps: [
      '애호박·두부·양파를 한입 크기로 썰어요.',
      '냄비에 차돌박이를 넣고 기름이 나올 때까지 볶아요.',
      '물을 붓고 된장을 풀어 끓여요.',
      '끓으면 양파·애호박을 넣고 5분, 두부와 고춧가루·마늘을 넣고 3분 더 끓여요.'
    ],
    tip: '차돌박이 기름이 국물 맛을 내서 따로 육수를 내지 않아도 돼요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '돼지갈비찜', emoji: '🍖', servings: '3인분', time: '60분', level: '보통',
    ingredients: [
      { name: '돼지갈비', amount: '800g', alias: ['돼지갈비'] },
      { name: '감자', amount: '2개' },
      { name: '당근', amount: '1/2개' },
      { name: '양파', amount: '1개' }
    ],
    seasonings: [
      { name: '간장', amount: '6큰술' }, { name: '설탕', amount: '2큰술' }, { name: '물엿', amount: '2큰술' },
      { name: '다진 마늘', amount: '2큰술' }, { name: '물', amount: '2컵' }, { name: '참기름', amount: '1큰술' }
    ],
    steps: [
      '갈비를 찬물에 30분 담가 핏물을 빼요.',
      '끓는 물에 갈비를 5분 데친 뒤 찬물에 헹궈요.',
      '감자·당근·양파를 큼직하게 썰어요.',
      '냄비에 갈비와 양념, 물을 넣고 뚜껑을 덮어 중불에서 30분 끓여요.',
      '채소를 넣고 20분 더 졸인 뒤 참기름을 둘러요.'
    ],
    tip: '한 번 데쳐 내면 잡내와 기름이 줄어 국물이 깔끔해요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '목살 스테이크', emoji: '🥩', servings: '2인분', time: '20분', level: '쉬움',
    ingredients: [
      { name: '돼지 목살', amount: '2장 (400g)', alias: ['목살'] },
      { name: '양파', amount: '1/2개' },
      { name: '파프리카', amount: '1/2개 (선택)' }
    ],
    seasonings: [
      { name: '소금·후추', amount: '약간' }, { name: '간장', amount: '1큰술' }, { name: '올리고당', amount: '1큰술' },
      { name: '식용유', amount: '1큰술' }
    ],
    steps: [
      '목살에 칼집을 내고 소금·후추를 뿌려요.',
      '달군 팬에 목살을 올려 중불에서 앞뒤로 4분씩 구워요.',
      '양파와 파프리카를 넣고 함께 구워요.',
      '간장과 올리고당을 넣어 고기에 윤기 나게 졸여요.'
    ],
    tip: '칼집을 내면 고기가 오그라들지 않고 고르게 익어요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '제육 덮밥', image: 'images/recipes/jeyuk-deopbap.jpg', emoji: '🍛', servings: '2인분', time: '25분', level: '쉬움',
    ingredients: [
      { name: '돼지 앞다리살', amount: '300g', alias: ['앞다리', '돼지고기', '불고기용'] },
      { name: '양파', amount: '1/2개' },
      { name: '대파', amount: '1/2대' },
      { name: '밥', amount: '2공기', alias: ['흰밥', '백미', '냉동밥'] }
    ],
    seasonings: [
      { name: '고추장', amount: '2큰술' }, { name: '고춧가루', amount: '1큰술' }, { name: '간장', amount: '1큰술' },
      { name: '설탕', amount: '1큰술' }, { name: '다진 마늘', amount: '1큰술' }
    ],
    steps: [
      '양념 재료를 모두 섞어 고기에 버무려요.',
      '양파는 채 썰고 대파는 어슷하게 썰어요.',
      '달군 팬에 고기를 볶다가 반쯤 익으면 양파를 넣어요.',
      '고기가 다 익으면 대파를 넣고 1분 볶아 밥 위에 올려요.'
    ],
    tip: '양념이 탈 것 같으면 물을 2큰술 넣어 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '삼겹살 숙주볶음', emoji: '🥓', servings: '2인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '삼겹살', amount: '250g' },
      { name: '숙주', amount: '1봉 (200g)' },
      { name: '부추', amount: '1/2줌 (선택)' }
    ],
    seasonings: [
      { name: '굴소스', amount: '1큰술' }, { name: '간장', amount: '1작은술' }, { name: '후추', amount: '약간' }
    ],
    steps: [
      '삼겹살을 한입 크기로 썰어 팬에 바삭하게 구워요.',
      '기름을 조금 덜어 내고 숙주를 넣어요.',
      '센불에서 굴소스·간장을 넣고 30초만 빠르게 볶아요.',
      '부추와 후추를 넣고 불을 꺼요.'
    ],
    tip: '숙주는 오래 볶으면 물이 생겨요. 센불에서 짧게 볶아 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '김치찌개', image: 'images/recipes/kimchi-jjigae.jpg', emoji: '🍲', servings: '2인분', time: '30분', level: '쉬움',
    ingredients: [
      { name: '김치', amount: '2컵', alias: ['포기김치', '배추김치'] },
      { name: '돼지고기', amount: '200g', alias: ['삼겹살', '목살', '앞다리', '돼지'] },
      { name: '두부', amount: '1/2모' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '고춧가루', amount: '1큰술' }, { name: '다진 마늘', amount: '1작은술' }, { name: '물', amount: '3컵' },
      { name: '식용유', amount: '1큰술' }
    ],
    steps: [
      '냄비에 식용유를 두르고 돼지고기를 볶아요.',
      '고기가 익으면 김치를 넣고 3분 더 볶아요.',
      '물을 붓고 고춧가루·마늘을 넣어 중불에서 15분 끓여요.',
      '두부와 대파를 넣고 5분 더 끓여요.'
    ],
    tip: '시어진 김치일수록 맛있어요. 너무 시면 설탕을 조금 넣어 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '부대찌개', emoji: '🍲', servings: '2인분', time: '25분', level: '쉬움',
    ingredients: [
      { name: '햄', amount: '100g', alias: ['스팸', '슬라이스 햄'] },
      { name: '소시지', amount: '5개', alias: ['비엔나'] },
      { name: '김치', amount: '1컵', alias: ['포기김치'] },
      { name: '라면', amount: '1개 (선택)' }
    ],
    seasonings: [
      { name: '고추장', amount: '1큰술' }, { name: '고춧가루', amount: '1큰술' }, { name: '간장', amount: '1큰술' },
      { name: '다진 마늘', amount: '1큰술' }, { name: '물', amount: '3컵' }
    ],
    steps: [
      '햄과 소시지를 먹기 좋게 썰어요.',
      '냄비에 김치·햄·소시지를 둘러 담아요.',
      '양념을 가운데 올리고 물을 부어 끓여요.',
      '끓으면 라면 사리를 넣고 2분 더 끓여요.'
    ],
    tip: '슬라이스 치즈를 한 장 올리면 국물이 부드러워져요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '순두부찌개', emoji: '🍲', servings: '2인분', time: '20분', level: '쉬움',
    ingredients: [
      { name: '순두부', amount: '1봉 (350g)' },
      { name: '계란', amount: '1개' },
      { name: '대파', amount: '1/3대' },
      { name: '바지락', amount: '1줌 (선택)', alias: ['조개'] }
    ],
    seasonings: [
      { name: '고춧가루', amount: '1큰술' }, { name: '식용유', amount: '1큰술' }, { name: '다진 마늘', amount: '1작은술' },
      { name: '국간장', amount: '1큰술' }, { name: '물', amount: '1컵' }
    ],
    steps: [
      '냄비에 식용유와 고춧가루를 넣고 약불에서 볶아 고추기름을 내요.',
      '물과 바지락을 넣고 끓여요.',
      '순두부를 큼직하게 떠 넣고 국간장으로 간해요.',
      '계란을 깨 넣고 대파를 올려 1분 더 끓여요.'
    ],
    tip: '고춧가루는 타기 쉬워요. 꼭 약불에서 볶아 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '고등어조림', emoji: '🐟', servings: '2인분', time: '30분', level: '보통',
    ingredients: [
      { name: '고등어', amount: '1마리', alias: ['고등어'] },
      { name: '무', amount: '1/6개' },
      { name: '양파', amount: '1/2개' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '간장', amount: '3큰술' }, { name: '고춧가루', amount: '2큰술' }, { name: '다진 마늘', amount: '1큰술' },
      { name: '설탕', amount: '1/2큰술' }, { name: '물', amount: '1.5컵' }
    ],
    steps: [
      '무는 1cm 두께로 썰어 냄비 바닥에 깔아요.',
      '고등어를 토막 내 무 위에 올리고 양파를 얹어요.',
      '양념과 물을 섞어 붓고 중불에서 15분 졸여요.',
      '대파를 넣고 국물을 끼얹으며 5분 더 졸여요.'
    ],
    tip: '무를 바닥에 깔면 생선이 눌어붙지 않고 무도 맛있게 졸여져요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '삼치구이', emoji: '🐟', servings: '2인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '삼치', amount: '2토막' },
      { name: '레몬', amount: '1/4개 (선택)' }
    ],
    seasonings: [
      { name: '소금', amount: '약간' }, { name: '밀가루', amount: '1큰술' }, { name: '식용유', amount: '2큰술' }
    ],
    steps: [
      '삼치의 물기를 닦고 소금을 살짝 뿌려 10분 둬요.',
      '겉에 밀가루를 얇게 묻혀요.',
      '달군 팬에 껍질 쪽부터 중불에서 4분, 뒤집어 3분 구워요.',
      '레몬을 곁들여요.'
    ],
    tip: '밀가루를 얇게 묻히면 살이 부서지지 않고 겉이 바삭해요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '갈치조림', emoji: '🐟', servings: '2인분', time: '30분', level: '보통',
    ingredients: [
      { name: '갈치', amount: '4토막' },
      { name: '감자', amount: '1개' },
      { name: '양파', amount: '1/2개' },
      { name: '대파', amount: '1/2대' }
    ],
    seasonings: [
      { name: '간장', amount: '3큰술' }, { name: '고춧가루', amount: '2큰술' }, { name: '다진 마늘', amount: '1큰술' },
      { name: '설탕', amount: '1작은술' }, { name: '물', amount: '1.5컵' }
    ],
    steps: [
      '감자를 도톰하게 썰어 냄비 바닥에 깔아요.',
      '갈치를 올리고 양파를 얹어요.',
      '양념과 물을 부어 중불에서 15분 졸여요.',
      '대파를 넣고 국물을 끼얹으며 5분 더 졸여요.'
    ],
    tip: '갈치는 자주 뒤적이면 부서져요. 국물을 끼얹으며 졸여 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '동태찌개', emoji: '🍲', servings: '3인분', time: '30분', level: '보통',
    ingredients: [
      { name: '동태', amount: '1마리 분량', alias: ['동태', '코다리', '명태'] },
      { name: '무', amount: '1/6개' },
      { name: '두부', amount: '1/2모' },
      { name: '쑥갓', amount: '1줌 (선택)' }
    ],
    seasonings: [
      { name: '고춧가루', amount: '2큰술' }, { name: '국간장', amount: '1큰술' }, { name: '다진 마늘', amount: '1큰술' },
      { name: '새우젓', amount: '1작은술' }, { name: '물', amount: '5컵' }
    ],
    steps: [
      '냉동 동태는 냉장실에서 해동하고 찬물에 헹궈요.',
      '무를 나박하게 썰어 물과 함께 10분 끓여요.',
      '동태와 고춧가루·마늘·국간장을 넣고 10분 끓여요.',
      '두부를 넣고 새우젓으로 간한 뒤 쑥갓을 올려요.'
    ],
    tip: '동태를 넣은 뒤에는 자주 젓지 말아야 살이 부서지지 않아요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '연어 스테이크', emoji: '🍣', servings: '2인분', time: '20분', level: '보통',
    ingredients: [
      { name: '연어', amount: '2조각 (300g)', alias: ['연어'] },
      { name: '양파', amount: '1/2개' },
      { name: '브로콜리', amount: '1/2송이 (선택)' }
    ],
    seasonings: [
      { name: '소금·후추', amount: '약간' }, { name: '버터', amount: '1큰술' }, { name: '간장', amount: '1큰술' },
      { name: '올리고당', amount: '1큰술' }
    ],
    steps: [
      '연어에 소금·후추를 뿌려요.',
      '팬에 버터를 녹이고 연어를 껍질 쪽부터 4분, 뒤집어 3분 구워요.',
      '간장과 올리고당을 넣어 연어에 끼얹으며 졸여요.',
      '같은 팬에 양파와 데친 브로콜리를 구워 곁들여요.'
    ],
    tip: '훈제 연어는 굽지 말고 샐러드나 덮밥에 바로 써 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '닭가슴살 샐러드', emoji: '🥗', servings: '1인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '닭가슴살', amount: '1덩이 (120g)' },
      { name: '샐러드 채소', amount: '1줌', alias: ['양상추', '상추', '로메인', '샐러드'] },
      { name: '방울토마토', amount: '5개', alias: ['토마토'] },
      { name: '오이', amount: '1/3개 (선택)' }
    ],
    seasonings: [
      { name: '올리브유', amount: '1큰술' }, { name: '식초', amount: '1큰술' }, { name: '소금·후추', amount: '약간' }
    ],
    steps: [
      '닭가슴살을 끓는 물에 12분 삶거나 팬에 구워 식힌 뒤 찢어요.',
      '채소를 씻어 물기를 빼고 먹기 좋게 잘라요.',
      '올리브유·식초·소금·후추를 섞어 드레싱을 만들어요.',
      '접시에 채소와 닭가슴살을 담고 드레싱을 뿌려요.'
    ],
    tip: '임박한 샐러드 채소를 한 번에 쓰기 좋은 메뉴예요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '닭볶음탕', emoji: '🍗', servings: '3인분', time: '50분', level: '보통',
    ingredients: [
      { name: '닭고기', amount: '1마리 (1kg)', alias: ['생닭', '닭다리', '닭봉', '닭 한 마리'] },
      { name: '감자', amount: '2개' },
      { name: '당근', amount: '1/2개' },
      { name: '양파', amount: '1개' }
    ],
    seasonings: [
      { name: '고추장', amount: '2큰술' }, { name: '고춧가루', amount: '2큰술' }, { name: '간장', amount: '4큰술' },
      { name: '설탕', amount: '1큰술' }, { name: '다진 마늘', amount: '2큰술' }, { name: '물', amount: '3컵' }
    ],
    steps: [
      '닭을 끓는 물에 5분 데쳐 헹궈요.',
      '감자·당근·양파를 큼직하게 썰어요.',
      '냄비에 닭과 양념, 물을 넣고 중불에서 20분 끓여요.',
      '감자·당근을 넣고 15분, 양파를 넣고 5분 더 졸여요.'
    ],
    tip: '감자가 국물을 머금어 걸쭉해지면 다 된 거예요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '떡국', emoji: '🥣', servings: '2인분', time: '25분', level: '쉬움',
    ingredients: [
      { name: '떡국떡', amount: '2컵 (300g)', alias: ['떡국'] },
      { name: '계란', amount: '1개' },
      { name: '대파', amount: '1/3대' },
      { name: '국거리 소고기', amount: '100g (선택)', alias: ['양지', '소고기'] }
    ],
    seasonings: [
      { name: '국간장', amount: '1큰술' }, { name: '다진 마늘', amount: '1작은술' }, { name: '물', amount: '5컵' },
      { name: '김가루', amount: '약간' }
    ],
    steps: [
      '떡을 찬물에 10분 불려요.',
      '소고기를 참기름에 볶다가 물을 붓고 10분 끓여요.',
      '떡을 넣고 떠오를 때까지 끓이며 국간장·마늘로 간해요.',
      '계란을 풀어 넣고 대파와 김가루를 올려요.'
    ],
    tip: '냉동 떡국떡은 불리지 않고 바로 넣어도 돼요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '떡볶이', image: 'images/recipes/tteokbokki.jpg', emoji: '🌶️', servings: '2인분', time: '20분', level: '쉬움',
    ingredients: [
      { name: '떡볶이 떡', amount: '300g', alias: ['떡볶이', '가래떡'] },
      { name: '어묵', amount: '2장', alias: ['어묵'] },
      { name: '대파', amount: '1/2대' },
      { name: '양배추', amount: '1/8통 (선택)' }
    ],
    seasonings: [
      { name: '고추장', amount: '2큰술' }, { name: '고춧가루', amount: '1큰술' }, { name: '설탕', amount: '1.5큰술' },
      { name: '간장', amount: '1큰술' }, { name: '물', amount: '2컵' }
    ],
    steps: [
      '떡은 찬물에 헹구고 어묵·양배추·대파를 썰어요.',
      '팬에 물과 양념을 넣고 끓여요.',
      '떡과 어묵·양배추를 넣고 중불에서 8분 졸여요.',
      '국물이 걸쭉해지면 대파를 넣어요.'
    ],
    tip: '삶은 계란을 함께 넣으면 한 끼 식사가 돼요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '어묵볶음', emoji: '🍢', servings: '3인분 (반찬)', time: '15분', level: '쉬움',
    ingredients: [
      { name: '어묵', amount: '3장' },
      { name: '양파', amount: '1/4개' },
      { name: '당근', amount: '1/6개 (선택)' }
    ],
    seasonings: [
      { name: '간장', amount: '1큰술' }, { name: '올리고당', amount: '1큰술' }, { name: '식용유', amount: '1큰술' },
      { name: '깨', amount: '약간' }
    ],
    steps: [
      '어묵을 끓는 물에 살짝 데쳐 기름기를 빼고 길게 썰어요.',
      '양파와 당근을 채 썰어요.',
      '팬에 식용유를 두르고 채소를 볶다가 어묵을 넣어요.',
      '간장·올리고당을 넣어 1분 볶고 깨를 뿌려요.'
    ],
    tip: '데치는 과정을 거치면 어묵이 덜 짜고 부드러워요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '콩나물국', emoji: '🥣', servings: '3인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '콩나물', amount: '1봉 (200g)' },
      { name: '대파', amount: '1/3대' }
    ],
    seasonings: [
      { name: '국간장', amount: '1큰술' }, { name: '다진 마늘', amount: '1작은술' }, { name: '소금', amount: '약간' },
      { name: '물', amount: '5컵' }
    ],
    steps: [
      '콩나물을 씻어 물과 함께 냄비에 넣어요.',
      '뚜껑을 덮고 중불에서 7분 끓여요. (중간에 열면 비린내가 나요)',
      '마늘과 국간장을 넣고 소금으로 간해요.',
      '대파를 넣고 1분 더 끓여요.'
    ],
    tip: '콩나물은 빨리 시들어요. 산 지 2~3일 안에 쓰는 게 좋아요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '시금치나물', emoji: '🥬', servings: '3인분 (반찬)', time: '10분', level: '쉬움',
    ingredients: [
      { name: '시금치', amount: '1단 (300g)' }
    ],
    seasonings: [
      { name: '국간장', amount: '1작은술' }, { name: '다진 마늘', amount: '1/2작은술' }, { name: '참기름', amount: '1큰술' },
      { name: '깨', amount: '약간' }, { name: '소금', amount: '약간' }
    ],
    steps: [
      '시금치 뿌리를 다듬고 깨끗이 씻어요.',
      '끓는 소금물에 30초만 데쳐 찬물에 헹궈요.',
      '물기를 꼭 짜고 먹기 좋게 썰어요.',
      '양념을 모두 넣고 조물조물 무쳐요.'
    ],
    tip: '오래 데치면 물러져요. 30초면 충분해요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '애호박전', emoji: '🥒', servings: '2인분', time: '20분', level: '쉬움',
    ingredients: [
      { name: '애호박', amount: '1개' },
      { name: '계란', amount: '2개' }
    ],
    seasonings: [
      { name: '부침가루', amount: '3큰술' }, { name: '소금', amount: '약간' }, { name: '식용유', amount: '적당히' }
    ],
    steps: [
      '애호박을 0.5cm 두께로 동그랗게 썰고 소금을 살짝 뿌려요.',
      '부침가루를 앞뒤로 얇게 묻혀요.',
      '풀어 둔 계란물에 담가요.',
      '달군 팬에 식용유를 두르고 중약불에서 앞뒤로 노릇하게 부쳐요.'
    ],
    tip: '부침가루를 털어 내고 얇게 묻혀야 계란옷이 잘 붙어요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '감자채볶음', emoji: '🥔', servings: '3인분 (반찬)', time: '15분', level: '쉬움',
    ingredients: [
      { name: '감자', amount: '2개' },
      { name: '양파', amount: '1/4개' },
      { name: '당근', amount: '1/6개 (선택)' }
    ],
    seasonings: [
      { name: '소금', amount: '1/2작은술' }, { name: '식용유', amount: '2큰술' }, { name: '깨', amount: '약간' }
    ],
    steps: [
      '감자를 얇게 채 썰어 찬물에 10분 담가 전분을 빼요.',
      '물기를 빼고 양파·당근도 채 썰어요.',
      '팬에 식용유를 두르고 감자를 중불에서 볶아요.',
      '감자가 투명해지면 채소와 소금을 넣고 2분 더 볶아요.'
    ],
    tip: '전분을 빼야 감자끼리 달라붙지 않아요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '오이무침', image: 'images/recipes/oi-muchim.jpg', emoji: '🥒', servings: '3인분 (반찬)', time: '10분', level: '쉬움',
    ingredients: [
      { name: '오이', amount: '2개' },
      { name: '양파', amount: '1/4개' }
    ],
    seasonings: [
      { name: '고춧가루', amount: '1큰술' }, { name: '식초', amount: '1큰술' }, { name: '설탕', amount: '1/2큰술' },
      { name: '다진 마늘', amount: '1작은술' }, { name: '소금', amount: '약간' }, { name: '깨', amount: '약간' }
    ],
    steps: [
      '오이를 반으로 갈라 어슷하게 썰고 소금에 10분 절여요.',
      '물기를 꼭 짜요.',
      '양파를 채 썰어 오이와 함께 그릇에 담아요.',
      '양념을 모두 넣고 버무려요.'
    ],
    tip: '먹기 직전에 무쳐야 물이 생기지 않아요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '버섯볶음', emoji: '🍄', servings: '2인분 (반찬)', time: '10분', level: '쉬움',
    ingredients: [
      { name: '버섯', amount: '2줌 (200g)', alias: ['버섯'] },
      { name: '양파', amount: '1/4개' }
    ],
    seasonings: [
      { name: '간장', amount: '1큰술' }, { name: '다진 마늘', amount: '1작은술' }, { name: '식용유', amount: '1큰술' },
      { name: '참기름·깨', amount: '약간' }
    ],
    steps: [
      '버섯을 먹기 좋게 찢거나 썰어요.',
      '팬에 식용유와 마늘을 넣고 향을 내요.',
      '버섯과 양파를 넣고 센불에서 볶아요.',
      '간장을 넣어 1분 더 볶고 참기름·깨를 뿌려요.'
    ],
    tip: '버섯은 씻으면 물을 먹어요. 키친타월로 닦아서 써 주세요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '소시지야채볶음', emoji: '🌭', servings: '2인분', time: '15분', level: '쉬움',
    ingredients: [
      { name: '소시지', amount: '15개', alias: ['비엔나', '소시지'] },
      { name: '양파', amount: '1/2개' },
      { name: '파프리카', amount: '1/2개', alias: ['피망'] }
    ],
    seasonings: [
      { name: '케첩', amount: '3큰술' }, { name: '올리고당', amount: '1큰술' }, { name: '간장', amount: '1작은술' },
      { name: '식용유', amount: '1큰술' }
    ],
    steps: [
      '소시지에 칼집을 내고 채소를 한입 크기로 썰어요.',
      '팬에 식용유를 두르고 소시지를 볶아요.',
      '채소를 넣고 2분 더 볶아요.',
      '케첩·올리고당·간장을 넣어 고루 버무려요.'
    ],
    tip: '소시지를 끓는 물에 살짝 데치면 첨가물과 기름이 줄어요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '카레라이스', image: 'images/recipes/curry-rice.jpg', emoji: '🍛', servings: '3인분', time: '35분', level: '쉬움',
    ingredients: [
      { name: '감자', amount: '2개' },
      { name: '당근', amount: '1/2개' },
      { name: '양파', amount: '1개' },
      { name: '돼지고기', amount: '200g (선택)', alias: ['돼지', '앞다리', '목살', '닭가슴살', '닭고기'] }
    ],
    seasonings: [
      { name: '카레 가루', amount: '1봉 (100g)' }, { name: '물', amount: '3컵' }, { name: '식용유', amount: '1큰술' }
    ],
    steps: [
      '감자·당근·양파·고기를 깍둑 썰어요.',
      '냄비에 식용유를 두르고 고기와 양파를 볶아요.',
      '감자·당근을 넣고 볶다가 물을 부어 15분 끓여요.',
      '불을 줄이고 카레 가루를 풀어 5분 저어 가며 끓여요.'
    ],
    tip: '남은 채소를 다 넣어도 되는 "냉장고 정리" 메뉴예요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '베이컨 크림파스타', emoji: '🍝', servings: '2인분', time: '25분', level: '보통',
    ingredients: [
      { name: '파스타면', amount: '200g', alias: ['파스타', '스파게티'] },
      { name: '베이컨', amount: '4줄' },
      { name: '생크림', amount: '1컵', alias: ['우유'] },
      { name: '버섯', amount: '1줌 (선택)', alias: ['버섯'] }
    ],
    seasonings: [
      { name: '다진 마늘', amount: '1큰술' }, { name: '소금·후추', amount: '약간' }, { name: '올리브유', amount: '1큰술' },
      { name: '파마산 치즈', amount: '약간 (선택)' }
    ],
    steps: [
      '끓는 소금물에 면을 봉지 시간보다 1분 짧게 삶아요.',
      '팬에 올리브유·마늘·베이컨·버섯을 볶아요.',
      '생크림을 붓고 약불에서 살짝 끓여요.',
      '면을 넣고 1분 버무린 뒤 소금·후추로 간해요.'
    ],
    tip: '생크림 대신 우유를 쓰면 더 가볍게 만들 수 있어요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  },
  {
    name: '치즈 오믈렛', emoji: '🍳', servings: '1인분', time: '10분', level: '보통',
    ingredients: [
      { name: '계란', amount: '3개', alias: ['계란'] },
      { name: '치즈', amount: '1장', alias: ['슬라이스 치즈', '모짜렐라', '체다'] },
      { name: '우유', amount: '2큰술' }
    ],
    seasonings: [
      { name: '버터', amount: '1작은술' }, { name: '소금·후추', amount: '약간' }
    ],
    steps: [
      '계란에 우유·소금·후추를 넣고 잘 풀어요.',
      '팬에 버터를 녹이고 계란물을 부어요.',
      '가장자리가 익기 시작하면 젓가락으로 살살 저어요.',
      '반쯤 익으면 치즈를 올리고 반으로 접어요.'
    ],
    tip: '약불에서 천천히 익혀야 속이 촉촉해요.',
    source: 'FridgeMate 팀 작성 (일반 가정식)'
  }
];
