export interface FlavorSecretItem {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  description: string;
  highlightNote: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition: 'left' | 'right';
}

export interface MomentItem {
  id: 'solo' | 'sports' | 'ott';
  indexLabel: string;
  title: string;
  situation: string;
  headline: string;
  description: string;
  pairingDrink: string;
  pairingTip: string;
  benefitPoint: string;
}

export interface StoreItem {
  id: string;
  name: string;
  category: 'convenience' | 'mart' | 'online';
  categoryLabel: string;
  purchaseType: string;
  availabilityNote: string;
  officialUrl: string;
}

const BASE_URL = import.meta.env.BASE_URL;

function withBase(path: string): string {
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  return `${normalizedBase}${path.replace(/^\/+/, '')}`;
}

export const HERO_ASSET = {
  src: withBase('/assets/aistudio/IMG_5431_5df5938e.jpeg'),
  alt: '오리온 스윙칩 간장치킨맛 공식 패키지 사진 (AI 업스케일링)',
};

export const CHARACTER_BADGE_ASSET = {
  src: withBase('/assets/aistudio/IMG_5523_1525e396.jpeg'),
  alt: '환상콤비 간장치킨맛 닭다리와 감자칩 캐릭터 원형 스티커 배지',
};

export const TOP_MARQUEE_QUOTES: string[] = [
  '제발 다시 내주세요 ㅠㅠ',
  '단종되고 대체품을 못 찾음',
  '오리온 일해라 진짜',
  '인생 감자칩 귀환',
];

export const BOTTOM_MARQUEE_QUOTES: string[] = [
  '맥주 안주로 이만한 게 없었는데',
  '편의점 오픈런 갑니다',
  '박스째 쟁여둘 준비 완료',
];

export const FLAVOR_SECRETS: FlavorSecretItem[] = [
  {
    id: 'secret-1',
    indexLabel: '비결 01',
    title: '두꺼운 100% 생감자칩',
    subtitle: '일반 감자칩과 대비되는 도톰한 단면의 원물 경쟁력',
    description:
      '100% 생감자를 일반 감자칩보다 훨씬 두툼하게 썰어내어, 첫 입에 묵직하게 부서지는 경쾌한 바삭함과 씹을수록 깊어지는 생감자 본연의 고소함을 그대로 담아냈습니다.',
    highlightNote: '생감자 100% 원물 슬라이스 · 도톰한 컷팅으로 완성한 식감',
    imageSrc: withBase('/assets/aistudio/IMG_5525_28ea2a79.jpeg'),
    imageAlt: '두꺼운 100% 생감자칩과 일반 얇은 감자칩 단면 비교 사진',
    imagePosition: 'left',
  },
  {
    id: 'secret-2',
    indexLabel: '비결 02',
    title: '깊은 물결 굴곡과 양념 배합',
    subtitle: '마지막 한 조각까지 풍미가 살아있는 스윙칩 엣지',
    description:
      '스윙칩만의 깊고 선명한 물결모양 굴곡(스윙칩 엣지) 사이사이에 간장치킨 시즈닝이 촘촘하게 배어들어, 어느 조각을 집어도 짭조름하고 달콤한 감칠맛이 균일하게 유지됩니다.',
    highlightNote: '깊은 물결 굴곡 설계 · 굴곡마다 빈틈없이 채운 시즈닝 밸런스',
    imageSrc: withBase('/src/assets/images/wavy_chip_ridge_macro_1795498816528.jpg'),
    imageAlt: '깊은 물결 굴곡 사이사이에 간장치킨 양념이 배어든 스윙칩 매크로 사진',
    imagePosition: 'right',
  },
  {
    id: 'secret-3',
    indexLabel: '비결 03',
    title: '실제 치킨 프랜차이즈 양념 분석 풍미',
    subtitle: '기존 스낵에서 볼 수 없었던 진한 간장치킨 요리맛',
    description:
      '바삭하고 두꺼운 생감자칩과 스윙칩만의 물결모양 굴곡에 진한 풍미의 간장치킨 양념이 배어 있어 절묘한 조화를 이루고 있습니다. 오리온은 실제 치킨 프랜차이즈 매장에서 사용된 간장치킨 양념들을 분석해 특유의 풍미를 살려내는 등 기존 스낵에서 볼 수 없었던 새로운 맛을 만들었습니다.',
    highlightNote: '치킨 프랜차이즈 간장 양념 정밀 분석 · 단짠 마늘간장 감칠맛 구현',
    imageSrc: withBase('/assets/aistudio/IMG_5524_ec086459.jpeg'),
    imageAlt: '간장치킨 양념 분석 노트와 팬 위 간장치킨 및 물결 생감자칩 페어링 사진',
    imagePosition: 'left',
  },
];

