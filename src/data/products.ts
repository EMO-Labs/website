// EMO-LAB 的作品（內容取自各作品網站，2026-11-29）
export type Product = {
  name: string;
  tagline: string;
  description: string;
  url: string;
  image: string;
};

export const products: Product[] = [
  {
    name: 'Fan Control',
    tagline: '掌握 Mac 的每一轉',
    description: '在選單列查看風扇轉速、CPU 與 GPU 溫度，一鍵調整轉速，隨時交回自動。',
    url: 'https://fancontrol.emo-lab.com/',
    image: '/images/products/fancontrol.webp',
  },
  {
    name: 'Container Desk',
    tagline: '容器管理，就該如此簡單',
    description: '專為 Mac 打造的 Apple Container 圖形管理工具。容器、映像檔與專案，一個原生介面掌握。',
    url: 'https://container.emo-lab.com/',
    image: '/images/products/container.webp',
  },
  {
    name: '解碼你的名字',
    tagline: '免費姓名測驗',
    description: '輸入名字和生日，用五格筆畫、生肖、星座與生命靈數，看看名字裡的你。',
    url: 'https://nametest.emo-lab.com/',
    image: '/images/products/nametest.webp',
  },
];
