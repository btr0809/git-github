export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: "초급" | "중급" | "고급";
  chartType: "line" | "bar" | "pie" | "area";
  icon: string;
  data: any[];
  config: {
    xAxis: string;
    yAxis: string;
    groupBy?: string;
  };
  tags: string[];
}

export const templates: Template[] = [
  {
    id: "sales-monthly",
    name: "월별 매출 분석",
    description: "월별 매출 추이를 라인 차트로 분석합니다. 시간에 따른 변화를 쉽게 파악할 수 있습니다.",
    category: "비즈니스",
    difficulty: "초급",
    chartType: "line",
    icon: "📈",
    data: [
      { month: "1월", revenue: 4500000, cost: 2800000, profit: 1700000 },
      { month: "2월", revenue: 5200000, cost: 3100000, profit: 2100000 },
      { month: "3월", revenue: 4800000, cost: 2900000, profit: 1900000 },
      { month: "4월", revenue: 6100000, cost: 3500000, profit: 2600000 },
      { month: "5월", revenue: 7200000, cost: 4000000, profit: 3200000 },
      { month: "6월", revenue: 6800000, cost: 3800000, profit: 3000000 }
    ],
    config: {
      xAxis: "month",
      yAxis: "revenue"
    },
    tags: ["매출", "비즈니스", "월별", "추이"]
  },
  {
    id: "product-category",
    name: "제품 카테고리별 판매",
    description: "제품 카테고리별 판매량과 매출을 바 차트로 비교합니다.",
    category: "판매",
    difficulty: "초급",
    chartType: "bar",
    icon: "📊",
    data: [
      { category: "전자제품", sales: 1500000, quantity: 45, customers: 120 },
      { category: "의류", sales: 980000, quantity: 156, customers: 180 },
      { category: "식품", sales: 750000, quantity: 280, customers: 240 },
      { category: "가구", sales: 2100000, quantity: 28, customers: 85 },
      { category: "도서", sales: 420000, quantity: 310, customers: 195 }
    ],
    config: {
      xAxis: "category",
      yAxis: "sales"
    },
    tags: ["판매", "카테고리", "비교", "제품"]
  },
  {
    id: "market-share",
    name: "시장 점유율 분석",
    description: "각 제품의 시장 점유율을 파이 차트로 시각화합니다.",
    category: "마케팅",
    difficulty: "초급",
    chartType: "pie",
    icon: "🥧",
    data: [
      { product: "제품 A", marketShare: 35, revenue: 3500000 },
      { product: "제품 B", marketShare: 28, revenue: 2800000 },
      { product: "제품 C", marketShare: 20, revenue: 2000000 },
      { product: "제품 D", marketShare: 12, revenue: 1200000 },
      { product: "기타", marketShare: 5, revenue: 500000 }
    ],
    config: {
      xAxis: "product",
      yAxis: "marketShare"
    },
    tags: ["마케팅", "점유율", "비율", "제품"]
  },
  {
    id: "user-growth",
    name: "사용자 증가 추이",
    description: "시간에 따른 사용자 증가를 영역 차트로 표현합니다.",
    category: "사용자 분석",
    difficulty: "중급",
    chartType: "area",
    icon: "👥",
    data: [
      { date: "1주차", newUsers: 150, activeUsers: 450, totalUsers: 1200 },
      { date: "2주차", newUsers: 230, activeUsers: 580, totalUsers: 1430 },
      { date: "3주차", newUsers: 310, activeUsers: 720, totalUsers: 1740 },
      { date: "4주차", newUsers: 280, activeUsers: 850, totalUsers: 2020 },
      { date: "5주차", newUsers: 420, activeUsers: 1050, totalUsers: 2440 },
      { date: "6주차", newUsers: 380, activeUsers: 1180, totalUsers: 2820 }
    ],
    config: {
      xAxis: "date",
      yAxis: "totalUsers"
    },
    tags: ["사용자", "성장", "추이", "활성"]
  },
  {
    id: "inventory-status",
    name: "재고 현황 분석",
    description: "제품별 재고 수량과 회전율을 바 차트로 분석합니다.",
    category: "재고 관리",
    difficulty: "중급",
    chartType: "bar",
    icon: "📦",
    data: [
      { item: "아이템 A", stock: 450, turnover: 85, reorderPoint: 200 },
      { item: "아이템 B", stock: 320, turnover: 92, reorderPoint: 150 },
      { item: "아이템 C", stock: 180, turnover: 78, reorderPoint: 100 },
      { item: "아이템 D", stock: 520, turnover: 65, reorderPoint: 250 },
      { item: "아이템 E", stock: 290, turnover: 88, reorderPoint: 180 }
    ],
    config: {
      xAxis: "item",
      yAxis: "stock"
    },
    tags: ["재고", "관리", "회전율", "물류"]
  },
  {
    id: "campaign-performance",
    name: "마케팅 캠페인 성과",
    description: "여러 마케팅 캠페인의 성과를 라인 차트로 비교합니다.",
    category: "마케팅",
    difficulty: "고급",
    chartType: "line",
    icon: "🎯",
    data: [
      { week: "1주", campaign: "이메일", conversions: 1200 },
      { week: "1주", campaign: "소셜미디어", conversions: 2100 },
      { week: "1주", campaign: "광고", conversions: 1800 },
      { week: "2주", campaign: "이메일", conversions: 1450 },
      { week: "2주", campaign: "소셜미디어", conversions: 2350 },
      { week: "2주", campaign: "광고", conversions: 2100 },
      { week: "3주", campaign: "이메일", conversions: 1680 },
      { week: "3주", campaign: "소셜미디어", conversions: 2800 },
      { week: "3주", campaign: "광고", conversions: 2400 },
      { week: "4주", campaign: "이메일", conversions: 1920 },
      { week: "4주", campaign: "소셜미디어", conversions: 3200 },
      { week: "4주", campaign: "광고", conversions: 2650 },
      { week: "5주", campaign: "이메일", conversions: 2180 },
      { week: "5주", campaign: "소셜미디어", conversions: 3500 },
      { week: "5주", campaign: "광고", conversions: 2900 }
    ],
    config: {
      xAxis: "week",
      yAxis: "conversions",
      groupBy: "campaign"
    },
    tags: ["마케팅", "캠페인", "성과", "ROI"]
  },
  {
    id: "expense-breakdown",
    name: "비용 구성 분석",
    description: "항목별 비용 구성을 파이 차트로 시각화합니다.",
    category: "재무",
    difficulty: "초급",
    chartType: "pie",
    icon: "💰",
    data: [
      { category: "인건비", amount: 5500000, percentage: 45 },
      { category: "임대료", amount: 2000000, percentage: 16 },
      { category: "마케팅", amount: 1800000, percentage: 15 },
      { category: "재료비", amount: 2200000, percentage: 18 },
      { category: "기타", amount: 700000, percentage: 6 }
    ],
    config: {
      xAxis: "category",
      yAxis: "amount"
    },
    tags: ["재무", "비용", "분석", "구성"]
  },
  {
    id: "traffic-analysis",
    name: "웹사이트 트래픽 분석",
    description: "시간대별 웹사이트 방문자 수를 영역 차트로 분석합니다.",
    category: "웹 분석",
    difficulty: "중급",
    chartType: "area",
    icon: "🌐",
    data: [
      { hour: "00:00", visitors: 120, pageviews: 450, bounceRate: 45 },
      { hour: "04:00", visitors: 80, pageviews: 280, bounceRate: 52 },
      { hour: "08:00", visitors: 350, pageviews: 1200, bounceRate: 38 },
      { hour: "12:00", visitors: 520, pageviews: 1850, bounceRate: 35 },
      { hour: "16:00", visitors: 480, pageviews: 1650, bounceRate: 40 },
      { hour: "20:00", visitors: 420, pageviews: 1420, bounceRate: 42 }
    ],
    config: {
      xAxis: "hour",
      yAxis: "visitors"
    },
    tags: ["웹", "트래픽", "방문자", "분석"]
  }
];