export const ENJOY_MOMENTS: MomentItem[] = [
  {
    id: 'solo',
    indexLabel: '순간 01',
    title: '퇴근 후 심야 혼술 타임',
    situation: '오후 10시 이후 · 나만의 야식 테이블',
    headline: '치킨 한 마리가 부담스러운 밤, 완벽한 맥주 페어링',
    description:
      '배달 최소 주문 금액이나 남은 치킨 걱정 없이 봉지 하나만 열면 충분합니다. 진한 마늘간장 풍미와 도톰한 생감자 식감이 차가운 라거 맥주의 탄산과 만나 하루의 피로를 깔끔하게 풀어줍니다.',
    pairingDrink: '시원한 라거 맥주 또는 탄산감 강한 하이볼',
    pairingTip: '냉장 보관한 유리잔에 맥주를 따르고, 물결 굴곡이 굵은 조각부터 천천히 즐겨보세요.',
    benefitPoint: '60g 한 봉으로 완성하는 부담 없는 심야 단짠 안주',
  },
  {
    id: 'sports',
    indexLabel: '순간 02',
    title: '스포츠 중계 관람',
    situation: '주말 저녁 빅매치 · 눈 뗄 수 없는 승부',
    headline: '손에 양념 묻거나 뼈 발라낼 번거로움 없는 치킨의 맛',
    description:
      '결정적인 득점 순간에 물티슈를 찾거나 뼈를 발라낼 필요가 없습니다. 실제 간장치킨 양념의 진한 풍미는 그대로 즐기면서, 가볍고 깔끔하게 집어 먹으며 끝까지 경기에 몰입할 수 있습니다.',
    pairingDrink: '얼음 가득 담은 콜라 또는 논알콜 필스너',
    pairingTip: '넓은 볼에 담아 테이블 중앙에 두면 여럿이서도 깔끔하게 나눠 먹기 좋습니다.',
    benefitPoint: '끈적임 없이 간편하게 즐기는 바삭한 간장치킨 스낵',
  },
  {
    id: 'ott',
    indexLabel: '순간 03',
    title: '주말 OTT 정주행',
    situation: '토요일 오후 · 영화·시리즈 연속 감상',
    headline: '엔딩 크레딧까지 멈출 수 없는 중독적인 바삭함',
    description:
      '두꺼운 생감자칩 특유의 경쾌한 식감과 물결 굴곡마다 배어든 감칠맛 덕분에 한 편을 시작하면 자연스럽게 마지막 조각까지 손이 이어집니다. 주말 정주행의 든든한 동반자입니다.',
    pairingDrink: '자몽 에이드 또는 차가운 보리차',
    pairingTip: '2봉 이상 넉넉히 준비해 두면 다음 에피소드로 넘어갈 때도 아쉬움이 남지 않습니다.',
    benefitPoint: '두꺼운 슬라이스의 묵직한 포만감과 343kcal 균형 잡힌 한 봉',
  },
];

