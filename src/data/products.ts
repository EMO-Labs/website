// EMO-LAB 的作品。
// 內容依各作品官網整理（2026-12-08 核對）：
//   https://fancontrol.emo-lab.com/ 、https://container.emo-lab.com/ 、https://nametest.emo-lab.com/
// 版本、系統需求、授權等規格以各作品官網為準；這裡只寫官網上查得到的事實。
import type { Section } from './research';

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  url: string;
  image: string;
  intro: string;
  specs: { label: string; value: string }[];
  sections: Section[];
  faq: { q: string; a: string }[];
};

export const products: Product[] = [
  {
    slug: 'fan-control',
    name: 'Fan Control',
    tagline: '掌握 Mac 的每一轉',
    description: '在選單列查看風扇轉速、CPU 與 GPU 溫度，一鍵調整轉速，隨時交回自動。',
    url: 'https://fancontrol.emo-lab.com/',
    image: '/images/products/fancontrol.webp',
    intro:
      'Fan Control 是一個住在 Mac 選單列的小工具。跑模型、轉檔或長時間編譯時，你可以直接看到風扇轉速與晶片溫度，需要時手動把風扇調快，用完再交回系統自動控制。',
    specs: [
      { label: '平台', value: 'macOS 15 以上' },
      { label: '處理器', value: 'Apple Silicon 與 Intel（Universal DMG）' },
      { label: '版本', value: 'v1.0.4（以官網為準）' },
      { label: '下載', value: '官網提供 GitHub Releases 下載連結' },
    ],
    sections: [
      {
        heading: '它能做什麼',
        paragraphs: ['Fan Control 把幾件常用的事放進選單列面板：'],
        bullets: [
          '每秒更新風扇轉速（RPM）、CPU 與 GPU 溫度。',
          '直接輸入目標轉速，或用 1,500／2,000／2,500 RPM 快速預設。',
          '隨時一鍵交回系統自動控制。',
        ],
      },
      {
        heading: '安全設計',
        paragraphs: [
          '手動控制風扇最怕「忘了調回來」。Fan Control 在 App 結束、控制連線中斷或系統過熱時，控制服務會嘗試把風扇恢復為自動模式。只查看轉速與溫度不需要管理員授權；感測資料與歷史走勢都在你的 Mac 上處理。',
        ],
      },
    ],
    faq: [
      {
        q: '目前的版本經過 Apple 公證嗎？',
        a: '還沒有。官網說明此版本採開發簽署、尚未經 Apple 公證，第一次開啟時 macOS 可能會阻擋，需要到「系統設定」的「隱私權與安全性」中允許開啟。',
      },
      {
        q: '調整風扇會不會傷害電腦？',
        a: '手動提高轉速會增加噪音與耗電；Fan Control 在異常情況會嘗試交回自動控制。若不確定，建議維持自動模式，只把它當作監看工具使用。',
      },
    ],
  },
  {
    slug: 'container-desk',
    name: 'Container Desk',
    tagline: '容器管理，就該如此簡單',
    description: '專為 Mac 打造的 Apple Container 圖形管理工具。容器、映像檔與專案，一個原生介面掌握。',
    url: 'https://container.emo-lab.com/',
    image: '/images/products/container.webp',
    intro:
      'Apple 推出了自己的容器引擎 Apple Container，但操作以命令列為主。Container Desk 是一個免費、開源的原生 Mac App，讓你用圖形介面管理容器、映像檔、網路與磁碟區。',
    specs: [
      { label: '平台', value: 'macOS 26 以上・Apple Silicon' },
      { label: '版本', value: '1.1.0（ARM64 DMG，以官網為準）' },
      { label: '價格', value: '免費開源' },
      { label: '授權', value: 'Apache-2.0' },
      { label: '相依', value: 'Apple Container 引擎需另外安裝' },
    ],
    sections: [
      {
        heading: '主要功能',
        paragraphs: [],
        bullets: [
          '總覽：主機規格與各容器的即時資源用量。',
          '映像檔：搜尋並從 Docker Hub 拉取映像檔。',
          '網路、磁碟區、批次操作與記錄檔檢視。',
          '匯入 Compose 檔：支援的欄位直接套用，不支援的欄位會標示出來，不會默默忽略。',
          '本機 AI 工作區：搜尋 Hugging Face 上的 GGUF 模型，並在容器中用 llama.cpp 執行。',
        ],
      },
      {
        heading: '自動清理未使用的映像檔',
        paragraphs: [
          '映像檔很容易越積越多。Container Desk 預設會在映像檔「首次被觀察到未使用」後保留 7 天，App 開啟期間每小時檢查一次；保留天數可以在設定中修改，也可以完全關閉。',
        ],
      },
      {
        heading: '測試環境與立場',
        paragraphs: [
          '正式版在開發者自己的 M4 Mac mini 上，搭配 Apple Container 1.5.0 測試。Container Desk 是獨立開發的開源專案，與 Apple 沒有隸屬關係。',
        ],
      },
    ],
    faq: [
      {
        q: '可以取代 Docker Desktop 嗎？',
        a: 'Container Desk 管理的是 Apple Container 引擎，不是 Docker 引擎。它可以從 Docker Hub 拉取映像檔，也能匯入部分 Compose 設定，但適不適合取代你現有的工具，取決於你的專案用到哪些功能。',
      },
      {
        q: '目前的版本經過 Apple 公證嗎？',
        a: '還沒有。官網說明目前版本採 ad hoc 簽署、尚未經 Apple 公證，第一次開啟時需要在「系統設定」的「隱私權與安全性」中允許。',
      },
    ],
  },
  {
    slug: 'nametest',
    name: '解碼你的名字',
    tagline: '免費姓名測驗',
    description: '輸入名字和生日，用五格筆畫、生肖、星座與生命靈數，看看名字裡的你。',
    url: 'https://nametest.emo-lab.com/',
    image: '/images/products/nametest.webp',
    intro:
      '一個輕鬆的姓名小遊戲：輸入名字與生日，從五格筆畫、生肖、星座和生命靈數幾個角度，產生一張屬於你的角色卡。它是娛樂，不是算命，也不是心理測驗。',
    specs: [
      { label: '平台', value: '網頁（手機與電腦瀏覽器）' },
      { label: '價格', value: '免費' },
      { label: '帳號', value: '不需註冊；圖鑑存在你自己的瀏覽器' },
    ],
    sections: [
      {
        heading: '包含哪些測驗',
        paragraphs: [],
        bullets: [
          '五格數理：依姓名筆畫計算天格、人格、地格、外格與總格。',
          '生肖速配與星座。',
          '生命靈數：由生日推算。',
          '角色卡牌：共 25 張，可以收集成圖鑑。',
        ],
      },
      {
        heading: '我們怎麼處理你的資料',
        paragraphs: [
          '不需要註冊帳號就能使用。你收集到的角色圖鑑只存在目前這個瀏覽器裡：換手機、換瀏覽器、使用無痕模式或清除瀏覽資料後，就看不到之前的圖鑑。',
        ],
      },
      {
        heading: '關於準確度',
        paragraphs: [
          '姓名學、生肖與生命靈數的各家說法不一。我們選用來源較一致、規則較完整的版本，結果僅供娛樂參考；姓名只用來決定你從哪個角色開始探索，不是正式的適性或人格測驗，請不要用它做人生重大決定。',
        ],
      },
    ],
    faq: [
      {
        q: '要付費或註冊嗎？',
        a: '不用，打開網頁就能玩，也不需要建立帳號。',
      },
      {
        q: '換手機後，收集的圖鑑還在嗎？',
        a: '不在。圖鑑只存在原本的瀏覽器中，沒有雲端帳號可以同步；清除瀏覽資料或使用無痕模式也會看不到。',
      },
    ],
  },
];
