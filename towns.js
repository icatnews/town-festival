/* 新小鎮的資料（票、店、小屋、貼紙、家具名字）。各個程式檔都從這裡讀，要加小鎮只要加一筆 */
'use strict';
const NEWTOWNS = {
  park: {
    name: '夢幻遊樂園', short: '遊樂園', sign: '🎡 夢幻遊樂園', ticket: '氣球票', icon: '🎈', from: 'home', kind: 'balloon', color: '#ffd0e4',
    back: '🎈 搭熱氣球回家', welcome: '歡迎來到夢幻遊樂園！今天想玩哪一個？', go: '上熱氣球囉！點一下，就會往上飄！', hint: '👆 點一下往上飄，躲開小鳥，撿星星！',
    base: 0xffc9dc, land: 0xffd9e6, yardBase: 0xffdfea,
    house: ['🎪', '馬戲團小屋', 'circusW', 'candyF2'], yard: ['🎠', '遊樂花園', 'flagF', 'confetti'],
    sky: 'linear-gradient(#ffd6ea,#fff0c9)', skyOut: 'linear-gradient(#a6d8ff,#ffe3f1 45%,#ffd0de)',
    page: '🎡🎠🎢🍿🎪🎟️🤡🍭🧸🎆',
    shops: [['coaster', '🎢 可可雲霄飛車', 0xffe3d6, 0xe2574c, 'coco'], ['lucky', '🎯 露露幸運轉盤', 0xfff0cf, 0xf0903f, 'lulu'], ['dress', '👕 毛毛換裝間', 0xffe3ee, 0xf2709c, 'momo'], ['chart', '📊 達達票亭', 0xe2f3ff, 0x4aa8e0, 'dada'], ['popcorn', '🍿 波波爆米花', 0xfff6cf, 0xe0584a, 'popo']],
    items: `coaster cartToy 小飛車 s|loopArt 軌道掛畫 w|coasterBed 飛車床 f
      lucky dartBoard 飛鏢靶 w|wheelStand 幸運大轉盤 f|prizeShelf 獎品櫃 f
      dress hatStand 帽子架 f|wardrobeF 衣櫥 f|makeupTable 化妝台 f 1.01
      chart ticketBox 票箱 s|chartWall 長條圖掛畫 w|booth 小票亭 f
      popcorn popTub 爆米花桶 s|popRug 爆米花地毯 r|popCart 爆米花車 f`,
    garden: 'balloonBush 氣球花叢|cottonTree 棉花糖樹|rideHorse 旋轉木馬|teacup 咖啡杯座椅|ferris 小摩天輪',
  },
  dino: {
    name: '恐龍谷', short: '恐龍谷', sign: '🦕 恐龍谷', ticket: '時光票', icon: '🕰️', from: 'farm', kind: 'time', color: '#d3e8a4',
    back: '🕰️ 搭時光機回家', welcome: '歡迎來到恐龍谷！小心，不要踩到恐龍蛋！', go: '時光機啟動！回到好久好久以前！', hint: '👆 點一下往上飛，躲開翼龍，撿星星！',
    base: 0xd9c98a, land: 0xb5cf6a, yardBase: 0xa9c968,
    house: ['🦖', '恐龍洞穴', 'caveW', 'fernF'], yard: ['🌋', '恐龍花園', 'boneF', 'dinoGrass'],
    sky: 'linear-gradient(#ffe0a8,#e9c88d)', skyOut: 'linear-gradient(#ffc98a,#ffeeb8 45%,#b9d070)',
    page: '🦕🦖🥚🦴🌋🌴🐾🪨🐊🍃',
    shops: [['eggs', '🥚 蛋蛋裝箱場', 0xfff0cf, 0xf0b03f, 'dandan'], ['track', '🐾 多多腳印小徑', 0xe6f6cf, 0x6fae4a, 'dodo'], ['fossil', '🦴 菲菲化石坑', 0xf4dfc0, 0xb0713a, 'feifei'], ['lift', '🛗 迪迪地層電梯', 0xe4e0d6, 0x8a7f70, 'didi'], ['ratio', '🍃 排排恐龍餐廳', 0xffe6d0, 0xe2744c, 'paipai']],
    items: `eggs eggCup 恐龍蛋 s|eggChair 蛋殼椅 f|nestBed 恐龍窩床 f
      track footRug 大腳印地毯 r|dinoStool 小恐龍凳 f|trexStatue 暴龍玩偶 f
      fossil skull 化石頭骨 s|fossilWall 化石掛畫 w|digTable 挖掘桌 f .98
      lift minerLamp 礦工燈 s|layerArt 地層掛畫 w|liftCab 電梯箱 f
      ratio leafSalad 樹葉沙拉 s|leafRug 大葉子地毯 r|dinoTable 長頸龍餐桌 f 1.02`,
    garden: 'fernBush 蕨類叢|cycad 蘇鐵樹|eggNest 恐龍蛋窩|miniVolcano 小火山|longNeck 長頸龍溜滑梯',
  },
  factory: {
    name: '機器人工廠', short: '機器人工廠', sign: '🤖 機器人工廠', ticket: '輸送帶票', icon: '⚙️', from: 'space', kind: 'belt', color: '#cfe0ee',
    back: '⚙️ 搭輸送帶回家', welcome: '歡迎來到機器人工廠！來教機器人做事吧！', go: '輸送帶開動！看到箱子，就跳過去！', hint: '👆 看到箱子就點一下，跳過去！',
    base: 0xc4d0de, land: 0xd3dde9, yardBase: 0xcbd8e4,
    house: ['🤖', '機器人小屋', 'circuitW', 'metalF'], yard: ['⚙️', '齒輪花園', 'gearF', 'padF'],
    sky: 'linear-gradient(#cfe4f7,#ffe2c4)', skyOut: 'linear-gradient(#8fc4ee,#e3f2fb 45%,#c3d2df)',
    page: '🤖⚙️🔋🔩🕹️💡📦🔧🧲🐛',
    shops: [['cmd', '🕹️ 智智指令台', 0xe0ecff, 0x4a86d8, 'zhizhi'], ['loop', '🔁 圈圈重複魔法', 0xf1e6ff, 0x9a7ad6, 'quanquan'], ['sorter', '📦 芬芬分類機', 0xfff0cf, 0xe09a3f, 'fenfen'], ['bug', '🐛 蟲蟲除錯室', 0xe6f9dc, 0x5fae4f, 'chongchong'], ['gear', '⚙️ 輪輪齒輪房', 0xffe6dc, 0xe2703f, 'lunlun']],
    items: `cmd joystick 搖桿 s|arrowSign 箭頭燈牌 w|commandDesk 指令控制台 f 1.17
      loop spinTop 陀螺 s|loopRug 圈圈地毯 r|swirlLamp 旋轉燈 f
      sorter boxPile 紙箱堆 f|beltTable 輸送帶桌 f .95|clawMachine 夾娃娃機 f
      bug bugJar 蟲蟲罐 s|bugWall 電路板掛畫 w|bugBed 瓢蟲床 f
      gear gearClock 齒輪時鐘 w|gearTable 齒輪桌 f 1|robotDog 機器狗 f`,
    garden: 'boltFlower 螺絲花|bulbTree 燈泡樹|pipeFountain 水管噴泉|craneToy 小吊車|robotGuard 守門機器人',
  },
  snow: {
    name: '冰雪王國', short: '冰雪王國', sign: '❄️ 冰雪王國', ticket: '雪橇票', icon: '🛷', from: 'deep', kind: 'sled', color: '#cfeaff',
    back: '🛷 搭雪橇回家', welcome: '歡迎來到冰雪王國！穿暖一點喔！', go: '雪橇出發！看到雪球，就跳過去！', hint: '👆 看到雪球就點一下，跳過去！',
    base: 0xcfe6f7, land: 0xf4faff, yardBase: 0xeaf5fd,
    house: ['🏔️', '冰屋', 'iceW', 'iceF'], yard: ['⛄', '雪花花園', 'candyCaneF', 'snowG'],
    sky: 'linear-gradient(#cfe8fb,#f4f0ff)', skyOut: 'linear-gradient(#9fd0f5,#e6f4ff 45%,#ffffff)',
    page: '❄️⛄🛷⛸️🐧🧣🧤☕🏔️🦌',
    shops: [['skate', '⛸️ 冰冰小數溜冰場', 0xe0f2ff, 0x4aa8e0, 'bingbing'], ['cocoa', '☕ 暖暖熱可可', 0xffe9d6, 0xa9683f, 'nuannuan'], ['flag', '🚩 旗旗尋寶隊', 0xffe6e6, 0xe2574c, 'qiqi'], ['thermo', '🌡️ 冷冷溫度站', 0xe6ecff, 0x7f8fe0, 'lengleng'], ['guess', '☃️ 滾滾大雪球', 0xe4f7f2, 0x4fb8a4, 'gungun']],
    items: `skate skates 溜冰鞋 s|iceRink 小冰面地毯 r|iceChair 冰塊椅 f
      cocoa cocoaCup 熱可可 s|marshSofa 棉花糖沙發 f|fireplace 暖暖壁爐 f
      flag treasureBox 寶箱 s|treasureMap 藏寶圖掛畫 w|globe 地球儀 f
      thermo tempWall 溫度計掛飾 w|snowGlobe 雪花球 s|iceTable 冰晶桌 f .98
      guess ballLamp 雪球燈 s|snowRug 雪花地毯 r|penguinBed 企鵝床 f`,
    garden: 'iceFlower 冰晶花|snowTree 雪松樹|snowman 大雪人|sledToy 小雪橇|iceSlide 冰溜滑梯',
  },
  lantern: {
    name: '燈籠夜市', short: '燈籠夜市', sign: '🏮 燈籠夜市', ticket: '天燈票', icon: '🏮', from: 'park', kind: 'skylamp', color: '#ffd9a0',
    back: '🏮 搭天燈回家', welcome: '歡迎來到燈籠夜市！好香、好熱鬧喔！', go: '天燈起飛！點一下，就會往上飄！', hint: '👆 點一下往上飄，躲開小蝙蝠，撿星星！',
    base: 0x4a3f78, land: 0x8d7fc4, yardBase: 0x7f73b8,
    house: ['🏯', '燈籠小樓', 'cloudW', 'redF'], yard: ['🌕', '月光花園', 'lanternF', 'stoneG'],
    sky: 'linear-gradient(#4a3f86,#c77a9a)', skyOut: 'linear-gradient(#2c2a66,#6a4f9a 50%,#d98a8a)',
    page: '🏮🧧🍡🐉🎐🥁🌕🍢🎤🥟',
    shops: [['idiom', '🏮 亮亮成語燈籠', 0xffe0d0, 0xe0483e, 'liangliang'], ['radical', '🖌️ 墨墨部首攤', 0xf6ecd8, 0x5a4a6a, 'momoo'], ['typo', '🔍 找找錯字攤', 0xe2f0ff, 0x4a86d8, 'zhaozhao'], ['unit', '🍡 串串糖葫蘆', 0xffe3ee, 0xe0457a, 'chuanchuan'], ['order', '🎤 說說故事台', 0xf0e4ff, 0x9a6ad0, 'shuoshuo']],
    items: `idiom rabbitLamp 兔子燈籠 s|lampRow 燈籠掛飾 w|moonBed 月亮床 f
      radical inkSet 筆墨硯台 s|scrollArt 書法掛軸 w|inkDesk 書法桌 f .95
      typo signBoard 招牌掛飾 w|loupe 放大鏡立座 s|stoolRed 紅圓凳 f
      unit candyStick 糖葫蘆 s|foodCart 小吃攤車 f|bunRug 包子地毯 r
      order fanArt 大扇子掛飾 w|bigDrum 大鼓 f|storyTheater 布偶戲台 f`,
    garden: 'plumTree 梅花樹|bambooClump 竹子叢|stoneLamp 石燈籠|dragonDance 舞龍|moonGate 月亮門',
  },
  isle: {
    name: '科學島', short: '科學島', sign: '🌋 科學島', ticket: '大鳥票', icon: '🪶', from: 'dino', kind: 'bird', color: '#b8eee0',
    back: '🪶 騎大鳥回家', welcome: '歡迎來到科學島！一起來做實驗吧！', go: '大鳥要起飛囉！點一下，就會往上飛！', hint: '👆 點一下往上飛，躲開烏雲，撿星星！',
    base: 0x66c8e8, land: 0xffe6a8, yardBase: 0xb8e08a,
    house: ['🔬', '實驗小屋', 'labW', 'labF'], yard: ['🌺', '小島花園', 'shellF2', 'islandG'],
    sky: 'linear-gradient(#bfefff,#fff3c8)', skyOut: 'linear-gradient(#7fd4f5,#e0f8ff 45%,#ffe9b0)',
    page: '🌋🔬🧪🧲💡🛟🦜🌺🥥🦀',
    shops: [['float', '🛟 浮浮實驗池', 0xdff4ff, 0x3f9fdc, 'fufu'], ['circuit', '💡 電電燈泡屋', 0xfff6cf, 0xf0a83a, 'diandian'], ['shadow', '🌓 影影影子屋', 0xe9e2f8, 0x6a5a9a, 'yingying'], ['magnet', '🧲 吸吸磁鐵站', 0xffe2e0, 0xe0483e, 'xixi'], ['food', '🦊 鏈鏈食物鏈', 0xe6f6d4, 0x6fae4a, 'lianlian']],
    items: `float duckRing 小鴨泳圈 s|waterTank 水族實驗箱 f|waveRug 波浪地毯 r
      circuit bulbLamp 大燈泡燈 s|circuitArt 電路掛畫 w|switchTable 電池桌 f .98
      shadow sundial 日晷 s|shadowArt 剪影掛畫 w|shadeBed 日月床 f
      magnet compass 指南針 s|magnetSofa 磁鐵沙發 f|magnetRug 南北極地毯 r
      food foxDoll 狐狸玩偶 s|chainArt 食物鏈掛畫 w|microscope 大顯微鏡 f`,
    garden: 'hibiscus 扶桑花叢|coconut 椰子樹|parrotPerch 鸚鵡站架|volcanoFount 火山噴泉|telescopeDeck 觀測台',
  },
};
const NEWSKILLS = {
  skate: ['小數', '一格切成十份，小數點要對齊'], cocoa: ['百分比和打折', '分成十份或一百份來想'], flag: ['座標', '先看左右，再看上下'], thermo: ['溫度和負數', '零下就是比零還小'], guess: ['估算', '看離哪個整數比較近'],
  idiom: ['成語', '先懂意思，再記住字'], radical: ['部首', '看部首，猜出字的意思'], typo: ['分辨錯字', '想每個詞的意思，找出寫錯的字'], unit: ['量詞和連接詞', '放進句子唸唸看，順不順'], order: ['句子和順序', '先發生什麼，再發生什麼'],
  float: ['浮力和密度', '和一樣多的水比輕重'], circuit: ['電路', '電要繞一圈，回到電池'], shadow: ['光和影子', '影子在光的對面，太陽越低越長'], magnet: ['磁力和方向', '不同極相吸，同極推開'], food: ['食物鏈', '從植物開始，想誰吃誰'],
  lucky: ['機率', '看占了多大一塊，猜猜最可能發生什麼'], dress: ['有幾種搭配', '照順序配，不漏掉也不重複'], chart: ['看圖表', '先看一格代表多少，再讀出數字'], popcorn: ['平均', '動手搬一搬，分到大家一樣多'], coaster: ['速度', '一秒跑多遠，算出多遠、多久'],
  track: ['找規律', '幾個一組、每次怎麼變'], fossil: ['對稱', '像照鏡子，離線一樣遠'], lift: ['負數', '比零還小的數，往下走就看得懂'], ratio: ['倍數和比例', '先想一份是多少，再放大'], eggs: ['體積', '一層一層數，變成長乘寬乘高'],
  cmd: ['順序和規劃', '先想好每一步，錯了就從那步改'], loop: ['重複（迴圈）', '找出一直重複的那一組'], sorter: ['條件判斷', '如果、而且、或、不是、否則'], bug: ['檢查和除錯', '一步一步檢查，找出最早錯的地方'], gear: ['因果和倍數', '一個動了，下一個會怎麼動'],
};
