// EMO-LAB 網站內容資料
// 來源：https://www.yucheng208.net/（張育丞）與 https://roy.emo-lab.com/zho/（龍禹丞），2026-11-29 擷取。
// 原則：論文與榮譽只收錄「兩個網站都列出、且兩人皆為作者／團隊成員」的項目。

export type Link = { label: string; href: string };

export type Member = {
  zh?: string;
  en: string;
  nick: string;
  role: string;
  title: string;
  affiliation: string;
  bio: string;
  avatar: string;
  email?: string;
  links: Link[];
};

export const members: Member[] = [
  {
    zh: '張育丞',
    en: 'Yu-Cheng Chang',
    nick: 'Ryan',
    role: 'Leader',
    title: '研究者・大學講師・博士生',
    affiliation: '國立清華大學 資訊工程 博士班',
    bio: '研究應用 AI、大型語言模型（Large Language Model, LLM）、電腦視覺、資訊安全與物聯網，同時擔任大學講師，把研究做成真正幫得上忙的系統。',
    avatar: '/images/team/ryan.webp',
    email: 'yucheng208[AT]outlook.com',
    links: [
      { label: '個人網站', href: 'https://www.yucheng208.net/' },
      { label: 'GitHub', href: 'https://github.com/Yucheng0208' },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=-SWWt7kAAAAJ' },
      { label: 'ORCID', href: 'https://orcid.org/0000-0003-1301-9192' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yucheng208/' },
    ],
  },
  {
    zh: '龍禹丞',
    en: 'Yu-Cheng Lung',
    nick: 'Roy',
    role: 'Founder',
    title: '研究者・發明者・工程師',
    affiliation: '國立臺北科技大學 人工智慧科技碩士學位學程',
    bio: '從電腦視覺、AI 與嵌入式系統出發，把研究問題做成可測試、可展示的原型：手語拼字、工廠安全辨識、智慧釣竿與捷運旅客服務。',
    avatar: '/images/team/roy.webp',
    email: 'lyc@mail.emo-lab.com',
    links: [
      { label: '個人網站', href: 'https://roy.emo-lab.com/zho/' },
      { label: 'GitHub', href: 'https://github.com/eqwgeryfgbdf' },
      { label: 'GitLab', href: 'https://gitlab.com/roylung' },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=DPnS2ZUAAAAJ&hl=zh-TW' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yu-cheng-lung-620957381' },
    ],
  },
  {
    en: 'Icerain Lin',
    nick: 'Icerain',
    role: 'Founder',
    title: 'EMO-LAB 共同創辦人',
    affiliation: '',
    bio: '',
    avatar: 'https://avatars.githubusercontent.com/u/62783196?v=4',
    links: [],
  },
];

// 兩人共同的研究主題（兩站的技能／研究方向交集），圖片為 EMO Lab 品牌素材 v1
export const themes = [
  {
    name: '電腦視覺與手語辨識',
    detail: '以 YOLO 與骨架關鍵點做多人即時手語拼字，也用姿態估計守護工廠與校園安全。',
    image: '/images/research/research-computer-vision.webp',
    video: '/video/research/computer-vision',
  },
  {
    name: '多模態 AI 與 LLM',
    detail: '整合語音、視覺與大型語言模型，應用在法律檢索與旅客服務。',
    image: '/images/research/research-ai.webp',
    video: '/video/research/ai',
  },
  {
    name: '無人機與嵌入式系統',
    detail: '邊緣 AI 無人機自主導航，加上 ESP32 與感測器，把原型帶進真實場域。',
    image: '/images/research/research-drone-autonomy.webp',
    video: '/video/research/drone-autonomy',
  },
];

export type Paper = {
  title: string;
  authors: string;
  venue: string;
  place: string;
  date: string;
  year: number;
  type: string;
  award?: string;
};

