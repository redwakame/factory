const edition = 'N02';
const questions = [
  ["EI","沒有地址的來信","A Letter Without an Address","小貓要你和搭檔替今晚取名。你怎麼開始？","丟出半句，讓對方接下去。","各自想好一句，再交換著看。","The cat wants you and your partner to give tonight a name. How do you start?","Offer half a line and invite your partner to finish it.","Write one line each, then swap."],
  ["NS","沒有地址的來信","A Letter Without an Address","這張車票來自十年後。你先記下什麼？","也許這是一張回程票。","去程空白，日期晚了十年。","The ticket is dated ten years from now. What do you jot down first?","Maybe this is our ticket home.","No departure listed. The date is ten years ahead."],
  ["FT","沒有地址的來信","A Letter Without an Address","票背只能印一個隊名。你們各有一個喜歡的，怎麼選？","選對其中一人有特別意義的那個。","選最符合兩人事先訂好條件的那個。","Only one team name fits on the back. You each have a favorite. How do you choose?","Go with the one that means something special to one of you.","Go with the one that best fits the criteria you agreed on."],
  ["JP","會改道的燈籠街","The Street That Changes Course","三條巷子都通往郵局。你希望怎麼逛？","出發前圈好要停的三攤。","每逛完一攤，再選下一攤。","All three lanes lead to the post office. How would you explore?","Circle three stops before setting out.","Pick the next stall after each visit."],
  ["IE","會改道的燈籠街","The Street That Changes Course","水窪裡多出第四條路，搭檔跟你看法不同。你喜歡怎麼談？","先各自想一會兒，再輪流把看法說完。","一次交換一個想法，來回往下接。","A fourth lane appears in a puddle. You disagree about it. How would you talk it through?","Take a moment to think, then each make a full case.","Trade one thought at a time and build on each reply."],
  ["SN","會改道的燈籠街","The Street That Changes Course","有人問怎麼認出那條巷子。只准留一行字，你寫什麼？","「找藍棚子下那盞倒掛的紅燈籠。」","「找唯一一條倒影比街道還長的路。」","You have one line to help someone find the lane. What do you write?","“Find the upside-down red lantern under the blue awning.”","“Find the only lane whose reflection is longer than the street.”"],
  ["TF","最後一爐胡椒餅","The Last Batch","只剩一個胡椒餅，兩人拿到同一個號碼。你會怎麼決定？","抽籤，兩人機會相同。","問誰下次比較難再來。","One pepper bun left. Two customers have the same number. How do you decide?","Draw lots so both have an equal chance.","Ask who would find it harder to come back."],
  ["PJ","最後一爐胡椒餅","The Last Batch","老闆送你一張萬用餐券。今晚用或下次用都行。","放進口袋，等遇到想換的東西再決定。","現在就選好要換哪樣，保留這張券給它。","Your voucher works tonight or on a later visit. What do you do?","Keep it handy until something catches your eye.","Decide what to spend it on and set it aside for that."],
  ["EI","最後一爐胡椒餅","The Last Batch","一群熟人正在湊一段夜市廣播。兩個位置都還缺人，你想接哪個？","當接話的人，把大家的段子串成一段。","當剪輯的人，把收到的段子編成一段。","Friends are making a radio spot. Both roles are open. Which do you take?","Host the live banter and connect the jokes.","Edit the recorded jokes into a single bit."],
  ["NS","失焦照相館","The Blurry Photo Booth","三張照片都有一把透明傘。你想給它們取哪個展名？","《時間一直在同一個地方下雨》","《同一把傘，三次廟口合照》","A clear umbrella appears in three pictures. What would you call the exhibit?","“Time Keeps Raining in the Same Place”","“One Umbrella, Three Temple Portraits”"],
  ["JP","失焦照相館","The Blurry Photo Booth","合照可以重拍，今晚只印一張。你會怎麼挑？","每次留下一張目前最好的，當場淘汰其他張。","先把候選照都攤開，離開前再挑一張。","You can retake the photo but print only one. How do you choose?","Keep a running favorite and retire the others as you go.","Keep the candidates together and decide before leaving."],
  ["FT","失焦照相館","The Blurry Photo Booth","合照裡有人閉眼大笑。大家都同意可以用，哪件事更影響你選片？","當事人說，這張最像平常的自己。","這張最符合全組約定的構圖和主題。","A friend is laughing with their eyes shut. Everyone’s happy to use the photo. What matters more?","They say it looks just like them.","It best fits the group's brief for framing and theme."],
  ["PJ","雲端戲台","The Rooftop Stage","戲班想讓你們客串一段。你比較想拿到哪種劇本？","給我開頭和結尾，中段留給現場。","給我完整走位，留兩處可以自由發揮。","You’ve landed a cameo. Which script would you rather get?","Give me the opening and ending. Let the middle unfold on stage.","Give me every cue and two spots to improvise."],
  ["FT","雲端戲台","The Rooftop Stage","兩班學徒合演，節目單只能選一種署名順序。你支持哪一種？","讓第一次登台的孩子先被看見。","按每個人在這齣戲的出場順序列名。","Two apprentice troupes share the stage. How should the program list them?","Put first-time performers in the spotlight.","List everyone in order of appearance."],
  ["IE","雲端戲台","The Rooftop Stage","謝幕時要加一段即興影子戲。兩個角色都能決定劇情，你挑哪個？","在幕後編排動作，用影子說完整段故事。","在台前跟觀眾接招，讓現場反應帶動故事。","The encore is a shadow play. Both roles shape the story. Which do you want?","Work behind the screen, telling the story through movement.","Play off the crowd out front and weave their reactions into the story."],
  ["SN","唱片行的半首歌","Half a Song","只剩半首的歌要補上資料卡。你想讓來客先讀到哪句？","「第二段起，只剩木魚和雨滴聲。」","「唱到一半，城市替歌手接了下去。」","A song cuts out halfway through. What goes on the display card?","“From verse two on, all you hear is a woodblock and rain.”","“Halfway through, the city takes over from the singer.”"],
  ["EI","唱片行的半首歌","Half a Song","兩個版本都找到了，還不確定歌詞在說誰。你會怎麼把自己的想法想清楚？","跟搭檔各講一種解讀，再一來一往追問。","把兩種解讀並排寫下，來回推敲再分享。","Both recordings turned up. Who is the song about? How do you work out your take?","Trade interpretations and question each other as you go.","Write two readings side by side and work through them before sharing."],
  ["TF","唱片行的半首歌","Half a Song","聽眾票選兩首歌同分，最後一首你來選。你會讓哪一首留下？","全場各年齡層得票最平均的歌。","讓一群老街坊終於一起開口唱的歌。","Two songs tie for the last slot. Which earns your vote?","The one with the most even support across age groups.","The one that finally got the old neighbors singing together."],
  ["JP","天空列車","The Sky Tram","列車晚點還能搭。紙龍的謝幕和列車的點燈卻都只有這一次。你怎麼選？","照原約看完謝幕，再去搭車。","把搭車提前，趕上點燈。","The tram runs again later, but the dragon’s farewell and the tram’s lighting ceremony happen just once, at the same time. Which do you catch?","Stick to the plan. Stay for the bow and ride later.","Move the ride up to catch the lights coming on."],
  ["NS","天空列車","The Sky Tram","車窗外的招牌全都倒著走。你想先在路線圖旁畫什麼？","一個猜想，標出列車可能回到哪一年。","一串記號，標出招牌實際出現的順序。","Every sign outside scrolls backward. What do you sketch beside the map first?","A guess about which year the tram might be returning to.","A sequence showing the order in which the signs appeared."],
  ["IE","天空列車","The Sky Tram","一路上都在跟別人交換想法。下一段車程要修一頁稿，你想換成哪種節奏？","安靜改自己的那份，到站前互看。","共用一頁，邊聊邊接著對方的句子改。","You’ve spent the ride swapping ideas. How would you use the next stretch to edit a page?","Work quietly on separate copies and compare at the station.","Keep talking and take turns editing one shared page."],
  ["TF","借來的霓虹","Borrowed Neon","兩位師傅都同意共同署名，卻為了誰排前面僵持。你會先問哪件事？","以前遇到同樣分工，這間工坊怎麼排？","名字排在前面，對你們各自代表什麼？","Both makers want joint credit but disagree about name order. What do you ask first?","“How has this workshop handled the same division of work before?”","“What would first billing mean to each of you?”"],
  ["PJ","借來的霓虹","Borrowed Neon","工坊給你三次試燈機會。你習慣怎麼安排？","先試一盞，剩下兩次看第一盞的效果再決定。","先排好三種搭配，試完放在一起比。","You get three lighting tests. How do you use them?","Try one combination and let the result guide the other two.","Choose three combinations up front and compare them at the end."],
  ["SN","借來的霓虹","Borrowed Neon","要替夜市明信片挑主色。你先翻哪一頁資料？","當晚九張招牌照的代表色票。","故事裡『等待』和『重逢』的意象筆記。","You need one main color for the postcard. Which page do you open first?","A palette sampled from nine photos of tonight’s signs.","Motifs linked to waiting and reunion in the story."],
  ["NS","玻璃魚郵局","The Glass Fish Post Office","每封退信都有一個小洞。你最想讓明天的旅人接手哪項調查？","洞的位置能不能連成一張新地圖？","哪一種紙、哪一台機器最常留下洞？","Every returned letter has a tiny hole. What would you ask tomorrow’s travelers to investigate?","Could the holes line up to form a new map?","Which paper and machine leave the holes most often?"],
  ["FT","玻璃魚郵局","The Glass Fish Post Office","兩封普通信，今晚只能送一封，另一封明早送。你先送哪封？","給第一次離家、正在等消息的人的信。","照郵局慣例，送先進站的那封。","Two standard letters. One leaves tonight, the other tomorrow morning. Which goes first?","The one for someone waiting on their first night away from home.","The one that arrived first, following the usual queue."],
  ["JP","玻璃魚郵局","The Glass Fish Post Office","一疊信只畫了收件人的地標，四位郵差都能送。要怎麼分工？","先分好每個人負責哪一區，再各自認領。","先各拿認得的信，剩下的視情況換手。","Each envelope has a landmark instead of an address. All four couriers can make the deliveries. How do you split the work?","Divide the neighborhoods first, then claim the letters.","Start with familiar letters and trade the rest as needed."],
  ["EI","屋頂的百家宴","The Rooftop Feast","大家剛搬來，彼此都不熟。兩個位置都能認識整桌人，你想做什麼？","主持一輪快問快答，讓大家互相接話。","替每人整理一句介紹，讓大家自己翻閱。","Everyone at the table is new in town. Which way would you introduce the group?","Host a round of quick questions that gets people talking.","Put together a line about each guest for everyone to browse."],
  ["SN","屋頂的百家宴","The Rooftop Feast","要教下一桌怎麼開這張立體地圖，你會先示範什麼？","先拉藍色紙條，再把紅角折回去。","先看懂哪一道摺痕代表哪條街。","What would you show the next table first about the pop-up map?","Pull the blue tab, then fold back the red corner.","Show how the folds correspond to the streets."],
  ["PJ","屋頂的百家宴","The Rooftop Feast","今晚有兩處能坐下來聽戲，位子都夠。你想什麼時候選？","走到岔路再決定，看看當時想坐哪。","先選好喜歡的位子，沿路就知道往哪走。","Both seating areas have plenty of room. When would you decide where to watch the show?","Wait until the fork and see what appeals then.","Choose a spot now so we know which way to head."],
  ["TF","消失的第十三攤","The Vanishing Stall","一位攤主臨時請假，其他人要代班。你優先怎麼分這一晚？","按大家這個月已經代過的時數補平。","先問今晚誰家裡有事，再把時間錯開。","A vendor needs cover tonight. How would you split the shift?","Balance the hours everyone has covered this month.","Ask about family commitments tonight and fit shifts around them."],
  ["IE","消失的第十三攤","The Vanishing Stall","搭檔留下一句「我有點捨不得」。你也有話想說，兩種回應都受歡迎。","把心裡的話整理成一張留給對方的短箋。","趁兩人都還在，開一段彼此接話的對談。","Your partner writes, “I’m not quite ready to leave.” How would you reply?","Gather your thoughts in a little note for them to keep.","Start a conversation while you’re both still here."],
  ["NS","消失的第十三攤","The Vanishing Stall","荒廢十年的鏡框長出一株九層塔。你想在明信片上問哪個問題？","一間店要留下什麼，才算還在？","第一個把種子放進鏡框的人是誰？","Basil sprouts from a mirror frame left behind ten years ago. Which question goes on the card?","What has to remain for a shop to live on?","Who put the first seed in the frame?"],
  ["EI","天亮以前，請來認領","Claim Before Dawn","寄出前還有一段空白錄音。哪種方式最能讓你把今晚說清楚？","輪流問對方一句，錄下聊出來的故事。","留一段完整的獨白，讓對方聽完再錄。","There’s room for one recording. How would you tell tonight’s story most clearly?","Interview each other and keep the conversation.","Record a whole monologue each, one after the other."],
  ["FT","天亮以前，請來認領","Claim Before Dawn","明信片背面只能向一人道謝。兩人都幫過全場，你會先謝誰？","一桌桌喬好位子，讓每個人都有伴的客人。","把最後一段路修好，讓每封信都能送到的工匠。","There’s room to thank one person on the card. Both helped the whole market. Who gets the space?","The guest who rearranged every table so no one sat alone.","The builder who fixed the last stretch so every letter could arrive."],
  ["JP","天亮以前，請來認領","Claim Before Dawn","十年後，夜市再開一晚。你想怎麼約下一次見面？","寫下時間和地點，各留半張車票當信物。","各留半張車票，當晚再跟著新地圖會合。","The market returns for one night in ten years. How do you plan to meet?","Set a time and place. Keep half a ticket each.","Keep half a ticket each. Meet by following that night’s new map."],
  ["","叫到我們了嗎？","Was That Our Number?","胡椒餅快叫到你們了，彈珠台還能玩一局。怎麼分工？","一人顧叫號，另一人單打。","一起拚雙人加成，過號就等下一爐。","Your buns are nearly ready. There’s time for one last pinball game. What’s the plan?","One listens for the order while the other plays solo.","Go for the doubles bonus together and risk waiting for the next batch."],
  ["","熊熊想要","Bear Necessities","六個圈圈可以換獎品，也可以拿來套巨熊。你們會怎麼用？","各換一隻迷你黑熊，剛好一對。","全拿來套巨熊，沒套到就空手回家。","Trade six hoops for prizes or use them to win a giant bear. What do you do?","Trade them in for matching mini bears.","Use all six to try for the giant bear, even if we go home empty-handed."],
  ["","蚵仔，接下去！","Finish My Line!","蚵仔煎攤借你們八秒廣播。怎麼讓人記住這一攤？","一口氣報完兩道招牌菜。","一人喊「蚵仔」，另一個接「煎啦！」，只推一道。","The oyster omelet stand gets eight seconds on air. How do you make it memorable?","Have one of us pitch two house specials in a single breath.","Do a duet. One calls “Oyster!” and the other “Omelet!” Just one dish."],
  ["","末班車前的章","Last Train, Last Stamp","末班捷運還有三分鐘。地瓜球攤的集章任務只夠玩一種。","分頭跑兩站，各蓋一枚普通章。","一起留在這攤，合蓋一枚會動的雙人章。","Three minutes to the last metro. The sweet potato stand offers one last stamp challenge.","Split up and get one regular stamp each.","Stay together for one animated stamp of the two of us."],
  ["","阿嬤的老樣子","The Usual, Grandma?","阿嬤問「老樣子？」但你們前兩次點的不同。遊戲裡的折價券十秒後到期。","跟搭檔確認今天想吃哪份，放棄折價。","選最近那份省二十元，可能猜錯配菜。","“The usual?” Grandma asks. Your last two orders differ, and your in-game coupon expires in ten seconds.","Check with your partner and let the coupon expire.","Repeat the latest order to save NT$20 and risk the wrong sides."],
  ["","貼圖機的三枚代幣","Three Sticker Tokens","只剩三張貼圖券，你們怎麼用？","選一款，再改兩次。","畫三款，直接挑一款。","Three sticker credits left. How do you spend them?","Pick one design and refine it twice.","Make three designs and choose one as it is."],
  ["","小雞提醒員","The Little Timekeeper","小雞要提醒你們趕四場表演，你們願意被打斷幾次？","每場提前五分鐘和一分鐘各提醒一次，方便繞路。","每場只提前一分鐘提醒，少打斷，但可能趕不上。","A chick is keeping track of four shows. How often should it interrupt?","Twice per show, five minutes out and again at one minute. That leaves room for detours.","Just once, a minute before each show. Fewer interruptions, but we might be late."],
  ["","下次擺攤見","Save It for Next Time","音樂盒只剩一格。下次擺攤，你們想把哪一半帶回來？","存下人類的台語叫賣，AI 下次重編伴奏。","存下 AI 的洗腦旋律，人類下次重想叫賣詞。","One slot left in the music box. Which half of your stall’s jingle will you bring back?","Keep the human’s Taiwanese Hokkien sales call. The AI can write new music.","Keep the AI’s catchy tune. The human can come up with new words."]
];
const roles = {
  "ISTJ": {
    "zh": [
      "末班車站長",
      "大家在拍煙火，你在算最後一班車能不能載完所有人。",
      "先給我期限和交付清單，臨時改道記得說一聲。"
    ],
    "en": [
      "Keeper of the Last Tram",
      "While everyone films the fireworks, you’re checking if the last tram can fit them all.",
      "Give me the deadline and checklist. Flag any detours."
    ]
  },
  "ISFJ": {
    "zh": [
      "巷口留燈人",
      "你記不得自己買了什麼，卻記得誰不吃香菜。",
      "告訴我這次要照顧到誰，也幫我留個休息的位置。"
    ],
    "en": [
      "Lantern Keeper",
      "You forget what you ordered, but remember who hates cilantro.",
      "Tell me who needs looking after. Save a seat for me, too."
    ]
  },
  "INFJ": {
    "zh": [
      "雨聲收信人",
      "別人只聽見一句「再見」，你聽見一句還沒問出口的「明年呢？」",
      "先說你想留下什麼感覺，細節一起補。"
    ],
    "en": [
      "Reader of Rain",
      "Everyone heard “goodbye.” You heard the unasked question, “What about next year?”",
      "Tell me how you want it to feel. We’ll fill in the details together."
    ]
  },
  "INTJ": {
    "zh": [
      "藏路製圖師",
      "別人看到三條岔路，你已經看見它們在哪裡交會。",
      "告訴我目的地，留一點空間讓我自己畫路線。"
    ],
    "en": [
      "Mapmaker of Secret Lanes",
      "Others see three roads. You already see where they meet.",
      "Give me the destination and room to draw the route."
    ]
  },
  "ISTP": {
    "zh": [
      "霓虹修理師",
      "招牌還在閃，你已經讓它先亮起半邊，另一半等吃完再修。",
      "給我一個能重現的例子，我想先試一次。"
    ],
    "en": [
      "Neon Mechanic",
      "The sign is flickering. You’ve fixed half of it already. Dinner first, then the rest.",
      "Show me an example I can reproduce. Let me try it once."
    ]
  },
  "ISFP": {
    "zh": [
      "月光調色師",
      "你挑中的藍，剛好是雨停前那三秒的顏色。",
      "給我兩張參考圖，讓我調一個自己的版本。"
    ],
    "en": [
      "Moonlight Mixer",
      "The blue you chose is the sky three seconds before the rain stops.",
      "Show me two references and let me mix my own version."
    ]
  },
  "INFP": {
    "zh": [
      "未寄出的詩人",
      "你替一間早就收攤的店，留了一個將來能回信的地址。",
      "問我最捨不得刪哪一句，你就知道重點了。"
    ],
    "en": [
      "Poet of Unsent Letters",
      "You saved a return address for a stall that closed years ago.",
      "Ask which line I’d hate to cut. That’s the heart of it."
    ]
  },
  "INTP": {
    "zh": [
      "時差研究員",
      "收到來自十年後的車票，你第一個問題是「那它過期了嗎？」",
      "先讓我找一個反例，再決定怎麼解釋。"
    ],
    "en": [
      "Time Slip Researcher",
      "A ticket arrives from ten years ahead. Your first question is “Has it expired?”",
      "Let me look for a counterexample before we settle on an explanation."
    ]
  },
  "ESTP": {
    "zh": [
      "天台試飛員",
      "你跳上第一班車，還探出頭問大家要不要一起來。",
      "把範圍畫出來，讓我挑一件現在能試的事。"
    ],
    "en": [
      "Rooftop Test Pilot",
      "You’re on the first tram, leaning out to ask who else is coming.",
      "Mark the limits and let me pick something to try right now."
    ]
  },
  "ESFP": {
    "zh": [
      "街角壓軸秀",
      "你只是來買杯飲料，離開時整排攤販都會唱你的副歌。",
      "先讓大家看個小樣，我想聽第一聲笑落在哪。"
    ],
    "en": [
      "Street Showstopper",
      "You came for tea. By the time you leave, every stall knows the chorus.",
      "Show a little preview. I want to hear where the first laugh lands."
    ]
  },
  "ENFP": {
    "zh": [
      "奇遇招領員",
      "你去找郵局，帶回一個樂團和兩個明天的計畫。",
      "先陪我丟三個怪點子，再一起挑一個落地。"
    ],
    "en": [
      "Finder of Lost Adventures",
      "You went looking for the post office and came back with a band and two plans for tomorrow.",
      "Trade three wild ideas with me, then pick one to try."
    ]
  },
  "ENTP": {
    "zh": [
      "逆向售票員",
      "別人問車票多少錢，你問能不能拿明天換昨天。",
      "丟給我一條規則，我會想出它在哪裡可以反過來用。"
    ],
    "en": [
      "Reverse Ticket Seller",
      "Someone asks the fare. You ask if you can trade tomorrow for yesterday.",
      "Give me a rule. I’ll look for a place to turn it around."
    ]
  },
  "ESTJ": {
    "zh": [
      "夜市總召",
      "你把十二攤排成一條路，連排隊時間都剛好夠喝完一杯茶。",
      "先說清楚誰做什麼、幾點碰頭。"
    ],
    "en": [
      "Market Captain",
      "You planned a route through twelve stalls, with just enough queue time for tea.",
      "Tell me who’s doing what and when we meet."
    ]
  },
  "ESFJ": {
    "zh": [
      "百家宴掌櫃",
      "別人忙著佔位，你已經替剛認識的人多拿了一雙筷子。",
      "先把每個人的需求放上桌，再一起排順序。"
    ],
    "en": [
      "Host of the Rooftop Feast",
      "While others grab seats, you’re fetching chopsticks for someone you just met.",
      "Let’s hear what everyone needs, then put it in order."
    ]
  },
  "ENFJ": {
    "zh": [
      "紙龍領舞者",
      "你看出誰想上台卻沒開口，剛好把下一拍留給了他。",
      "把人找齊，我想先聽每個人想扮演的角色。"
    ],
    "en": [
      "Paper Dragon Conductor",
      "You spotted who wanted to dance but hadn’t asked. You saved them the next beat.",
      "Bring everyone together. I want to hear which part each person wants."
    ]
  },
  "ENTJ": {
    "zh": [
      "天空線開拓者",
      "大家在等下一班車，你已經談好加開一條線。",
      "先告訴我想達成什麼，還有哪些事不能動。"
    ],
    "en": [
      "Sky Line Pioneer",
      "Everyone’s waiting for the next tram. You’ve just lined up a new route.",
      "Tell me the goal and what’s off limits."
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
