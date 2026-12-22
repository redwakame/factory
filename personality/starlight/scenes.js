const edition = 'N03';
const questions = [
  ["EI","第一晚值班","First shift","你和搭檔第一次一起值夜班。怎麼想出今晚的歡迎詞？","先說半句，讓搭檔接下去。","各自想好一句，再交換。","It’s your first night on duty together. How do you come up with a greeting?","Start a line and let my partner finish it.","Write one each, then swap."],
  ["NS","星星收據","Starry receipt","機器吐出一張只有星星的收據。你先記下什麼？","這些星星會不會是一張藏寶圖？","星星的數量、間距和排列。","The register prints a receipt covered in stars. What do you jot down first?","Could these stars be a treasure map?","The number, spacing and order of the stars."],
  ["FT","今晚的徽章","Team badge","月亮和流星，哪枚當今晚的隊徽？你跟搭檔各有偏好。","選對其中一人有特別意義的那枚。","選遠看也最容易辨認的那枚。","Moon or comet? You each like a different badge. How do you choose one for the team?","Choose the one with a personal story behind it.","Choose the one that’s easiest to spot from afar."],
  ["JP","滿滿一車","Stock run","一整車貨要上架，今晚時間很夠。你想怎麼開始？","先排好各走道的補貨順序。","從最近的一箱開始，邊走邊選下一箱。","You’ve got a cart full of stock and plenty of time. How do you begin?","Plan the order I’ll visit the aisles.","Start with the nearest box and choose as I go."],
  ["IE","共用耳機","One playlist","兩人要挑首開店曲。哪種選歌方式更適合你？","先各自聽完候選歌，再說最喜歡哪首。","一起聽，每首播到一半就能交換想法。","How would you pick a song to open the store?","Listen separately, then share our favorites.","Listen together and trade reactions as we go."],
  ["SN","瓶中星球","Bottled planets","汽水瓶裡有顆小行星。商品小卡第一句你選哪句？","「輕輕一轉，藍色氣泡從瓶底升起。」","「擰開瓶蓋，放一顆星球去旅行。」","A tiny planet floats in the soda. Which line belongs on its display card?","“Give it a twist and blue bubbles rise from the bottom.”","“Pop the cap and send a planet on a journey.”"],
  ["TF","最後一把傘","One umbrella","兩位同時到的客人都想借最後一把傘。你提議怎麼分？","請兩人抽籤，機會一樣。","先問誰還有更長的路要走。","Two customers arrive together for the last loan umbrella. How do you decide?","Draw lots so they have the same chance.","Ask who still has farther to walk."],
  ["PJ","星星麵包","Star loaves","麵包要分三批烤。你會怎麼安排口味？","先烤一批，看看大家的反應再挑後兩批。","先排好三種口味，讓客人知道幾點出爐。","You’re baking three batches of bread. How do you pick the flavors?","Choose the next two after seeing how the first sells.","Set all three now so customers know what’s coming."],
  ["EI","深夜電台","Midnight radio","店裡要播一段顧客故事。你想負責哪個位置？","當主持人，順著每位客人的話往下聊。","當剪輯師，把收到的錄音串成故事。","The store is featuring customer stories on air. Which role would you take?","Host the show and follow up on what people say.","Edit the recordings into a story."],
  ["NS","發光腳印","Glowing tracks","貨架下有一串發光腳印。你想先在小冊子裡畫什麼？","一隻可能留下這些腳印的小動物。","一張標出每個腳印位置的平面圖。","Glowing tracks appear under the shelf. What do you sketch first?","A creature that might have made them.","A floor plan showing each print."],
  ["JP","包裝桌","Gift wrap","六盒禮物都要紮緞帶。你想怎麼配色？","先把六條緞帶配好，再一口氣綁完。","每綁完一盒，再決定下一盒用哪個顏色。","Six gifts need ribbons. How do you pair the colors?","Match all six ribbons to the boxes before tying any.","Pick the next color as I finish each box."],
  ["FT","小老鼠的禮物","A tiny gift","兩款禮盒都放得下小老鼠的禮物，你推薦哪一款？","盒子有點歪，卻是收禮人親手畫的圖案。","盒型方正，最適合反覆拿來收納。","Two boxes fit a mouse’s gift. Which would you recommend?","The slightly lopsided one with the recipient’s own artwork.","The sturdy square one that’s easy to reuse for storage."],
  ["PJ","冰櫃極光","Freezer lights","冰櫃上方的極光能變換圖案。今晚要怎麼播？","留一個按鈕，客人隨時能換圖案。","排成整晚的節目表，大家能準時來看。","An aurora above the freezer can change patterns. How should it run?","Let visitors change the pattern with a button.","Schedule the show so people can catch their favorites."],
  ["FT","冰箱畫展","Fridge gallery","每週推薦一張畫。兩位作者都同意展出，你想推薦哪張？","第一次鼓起勇氣投稿的客人的作品。","最能呼應本週展覽主題的作品。","Both artists agreed to exhibit. Which drawing gets this week’s spotlight?","The one by a guest who finally dared to submit a drawing.","The one that best fits the theme of the week."],
  ["IE","比手畫腳","Charades","客人邀你一起玩猜動作。每輪都要讓對方猜出來，你會選哪個位置？","在幕後安排一串道具當線索。","到大家面前演，跟著現場反應換動作。","The guests invite you to play charades. Which part sounds more like you?","Arrange a series of clue props behind the scenes.","Act it out and adapt to the crowd’s reactions."],
  ["SN","失物招領","Lost and found","失物箱裡有圍巾、鑰匙和一隻手套。要留給下一班什麼筆記？","三樣東西各自的特徵和拾獲位置。","三樣東西可能來自同一趟旅行的理由。","A scarf, key and mitten turn up. What note would you leave for the next shift?","A description of each item and where it was found.","Why the three items might come from a single trip."],
  ["EI","紅色行李箱","Red suitcase","展示用的小紅箱需要一個故事。你想怎麼找靈感？","跟搭檔輪流問怪問題，看看聊出什麼。","先自己列幾個可能的身世，再分享一個。","A little red suitcase on display needs a backstory. What gets your ideas flowing?","Take turns asking each other odd questions.","Think up a few histories alone and share one."],
  ["TF","窗邊沙發","Window seat","兩組客人都想等窗邊沙發空出來。下一輪你先讓誰坐？","先登記的那一組。","唯一能趁這幾分鐘聚在一起的那一組。","Two groups want the window sofa. Who should have the next turn?","The group that signed up first.","The group with only a few minutes together."],
  ["JP","雲端送貨","Cloud delivery","說好要拍花開，送貨雲卻提早抵達。兩場奇景同時發生，只能拍一場。","照原訂計畫，拍下花開的瞬間。","臨時把鏡頭轉向送貨雲。","You planned to film a flower opening. A delivery cloud arrives early. You can film just one event.","Stick with the flower as planned.","Swing the camera toward the unexpected cloud."],
  ["NS","盒子裡的店","Store in a box","包裹裡有座迷你便利店。你最想先解開哪個謎？","模型裡會不會也有一個更小的包裹？","哪幾樣商品的位置跟實際店裡不一樣？","The parcel holds a model of this store. Which mystery grabs you first?","Is there an even smaller parcel inside the model?","Which items are in different places from the real store?"],
  ["IE","休息十分鐘","Ten minutes off","剛招呼完一大群客人。兩人都很自在，你想怎麼過這段空檔？","各自安靜一下，晚點再聊。","趁記憶還新鮮，交換剛才的趣事。","The rush is over. Both of you are comfortable either way. How do you spend the break?","Take some quiet time apart and catch up later.","Swap funny stories while they’re fresh."],
  ["TF","合作蛋糕","Shared credit","兩位烘焙師一起做出新品，想決定署名順序。你會先問什麼？","以前同樣的分工，店裡怎麼排？","排在前面對你們各自有什麼意義？","Two bakers want to decide whose name goes first on their shared creation. What do you ask first?","What have we done for similar collaborations?","What would being listed first mean to each of you?"],
  ["PJ","燈光實驗","Light lab","有三次機會試店裡的新燈光。你怎麼用？","先試一組，再依效果決定後兩組。","先排好三組，再放在一起比較。","You have three lighting tests. How do you use them?","Try one and let it guide the other two.","Choose three up front and compare them."],
  ["SN","紙袋上的天空","Paper skies","你要替購物袋選主色，先看哪份資料？","從店內照片整理出的色票。","關於「深夜有人等你」的故事筆記。","You need a color for the shopping bags. What do you look at first?","Swatches sampled from photos of the store.","Story notes on someone waiting up for you."],
  ["NS","罐頭發芽了","A sprouting can","罐頭裡長出發光小芽。你想留哪個問題給明天的店員？","這會不會是天空掉下來的種子？","放在哪一層的罐頭最常發芽？","A glowing sprout grows out of a can. Which question goes to the next shift?","Could the seed have fallen from the sky?","Which shelf has the most sprouting cans?"],
  ["FT","最後一班車","Last delivery","兩件包裹都能準時到，今晚先送哪件？","給第一次離家、正在等消息的人的那件。","按照平常的順序，先送最早寄出的那件。","Both parcels will arrive on time. Which goes tonight?","The one for someone on their first night away from home.","The one that came in first, as usual."],
  ["JP","包裹迷宮","Parcel maze","四位快遞員要分一堆包裹，兩種方式都能送完。你比較喜歡哪種？","先各自認領一區，再開始挑包裹。","先拿熟悉的地址，剩下的看情況交換。","Four couriers, a pile of parcels. Both methods work. Which do you prefer?","Assign districts before picking up parcels.","Take familiar addresses first and trade the rest as needed."],
  ["EI","新夥伴報到","New faces","要讓剛到的新夥伴互相認識，兩個任務你比較想接哪一個？","主持一輪快問快答，讓大家互相接話。","把每個人的小故事編成一套介紹卡。","Which way would you help the new crew get to know each other?","Host a quick round of questions and get the group talking.","Turn everyone’s stories into a set of introduction cards."],
  ["SN","熱可可機","Cocoa machine","新人要學怎麼操作熱可可機，你從哪裡教起？","照順序示範按哪幾顆按鈕。","先說明三個按鈕各自控制什麼。","How do you introduce a new teammate to the cocoa machine?","Demonstrate which buttons to press in order.","Explain what each of the three buttons controls."],
  ["PJ","窗邊有光","Morning light","下一次休息要去閱讀角還是窗邊？兩邊都還有位子。","等休息時間到了，再看當時想去哪裡。","現在就選一個，約好在那裡碰面。","Reading nook or window seat? There’s room at both. When do you choose?","Wait until the break and see what feels right.","Pick a spot now and agree to meet there."],
  ["TF","多出的一班","Extra shift","一位同事請假，大家都能幫忙。你先考量什麼？","讓大家這個月的代班時數接近。","讓每個人都能保留最在意的私人安排。","Everyone can cover an absent teammate. What comes first?","Keep everyone’s extra hours even this month.","Protect the personal plans that matter most to each person."],
  ["IE","置物櫃裡的紙條","A note in your locker","搭檔寫著「真希望今晚再長一點」。你會怎麼回應？","寫張短箋，讓對方可以帶回家。","趁兩人還在，坐下來聊聊捨不得的事。","Your partner writes, “I wish tonight were longer.” How would you respond?","Write a note they can take home.","Sit down together and talk about what we’ll miss."],
  ["NS","掉下來的星星","A fallen star","招牌上的星星落在手心，光變淡了。你想先問什麼？","如果星星也要下班，會回到哪裡？","從什麼時候開始，光就慢慢變淡了？","The star from the sign lands in your hands and dims. What do you wonder first?","If stars clock out too, where do they go?","When exactly did the light start to fade?"],
  ["EI","留給早班的話","Morning message","你們要錄一段話給早班。怎麼錄最順？","輪流問對方一個問題，錄下對話。","各自錄完一段完整的話，再接在一起。","How would you record a message for the morning crew?","Interview each other and record the conversation.","Record our own parts separately and join them."],
  ["FT","一張謝卡","One thank-you card","只能寄一張特別謝卡，你最想寄給誰？","讓每位新夥伴都覺得自己有用武之地的人。","補上缺少的貨品，讓每筆訂單都能出貨的人。","Who gets the one special thank-you card?","The person who made every newcomer feel they had a part to play.","The person who found the missing stock so every order went out."],
  ["JP","星星鑰匙圈","Star key rings","天亮了。你和搭檔各拿著一枚星星鑰匙圈，下次怎麼碰面？","約好日期和時間，在同一扇門前集合。","先交換聯絡方式，有空時再一起決定。","Dawn arrives. You each have a star key ring. How do you plan to meet again?","Set a date and time to meet at the same door.","Swap contact details and decide together when we’re free."],
  ["","最後一枚代幣","One coin left","夾娃娃機只剩一次機會，誰來控制夾子？","一個人操作到底，另一個人幫忙看位置。","一人控制左右，另一個人控制前後。","One last try at the claw machine. Who steers?","One steers while the other calls out directions.","One handles left and right, the other forward and back."],
  ["","神祕聖代","Mystery sundae","今晚的點心券怎麼用？","各拿一支熟悉的冰淇淋。","合換一杯口味未知的巨型聖代。","How should the pair spend the dessert vouchers?","Get a favorite ice cream each.","Share one giant sundae with a mystery flavor."],
  ["","四連拍","Four frames","拍貼機倒數了，四張照片怎麼拍？","每一張都擺一樣的招牌動作，挑最成功的。","每一張都換動作，失手也留下來。","The photo booth is counting down. Four shots. What’s the plan?","Repeat a signature pose and keep the best take.","Try a different pose each time and keep the bloopers."],
  ["","快遞雙人組","Delivery duo","兩件貨要送到同一條街，兩種方式都來得及。","分頭走，比較快回來。","一起走，路上還能再聊一下。","Two deliveries on the same street. Either way is on time.","Split up and finish sooner.","Go together for more time to talk."],
  ["","兩束花","Two bouquets","要給兩位幫忙的朋友包花，兩個人都喜歡這些花。","做一對一模一樣的花束，讓人一看就知道是一組。","各自設計一束，打開才看彼此挑了什麼。","Two friends love these flowers. How do we thank them?","Make matching bouquets so they look like a pair.","Design one each and save the reveal for the end."],
  ["","星星貼圖","Star stickers","貼圖機只剩三次機會，怎麼用？","先做一款，再改兩次。","一次做三款，直接挑一款。","Three sticker credits left. How do we spend them?","Make one design and refine it twice.","Make three different designs and pick one as it is."],
  ["","小雞鬧鐘","Chick alarm","今晚有四個任務。希望小雞怎麼提醒你們？","每次提前五分鐘和一分鐘各叫一次，留多一點準備時間。","每次只提前一分鐘叫，少受打擾。","Four tasks tonight. How should the chick remind us?","At five minutes and one minute before each, for more prep time.","Only one minute before each, for fewer interruptions."],
  ["","下次開店的歌","Our opening tune","音樂盒只能存一段。下次開店要留哪一半？","留下人類的歌詞，AI 下次譜新曲。","留下 AI 的旋律，人類下次填新詞。","One slot in the music box. What should we keep for the next opening?","Save the human’s lyrics. The AI can write new music.","Save the AI’s tune. The human can write new words."]
];
const roles = {
  "ISTJ": {
    "zh": [
      "效期守門員",
      "午夜十二點整，準時把昨天的月光下架。",
      "給它檢查清單和一份樣稿，請它逐項標出不符之處。"
    ],
    "en": [
      "Expiry Inspector",
      "Takes yesterday’s moonlight off the shelves at the stroke of midnight.",
      "Give it a checklist and a draft. Ask it to flag each mismatch."
    ]
  },
  "ISFJ": {
    "zh": [
      "暖心收銀員",
      "只說過一次手冷，從此連找零的星星都是暖的。",
      "告訴它接班人的習慣，請它把交接筆記整理成對方順手的格式。"
    ],
    "en": [
      "Cozy Cashier",
      "Mention cold hands once and even the stars in your change come back warm.",
      "Share a teammate’s preferences and ask it to format handoff notes to suit them."
    ]
  },
  "INFJ": {
    "zh": [
      "失夢招領員",
      "光憑一句「有海的味道」，就找回你弄丟的那年夏天。",
      "貼上對話，請它推測對方在意什麼，再擬一句話向對方確認。"
    ],
    "en": [
      "Lost Dream Detective",
      "All it takes is “It smelled like the sea” to find the summer you lost.",
      "Share a conversation. Ask what might matter to the other person and how to check."
    ]
  },
  "INTJ": {
    "zh": [
      "星軌補貨師",
      "算準流星雨的落點，讓星星直接掉進空貨架。",
      "給它目標、期限和限制，請它從截止日往回排出每週進度。"
    ],
    "en": [
      "Orbit Planner",
      "Plots the meteor shower so falling stars land right on the empty shelves.",
      "Give it a goal and constraints. Ask it to plan each week backward from your deadline."
    ]
  },
  "ISTP": {
    "zh": [
      "奇物維修師",
      "飲料機又卡住了？一根吸管就把月亮撈了出來。",
      "說明哪一步出錯、試過哪些方法，請它給你一個簡單的測試。"
    ],
    "en": [
      "Gadget Medic",
      "Soda fountain jammed again? Fishes out the moon with a single straw.",
      "Describe what went wrong and what you’ve tried. Ask for one quick test."
    ]
  },
  "ISFP": {
    "zh": [
      "雲朵拉花師",
      "把烏雲打成奶泡，喝一口就多了一撇彩虹鬍子。",
      "給它兩個你喜歡的例子，請它用同樣的調性寫三句標語。"
    ],
    "en": [
      "Cloud Barista",
      "Whips storm clouds into foam. One sip and you’ve got a rainbow mustache.",
      "Show it two examples you love and ask for three taglines with the same feel."
    ]
  },
  "INFP": {
    "zh": [
      "心願包裝師",
      "把說不出口的「對不起」包成糖，糖紙上還留了回信的位置。",
      "告訴它你希望對方讀完有什麼感受，請它用你的口吻寫張字條。"
    ],
    "en": [
      "Wish Wrapper",
      "Wraps unspoken apologies like candy, leaving room on the wrapper for a reply.",
      "Say how you want the reader to feel. Ask it to write a note in your voice."
    ]
  },
  "INTP": {
    "zh": [
      "優惠規則研究員",
      "整晚都在研究，分身來買分身糖，能不能用新客優惠？",
      "給它一個假設，請它找出反例，再試著修正假設。"
    ],
    "en": [
      "Fine Print Scholar",
      "Spends all night pondering whether a clone buying cloning gum gets the new customer discount.",
      "Give it a hypothesis. Ask for a counterexample and a revised hypothesis."
    ]
  },
  "ESTP": {
    "zh": [
      "瞬移快遞員",
      "電梯壞了就抄冷凍櫃的捷徑，冰棒比你還早到家。",
      "列出手邊的資源，請它設計一個十分鐘內就能試的做法。"
    ],
    "en": [
      "Portal Courier",
      "Elevator broken? One shortcut through the freezer and your ice pop beats you home.",
      "List what you have on hand. Ask for an idea you can test in ten minutes."
    ]
  },
  "ESFP": {
    "zh": [
      "午夜電台主持人",
      "把結帳的嗶嗶聲混成舞曲，連排隊的影子都跟著扭。",
      "描述現場的聽眾，請它寫一段能讓大家接話的開場白。"
    ],
    "en": [
      "Midnight DJ",
      "Remixes checkout beeps into a dance track. Even the shadows in line start grooving.",
      "Describe your audience and ask for an opener that gets them talking."
    ]
  },
  "ENFP": {
    "zh": [
      "驚喜袋設計師",
      "每袋早餐都藏了一張邀請函，約你天亮去銀河野餐。",
      "丟給它兩個不相干的詞，請它想出五種把兩者串起來的點子。"
    ],
    "en": [
      "Surprise Bag Designer",
      "Tucks an invitation into every breakfast bag for a picnic on the Milky Way at dawn.",
      "Give it two unrelated words and ask for five ideas that connect them."
    ]
  },
  "ENTP": {
    "zh": [
      "點子推銷員",
      "把破洞的傘架在燈泡上，當晚就賣光了「星空投影機」。",
      "說明你卡在哪裡，請它翻轉一個假設，再提三個新做法。"
    ],
    "en": [
      "Inventive Sales Clerk",
      "Puts a leaky umbrella over a lamp and sells out of “home planetariums” by dawn.",
      "Show it where you’re stuck. Ask it to flip one assumption and pitch three alternatives."
    ]
  },
  "ESTJ": {
    "zh": [
      "夜班值班長",
      "休息時間排得剛剛好，連門口的月亮都能下來吃宵夜。",
      "給它待辦清單和團隊分工，請它為每件事安排負責人和期限。"
    ],
    "en": [
      "Night Shift Captain",
      "Plans breaks so well even the moon out front gets to pop in for a snack.",
      "Share the task list and team roles. Ask it to assign each task an owner and a deadline."
    ]
  },
  "ESFJ": {
    "zh": [
      "宵夜區招待員",
      "每逢滿月就多擺一張椅子，讓狼人的尾巴也有位子坐。",
      "給它活動流程，請它從第一次參加的人的角度補上貼心提醒。"
    ],
    "en": [
      "Midnight Snack Host",
      "On full moons, sets out an extra chair for the werewolf’s tail.",
      "Share the event schedule and ask it to add tips for first-time guests."
    ]
  },
  "ENFJ": {
    "zh": [
      "新星訓練員",
      "陪害羞的小星星練習發光，直到它敢點亮整間店。",
      "告訴它你想練什麼，請它一次出一題，每次答完都給你回饋。"
    ],
    "en": [
      "Rookie Coach",
      "Practices glowing with a shy little star until it’s ready to light up the whole store.",
      "Name a skill. Ask for one practice question at a time, with feedback after each answer."
    ]
  },
  "ENTJ": {
    "zh": [
      "星際展店長",
      "大家還在欣賞天邊的新星，第二家分店已經在上頭亮燈了。",
      "給它三個方案和預算，請它選一個，說清楚得放棄什麼。"
    ],
    "en": [
      "Galactic Expansion Chief",
      "While everyone’s admiring the new star, the second store is already open on it.",
      "Give it three options and a budget. Ask it to pick one and explain the trade-offs."
    ]
  }
};
const stars = {
  "ISTJ": [
    "ENHYPEN · SUNOO",
    "本人談過這次結果，也說不像自己。",
    "He discussed this result and said it didn’t feel like him.",
    "https://magazine.weverse.io/article/view/1280?lang=en"
  ],
  "ISFJ": [
    "Stray Kids · I.N",
    "節目重測，媒體整理。",
    "Retest covered in a press recap.",
    "https://www.koreaboo.com/lists/stray-kids-latest-mbti-results/"
  ],
  "INFJ": [
    "BTS · j-hope",
    "《MBTI Lab》節目報導。",
    "Reported in coverage of MBTI Lab.",
    "https://www.billboard.com/music/music-news/bts-personality-tests-video-1235068155/"
  ],
  "INTJ": [
    "ITZY · RYUJIN",
    "本人重測結果，媒體轉述。",
    "Her retest, as reported in the press.",
    "https://www.koreaboo.com/stories/itzy-lia-ryujin-mbti-comfort-opposite/"
  ],
  "ISTP": [
    "BTS · SUGA",
    "《MBTI Lab》節目報導。",
    "Reported in coverage of MBTI Lab.",
    "https://www.billboard.com/music/music-news/bts-personality-tests-video-1235068155/"
  ],
  "ISFP": [
    "TXT · SOOBIN",
    "雜誌回顧練習生時期的結果。",
    "Magazine retrospective on a trainee-era result.",
    "https://magazine.weverse.io/article/view/393?ref=main&lang=en"
  ],
  "INFP": [
    "孫盛希 · Shi Shi",
    "《希有人格調查局》訪談報導。",
    "Coverage of Shi Shi’s personality interview series.",
    "https://today.line.me/tw/v3/article/zN6gKm5"
  ],
  "INTP": [
    "BTS · Jin / Jung Kook",
    "《MBTI Lab》節目報導。",
    "Reported in coverage of MBTI Lab.",
    "https://www.billboard.com/music/music-news/bts-personality-tests-video-1235068155/"
  ],
  "ESTP": [
    "BTS · Jimin",
    "《MBTI Lab》節目報導。",
    "Reported in coverage of MBTI Lab.",
    "https://www.billboard.com/music/music-news/bts-personality-tests-video-1235068155/"
  ],
  "ESFP": [
    "Stray Kids · Changbin",
    "節目重測，媒體整理。",
    "Retest covered in a press recap.",
    "https://www.koreaboo.com/lists/stray-kids-latest-mbti-results/"
  ],
  "ENFP": [
    "BTS · RM",
    "《MBTI Lab》節目報導。",
    "Reported in coverage of MBTI Lab.",
    "https://www.billboard.com/music/music-news/bts-personality-tests-video-1235068155/"
  ],
  "ENTP": [
    "婁峻碩 · SHOU",
    "訪談中本人分享，媒體轉述。",
    "He shared this in an interview covered by the press.",
    "https://today.line.me/tw/v3/article/zN6gKm5"
  ],
  "ESTJ": [
    "ENHYPEN · Jake",
    "節目重測，媒體整理。",
    "Retest covered in a press recap.",
    "https://www.koreaboo.com/lists/enhypens-mbti-types-updated-latest/"
  ],
  "ESFJ": [
    "Stray Kids · Felix",
    "節目重測，媒體整理。",
    "Retest covered in a press recap.",
    "https://www.koreaboo.com/lists/stray-kids-latest-mbti-results/"
  ],
  "ENFJ": [
    "TXT · BEOMGYU",
    "雜誌回顧練習生時期的結果。",
    "Magazine retrospective on a trainee-era result.",
    "https://magazine.weverse.io/article/view/393?ref=main&lang=en"
  ],
  "ENTJ": [
    "BLACKPINK · JISOO",
    "媒體回顧曾測出的其中一型，後來也有不同結果。",
    "One of several past results reported in the press. Later results differed.",
    "https://www.koreaboo.com/news/blackpink-jisoo-new-mbti-reaction/"
  ]
};
