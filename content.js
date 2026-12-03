/* =====================================================================
   サイトの中身はすべてこのファイルで管理します。
   ---------------------------------------------------------------------
   ■ 画像を入れる方法
     1. 画像ファイルを images フォルダに入れる（例: images/yakatabune.jpg）
     2. 下の image: "" を image: "images/yakatabune.jpg" に書き換える
     ※ image が空 "" のあいだは、仮の枠（プレースホルダー）が表示されます

   ■ 作品・絵を増やす方法
     showcase の items / origin の artworks の { ... } をコピーして、下に貼り付けて書き換える

   ■ 空 "" にした項目は、サイト上に表示されません
   ===================================================================== */

window.SITE = {

  /* ---------- ファーストビュー ---------- */
  hero: {
    // スクロールで図形が並び、色の粒を経て現れる言葉
    introWord: "アイデアを形にする",
    // 言葉の上に出る肩書き
    label: "Personal Website",
    // 言葉の下に出る説明。1行ずつ書きます。「|」はスマホのときだけ改行する位置
    lead: [
      "絵で培った「イメージを形にする力」で、",
      "クライアントの頭の中にある理想を、",
      "成果につながるクリエイティブと|企画に変えてきました。"
    ]
  },

  /* ---------- 作品ショーケース（横に並べて見られる帯） ---------- */
  /* image: 画像（jpg / png など）  video: 動画（mp4）。どちらか片方でOK。
     縦長（9:16）の素材がきれいに収まります。動画は中央に来たとき自動再生されます。
     link を入れると「見る」ボタンから元の投稿に飛べます。 */
  showcase: {
    title: "つくってきたもの。",
    // 中央の1枚が大きく、左右に小さく並びます。7枚前後あると帯がきれいに埋まります
    // 左に一覧、右に選んだ作品の中身が出ます。
    // slides: ["images/xxx-2.webp", "images/xxx-3.webp"] のように書くと、2枚目・3枚目…として右の中に並びます
    // （slides が無い作品には、下の数だけ「あとで追加」の仮の枠が出ます。0 にすると仮の枠は出ません）
    placeholderSlides: 0,   // 2枚目以降が無い作品に置く仮の枠の数（0＝置かない）
    // 白い枠の左上の丸に入れる画像（空 "" にするとグレーの丸になります）
    avatar: "images/avatar.jpg?v=3",
    // fit: "contain" を付けた作品は、切り取らずに全体を見せます（横長のバナーなど）
    // 並び順は、同じお客さまの作品がとなり合うようにしてある
    // slides：2枚目以降（画像でも動画でもよい。動画は同じ名前の .jpg が最初の1コマ）
    // フィードと縦横の比が違うもの（ハイライト・広告）は、fit: "contain" を付けて1つの作品にまとめる
    // video：1枚目を動画にする作品（image は一覧に出す静止画）。sound: true で「音を出す」ボタンが付く
    items: [
      { image: "images/work-01.webp", title: "波佐見 地産地消プロジェクト｜料理になる、その手前", tag: "Feed",
        slides: ["images/work-01-2.webp", "images/work-01-3.webp", "images/work-01-4.webp", "images/work-01-5.webp"] },
      { image: "images/work-02.webp", title: "波佐見 地産地消プロジェクト｜地産地消って実はこういうこと", tag: "Feed",
        slides: ["images/work-02-2.webp", "images/work-02-3.webp", "images/work-02-4.webp", "images/work-02-5.webp", "images/work-02-6.webp"] },
      { image: "images/work-03.webp", title: "波佐見 地産地消プロジェクト｜窯の営みが土を育てるまで", tag: "Feed",
        slides: ["images/work-03-2.webp", "images/work-03-3.webp", "images/work-03-4.webp", "images/work-03-5.webp"] },
      { image: "images/work-20.webp", title: "波佐見 地産地消プロジェクト｜波佐見フェア 試食お披露目会", tag: "Feed" },
      { image: "images/work-21.webp", title: "Tokyo米粉知新｜米粉にはどんな栄養がある？", tag: "Feed",
        slides: ["images/work-21-2.webp", "images/work-21-3.webp", "images/work-21-4.webp"] },
      { image: "images/work-22.webp", title: "Tokyo米粉知新｜“寝かせない”カヌレ 国産米粉レシピ", tag: "Feed",
        slides: ["images/work-22-2.webp", "images/work-22-3.webp", "images/work-22-4.webp", "images/work-22-5.webp"] },
      { image: "images/work-23.webp", title: "Tokyo米粉知新｜米粉料理4選", tag: "Feed",
        slides: ["images/work-23-2.webp", "images/work-23-3.webp", "images/work-23-4.webp", "images/work-23-5.webp", "images/work-23-6.webp", "images/work-23-7.webp"] },
      { image: "images/work-24.webp", title: "Tokyo米粉知新｜ハイライト", tag: "Highlight", fit: "contain",
        slides: ["images/work-24-2.webp"] },
      { image: "images/work-04.webp", title: "マンション管理メディア｜値上げアンケート", tag: "Feed",
        slides: ["images/work-04-2.webp", "images/work-04-3.webp", "images/work-04-4.webp", "images/work-04-5.webp", "images/work-04-6.webp", "images/work-04-7.webp"] },
      { image: "images/work-25.webp", title: "マンション大規模修繕協議会｜ハイライト", tag: "Highlight", fit: "contain",
        slides: ["images/work-25-2.webp", "images/work-25-3.webp", "images/work-25-4.webp", "images/work-25-5.webp"] },
      { image: "images/work-05.webp", title: "京都焼肉 牛楽亭", tag: "Feed",
        slides: ["images/work-05-2.mp4", "images/work-05-3.webp"] },
      { image: "images/work-26.webp", title: "京都焼肉 牛楽亭｜ハイライト", tag: "Highlight", fit: "contain" },
      { image: "images/work-27.webp", title: "和牛 豊 Bungo｜ハイライト（英語）", tag: "Highlight", fit: "contain",
        slides: ["images/work-27-2.webp", "images/work-27-3.webp", "images/work-27-4.webp", "images/work-27-5.webp", "images/work-27-6.webp", "images/work-27-7.webp", "images/work-27-8.webp", "images/work-27-9.webp"] },
      { image: "images/work-06.webp", title: "イージーステイ大宮｜施設紹介", tag: "Feed",
        slides: ["images/work-06-2.webp", "images/work-06-3.webp", "images/work-06-4.webp", "images/work-06-5.webp", "images/work-06-6.webp"] },
      { image: "images/work-18.webp", title: "イージーステイ｜カプセルホテル ハイライト", tag: "Highlight", fit: "contain",
        slides: ["images/work-18-2.webp", "images/work-18-3.webp"] },
      { image: "images/work-31.webp", title: "イージーステイ｜Instagramリール「安心安全で綺麗な」", tag: "Reel", fit: "contain",
        link: "https://www.instagram.com/reel/C9jp-ils144/", linkLabel: "Instagramでリールを見る" },
      { image: "images/work-07.webp", title: "なおがら展「雲蒸龍変」", tag: "Key Visual",
        slides: ["images/work-07-2.webp", "images/work-07-3.webp", "images/work-07-4.webp", "images/work-07-5.webp", "images/work-07-6.mp4"] },
      { image: "images/work-32.webp", title: "なおがら展｜地灯り作品「感謝」", tag: "Key Visual" },
      { image: "images/work-08.webp", title: "COCO OCEAN｜沖縄観光 DIVE", tag: "Feed",
        slides: ["images/work-08-2.webp", "images/work-08-3.webp", "images/work-08-4.webp", "images/work-08-5.webp", "images/work-08-6.webp", "images/work-08-7.webp", "images/work-08-8.webp"] },
      { image: "images/work-28.webp", title: "COCO OCEAN｜ハイライト（当日の流れ）", tag: "Highlight", fit: "contain",
        slides: ["images/work-28-2.webp"] },
      { image: "images/work-29.webp", title: "Green Grass｜ハイライト", tag: "Highlight", fit: "contain",
        slides: ["images/work-29-2.webp"] },
      { image: "images/work-09.webp", title: "ちどりひものセンター｜This month's GIFT", tag: "Feed",
        slides: ["images/work-09-2.webp", "images/work-09-3.webp", "images/work-09-4.webp"] },
      { image: "images/work-10.webp", title: "千鳥観光汽船｜沼津港遊覧クルーズ", tag: "Feed",
        slides: ["images/work-10-2.mp4", "images/work-10-3.mp4", "images/work-10-4.webp", "images/work-10-5.webp"] },
      { image: "images/work-11.webp", title: "ちどりひものセンター｜ここでしか買えないお土産たち", tag: "Feed",
        slides: ["images/work-11-2.mp4", "images/work-11-3.mp4", "images/work-11-4.webp", "images/work-11-5.webp", "images/work-11-6.webp", "images/work-11-7.webp"] },
      { image: "images/work-12.webp", title: "江戸前汽船｜屋形船クルーズ体験 ギフトチケット", tag: "Feed",
        slides: ["images/work-12-2.mp4", "images/work-12-3.mp4", "images/work-12-4.mp4", "images/work-12-5.mp4", "images/work-12-6.webp"] },
      // link：押すと外のページ（元の投稿など）を新しいタブで開く。linkLabel はボタンの文字
      { image: "images/work-30.webp", title: "江戸前汽船｜TikTok動画「今、レトロな屋形船が in 東京」", tag: "TikTok", fit: "contain",
        link: "https://www.tiktok.com/@yakatabune_edomaekisen/video/7334291885500009729", linkLabel: "TikTokで動画を見る" },
      { image: "images/work-13.webp", title: "うなぎいも｜うなぎいもってなぁに？", tag: "Graphic", fit: "contain",
        slides: ["images/work-13-2.webp"] },
      { image: "images/work-14.webp", title: "うなぎいも｜FC加盟店募集", tag: "Ad", fit: "contain",
        slides: ["images/work-14-2.webp", "images/work-14-3.webp"] },
      { image: "images/work-15.webp", title: "うなぎいも｜FC加盟店募集（加盟一号店の実績）", tag: "Ad", fit: "contain" },
      { image: "images/work-16.webp", title: "storeeel｜その魅力、スルーされてます。", tag: "Ad" },
      { image: "images/work-17.webp", title: "和気鵜飼谷温泉｜選べる3種の鍋プラン", tag: "Feed",
        slides: ["images/work-17-2.mp4", "images/work-17-3.mp4", "images/work-17-4.mp4", "images/work-17-5.webp"] },
      { image: "images/work-19.jpg", video: "images/work-19.mp4", sound: true, title: "恋じまい｜AI生成広告動画", tag: "Ad", fit: "contain" }
    ]
  },

  /* ---------- 強み ---------- */
  strength: {
    // 最初に見せる「強みは2つ」の一覧
    overviewLead: "",     // タイルの上に置く一文（空なら表示されません）
    // 大きな英字・日本語の見出し・一文・画像のタイル。image に写真を入れると差し替わります
    // （image が空の 02 は、積み重ねを表す図形をコードで描いています）
    overview: [
      { en: "Shape Ideas", name: "形にする力", text: "頭の中にあるイメージを、実際の形にする。", link: "#s1",
        image: "images/strength-01.jpg", pos: "60% 50%" },
      { en: "Stay Stoic", name: "ストイックさ", text: "できるようになるまで、やり切る。", link: "#s2",
        image: "images/strength-02.jpg", pos: "62% 50%" }
    ],

    // ---- 強み 01 ----
    // 見出しは1行ずつ書きます
    title: ["頭の中にある｜イメージを、", "実際の形にする力。"],   // 「｜」はスマホでだけ改行する場所の目印
    body: "クライアントの頭の中にある「こうしたい」を、SNS運用やクリエイティブとして形にします。ブランディングがまだ固まっていない段階でも、事業資料やお店の雰囲気から、相手が本当に求めているものを汲み取ります。",
    en: "Shape Ideas",
    // 左側に置く文章
    paragraphs: [
      "クライアントの頭の中にある「こうしたい」を、SNS運用やクリエイティブとして形にします。",
      "まず、何のためにつくるのか、目的を相手とそろえます。客単価や原価構造まで伺い、事業の実態とブランドのトーンをつかみます。",
      "次に、投稿への反応や競合、参考事例を整理し、「誰に、どの入口から届けるか」の仮説を立てます。",
      "そして、企画から撮影・編集・デザインまで自分の手でつくります。消費者の目線で伝わるかを確かめ、数字を見ながら磨き続けます。"
    ],
    // 右側の、つながった3つの円（左上・右・中央の大きな円の順）。text の「|」は改行する位置
    blobs: [
      { label: "STEP 01", title: "汲み取る", text: "事業の実態と、ブランドのトーンをつかむ。" },
      { label: "STEP 02", title: "仮説を立てる", text: "誰に、どの入口から届けるかを決める。" },
      { label: "STEP 03", title: "形にする", text: "企画・撮影・編集・デザインまで、自分の手でつくり、磨き続ける。" }
    ],
    stepsLabel: "形にするまでの3ステップ",
    steps: [
      { no: "01", title: "汲み取る", text: "客単価、繁忙期、原価構造、広告費のリターンまで伺い、事業の実態をつかむ。HPや事業資料から、ブランドのトーンも把握する。" },
      { no: "02", title: "仮説を立てる", text: "フォロワーの属性、投稿への反応、競合を分析し、「誰に、どの入口から届けるか」を決める。" },
      { no: "03", title: "形にする", text: "企画、撮影、編集、デザインまで自分の手でつくる。数字とフィードバックを見て、磨き続ける。" }
    ],

    // 形にするとき、意識していること（実例つき）
    mind: {
      // hidden: true のあいだ、このブロック（図と実例）はサイトに表示されません。false にすると戻ります
      hidden: true,
      // 図の上に置くラベルと見出し（空なら表示されません）
      label: "",
      title: [],
      // 意識していることを、順番に3つ。帯の図の中に入ります（短めに）
      points: [
        { label: "守る線を決める", text: "変えてはいけないトーンや立場を、最初に相手と言葉にして確認する。線が曖昧なままでは、どこまで踏み込んでいいか判断できないから。" },
        { label: "入口を探す", text: "その線の内側で、誰に、どの切り口なら届くかを考える。制約は、表現を絞り込む手がかりになる。" },
        { label: "ルールにする", text: "すり合わせた判断を、その場かぎりにせず表現のルールとして残す。次からは、ぶれずに速くつくれる。" }
      ],
      // 上の3つを実際にやった例
      example: "実例｜行政の案件（長崎県波佐見町・地産地消プロジェクト）",
      rows: [
        { label: "課題", text: "行政の案件は、発信できる内容の制約が民間よりも格段に厳しい。表現ひとつにも中立性と配慮が求められ、「SNSで刺さる訴求」と「行政としての慎重な表現」の両立に苦戦した。" },
        { label: "行動", text: "担当者の方と何度も細かくすり合わせ、修正を重ねながら、表現のルールを一緒に整理した。" },
        { label: "結果", text: "行政としての立場を守りながら、しっかり届くコンテンツをつくれるようになった。" }
      ]
    },

    // ---- 強み 02 ----
    second: {
      en: "Stay Stoic",
      title: ["目標達成まで努力を｜惜しまない、", "ストイックさ。"],
      // 見出しの下に、1文ずつ1行で並べる文章
      lines: [
        "任せてもらえる仕事には、「全部やります」と手を挙げてきました。",
        "最初は実力も経験も足りず、時間内に終わらないこともありました。",
        "それでも業務外の時間で学び、足りない部分をひとつずつ埋めてきました。",
        "いまはSNS運用に加え、営業からクリエイティブ制作まで一気通貫で担当。",
        "担当クライアントは、3社から10社へ。",
        "この粘り強さで、早期に戦力として貢献します。"
      ]
    }
  },

  /* ---------- 原点：絵 ---------- */
  origin: {
    title: "原点は、絵。",
    // 文の中の「｜」は「ここで改行してよい」という目印です（画面には出ません）
    paragraphs: [
      "昔から、頭の中で｜ふくらませたイメージを、｜自分なりの｜「かっこいい」｜「納得できる」形に｜するのが好きでした。",
      "浮かんだら｜2〜3時間で｜一気に描き上げる絵は、｜そのいちばん身近な方法でした。",
      "続けるうちに、｜「こうすればもっと良くなるのに」と｜考える癖が、｜自然と身についていきました。",
      "インターンで、｜自分のつくったものが｜クライアントの売上を動かし、｜直接感謝されたとき、｜絵を褒められる以上にうれしかった。",
      "だからいまは、｜この「形にする力」を、｜誰かの事業のために使っています。"
    ],
    // 絵のギャラリー。image が空のあいだは仮の枠が表示されます
    artworks: [
      { image: "images/artwork-01.jpg", title: "" },
      { image: "images/artwork-02.jpg", title: "" },
      { image: "images/artwork-03.jpg", title: "" },
      { image: "images/artwork-04.jpg", title: "" }
    ]
  },

  /* ---------- プロフィール ---------- */
  profile: {
    name: "牛山 門",
    nameEn: "",              // ローマ字表記（例: "Ushiyama ○○"）
    image: "images/profile-new.jpg?v=2", imagePos: "50% 40%",   // プロフィール写真（縦長 4:5 がきれいに収まります）
    affiliation: "",         // 大学・学部・学年
    lead: "神奈川大学 化学生命学部 応用化学科 3年",
    facts: [
      { label: "現在", text: "SNSマーケティングを軸に事業を展開するベンチャー企業で、1年以上の長期インターン。個人事業主としても活動。" },
      { label: "担当", text: "営業、ディレクション、クリエイティブ制作。" },
      { label: "経験", text: "担当クライアントは10社以上。行政から飲食・観光・宿泊まで、業界を問わず担当。飲食店では、月の売上を300万円から500万円へ拡大。" },
      { label: "きっかけ", text: "中高生の頃、兄の誘いで大学グルメアカウントの運営に参加し、SNSマーケティングを学びはじめる。" }
    ],
    note: "",
    links: [
      // { label: "Instagram", url: "https://..." },
      // { label: "Mail", url: "mailto:..." }
    ]
  }
};