export const STORE_CHANNELS: StoreItem[] = [
  {
    id: 'cu',
    name: 'CU',
    category: 'convenience',
    categoryLabel: '전국 편의점',
    purchaseType: '단품(60g) 즉시 구매',
    availabilityNote: '2026년 11월 24일(화)부터 전국 주요 매장 순차 입고',
    officialUrl: 'https://cu.bgfretail.com',
  },
  {
    id: 'gs25',
    name: 'GS25',
    category: 'convenience',
    categoryLabel: '전국 편의점',
    purchaseType: '단품(60g) 즉시 구매',
    availabilityNote: '2026년 11월 24일(화)부터 전국 매장 및 우리동네GS 재고 확인 가능',
    officialUrl: 'https://gs25.gsretail.com',
  },
  {
    id: '7eleven',
    name: '세븐일레븐',
    category: 'convenience',
    categoryLabel: '전국 편의점',
    purchaseType: '단품(60g) 즉시 구매',
    availabilityNote: '2026년 11월 24일(화)부터 스낵 매대 진열 개시',
    officialUrl: 'https://www.7-eleven.co.kr',
  },
  {
    id: 'emart24',
    name: '이마트24',
    category: 'convenience',
    categoryLabel: '전국 편의점',
    purchaseType: '단품(60g) 즉시 구매',
    availabilityNote: '2026년 11월 24일(화)부터 전국 지점 동시 판매 개시',
    officialUrl: 'https://www.emart24.co.kr',
  },
  {
    id: 'emart',
    name: '이마트',
    category: 'mart',
    categoryLabel: '대형마트',
    purchaseType: '단품 및 번들 기획 구매',
    availabilityNote: '2026년 11월 24일(화)부터 전국 이마트·트레이더스 권역 순차 입점',
    officialUrl: 'https://store.emart.com',
  },
  {
    id: 'homeplus',
    name: '홈플러스',
    category: 'mart',
    categoryLabel: '대형마트',
    purchaseType: '단품 및 대용량 번들 구매',
    availabilityNote: '2026년 11월 24일(화)부터 오프라인 매장 및 당일배송 연동',
    officialUrl: 'https://front.homeplus.co.kr',
  },
  {
    id: 'lottemart',
    name: '롯데마트',
    category: 'mart',
    categoryLabel: '대형마트',
    purchaseType: '단품 및 기획팩 구매',
    availabilityNote: '2026년 11월 24일(화)부터 전국 점포 스낵 코너 진열',
    officialUrl: 'https://www.lottemart.com',
  },
  {
    id: 'hanaro',
    name: '하나로마트',
    category: 'mart',
    categoryLabel: '대형마트',
    purchaseType: '단품 및 다봉 구매',
    availabilityNote: '2026년 11월 24일(화)부터 전국 농협 하나로마트 순차 판매',
    officialUrl: 'https://www.nonghyupmall.com',
  },
  {
    id: 'orion-mall',
    name: '오리온 공식몰',
    category: 'online',
    categoryLabel: '온라인 공식 판매처',
    purchaseType: '박스 단위(12봉/16봉) 구매 가능',
    availabilityNote: '2026년 11월 24일(화) 오전 9시 온라인 공식 판매 오픈',
    officialUrl: 'https://www.orionworld.com',
  },
  {
    id: 'coupang',
    name: '쿠팡',
    category: 'online',
    categoryLabel: '온라인 공식 판매처',
    purchaseType: '박스 단위 로켓배송 가능',
    availabilityNote: '2026년 11월 24일(화) 오픈 후 박스 단위 빠른 배송 지원',
    officialUrl: 'https://www.coupang.com',
  },
  {
    id: 'naver-store',
    name: '네이버 브랜드스토어',
    category: 'online',
    categoryLabel: '온라인 공식 판매처',
    purchaseType: '박스 단위 및 기획 구성 구매 가능',
    availabilityNote: '2026년 11월 24일(화) 오리온 공식 브랜드스토어 오픈',
    officialUrl: 'https://brand.naver.com',
  },
  {
    id: 'kurly',
    name: '마켓컬리',
    category: 'online',
    categoryLabel: '온라인 공식 판매처',
    purchaseType: '낱봉·묶음 새벽배송 구매 가능',
    availabilityNote: '2026년 11월 24일(화) 오픈 후 샛별배송으로 편리하게 수령',
    officialUrl: 'https://www.kurly.com',
  },
];

export const NUTRITION_SPECS = [
  { label: '제품명', value: '스윙칩 간장치킨맛' },
  { label: '내용량 / 열량', value: '60g / 343kcal' },
  { label: '핵심 원재료 함량', value: '간장 0.20% · 치킨 0.02% 함유' },
  { label: '원물 기준', value: '100% 생감자 사용' },
];