export const getTemplateById = (id: string): Template | undefined => {
  return templates.find(t => t.id === id);
};

export const getTemplatesByCategory = (category: string): Template[] => {
  return templates.filter(t => t.category === category);
};

export const getTemplatesByDifficulty = (difficulty: "초급" | "중급" | "고급"): Template[] => {
  return templates.filter(t => t.difficulty === difficulty);
};

export const categories = [
  "전체",
  "비즈니스",
  "판매",
  "마케팅",
  "사용자 분석",
  "재고 관리",
  "재무",
  "웹 분석"
];

// 샘플 CSV 데이터
export const sampleCSVData: { [key: string]: { csv: string, data: any[], columns: any[] } } = {
  'sales': {
    csv: `date,category,sales,quantity
2025-01,전자제품,1200000,45
2025-01,의류,850000,120
2025-01,식품,620000,200
2025-02,전자제품,1350000,52
2025-02,의류,920000,135
2025-02,식품,680000,220
2025-03,전자제품,1450000,58
2025-03,의류,980000,145
2025-03,식품,720000,235`,
    data: [
      { date: "2025-01", category: "전자제품", sales: 1200000, quantity: 45 },
      { date: "2025-01", category: "의류", sales: 850000, quantity: 120 },
      { date: "2025-01", category: "식품", sales: 620000, quantity: 200 },
      { date: "2025-02", category: "전자제품", sales: 1350000, quantity: 52 },
      { date: "2025-02", category: "의류", sales: 920000, quantity: 135 },
      { date: "2025-02", category: "식품", sales: 680000, quantity: 220 },
      { date: "2025-03", category: "전자제품", sales: 1450000, quantity: 58 },
      { date: "2025-03", category: "의류", sales: 980000, quantity: 145 },
      { date: "2025-03", category: "식품", sales: 720000, quantity: 235 },
    ],
    columns: [
      { name: "date", type: "텍스트", nullable: false },
      { name: "category", type: "텍스트", nullable: false },
      { name: "sales", type: "숫자", nullable: false },
      { name: "quantity", type: "숫자", nullable: false },
    ]
  },
  'users': {
    csv: `date,new_users,returning_users,total_sessions
2025-10-01,234,1106,5200
2025-10-02,258,1322,5800
2025-10-03,218,962,4900
2025-10-04,289,1601,6400
2025-10-05,312,1808,7100
2025-10-06,295,1655,6700
2025-10-07,334,2006,7800`,
    data: [
      { date: "2025-10-01", new_users: 234, returning_users: 1106, total_sessions: 5200 },
      { date: "2025-10-02", new_users: 258, returning_users: 1322, total_sessions: 5800 },
      { date: "2025-10-03", new_users: 218, returning_users: 962, total_sessions: 4900 },
      { date: "2025-10-04", new_users: 289, returning_users: 1601, total_sessions: 6400 },
      { date: "2025-10-05", new_users: 312, returning_users: 1808, total_sessions: 7100 },
      { date: "2025-10-06", new_users: 295, returning_users: 1655, total_sessions: 6700 },
      { date: "2025-10-07", new_users: 334, returning_users: 2006, total_sessions: 7800 },
    ],
    columns: [
      { name: "date", type: "텍스트", nullable: false },
      { name: "new_users", type: "숫자", nullable: false },
      { name: "returning_users", type: "숫자", nullable: false },
      { name: "total_sessions", type: "숫자", nullable: false },
    ]
  },
  'products': {
    csv: `product_id,product_name,category,price,stock
P001,노트북,전자제품,1500000,23
P002,스마트폰,전자제품,950000,45
P003,티셔츠,의류,35000,120
P004,청바지,의류,78000,89
P005,쌀,식품,45000,200
P006,라면,식품,4500,850`,
    data: [
      { product_id: "P001", product_name: "노트북", category: "전자제품", price: 1500000, stock: 23 },
      { product_id: "P002", product_name: "스마트폰", category: "전자제품", price: 950000, stock: 45 },
      { product_id: "P003", product_name: "티셔츠", category: "의류", price: 35000, stock: 120 },
      { product_id: "P004", product_name: "청바지", category: "의류", price: 78000, stock: 89 },
      { product_id: "P005", product_name: "쌀", category: "식품", price: 45000, stock: 200 },
      { product_id: "P006", product_name: "라면", category: "식품", price: 4500, stock: 850 },
    ],
    columns: [
      { name: "product_id", type: "텍스트", nullable: false },
      { name: "product_name", type: "텍스트", nullable: false },
      { name: "category", type: "텍스트", nullable: false },
      { name: "price", type: "숫자", nullable: false },
      { name: "stock", type: "숫자", nullable: false },
    ]
  },
  'traffic': {
    csv: `hour,visitors,page_views,bounce_rate
00:00,145,423,45.3
06:00,89,234,52.1
12:00,456,1234,38.7
18:00,623,1876,35.2
21:00,512,1456,41.8`,
    data: [
      { hour: "00:00", visitors: 145, page_views: 423, bounce_rate: 45.3 },
      { hour: "06:00", visitors: 89, page_views: 234, bounce_rate: 52.1 },
      { hour: "12:00", visitors: 456, page_views: 1234, bounce_rate: 38.7 },
      { hour: "18:00", visitors: 623, page_views: 1876, bounce_rate: 35.2 },
      { hour: "21:00", visitors: 512, page_views: 1456, bounce_rate: 41.8 },
    ],
    columns: [
      { name: "hour", type: "텍스트", nullable: false },
      { name: "visitors", type: "숫자", nullable: false },
      { name: "page_views", type: "숫자", nullable: false },
      { name: "bounce_rate", type: "숫자", nullable: false },
    ]
  }
};
