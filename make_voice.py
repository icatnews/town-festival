# 產生店主的固定台詞（不含任何人名）。已經有的會跳過。
import asyncio, os
import edge_tts

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voice")
VOICES = {  # 聲線, 語速, 音高
    "mai": ("zh-TW-HsiaoChenNeural", "+0%", "-12Hz"),
    "zhou": ("zh-TW-YunJheNeural", "-12%", "-10Hz"),
    "he": ("zh-TW-YunJheNeural", "-3%", "+6Hz"),
    "mi": ("zh-TW-HsiaoYuNeural", "-6%", "-24Hz"),
    "jing": ("zh-TW-HsiaoYuNeural", "-12%", "+4Hz"),
    "qin": ("zh-TW-HsiaoChenNeural", "+2%", "+14Hz"),
    "zhong": ("zh-TW-YunJheNeural", "-16%", "-18Hz"),
    "xin": ("zh-TW-YunJheNeural", "+6%", "+14Hz"),
    "ji": ("zh-TW-YunJheNeural", "+0%", "+26Hz"),
    "hai": ("zh-TW-YunJheNeural", "-8%", "-24Hz"),
    "li": ("zh-TW-HsiaoYuNeural", "-2%", "+20Hz"),
    "wa": ("zh-TW-HsiaoYuNeural", "+6%", "+4Hz"),
    "gua": ("zh-TW-HsiaoYuNeural", "+8%", "+40Hz"),
    "pi": ("zh-TW-HsiaoChenNeural", "+4%", "+22Hz"),
    "ping": ("zh-TW-HsiaoChenNeural", "-10%", "-20Hz"),
    "zhang": ("zh-TW-HsiaoChenNeural", "+8%", "-26Hz"),
    "bei": ("zh-TW-HsiaoYuNeural", "-4%", "+12Hz"),
    "chuan": ("zh-TW-HsiaoYuNeural", "-4%", "-34Hz"),
    "gui": ("zh-TW-HsiaoChenNeural", "-18%", "-30Hz"),
    "sha": ("zh-TW-HsiaoChenNeural", "+2%", "+6Hz"),
    "tian": ("zh-TW-HsiaoYuNeural", "+2%", "+26Hz"),
    "bu": ("zh-TW-HsiaoChenNeural", "-2%", "+18Hz"),
    "mian": ("zh-TW-HsiaoYuNeural", "-10%", "+30Hz"),
    "feng": ("zh-TW-HsiaoYuNeural", "+10%", "+10Hz"),
    "niu": ("zh-TW-HsiaoChenNeural", "-14%", "-34Hz"),
    "bot": ("zh-TW-HsiaoYuNeural", "-4%", "-40Hz"),
    "dou": ("zh-TW-HsiaoYuNeural", "+0%", "+16Hz"),
    "huo": ("zh-TW-HsiaoChenNeural", "+10%", "+12Hz"),
    "ali": ("zh-TW-HsiaoYuNeural", "+12%", "+50Hz"),
    "lian": ("zh-TW-HsiaoChenNeural", "-8%", "+8Hz"),
    "coco": ("zh-TW-HsiaoChenNeural", "+4%", "+8Hz"),
    "lulu": ("zh-TW-HsiaoYuNeural", "-6%", "+10Hz"),
    "momo": ("zh-TW-YunJheNeural", "+4%", "+40Hz"),
    "dada": ("zh-TW-HsiaoChenNeural", "-6%", "+18Hz"),
    "popo": ("zh-TW-HsiaoYuNeural", "+4%", "-22Hz"),
    "dandan": ("zh-TW-YunJheNeural", "-6%", "-22Hz"),
    "dodo": ("zh-TW-HsiaoChenNeural", "+4%", "+4Hz"),
    "feifei": ("zh-TW-HsiaoYuNeural", "-6%", "+34Hz"),
    "didi": ("zh-TW-YunJheNeural", "+4%", "+28Hz"),
    "paipai": ("zh-TW-HsiaoChenNeural", "-6%", "-14Hz"),
    "zhizhi": ("zh-TW-HsiaoYuNeural", "+4%", "+22Hz"),
    "quanquan": ("zh-TW-YunJheNeural", "-6%", "-16Hz"),
    "fenfen": ("zh-TW-HsiaoChenNeural", "+4%", "+8Hz"),
    "chongchong": ("zh-TW-HsiaoYuNeural", "-6%", "+10Hz"),
    "lunlun": ("zh-TW-YunJheNeural", "+4%", "+40Hz"),
    "bingbing": ("zh-TW-HsiaoChenNeural", "-6%", "+18Hz"),
    "nuannuan": ("zh-TW-HsiaoYuNeural", "+4%", "-22Hz"),
    "qiqi": ("zh-TW-YunJheNeural", "-6%", "-22Hz"),
    "lengleng": ("zh-TW-HsiaoChenNeural", "+4%", "+4Hz"),
    "gungun": ("zh-TW-HsiaoYuNeural", "-6%", "+34Hz"),
    "liangliang": ("zh-TW-YunJheNeural", "+4%", "+28Hz"),
    "momoo": ("zh-TW-HsiaoChenNeural", "-6%", "-14Hz"),
    "zhaozhao": ("zh-TW-HsiaoYuNeural", "+4%", "+22Hz"),
    "chuanchuan": ("zh-TW-YunJheNeural", "-6%", "-16Hz"),
    "shuoshuo": ("zh-TW-HsiaoChenNeural", "+4%", "+8Hz"),
    "fufu": ("zh-TW-HsiaoYuNeural", "-6%", "+10Hz"),
    "diandian": ("zh-TW-YunJheNeural", "+4%", "+40Hz"),
    "yingying": ("zh-TW-HsiaoChenNeural", "-6%", "+18Hz"),
    "xixi": ("zh-TW-HsiaoYuNeural", "+4%", "-22Hz"),
    "lianlian": ("zh-TW-YunJheNeural", "-6%", "-22Hz"),
    "en": ("en-US-JennyNeural", "-12%", "+0Hz"),
}
LINES = {
    "mai": {
        "coin_hi": "歡迎來到流星小舖！路上撿到的流星，可以在這裡換禮物！", "coin_ok": "換到了！快去看看吧！", "coin_no": "流星還不夠喔，再去旅行撿一些吧！",
        "home_snow": "歡迎來到冰雪王國！穿暖一點喔！", "go_sled": "雪橇出發！看到雪球，就跳過去！",
        "home_lantern": "歡迎來到燈籠夜市！好香、好熱鬧喔！", "go_skylamp": "天燈起飛！點一下，就會往上飄！",
        "home_isle": "歡迎來到科學島！一起來做實驗吧！", "go_bird": "大鳥要起飛囉！點一下，就會往上飛！",
        "home_park": "歡迎來到夢幻遊樂園！今天想玩哪一個？", "go_balloon": "上熱氣球囉！點一下，就會往上飄！",
        "home_dino": "歡迎來到恐龍谷！小心，不要踩到恐龍蛋！", "go_time": "時光機啟動！回到好久好久以前！",
        "home_factory": "歡迎來到機器人工廠！來教機器人做事吧！", "go_belt": "輸送帶開動！看到箱子，就跳過去！",
        "full_any": "票集滿了！可以出發囉！",
        "demo": "先看我玩一題！", "demo_go": "換你了！", "visit_hi": "來作客囉！走之前，留一張貼紙吧！", "note_ok": "貼好了！謝謝你來玩！", "yard_hi": "這是你的花園！種點花吧！", "own_hi": "你來當小老師！出題目考考大家！", "own_start": "小老師的題目來囉！", "own_go": "看清楚題目，選一個答案！", "own_got": "收到新的題本！快來挑戰吧！", "house_hi": "歡迎來到你的小屋！點一個家具，把它放進來！", "pt_hi": "派對大亂鬥！今天有幾個人要玩？", "pt_rule": "走到皇冠那一格，用十個金幣換！皇冠最多的人贏！", "pt_last": "最後兩回合！金幣變兩倍！", "pt_turn": "輪到你了！丟骰子！",
        "pt_home": "經過起點，金幣加五！", "pt_poor": "金幣還不夠，下次再來拿皇冠！", "pt_crown": "太棒了！換到一頂皇冠！", "pt_trap": "哎呀下雨了，掉了幾個金幣！", "pt_warp": "咻！傳送到別的格子！",
        "pt_quiz": "挑戰時間！答對就有金幣！", "pt_duel": "對決時間！選一個對手！", "pt_chest": "打開寶箱！會是什麼呢？", "pt_quick": "全家搶答！越快答對，分數越高！",
        "pt_clock": "時鐘會不見，在心裡數，時間到就按！", "pt_balloon": "氣球隨時會破，在破掉以前按下去！", "pt_all": "大家都好棒！金幣發下去囉！", "pt_end": "派對結束！來頒獎囉！", "pt_win": "恭喜冠軍！大家都玩得好棒！",
        "pq_sum": "等於多少？", "pq_count": "數數看，有幾個？", "pq_color": "這個字是用什麼顏色寫的？", "pq_look": "記住牠們！", "pq_gone": "誰不見了？", "pq_most": "哪一種最多？", "pq_next": "下一個是誰？", "pq_money": "一共多少元？", "pq_heavy": "誰最重？", "pq_light": "誰最輕？",
        "full_deep": "潛水艇票集滿了！可以出發囉！", "go_sub": "上潛水艇囉！準備下潛！", "go_up": "往上浮囉！", "home_deep2": "歡迎來到泡泡海底城！想挑戰大海怪，就點左下角！",
        "dive1": "一個人開船，一個人放泡泡！躲開水母，撿珍珠！", "dive2": "大鯨魚在唱歌！記住順序，一起唱回去！", "dv_again": "差一點點，再聽一次喔！", "dv_whale_ok": "鯨魚好開心，讓路給我們囉！",
        "dive3": "好黑喔！一個人開船，一個人照燈，找出五條發光的魚！", "dive4": "到了！泡泡海底城！",
        "d_kraken": "大海怪來了！這次不比賽，要一起打敗牠！", "kr_go": "大海怪把慶典的燈吃掉了！一起打敗牠！", "kr_grab": "被纏住了！隊友快來救！", "kr_grab1": "被纏住了！快點掙脫！", "kr_combo": "合體攻擊！",
        "kr_win": "打敗大海怪了！燈都亮回來了！你們是最棒的隊友！", "kr_lose": "差一點點！再合作一次，一定可以！",
        "home_farm": "歡迎來到彩虹農場！一起算算看，菜園有多大！", "home_space": "歡迎來到星星太空站！這裡的題目，大人也要想一想！",
        "go_train": "火車要開囉！牛牛擋路，就點牠一下！", "go_rocket": "火箭準備發射！三、二、一！", "full_sea2": "船票和火車票集滿了！可以出發囉！", "full_space": "火箭票集滿了！可以出發囉！",
        "award": "你們是慶典的大功臣！整個小鎮謝謝你們！",
        "stamp": "蓋一個章！", "full_sky": "機票集滿了！可以出發囉！",
        "go_boat": "上船囉！出發！", "go_plane": "上飛機囉！繫好安全帶，出發！", "home_sky2": "歡迎來到天空島！這裡是好玩的數學樂園！",
        "home_sea": "歡迎來到海邊小鎮！這裡有五間新的店！",
        "home": "歡迎來到小鎮！慶典快到了，快點一間店來幫忙！", "lit2": "哇！小鎮越來越熱鬧了！", "party": "五間店都亮起來了！慶典開始囉！",
        "hi": "Hi！我們一起加油！", "pick": "選你的玩偶和難度吧！", "d_boss2": "大魔王來了！一題換一種，敢不敢挑戰？", "d_bread": "記住客人點的早餐，照順序端給他！",
        "watch": "看清楚客人要吃什麼喔！", "go": "換你們端菜囉！快！", "reverse": "注意！這位客人要倒著拿喔！",
        "change": "這位客人很愛改主意，聽到最後喔！", "oh": "啊！我要換一個！",
        "ink": "墨汁攻擊！", "mix": "大洗牌！", "cat": "搗蛋貓來啦！",
        "dark2": "哎呀停電了！畫面會一閃一閃喔！", "gold2": "金色時間！分數三倍！", "final2": "最後一題！分數兩倍！",
        "good2": "好厲害！都答對了！", "one2": "有人答對囉！下一題！", "oops2": "哎呀，沒關係，下一題！",
        "done2": "辛苦了！今天表現真好！", "tie": "平手！兩個都好棒！", "win": "恭喜冠軍！要不要再比一次？", "climb_go": "先點亮六盞燈，爬到塔頂的人就贏！", "climb_win": "登頂成功！太厲害了！",
    },
    "zhou": {"d_fish": "魚游來游去，只能釣我指定的那一種！", "i_fish": "看好要釣哪一種魚喔。", "go_fish": "開始釣！手要快！", "s_fish": "哎呀，魚受到驚嚇，游得好快！"},
    "he": {"d_flower": "每一盆裡有一朵花不一樣，快把它找出來！", "i_flower": "找出不一樣的那一朵喔。", "go_flower": "開始找！", "s_flower": "颳大風了！花兒轉個不停！"},
    "mi": {"d_grocery": "幫米姨數東西、算價錢！", "i_grocery": "客人要結帳了，算仔細喔。", "go_grocery": "開始算！", "s_grocery": "大特價！每一樣都便宜一塊錢！"},
    "jing": {"d_book": "看出排列的規律，下一個是什麼？", "i_book": "安靜想一想，規律是什麼呢？", "go_book": "請作答。", "s_book": "這次不見的書，藏在中間喔。"},
    "qin": {"d_music": "聽清楚鈴鐺的順序，照樣敲回來！", "i_music": "豎起耳朵，聽好囉。", "go_music": "換你敲！", "s_music": "注意，這次彈得很快！"},
    "zhong": {"d_clock": "看時鐘，幫鐘爺爺算時間！", "i_clock": "看清楚長針和短針喔。", "go_clock": "開始看鐘！", "s_clock": "這次要往回算時間喔！"},
    "xin": {"d_post": "照著箭頭走，信要送到哪一間？", "i_post": "記住路線，從郵局出發。", "go_post": "出發送信！", "s_post": "箭頭反過來走喔！往右要走左邊！"},
    "ji": {"d_block": "上面的積木轉一轉，會變成下面哪一塊？", "i_block": "積木可以轉，不能翻面。找出轉過來的那一塊！", "go_block": "開始找！", "s_block": "這次要找鏡子裡的樣子喔！"},
    "hai": {"d_english": "幫船長認英文單字，貨物才不會搬錯！", "i_english": "看清楚，聽清楚。", "go_english": "開始搬貨！", "s_english": "這次看中文，選出英文！"},
    "li": {"d_gift": "朋友要來參加派對，幫小禮分點心、裝禮物！",
           "lab1": "點數字，看看分給幾個人會剛好分完！", "lab2": "點兩個數字，乘起來剛剛好，它們就是好朋友！", "lab3": "餅乾和糖果，兩種都要剛好分完喔！", "lab4": "朋友越多越好玩！最多可以裝幾袋呢？", "lab5": "這次沒有餅乾了，在心裡分分看！",
           "lab_ok": "剛好分完！", "lab_left": "哎呀，有多出來的，分不完！", "lab_more": "可以！可是還能再多喔！",
           "lab_r1": "你發現了！能剛好分完的數，就叫做因數！", "lab_r2": "因數都是一對一對的，這樣找就不會漏掉！", "lab_r3": "兩邊都分得完的數，就叫做公因數！", "lab_r4": "公因數裡面最大的那一個，就叫做最大公因數！", "lab_r5": "你好厲害！學校的題目，你也會了！"},
    "wa": {"d_tile": "選一種正方形磁磚，要剛好鋪滿地板！", "i_tile": "磁磚不能切，要剛好鋪滿喔。", "go_tile": "開始鋪！"},
    "gua": {"d_frog": "青蛙每次跳一樣遠，會跳到哪裡呢？", "i_frog": "看清楚青蛙一次跳幾格喔。", "go_frog": "開始跳！"},
    "pi": {"d_pizza": "切披薩、比大小，看誰最會分！", "i_pizza": "看清楚切成幾片喔。", "go_pizza": "開始切！"},
    "ping": {"d_scale": "天秤兩邊一樣重，猜猜是幾顆？", "i_scale": "兩邊要一樣重喔。", "go_scale": "開始秤！"},
    "zhang": {"d_octo": "好多鍋一起煮！冒綠光的那一刻，快點端走！", "i_octo": "每一鍋都要看好喔。", "go_octo": "開始煮！"},
    "bei": {"d_shell": "記住貝殼裡藏了誰，把一樣的找出來！", "i_shell": "先看一眼，記住位置喔。", "go_shell": "貝殼要關起來囉！"},
    "chuan": {"d_wreck": "看線索，猜出寶箱的密碼！", "i_wreck": "每一條線索都要符合喔。", "go_wreck": "開始解密！"},
    "gui": {"d_maze": "力氣有限，先想好路線，再帶海龜回家！", "i_maze2": "力氣有限，走錯就不夠用喔。", "look_maze": "先別動！用眼睛走一遍！"},
    "sha": {"d_shark": "珍珠被偷了！用線索找出小偷！", "i_shark": "不符合線索的，就不是小偷。", "go_shark": "開始調查！"},
    "tian": {"d_plot": "幫田田鋪草皮、剪一剪、拼一拼，算出菜園有多大！",
             "plot1": "猜猜看要幾塊草皮，馬上鋪給你看！", "plot2": "不用一格一格數，有更快的方法喔！", "plot3": "歪歪的菜園怎麼鋪呢？拿剪刀剪一刀！", "plot4": "一塊三角形不好算，再拿一塊一樣的來拼！", "plot5": "梯形也可以用一樣的方法喔！", "plot6": "這次沒有草皮了，用你學會的方法算算看！",
             "plot_ok": "答對了！", "plot_no": "再想想看！",
             "plot_r1": "鋪滿用了幾格，就叫做面積！", "plot_r2": "一排有幾格，再乘上有幾排，就是長乘以寬！", "plot_r3": "剪下來搬過去，就變成長方形了！所以是底乘以高！", "plot_r4": "兩塊三角形拼成一個平行四邊形，所以要除以二！", "plot_r5": "兩塊梯形拼起來，底就是上底加下底！", "plot_r6": "你好厲害！學校的面積題目，你也會了！"},
    "bu": {"d_patch": "這塊布有多大？數一數、切一切就知道！", "i_patch": "看清楚布的形狀喔。", "go_patch": "開始算！"},
    "mian": {"d_fence": "圍一圈是周長，裡面的大小是面積，別搞混喔！", "i_fence": "看清楚是問一圈，還是問裡面。", "go_fence": "開始圍！"},
    "feng": {"d_kite": "各種形狀的風箏，要用多少紙呢？", "i_kite": "找到底和高，就算得出來。", "go_kite": "開始做風箏！"},
    "niu": {"d_barn": "哪一塊田比較大？該用什麼單位？", "i_barn": "先想一想，大概有多大。", "go_barn": "開始量！"},
    "bot": {"d_code": "猜猜機器人的密碼，每猜一次都會給線索！", "i_code": "綠燈是位置也對，黃燈是有這個、但位置不對。", "go_code": "開始猜！"},
    "dou": {"d_sudoku": "每一排、每一行、每一個框，都不能有一樣的！", "i_sudoku": "橫的、直的、框框裡，都不能重複喔。", "go_sudoku": "開始填！"},
    "huo": {"d_fuel": "用每一張數字牌，湊出火箭要的燃料！", "i_fuel": "點數字、點符號、再點數字，每張牌都要用到。", "go_fuel": "開始加油！"},
    "ali": {"d_hanoi": "把行李搬到最右邊，大的不能壓在小的上面！", "i_hanoi": "一次搬一個，大的不能壓小的。", "go_hanoi": "開始搬！"},
    "lian": {"d_line": "一筆畫完星座，每條線只能走一次！", "i_line": "先想好從哪一顆星星開始喔。", "go_line": "開始連！"},
    "coco": {"d_coaster": "誰跑得最快？算算看速度！", "i_coaster": "想一想，一秒鐘跑多遠。", "go_coaster": "出發！"},
    "lulu": {"d_lucky": "猜猜看，轉盤最可能停在哪裡？", "i_lucky": "看清楚，每個顏色占了多大一塊。", "go_lucky": "開始猜！"},
    "momo": {"d_dress": "衣服和褲子，可以搭出幾種穿法？", "i_dress": "一件一件配配看，不要漏掉。", "go_dress": "開始搭配！"},
    "dada": {"d_chart": "看圖表，找出大家最愛玩什麼！", "i_chart": "先看清楚，一格代表幾個人。", "go_chart": "開始看圖！"},
    "popo": {"d_popcorn": "把爆米花分到每桶一樣多，這就是平均！", "i_popcorn": "搬一搬，分到一樣多。", "go_popcorn": "開始分！"},
    "dandan": {"d_eggs": "箱子裡裝了幾個？算算看體積！", "i_eggs": "一層一層數，藏在後面的也要算。", "go_eggs": "開始裝箱！"},
    "dodo": {"d_track": "看腳印找規律，下一個是誰？", "i_track": "看看腳印，是幾個一組呢？", "go_track": "開始追蹤！"},
    "feifei": {"d_fossil": "化石兩邊一樣，把另一半挖出來！", "i_fossil": "像照鏡子一樣，兩邊離線一樣遠。", "go_fossil": "開始挖！"},
    "didi": {"d_lift": "搭電梯往地底走，比零還小的數，就是負數！", "i_lift": "地面是零，往下就是負的喔。", "go_lift": "電梯出發！"},
    "paipai": {"d_ratio": "恐龍越多，要準備的葉子就越多！", "i_ratio": "先想一想，一隻要吃多少。", "go_ratio": "開始準備！"},
    "zhizhi": {"d_cmd": "排好指令，帶機器人去拿電池！", "i_cmd": "先想好每一步，再按開始。", "go_cmd": "開始排指令！"},
    "quanquan": {"d_loop": "一樣的事做很多次，叫機器人重複就好！", "i_loop": "看清楚，是哪幾個要重複。", "go_loop": "開始施魔法！"},
    "fenfen": {"d_sorter": "照著規則，把東西丟進對的箱子！", "i_sorter": "先看清楚規則，再開始分。", "go_sorter": "開始分類！"},
    "chongchong": {"d_bug": "有一行寫錯了，快把錯誤抓出來！", "i_bug": "一行一行檢查，不要急。", "go_bug": "開始抓蟲！"},
    "lunlun": {"d_gear": "一個齒輪轉了，最後一個會怎麼轉？", "i_gear": "碰在一起的齒輪，會往相反方向轉。", "go_gear": "開始轉！"},
    "bingbing": {"d_skate": "在小數的冰上，滑到對的位置！", "i_skate": "零到一中間，還有很多小數喔。", "go_skate": "出發滑冰！"},
    "nuannuan": {"d_cocoa": "打幾折要付多少？百分比是什麼？", "i_cocoa": "想成十份或一百份，就簡單了。", "go_cocoa": "開始算！"},
    "qiqi": {"d_flag": "看座標，把旗子插到對的地方！", "i_flag": "先看左右，再看上下。", "go_flag": "出發尋寶！"},
    "lengleng": {"d_thermo": "今天幾度？零下又是多冷？", "i_thermo": "看紅色的頂端，在哪一格。", "go_thermo": "開始量！"},
    "gungun": {"d_guess": "不用算得剛剛好，大約是多少？", "i_guess": "看看它，離哪一邊比較近。", "go_guess": "開始估！"},
    "liangliang": {"d_idiom": "成語少了一個字，把它補起來！", "i_idiom": "先看意思，再選對的字。", "go_idiom": "點亮燈籠！"},
    "momoo": {"d_radical": "看部首，就能猜出字的意思！", "i_radical": "看看字的旁邊，和什麼有關。", "go_radical": "開始找部首！"},
    "zhaozhao": {"d_typo": "招牌上有一個錯字，快把它找出來！", "i_typo": "一個字一個字，慢慢看。", "go_typo": "開始找！"},
    "chuanchuan": {"d_unit": "一隻、一本、一輛，選對說法才順口！", "i_unit": "放進去唸唸看，順不順。", "go_unit": "開始選！"},
    "shuoshuo": {"d_order": "把句子排好，變成一個通順的故事！", "i_order": "想一想，先發生什麼事。", "go_order": "開始排！"},
    "fufu": {"d_float": "丟進水裡，會浮起來還是沉下去？", "i_float": "比一樣多的水輕，就會浮起來。", "go_float": "開始實驗！"},
    "diandian": {"d_circuit": "接好電路，讓燈泡亮起來！", "i_circuit": "電要繞一圈，回到電池。", "go_circuit": "開始接電路！"},
    "yingying": {"d_shadow": "影子在哪裡？有多長？", "i_shadow": "影子，在光的另外一邊。", "go_shadow": "開始找影子！"},
    "xixi": {"d_magnet": "磁鐵會吸什麼？什麼時候會推開？", "i_magnet": "看清楚，靠近的是哪兩端。", "go_magnet": "開始吸！"},
    "lianlian": {"d_food": "誰吃誰？從植物開始排！", "i_food": "先找植物，再想誰會吃它。", "go_food": "開始排！"},
    "en": {"w_" + w: w for w in "cat dog fish bird apple banana milk egg cake sun moon star book ball car bus tree pig bee hat rabbit monkey elephant orange bread flower rainbow umbrella school window pencil guitar train airplane island turtle dolphin octopus library butterfly".split()},
}


async def main():
    os.makedirs(OUT, exist_ok=True)
    gate = asyncio.Semaphore(5)  # 一次做五句，比較快

    async def one(who, key, text):
        voice, rate, pitch = VOICES[who]
        path = os.path.join(OUT, key + ".mp3")
        if os.path.exists(path) and os.path.getsize(path) > 0:
            return 0
        async with gate:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(path)
                    if os.path.getsize(path) > 0:
                        return 1
                except Exception:
                    pass
                if os.path.exists(path):
                    os.remove(path)
                await asyncio.sleep(2)
        print("fail", who, key)
        return 0

    made = sum(await asyncio.gather(*(one(w, k, t) for w, v in LINES.items() for k, t in v.items())))
    wanted = {k + ".mp3" for v in LINES.values() for k in v}
    for f in os.listdir(OUT):
        if f not in wanted:
            os.remove(os.path.join(OUT, f))  # 不再用到的舊台詞
    print(made, "new,", len(wanted), "total")


asyncio.run(main())
