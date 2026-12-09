// 研究主題詳細內容。
// 寫作原則：
// 1. 關於 EMO-LAB 自己的工作，只寫有出處可查的事實（論文、獎項、成員個人網站 roy.emo-lab.com 的專案頁）。
//    沒有公開數據的部分（資料集大小、準確率等）不寫、不估。
// 2. 名詞解釋與背景屬一般技術常識，用來幫助讀者理解，不代表論文的實作細節。
// 3. 以自己的話重寫，不整段轉貼其他網站。

export type Section = { heading: string; paragraphs: string[]; bullets?: string[] };
export type Term = { term: string; def: string };

export type ResearchTopic = {
  slug: string;
  name: string;
  summary: string;
  image: string;
  video: string;
  intro: string;
  sections: Section[];
  glossary: Term[];
  /** 相關論文：對應 lab.ts 中 papers 的 title */
  paperTitles: string[];
  /** 相關榮譽：對應 lab.ts 中 honors 的 work */
  honorWorks: string[];
};

export const research: ResearchTopic[] = [
  {
    slug: 'sign-language-vision',
    name: '電腦視覺與手語辨識',
    summary: '以 YOLO 與骨架關鍵點做多人即時手語拼字，也用姿態估計守護工廠安全。',
    image: '/images/research/research-computer-vision.webp',
    video: '/video/research/computer-vision',
    intro:
      '手語是聽障者的母語，但會手語的聽人很少，翻譯人力也有限。我們想知道：一台一般的攝影機，能不能即時看懂手語拼字，並把它變成文字、甚至翻成另一種語言？這個問題是 EMO-LAB 投入最久、成果最多的研究主線。',
    sections: [
      {
        heading: '為什麼從「手語拼字」開始',
        paragraphs: [
          '手語拼字（Fingerspelling）是用一連串手形代表字母，常用在人名、地名、新名詞這些還沒有固定手語詞彙的場合。它的手形數量有限、每個字母都有明確定義，適合當作視覺辨識系統的第一步：先讓電腦可靠地認出一個個字母，再往完整詞句與語意前進。',
          '真正困難的地方不在單張照片，而在真實情境：畫面裡可能同時有好幾個人，手會持續移動，字母和字母之間沒有清楚的停頓，而且翻譯必須夠快，對話才不會卡住。',
        ],
      },
      {
        heading: '我們的做法',
        paragraphs: [
          '我們把即時物件偵測模型 YOLO 和人體骨架資訊結合，組成一條可以反覆測試的辨識流程：自行訓練 YOLO 模型辨識手勢，再設計一套流程把手勢辨識結果轉成文字，並讓畫面中的多位使用者可以同時被辨識。',
          '在這個基礎上，系統再透過神經網路模型做跨語言轉譯，讓手語拼字的內容可以轉成其他語言。這部分的成果整理成論文〈Vision-based Real-time Sign Spelling System for Cross-lingual Translation using Neural Models〉，發表於 IEEE ICCBE 2025，並獲得最佳會議論文獎。',
          '之後的研究從「認出字母」往「理解語意」推進：〈植基於多模態視覺感知網路於即時語意建構之手語轉譯研究〉結合多種視覺感知資訊，嘗試在即時辨識的同時建構語句的意義，於 WASN 2025 獲佳作學生論文。',
        ],
      },
      {
        heading: '同一套技術，用在工廠安全',
        paragraphs: [
          '讀懂手勢的技術，也能讀懂危險的姿勢。我們把姿態估計（OpenPose）與卷積神經網路結合，判斷作業人員是否出現危險姿勢；同時以 YOLO 與 CNN 辨識畫面中的人員與安全帽，找出沒有配戴防護裝備的情況。這項工作包含自行建立資料集、訓練模型，並針對工廠的光線與場景調整參數。',
          '這個系統〈結合深度學習與即時電腦視覺於高級工場安全智慧化系統〉在 2025 E化系統創意應用競賽獲得優選。',
        ],
      },
      {
        heading: '目前的定位',
        paragraphs: [
          '這些系統目前是研究原型，用來驗證方法與蒐集回饋，還不是可以取代專業手語翻譯員的產品。手語有完整的文法、表情與空間語法，手語拼字只是其中一小部分；我們會持續把研究往完整語意的方向推進。',
        ],
      },
    ],
    glossary: [
      {
        term: 'YOLO（You Only Look Once）',
        def: '一類單階段物件偵測模型：只看一次影像就同時預測物件的位置與類別，速度快，常用在需要即時反應的影像系統。',
      },
      {
        term: '骨架關鍵點／姿態估計（Pose Estimation）',
        def: '從影像中找出人體關節（如手腕、手肘、指節）的座標，用點和線描出人的姿勢。OpenPose 是常見的開源姿態估計工具。',
      },
      {
        term: '卷積神經網路（Convolutional Neural Network, CNN）',
        def: '擅長處理影像的深度學習模型，透過卷積運算逐層抽取邊緣、形狀到物體等特徵。',
      },
    ],
    paperTitles: [
      'Vision-based Real-time Sign Spelling System for Cross-lingual Translation using Neural Models',
      '植基於多模態視覺感知網路於即時語意建構之手語轉譯研究',
    ],
    honorWorks: [
      '君子動手不動口：配合語意理解的視覺手語拼字系統',
      '跨越語言藩籬：由 AI 驅動的手語翻譯',
      '植基於多模態視覺感知網路於即時語意建構之手語轉譯研究',
      'Vision-based Real-time Sign Spelling System for Cross-lingual Translation using Neural Models',
      '基於骨架物件辨識的多使用者即時英文拼字翻譯手語系統',
      '結合深度學習與即時電腦視覺於高級工場安全智慧化系統',
    ],
  },
  {
    slug: 'multimodal-ai-llm',
    name: '多模態 AI 與 LLM',
    summary: '整合語音、視覺與大型語言模型，應用在法律檢索與旅客服務。',
    image: '/images/research/research-ai.webp',
    video: '/video/research/ai',
    intro:
      '大型語言模型（Large Language Model, LLM）很會寫，但不一定寫得對。我們關心的是：怎麼讓 LLM 的回答有根據、能查證，並且真的接得上使用者手邊的資料與服務。',
    sections: [
      {
        heading: '法律問答：每一句都要找得到出處',
        paragraphs: [
          '法律是最不能「大概正確」的領域之一。LLM 可能說出看似合理卻不存在的條文或判決，這種錯誤在法律情境中代價很高。檢索增強生成（Retrieval-Augmented Generation, RAG）的思路是先從可信的資料庫找出相關文件，再讓模型根據這些文件回答。',
          '我們參與的研究〈LexRAG-Trace: A Source-Linked Legal Retrieval-Augmented Generation〉，正如標題所示，重點放在「來源連結（Source-Linked）」：讓生成的回答能連回所依據的法律文本，使用者可以自己點開原文核對，而不是只能相信模型。這篇論文發表於 IEEE ICCBE 2026（美國關島）。',
        ],
      },
      {
        heading: '捷運旅客服務：不只是固定的常見問題',
        paragraphs: [
          '多數客服機器人只能從預先寫好的常見問題裡挑答案，問法一換就答不出來。在 2025 捷運盃黑客松，我們以「台北捷運 Go」為基礎做了〈Nxt-Gen 捷運 Go〉：用 MCP 把查詢服務接到大型語言模型，讓回覆能依照使用者當下的情境調整，例如規劃路線時一併考量時間、天氣或個人偏好。',
          '這個作品獲得黑客松亞軍。我們規劃的延伸方向包括票價查詢、周邊商圈推薦，以及和站務人員的協作流程。',
        ],
      },
      {
        heading: '讓 AI 看懂生活：從照片到記帳',
        paragraphs: [
          '在 2025 總統盃黑客松，我們做了〈識食物者為俊傑〉：用視覺辨識認出食物與商品，延伸成記帳與採購建議。這類應用把影像辨識和語言模型串在一起，是「多模態」最貼近日常的樣子。',
        ],
      },
      {
        heading: '我們在意的事',
        paragraphs: [
          '不論是法律還是交通資訊，我們都把「可查證」放在「說得好聽」之前：回答要附出處，不確定時要說不確定，模型接觸到的外部工具要有清楚的邊界。',
        ],
      },
    ],
    glossary: [
      {
        term: '大型語言模型（Large Language Model, LLM）',
        def: '以大量文字訓練、能理解與產生自然語言的模型。擅長整理與表達，但可能產生與事實不符的內容（常被稱為「幻覺」）。',
      },
      {
        term: '檢索增強生成（Retrieval-Augmented Generation, RAG）',
        def: '先從資料庫檢索相關文件，再讓語言模型依據這些文件作答的方法，用來降低模型憑空編造的機會，並讓答案可以追溯來源。',
      },
      {
        term: 'MCP（Model Context Protocol）',
        def: '一種開放協定，讓 AI 應用以統一的方式連接外部工具與資料來源，例如查詢 API、資料庫或檔案。',
      },
      {
        term: '多模態（Multimodal）',
        def: '同時處理兩種以上的資訊形式，例如影像、語音與文字，讓系統能從不同感官線索一起理解情境。',
      },
    ],
    paperTitles: ['LexRAG-Trace: A Source-Linked Legal Retrieval-Augmented Generation'],
    honorWorks: ['Nxt-Gen 捷運 Go', '識食物者為俊傑：基於視覺辨識的記帳與採購建議系統'],
  },
  {
    slug: 'uav-embedded',
    name: '無人機與嵌入式系統',
    summary: '邊緣 AI 無人機自主導航，加上 ESP32 與感測器，把原型帶進真實場域。',
    image: '/images/research/research-drone-autonomy.webp',
    video: '/video/research/drone-autonomy',
    intro:
      '模型在電腦上跑得動，不代表在真實世界用得上。這條研究線處理的是「最後一哩」：把 AI 放進無人機、感測器與實體裝置裡，讓它在網路不穩、算力有限的現場也能運作。',
    sections: [
      {
        heading: '會「聽懂指令、看懂環境」的無人機',
        paragraphs: [
          '傳統無人機多半靠遙控或預先設定的航點飛行。我們的研究〈Edge AI-Enabled Multimodal UAV System with Semantic-Aware Autonomous Navigation〉探討的是另一種方式：讓無人機結合語意理解與視覺感知，在機上（邊緣端）直接做 AI 推論，依照對環境的理解自主導航。這篇論文發表於 IEEE ICCBE 2026（美國關島）。',
          '同一方向的作品〈基於語意理解與視覺感知之多模態智慧無人機控制系統〉在 2026 E化系統創意應用競賽獲得佳作。',
        ],
      },
      {
        heading: 'AI 智慧釣竿：小感測器，解決真實問題',
        paragraphs: [
          '釣魚時，魚咬餌的瞬間很容易錯過。這個專題在釣竿上加裝震動感測器，由 ESP32 微控制器讀取受力變化，透過 Wi-Fi 上傳到 ThingSpeak 雲端平台，再即時推播通知，提醒使用者什麼時候該收竿。',
          '整條流程是：震動感測 → ESP32 讀取 → Wi-Fi 上傳 → 即時監測與通知。開發重點放在真實釣魚環境下感測與通知的穩定度，以及訊息傳遞的速度。這個專題獲得龍華科技大學 113 學年度學生專題製作競賽第二名。',
        ],
      },
      {
        heading: '充電站與停車：發明設計',
        paragraphs: [
          '我們也把嵌入式設計用在電動車充電與停車的日常痛點上：',
        ],
        bullets: [
          '能顯示影像資訊的充電站：把螢幕整合到充電設備上，即時呈現充電狀態，並設計可旋轉、定位與保護插孔的結構（Charging station with display，2025 莫斯科國際發明展金牌）。',
          '防止充電線掉落的充電樁框架（Charging Pile Frame To Prevent The Charging Cable From Falling Off，2024 高雄國際發明暨設計展金牌）。',
          '充電樁用警示燈箱：已向中華民國經濟部智慧財產局提出專利申請。',
          '人工智慧車輛導引與停車系統（2024 華沙國際發明展金牌），以及 SmartCube 多維停車系統（2025 綠點子發明設計展鈦金獎）。',
        ],
      },
    ],
    glossary: [
      {
        term: '邊緣 AI（Edge AI）',
        def: '在裝置本身（例如無人機、攝影機、開發板）執行 AI 推論，而不是把資料傳到雲端處理。好處是反應快、離線也能用，也不必上傳原始影像。',
      },
      {
        term: 'ESP32',
        def: '樂鑫（Espressif）推出的低成本微控制器，內建 Wi-Fi 與藍牙，常用於物聯網原型與感測裝置。',
      },
      {
        term: 'ThingSpeak',
        def: 'MathWorks 提供的物聯網雲端平台，可以接收感測器資料、繪製即時圖表並觸發通知。',
      },
    ],
    paperTitles: ['Edge AI-Enabled Multimodal UAV System with Semantic-Aware Autonomous Navigation'],
    honorWorks: [
      '基於語意理解與視覺感知之多模態智慧無人機控制系統',
      'SmartCube Multidimensional Parking System',
      'Charging station with display',
      'Charging Pile Frame To Prevent The Charging Cable From Falling Off',
      'Artificial Intelligence Vehicle Guidance And Parking System',
    ],
  },
];