// 作者順序與通訊作者（*）照兩站原文
export const papers: Paper[] = [
  {
    title: 'LexRAG-Trace: A Source-Linked Legal Retrieval-Augmented Generation',
    authors: 'Jia-Wei Chen, Yu-Cheng Lung, Yun-Hao Hu, Yu-Cheng Chang*, Hua-Wen Tsai*',
    venue: '2026 IEEE 3rd International Conference on Computation, Big-Data and Engineering (ICCBE 2026)',
    place: 'Guam, USA',
    date: '2026-06-21 ~ 23',
    year: 2026,
    type: 'Oral',
  },
  {
    title: 'Edge AI-Enabled Multimodal UAV System with Semantic-Aware Autonomous Navigation',
    authors: 'Yu-Cheng Lung, Shan-Xi Yang, Yu-Cheng Chang*, Wei Chien*',
    venue: '2026 IEEE 3rd International Conference on Computation, Big-Data and Engineering (ICCBE 2026)',
    place: 'Guam, USA',
    date: '2026-06-21 ~ 23',
    year: 2026,
    type: 'Oral',
  },
  {
    title: '植基於多模態視覺感知網路於即時語意建構之手語轉譯研究',
    authors: 'Yu-Cheng Lung, Yu-Xuan Lin, Yu-Cheng Chang*, Hua-Wen Tsai*, Yen-Da Chen',
    venue: '20th Workshop on Wireless, Ad-Hoc and Sensor Networks (WASN 2025)',
    place: 'Taipei, Taiwan',
    date: '2025-08-25 ~ 26',
    year: 2025,
    type: 'Poster',
    award: '佳作學生論文',
  },
  {
    title: 'Vision-based Real-time Sign Spelling System for Cross-lingual Translation using Neural Models',
    authors: 'Yu-Cheng Chang*, Yu-Xuan Lin, Yu-Cheng Lung, Shan-Xi Yang, Wei Chien*',
    venue: '2025 IEEE International Conference on Computation, Big-Data and Engineering (ICCBE 2025)',
    place: 'Penang, Malaysia',
    date: '2025-06-27 ~ 28',
    year: 2025,
    type: 'Oral',
    award: '最佳會議論文獎',
  },
];

export const patents = [
  {
    title: '充電樁用警示燈箱',
    authors: 'Shih-Hsun Chen, Wei Chien, Yu-Cheng Chang, Yu-Cheng Lung, Jia-Wei Chen',
    office: '中華民國經濟部智慧財產局',
    status: '申請中',
  },
];

export type Honor = { date: string; award: string; work: string; event: string };

// 兩站皆列出、且兩人同為團隊成員或指導關係的榮譽，日期以 roy.emo-lab.com 為準
export const honors: Honor[] = [
  { date: '2026-03-31', award: '佳作', work: '基於語意理解與視覺感知之多模態智慧無人機控制系統', event: '2026 E化系統創意應用競賽' },
  { date: '2025-11-29', award: '佳作', work: '君子動手不動口：配合語意理解的視覺手語拼字系統', event: '第七屆大手攜小手智慧創新應用競賽' },
  { date: '2025-10-01', award: '晉級全國決賽', work: '跨越語言藩籬：由 AI 驅動的手語翻譯', event: '2026 年全國技專校院學生實務專題製作競賽暨成果展' },
  { date: '2025-09-25', award: '參賽獎', work: '識食物者為俊傑：基於視覺辨識的記帳與採購建議系統', event: '2025 總統盃黑客松' },
  { date: '2025-08-25', award: '佳作學生論文', work: '植基於多模態視覺感知網路於即時語意建構之手語轉譯研究', event: 'WASN 2025' },
  { date: '2025-08-25', award: '亞軍', work: 'Nxt-Gen 捷運 Go', event: '2025 捷運盃黑客松「設計創新・AI 賦能」App 競賽' },
  { date: '2025-08-01', award: '鈦金獎', work: 'SmartCube Multidimensional Parking System', event: '2025 7th Green Idea Invention and Design Fair' },
  { date: '2025-06-27', award: '最佳會議論文獎', work: 'Vision-based Real-time Sign Spelling System for Cross-lingual Translation using Neural Models', event: 'IEEE ICCBE 2025' },
  { date: '2025-03-18', award: '金牌', work: 'Face Recognition System', event: 'XXVIII Moscow International Salon of Inventions and Innovative Technologies' },
  { date: '2025-03-18', award: '金牌', work: 'Charging station with display', event: 'XXVIII Moscow International Salon of Inventions and Innovative Technologies' },
  { date: '2025-03-15', award: '第二名', work: '基於骨架物件辨識的多使用者即時英文拼字翻譯手語系統', event: '2025 E化系統創意應用競賽' },
  { date: '2025-03-15', award: '優選', work: '結合深度學習與即時電腦視覺於高級工場安全智慧化系統', event: '2025 E化系統創意應用競賽' },
  { date: '2024-12-05', award: '金牌', work: 'Charging Pile Frame To Prevent The Charging Cable From Falling Off', event: '2024 Kaohsiung International Invention & Design EXPO' },
  { date: '2024-10-14', award: '金牌', work: 'Artificial Intelligence Vehicle Guidance And Parking System', event: '2024 International Warsaw Invention Show' },
];

// 兩人共同的學校
export const schools = ['龍華科技大學（大學部）', '國立臺北科技大學（碩士）'];
