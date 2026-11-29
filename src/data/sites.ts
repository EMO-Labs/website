// 部署在 Cloudflare 上的 EMO-LAB 實驗室網站。
// TODO：填入各站實際網址（workers.dev 或自訂網域）。url 留空時，卡片會顯示「網址待設定」且不產生連結。
export type LabSite = {
  id: string; // Cloudflare 專案名稱
  name: string;
  description: string;
  url: string;
};

export const labSites: LabSite[] = [
  {
    id: 'container-desk-site',
    name: 'Container Desk',
    description: '容器工作台網站。',
    url: '',
  },
  {
    id: 'fan-control-site',
    name: 'Fan Control',
    description: '風扇控制網站。',
    url: '',
  },
  {
    id: 'emo-lab-namegrid',
    name: 'NameGrid',
    description: 'EMO-LAB 名單格網站。',
    url: '',
  },
];
