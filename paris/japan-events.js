/* Japan in bloom. The shared snow effect slows the crowd in a flurry of petals. */
(function (scope) {
  'use strict';
  scope.JapanEvents = {
    chance: [
      {
        title: ['鼻尖上的糰子', 'On the Nose'],
        story: ['「第三顆用鼻子接！」花見糰子攤缺人，有薪水的工作是串糰子，靠鼻子賺獎金的得先繳報名費。', '“Catch the third dumpling on your nose!” The dango stall pays you to load skewers. Entering the trick shot contest costs extra.'],
        dog: ['我鼻子很準，嘴巴更快！', 'Sharp nose, even quicker jaws!'],
        choices: [
          {label: ['幫忙串糰子', 'Work the stall'], effect: 'cash', amount: 300},
          {label: ['用鼻子拚獎金', 'Enter the contest'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['大阪城下的獨角戲', 'Samurai Stand-In'],
        story: ['大阪城下，扮武士的演員突然鬧肚子。你套上盔甲，導演問你要押一筆錢挑戰即興擂台，還是照劇本倒地。', 'The samurai at Osaka Castle has a stomachache. You suit up. Want to stake some cash on an improv duel or get paid to play dead?'],
        dog: ['這身盔甲有留尾巴孔嗎？', 'Is there a tail hole in this armor?'],
        choices: [
          {label: ['挑戰即興擂台', 'Take the duel'], effect: 'risk', amount: 0},
          {label: ['倒地領酬勞', 'Take the fall'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['鹿才是領隊', 'Follow That Deer'],
        story: ['東大寺前，一隻鹿叼走導遊的小旗子。你用鹿仙貝換回旗子，導遊捧著兩份謝禮讓你挑。', 'A deer runs off with the guide’s flag outside Tōdai-ji in Nara. You trade a rice cracker for it. The guide offers you a choice of souvenirs.'],
        dog: ['這頭鹿比我還會撿東西！', 'That deer can outfetch me!'],
        choices: [
          {label: ['拿一組遙控雙骰', 'Take precision dice'], effect: 'taxi', amount: 1},
          {label: ['挑奈良福袋', 'Pick the Nara gift bag'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['泡湯的柚子', 'A Yuzu Soak'],
        story: ['溫泉旅館的柚子全擠在排水孔。你撈起最後一顆，池水終於退了。老闆娘把袖子捲高，問你怎麼算。', 'A whole bathful of yuzu has clogged the inn’s drain. You fish out the last one and the water swirls away. The innkeeper asks what she owes you.'],
        dog: ['撈柚子比撿球還滑耶！', 'These yuzu are slipperier than tennis balls!'],
        choices: [
          {label: ['領取疏通費', 'Charge for the fix'], effect: 'cash', amount: 520},
          {label: ['換一晚免費住宿', 'Stay a night for free'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['花瓣遇上金箔', 'Gold Leaf, Pink Petals'],
        story: ['你拍下櫻花落在金閣寺倒影上的一瞬間。出版社想買封面照，附近的旅館也想辦一場夜櫻攝影展。', 'A petal lands on the reflection of Kyoto’s Golden Pavilion just as you snap a photo. A magazine wants the cover shot. Local inns want a photo show.'],
        dog: ['幸好我沒跳進倒影裡！', 'Good thing I didn’t jump in!'],
        choices: [
          {label: ['辦展吸引住宿客', 'Host a show for guests'], effect: 'boom', amount: 3},
          {label: ['賣出封面照', 'Sell the cover shot'], effect: 'cash', amount: 460}
        ]
      },
      {
        title: ['律師的和服袖口', 'Evidence Up Her Sleeve'],
        story: ['律師的和服袖口縫進了一張重要收據。你拆開兩針，證據到手。「下次換我幫你解圍？」', 'A lawyer’s receipt is sewn into her kimono cuff. Two snips and the evidence is free. “Shall I get you out of a tight spot next time?”'],
        dog: ['律師袖子裡還藏幾招？', 'What else is up her sleeve?'],
        choices: [
          {label: ['收下出獄券', 'Accept a jail pass'], effect: 'bail', amount: 1},
          {label: ['收修改費', 'Bill for alterations'], effect: 'cash', amount: 320}
        ]
      },
      {
        title: ['第五片花瓣', 'The Fifth Petal'],
        story: ['你在野餐墊上拼好一朵櫻花。放下第五片花瓣，幸運女神就坐到了對面。「我陪你走？還是要這兩組骰子？」', 'You piece a cherry blossom together on your picnic mat. At the fifth petal, Lady Luck sits down across from you. “My company or two sets of dice?”'],
        dog: ['女神也來野餐，帶點心沒？', 'Did Lady Luck bring picnic snacks?'],
        choices: [
          {label: ['邀女神同行', 'Walk with her'], effect: 'luck', amount: 3},
          {label: ['收下兩組雙骰', 'Take both sets'], effect: 'taxi', amount: 2}
        ]
      },
      {
        title: ['鐵塔的另一面', 'Two Views of Tokyo'],
        story: ['從東京鐵塔往下看，兩列計程車排成愛心。車隊推出紀念票，能指定一站，也能拿兩張轉向卡沿路找愛心。', 'From Tokyo Tower, two lines of taxis form a heart. The drivers offer a special ticket. Pick your exact stop or take two Reverse cards to trace the heart.'],
        dog: ['愛心的尾巴是哪輛車？', 'Which cab makes the point of the heart?'],
        choices: [
          {label: ['領遙控雙骰', 'Pick the exact stop'], effect: 'taxi', amount: 1},
          {label: ['拿兩張轉向卡', 'Take both cards'], effect: 'reverse', amount: 2}
        ]
      },
      {
        title: ['章魚燒大遊行', 'Takoyaki on Parade'],
        story: ['章魚燒吉祥物圓得過不了巷口，一轉身還撞翻一整箱紙扇。工作人員打開器材箱，讓你挑工具。', 'The round takoyaki mascot gets stuck in an alley and sends a box of paper fans flying. The parade crew opens the supply van. Pick your gear.'],
        dog: ['這顆章魚燒也太大顆了吧！', 'That’s one giant takoyaki ball!'],
        choices: [
          {label: ['拿路障封巷口', 'Grab a roadblock'], effect: 'barrier', amount: 1},
          {label: ['拿兩把掃帚清路', 'Grab two brooms'], effect: 'sweep', amount: 2}
        ]
      },
      {
        title: ['枕頭挑戰賽', 'Pillow Talk'],
        story: ['你在試睡大會一躺就打呼，連隔壁攤都來問枕頭哪裡買。旅館老闆說這支廣告比原本的還好。', 'You start snoring the second your head hits the pillow at a sleep expo. Even the next booth wants one. The hotel owner loves the free publicity.'],
        dog: ['原來打呼也能接廣告！', 'My snores finally landed a commercial!'],
        choices: [
          {label: ['換兩張免租券', 'Take two rent passes'], effect: 'shield', amount: 2},
          {label: ['收代言費', 'Take the ad fee'], effect: 'cash', amount: 650}
        ]
      },
      {
        title: ['飛向春天的紙鶴', 'A Thousand Wings'],
        story: ['孩子們把你教的紙鶴串成粉紅隧道。商店街想留下它招攬遊客，孩子們卻拿出遙控雙骰，想把隧道變成一座大棋盤。', 'The class strings its paper cranes into a pink tunnel. The shops want to keep it to draw a crowd. The kids bring out precision dice and propose a giant board game.'],
        dog: ['紙鶴起飛前會排隊嗎？', 'Do paper cranes line up for takeoff?'],
        choices: [
          {label: ['留下隧道招客', 'Draw a crowd here'], effect: 'boom', amount: 3},
          {label: ['幫孩子布置棋盤', 'Set up the game'], effect: 'taxi', amount: 1}
        ]
      },
      {
        title: ['扇子別全開', 'Easy with the Fan'],
        story: ['「這把只能開一半！」舞蹈老師話都還沒說完，台下已飄滿花瓣。現在收扇能領演出費，開到底就會颳起櫻吹雪。', '“Only halfway!” Petals bury the front row before your dance teacher can finish. Fold the fan for your fee or open it wide for a petal storm.'],
        dog: ['我尾巴一搖也有這效果！', 'My tail can do that too!'],
        choices: [
          {label: ['搧起櫻吹雪', 'Stir up a petal storm'], effect: 'snow', amount: 1},
          {label: ['收扇領演出費', 'Take a paid bow'], effect: 'cash', amount: 300}
        ]
      },
      {
        title: ['迴轉壽司逆流了', 'Sushi in Reverse'],
        story: ['一盤鮭魚握壽司逆著輸送帶前進。師傅說抓到這盤就送轉向卡，讓它回廚房則送神祕禮盒。', 'A plate of salmon nigiri swims upstream on the sushi belt. Catch it for a Reverse card or let it reach the kitchen for a mystery box.'],
        dog: ['這鮭魚做成壽司還會洄游！', 'Even salmon sushi swims upstream!'],
        choices: [
          {label: ['攔下鮭魚', 'Catch the salmon'], effect: 'reverse', amount: 1},
          {label: ['讓鮭魚回家', 'Let it swim home'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['老樹下的便當盒', 'Grandpa’s Bento'],
        story: ['阿公每年都在同一棵櫻花樹下吃便當。今年打開他的雙層便當盒，一層放地契，另一層藏了 ¥700。遺囑說只能挑一層。', 'Grandpa ate under this cherry tree every spring. His two-tier lunch box holds a deed on one level and ¥700 on the other. His will says you get one layer.'],
        dog: ['阿公，菜藏在第幾層？', 'Grandpa, which layer has the food?'],
        choices: [
          {label: ['繼承空地', 'Inherit the lot'], effect: 'land', amount: 1},
          {label: ['收下零用錢', 'Keep the cash'], effect: 'cash', amount: 700}
        ]
      },
      {
        title: ['會打掃的狐狸', 'The Shrine’s Night Shift'],
        story: ['你在神社後門撞見狐狸用尾巴掃地。牠比了個噓的手勢，拿出一對竹掃帚和一盒繫著鈴鐺的禮物。', 'Behind the shrine, a fox sweeps the steps with its tail. It puts a paw to its lips and offers a pair of bamboo brooms or a box tied with bells.'],
        dog: ['別讓狐狸看到我這條尾巴！', 'Hide my fluffy tail from that fox!'],
        choices: [
          {label: ['選竹掃帚', 'Pick the brooms'], effect: 'sweep', amount: 2},
          {label: ['挑鈴鐺禮盒', 'Pick the jingling box'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['最後一片大阪燒', 'The Flip of a Lifetime'],
        story: ['大阪燒攤前圍滿人。老闆遞給你兩把鏟子。「押錢挑戰空中翻面？還是幫我切八等份賺工錢？」', 'A crowd gathers at an Osaka griddle. The cook hands you two spatulas. “Bet on a midair flip, or earn a fee cutting this pancake into eight?”'],
        dog: ['翻面可以，別落在我鼻子上！', 'Just keep that flip away from my nose!'],
        choices: [
          {label: ['挑戰空中翻面', 'Go for the flip'], effect: 'risk', amount: 0},
          {label: ['切好八等份', 'Slice it for pay'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['金魚撈的是你', 'The Goldfish Rematch'],
        story: ['祭典攤位的金魚會把紙網頂回來。老闆缺個人換網，也開出獎金，誰能用一張網撈起牠就贏。挑戰要收費。', 'One festival goldfish bats every scoop away. Earn a wage replacing nets or pay for one shot at catching it and winning the prize.'],
        dog: ['這條魚是在打羽毛球嗎？', 'Is that goldfish playing badminton?'],
        choices: [
          {label: ['幫忙換網', 'Replace the nets'], effect: 'cash', amount: 300},
          {label: ['買一網試手氣', 'Buy one try'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['錯過末班纜車', 'After the Last Cable Car'],
        story: ['你在山上等到夜櫻點燈，也等到纜車收班。賞櫻套票還剩一格，可以換指定站接送或一晚山莊住宿。', 'You stay for the blossom lights and miss the last cable car. One stamp on your pass buys a ride to any stop or a night at the lodge.'],
        dog: ['纜車下班，四條腿還在加班！', 'Cable car’s off, paws working overtime!'],
        choices: [
          {label: ['指定接送站點', 'Pick your stop'], effect: 'taxi', amount: 1},
          {label: ['住進山莊', 'Stay at the lodge'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['雲端的機翼', 'A Blossom at 30,000 Feet'],
        story: ['你把櫻花便條紙貼在機窗上，拍出機翼開花的照片。航空公司想用在春季海報，酬勞可選授權費或交換卡。', 'You stick a paper blossom on the plane window and snap the wing in bloom. The airline offers cash or an item swap card to use the photo on its spring posters.'],
        dog: ['機翼開花，會結櫻桃嗎？', 'Will that wing grow cherries?'],
        choices: [
          {label: ['收海報授權費', 'License the photo'], effect: 'cash', amount: 530},
          {label: ['選交換卡', 'Choose the swap card'], effect: 'swap', amount: 1}
        ]
      },
      {
        title: ['雨中的兩位客人', 'Room for Two'],
        story: ['一場春雨，你把和傘借給了旅館老闆和他的律師。隔天傘送回來，傘柄掛著兩張謝禮券，任選一張。', 'In a spring shower you lend a paper umbrella to an innkeeper and his lawyer. It comes back with two thank-you vouchers on the handle. Pick one.'],
        dog: ['傘柄居然長出兩張券！', 'My umbrella sprouted two vouchers!'],
        choices: [
          {label: ['選免租券', 'Pick a rent pass'], effect: 'shield', amount: 1},
          {label: ['選出獄券', 'Pick a jail pass'], effect: 'bail', amount: 1}
        ]
      },
      {
        title: ['空中飛舞的麻糬', 'Flying Rice Cakes'],
        story: ['搗麻糬比賽還沒開始，試搗的第一團就飛過屋頂。裁判指著倉庫說：「封住兩個路口，還是等它掉下來再掃？」', 'A practice swing at a mochi contest sends rice dough over the rooftops. “Block both streets,” says the judge, “or clean up when it lands?”'],
        dog: ['這球又黏又高，誰接得住？', 'Who can catch a sticky fly ball?'],
        choices: [
          {label: ['領兩個路障', 'Take two roadblocks'], effect: 'barrier', amount: 2},
          {label: ['領兩把掃帚', 'Take two brooms'], effect: 'sweep', amount: 2}
        ]
      },
      {
        title: ['一日站長的謝禮', 'Stationmaster for a Day'],
        story: ['你替一日站長小柴犬把帽子扶正。牠叼來兩張轉向卡，又推來一座迷你平交道路障，讓你選一份謝禮。', 'You straighten the cap of a Shiba Inu serving as stationmaster for the day. He brings you two Reverse cards and a miniature crossing gate. Take your pick!'],
        dog: ['柴犬站長，我能當副站長嗎？', 'Stationmaster Shiba, need a deputy?'],
        choices: [
          {label: ['拿平交道路障', 'Take the crossing gate'], effect: 'barrier', amount: 1},
          {label: ['選兩張轉向卡', 'Take both Reverse cards'], effect: 'reverse', amount: 2}
        ]
      },
      {
        title: ['櫻花比預報早到', 'A Week Ahead of Spring'],
        story: ['花期提早一週，旅行團來時只剩綠葉。你能幫旅客改訂別區的飯店，也能接下賞綠導覽的工作，讓大家留下來。', 'The blossoms peak early. Your tour group arrives to a sea of leaves. Move their bookings elsewhere or get paid to lead a spring foliage walk.'],
        dog: ['綠葉底下聞起來也很春天！', 'Smells like spring under those leaves!'],
        choices: [
          {label: ['轉走本區訂房', 'Rebook elsewhere'], effect: 'slump', amount: 3},
          {label: ['帶隊賞新綠', 'Lead the walk'], effect: 'cash', amount: 250}
        ]
      },
      {
        title: ['機場限定口味', 'Only at the Airport'],
        story: ['你猜中機場限定夾心餅的祕密配方，竟然是醬油加櫻花！獎品是一組印著櫻花的遙控雙骰，或兩盒神祕伴手禮。', 'You crack the airport cookie’s secret recipe. Soy sauce and cherry blossoms! Choose a pair of blossom-print precision dice or two mystery souvenir boxes.'],
        dog: ['連醬油都瞞不過我的鼻子！', 'No soy sauce fools this nose!'],
        choices: [
          {label: ['挑遙控雙骰', 'Pick the precision dice'], effect: 'taxi', amount: 1},
          {label: ['挑兩盒伴手禮', 'Take both boxes'], effect: 'gift', amount: 2}
        ]
      },
      {
        title: ['夜櫻下的空位', 'One Seat at the Picnic'],
        story: ['幸運女神帶了一壺熱茶，你剛好有空位。「一起走走？還是把這裡變成整條街的賞櫻茶會？」旅館已開始加床。', 'Lady Luck has a pot of tea. You have a spare seat. “Shall we go for a walk, or turn this into a tea party big enough to fill every inn on the street?”'],
        dog: ['女神的茶壺夠整條街喝嗎？', 'Can that teapot serve the whole street?'],
        choices: [
          {label: ['和女神散步', 'Join her for a walk'], effect: 'luck', amount: 3},
          {label: ['辦賞櫻茶會', 'Fill the inns'], effect: 'boom', amount: 3}
        ]
      },
      {
        title: ['巨型招財貓打盹', 'The Lucky Cat Nods Off'],
        story: ['商店街的充氣招財貓漏氣了，整隻趴在旅館門前。你能架起路障引導旅客繞路，或暫停接客等它補好氣。', 'An inflatable lucky cat deflates across the hotel doors. Pick up a roadblock to guide guests around it or turn away bookings for now.'],
        dog: ['我發誓沒咬那隻貓！', 'I swear I didn’t bite that cat!'],
        choices: [
          {label: ['拿路障指路', 'Take a roadblock'], effect: 'barrier', amount: 1},
          {label: ['暫停接客', 'Turn guests away'], effect: 'slump', amount: 3}
        ]
      },
      {
        title: ['櫻花傘的機關', 'Under the Petal Parasol'],
        story: ['傘匠把一整季的落花收進一把紙傘。傘一撐開，大家就得頂著櫻吹雪慢慢走。收著展出，倒能吸引遊客住上幾晚。', 'A spring’s worth of petals hides in one parasol. Open it and traffic slows to a crawl. Keep it folded and tourists stay for the exhibit.'],
        dog: ['這傘是擋花還是下花？', 'Does this umbrella make it rain petals?'],
        choices: [
          {label: ['撐傘放出櫻吹雪', 'Release the petals'], effect: 'snow', amount: 1},
          {label: ['辦傘藝展', 'Stage an umbrella show'], effect: 'boom', amount: 3}
        ]
      },
      {
        title: ['誰吃了供品？', 'Who Took the Rice Cake?'],
        story: ['神社的麻糬少了一塊，你腳邊全是白粉。巫女指著屋簷上正在嚼東西的烏鴉。「需要我幫你作證嗎？」', 'A rice cake is missing and there’s flour at your feet. The shrine maiden points to a crow chewing on the roof. “Need a witness?”'],
        dog: ['我嘴邊可沒沾麻糬粉喔！', 'No rice flour on these whiskers!'],
        choices: [
          {label: ['借兩把掃帚', 'Borrow two brooms'], effect: 'sweep', amount: 2},
          {label: ['請她作證', 'Ask her to testify'], effect: 'bail', amount: 1}
        ]
      },
      {
        title: ['鯛魚燒裡的籤', 'A Fish Full of Fortune'],
        story: ['鯛魚燒師傅找人試吃新口味。你能領固定試吃費，也能花錢挑一尾，賭裡頭藏著獎籤。', 'The taiyaki baker needs taste testers. Take the tasting fee or pay for a fish-shaped cake that might hold a winning ticket.'],
        dog: ['這尾魚肚裡是餡還是籤？', 'Bean paste or a prize ticket inside?'],
        choices: [
          {label: ['領試吃費', 'Take the fee'], effect: 'cash', amount: 300},
          {label: ['抽一尾拚大獎', 'Try a lucky fish'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['有兩個春天的屏風', 'Two Sides of Spring'],
        story: ['阿嬤留下的雙面屏風只能朝一面打開。松樹那面夾著一張地契，櫻花那面的幸運女神正悄悄挪位子讓你坐。', 'Grandma’s folding screen only opens one way. The pine side hides a deed. On the cherry blossom side, Lady Luck is scooting over to make room for you.'],
        dog: ['阿嬤，屏風裡也能坐嗎？', 'Grandma, can we sit inside the painting?'],
        choices: [
          {label: ['展開松樹繼承空地', 'Open the pine side'], effect: 'land', amount: 1},
          {label: ['坐到女神旁邊', 'Sit with Lady Luck'], effect: 'luck', amount: 3}
        ]
      }
    ],
    fate: [
      {
        title: ['多抽了一張籤', 'An Extra Fortune'],
        story: ['你把籤筒搖得太賣力，倒楣鬼抱著最後一支籤滾了出來。「別看了，我就是你的籤。」', 'You shake the fortune box so hard that Jinx tumbles out clutching the last stick. “No need to read it. You got me.”'],
        dog: ['這支籤怎麼還會頂嘴！', 'My fortune’s talking back to me!'],
        choices: [{label: ['被纏上了', 'Stuck with Jinx'], effect: 'jinx', amount: 3}]
      },
      {
        title: ['忍者的退場方式', 'A Ninja’s Exit'],
        story: ['你穿著忍者裝躲進大阪城的管制區，打烊後才現身。警衛打開手電筒。「隱身術要再練練。」', 'In full ninja gear, you sneak into a restricted area at Osaka Castle and emerge after closing. A guard flicks on a flashlight. “Work on the invisibility.”'],
        dog: ['忘了叫尾巴一起隱身！', 'Forgot to make my tail invisible!'],
        choices: [{label: ['跟警方走', 'Go with the police'], effect: 'jail', amount: 1}]
      },
      {
        title: ['拉麵的最後一口', 'One Last Slurp'],
        story: ['最後一根拉麵比想像中長。你用力一吸，隔壁客人的白襯衫從此有了豚骨風味。', 'The last noodle is longer than it looks. One heroic slurp gives the next diner’s white shirt a rich pork broth finish.'],
        dog: ['這碗拉麵的射程也太遠！', 'That noodle has some serious range!'],
        choices: [{label: ['付洗衣費', 'Cover the laundry'], effect: 'cash', amount: -280}]
      },
      {
        title: ['金閣寺限定反光', 'A Glint of Gold'],
        story: ['你在金閣寺外試戴墨鏡，看到整片金光，忍不住把眼鏡往上一推。它從頭頂滑下，正好落在你的鞋底。', 'Trying on sunglasses outside the Golden Pavilion, you push them up for a better look at all that gold. They slip off your head and land under your heel.'],
        dog: ['耳朵太軟，墨鏡掛不住啦！', 'My floppy ears can’t hold up sunglasses!'],
        choices: [{label: ['賠一副墨鏡', 'Pay for the shades'], effect: 'cash', amount: -350}]
      },
      {
        title: ['和服上多了一朵花', 'A New Kimono Pattern'],
        story: ['租來的和服本來只有小櫻花。你在抹茶店打了個噴嚏，胸前多了一朵特大號的綠牡丹。', 'Your rented kimono is dotted with tiny cherry blossoms. One sneeze at the matcha shop adds an enormous green peony.'],
        dog: ['打個噴嚏就能畫牡丹！', 'I sneezed a whole peony!'],
        choices: [{label: ['付去漬費', 'Pay for stain removal'], effect: 'cash', amount: -500}]
      },
      {
        title: ['只差一扇門', 'So Close to Kyoto'],
        story: ['你跳上新幹線替朋友放行李，回頭揮手時門關了。下一站才下得了車，還得自己買票回來。', 'You hop aboard the bullet train to stow a friend’s bag. The doors close mid-wave. Now you need a ticket back from the next stop.'],
        dog: ['我只想送到車門口啊！', 'I only meant to wave goodbye!'],
        choices: [{label: ['補買回程票', 'Buy a ticket back'], effect: 'cash', amount: -420}]
      },
      {
        title: ['奈良鹿的下午茶', 'The Deer Ate My Map'],
        story: ['東大寺外，一隻鹿咬走你借來的導覽圖。你搶回大半張，可惜牠吃掉的那一角正好是還圖處。', 'Outside Tōdai-ji, a deer takes a bite out of your borrowed map. You save most of it. The missing corner showed where to return it.'],
        dog: ['還圖處被吃了要去哪還？', 'Where do I return a half-eaten map?'],
        choices: [{label: ['賠一張地圖', 'Replace the map'], effect: 'cash', amount: -240}]
      },
      {
        title: ['小鼓手救場', 'On the Beat'],
        story: ['祭典鼓手一敲鼓，鼓棒就飛了出去。你用兩支筷子在空便當盒上接完最後八拍，觀眾跟著打賞。', 'A festival drummer loses a stick mid-song. You finish the last eight beats on a lunch box with chopsticks. The crowd sends tips your way.'],
        dog: ['空便當盒的音色最棒！', 'Empty lunch boxes make the best drums!'],
        choices: [{label: ['收下打賞', 'Collect the tips'], effect: 'cash', amount: 260}]
      },
      {
        title: ['東京鐵塔的替身', 'Pocket Tokyo Tower'],
        story: ['東京鐵塔藏進霧裡。你把鑰匙圈上的小鐵塔舉到鏡頭前，攝影師笑到手抖，還買下這張照片。', 'Tokyo Tower vanishes in the fog. You hold up the tiny tower on your key ring. The photographer gets the giggles and buys the shot.'],
        dog: ['這座鐵塔我叼得動！', 'Now that tower I can carry!'],
        choices: [{label: ['領照片授權費', 'Collect the photo fee'], effect: 'cash', amount: 400}]
      },
      {
        title: ['粉紅色的號誌', 'The Pink Light'],
        story: ['櫻吹雪蓋住了紅綠燈，路口只看得到一盞粉紅燈。大家跟著導護志工一步一步慢慢走。', 'A flurry of cherry petals turns every traffic light pink. Everyone slows down and follows the crossing guard through the haze.'],
        dog: ['粉紅燈要停還是要聞？', 'Does pink mean stop or sniff?'],
        choices: [{label: ['放慢腳步', 'Take half steps'], effect: 'snow', amount: 1}]
      },
      {
        title: ['花見列車不停靠', 'The Blossom Express'],
        story: ['賞櫻列車改成直達車，呼嘯駛過本站。月台上舉著接客牌的旅館老闆們互看一眼，默默改起房價。', 'The cherry blossom train goes nonstop and whistles past your station. The innkeepers on the platform exchange a look and start marking down rooms.'],
        dog: ['車過去了，客人也過去了！', 'There goes the train and our guests!'],
        choices: [{label: ['調降本區租金', 'Lower local rents'], effect: 'slump', amount: 3}]
      },
      {
        title: ['枕頭邊的夜櫻', 'Blossoms at Bedtime'],
        story: ['旅館把障子拉開，床邊剛好伸進一枝櫻花。照片一傳開，連隔壁幾條街的房間都被訂光了。', 'An innkeeper slides open a screen and a cherry branch dips over the pillows. One photo later, rooms are booked for blocks around.'],
        dog: ['櫻花都來跟我搶枕頭了！', 'Even the blossoms want my pillow!'],
        choices: [{label: ['調高本區租金', 'Raise local rents'], effect: 'boom', amount: 3}]
      },
      {
        title: ['整座庭院都是你的', 'Beyond the Garden Gate'],
        story: ['你回老家修竹籬，發現籬笆外還有一道門。代書翻開阿公的地籍圖說：「那塊空地也留給你了。」', 'You mend the family bamboo fence and find another gate beyond it. The clerk unfolds Grandpa’s survey. “He left you that empty lot too.”'],
        dog: ['阿公連埋骨頭的地都留了！', 'Grandpa left me a bone-burying spot!'],
        choices: [{label: ['簽收地契', 'Sign the deed'], effect: 'land', amount: 1}]
      },
      {
        title: ['扭蛋卡住了', 'The Capsule That Waited'],
        story: ['你小時候卡在扭蛋機裡的那顆扭蛋，今天終於掉下來了。店長說這批兌換券還有效，轉身抱出一盒禮物。', 'The capsule that jammed the machine when you were little finally drops. Its prize voucher is still good. The shopkeeper fetches a mystery box.'],
        dog: ['我都長大了，它才扭出來！', 'That capsule took my whole puppyhood!'],
        choices: [{label: ['收下禮物盒', 'Claim the box'], effect: 'gift', amount: 1}]
      },
      {
        title: ['花車開錯路', 'A Float Off Course'],
        story: ['你把祭典花車開上禁止通行的高架道路。車頂的大招牌寫著你的名字，警察連廣播都省了。', 'You drive a festival float onto a closed overpass. Your name is in lights on the roof. The police know exactly who to call.'],
        dog: ['早知道招牌寫小名就好！', 'Should’ve used my nickname on that sign!'],
        choices: [{label: ['停車接受調查', 'Pull over for police'], effect: 'jail', amount: 1}]
      },
      {
        title: ['春天的第一份工作', 'Spring Cleaning'],
        story: ['竹林師傅請你把修下的細枝分成兩束。再綁上兩根握柄，就成了送給你的兩把新掃帚。', 'A bamboo grower shows you how to sort the trimmings into two bundles. Add a pair of handles and you have two new brooms to keep.'],
        dog: ['兩把掃帚，終於能放過尾巴！', 'Two brooms mean my tail gets a break!'],
        choices: [{label: ['帶走兩把掃帚', 'Pack both brooms'], effect: 'sweep', amount: 2}]
      },
      {
        title: ['面具後面還有臉', 'Two Faces at the Fair'],
        story: ['你摘下祭典面具，鏡子裡那張臉卻不肯下來。倒楣鬼把臉往旁邊挪了挪。「借過，我也要照一下。」', 'You take off your festival mask. The face in the mirror stays put. Jinx leans out. “Move over. I need to check my hair.”'],
        dog: ['照鏡子也要跟倒楣鬼排隊？', 'I’m sharing mirror time with Jinx now?'],
        choices: [{label: ['又多了個伴', 'Make room for Jinx'], effect: 'jinx', amount: 3}]
      },
      {
        title: ['遲到的花期', 'Better Late in Bloom'],
        story: ['你替公園裡唯一還沒開花的小樹掛上紙櫻花。天亮時整樹開滿真花，幸運女神坐在樹下替你留了個位子。', 'You hang paper blossoms on the park’s last bare tree. At dawn it bursts into bloom. Lady Luck has saved you a seat beneath it.'],
        dog: ['女神幫我留了賞花頭等席！', 'Lady Luck saved me the best seat!'],
        choices: [{label: ['和女神同行', 'Join Lady Luck'], effect: 'luck', amount: 3}]
      },
      {
        title: ['地下街的出口', 'Which Way Out?'],
        story: ['地下街的同一家鯛魚燒店，你竟然經過了四次。第五次，老闆直接在紙袋裡放了一張轉向卡。', 'You pass the same fish-shaped cake stand four times in the underground arcade. On the fifth pass, the baker slips a Reverse card into your bag.'],
        dog: ['我真的沒故意繞回來吃喔！', 'I swear I’m not circling for snacks!'],
        choices: [{label: ['收下轉向卡', 'Take the Reverse card'], effect: 'reverse', amount: 1}]
      },
      {
        title: ['六點的便當', 'Lunch by Numbers'],
        story: ['車站便當裡的飯糰切成骰子形狀，海苔點數還能自己貼。店員眨眨眼，附送一組真的遙控雙骰。', 'Your station lunch has dice-shaped rice balls with seaweed dots you can arrange yourself. The clerk winks and throws in a real set of precision dice.'],
        dog: ['飯糰骰子能先舔一下嗎？', 'Can I lick the rice dice first?'],
        choices: [{label: ['收好遙控雙骰', 'Pack the dice'], effect: 'taxi', amount: 1}]
      },
      {
        title: ['鯉魚旗帶路', 'A Tailwind for the Carp'],
        story: ['你把纏在樹上的鯉魚旗解開。牠在風裡甩了甩尾巴，一張指定轉移卡從魚嘴飄了出來。', 'You free a carp windsock tangled in a tree. It flicks its tail in the breeze and a Pass the Jinx card flutters out of its mouth.'],
        dog: ['鯉魚旗也想甩掉倒楣鬼？', 'Is that carp trying to shake off Jinx, too?'],
        choices: [{label: ['接住指定轉移卡', 'Catch the card'], effect: 'transfer', amount: 1}]
      },
      {
        title: ['隔壁的安可曲', 'One More Song'],
        story: ['隔壁的卡拉 OK 包廂把同一首歌點了十七次。退房時，你和旅館老闆居然能合唱整首。他送你一張免租券。', 'Next door, someone sings the same karaoke song seventeen times. At checkout, you and the innkeeper can sing it as a duet. He hands you a rent pass.'],
        dog: ['第十八次換我嚎副歌！', 'Round eighteen, I’ll howl the chorus!'],
        choices: [{label: ['收下免租券', 'Keep the rent pass'], effect: 'shield', amount: 1}]
      },
      {
        title: ['烏龍麵店的證人', 'Noodles for the Defense'],
        story: ['你留著烏龍麵店的號碼牌，背面的時間戳記剛好替一位客人證明行蹤。辯護律師送來一張出獄券答謝。', 'The timestamp on your old udon ticket gives another diner an alibi. The defense lawyer thanks you with a jail pass.'],
        dog: ['吃碗麵還能幫人作證！', 'My noodle order just proved an alibi!'],
        choices: [{label: ['收好出獄券', 'Pocket the jail pass'], effect: 'bail', amount: 1}]
      },
      {
        title: ['會鞠躬的三角錐', 'The Bowing Cone'],
        story: ['奈良的景點拍照區換上新路障。退休的三角錐學會了跟鹿一起鞠躬，管理員說你可以帶走它。', 'A photo spot in Nara gets new barriers. One retired traffic cone has learned to bow like the deer. The attendant says it’s yours.'],
        dog: ['這個路障比我還有禮貌！', 'That traffic cone has better manners than me!'],
        choices: [{label: ['帶走路障', 'Adopt the cone'], effect: 'barrier', amount: 1}]
      },
      {
        title: ['櫻吹雪慢動作', 'Spring in Slow Motion'],
        story: ['一陣櫻吹雪掠過石階，大家都伸手想接住第一片花瓣。前排停一步，後排挪半步，整隊人都慢了下來。', 'Petals whirl over the steps. Everyone reaches for the first one. The front row pauses, the back row shuffles, and the crowd slows to half speed.'],
        dog: ['四隻腳現在只能走兩步！', 'Four paws and we’re still crawling!'],
        choices: [{label: ['跟著人潮慢行', 'Follow the crowd'], effect: 'snow', amount: 1}]
      },
      {
        title: ['溫泉變冷泉', 'The Cold Spring'],
        story: ['溫泉街的熱水管線維修中。旅館把「冰涼醒腦」寫上招牌，客人看了看氣溫，還是決定改天再來。', 'The hot spring district shuts off the hot water for repairs. “A refreshing dip!” read the signs. Guests check the temperature and head home.'],
        dog: ['冷到連我尾巴都結冰啦！', 'Even my tail’s frozen solid!'],
        choices: [{label: ['房價打對折', 'Halve room rates'], effect: 'slump', amount: 3}]
      },
      {
        title: ['一夜限定的月亮', 'Moon for Two'],
        story: ['今晚從旅館屋頂看出去，滿月正好卡在大阪城屋脊的兩尊金鯱之間。攝影迷扛著腳架排隊訂房。', 'Tonight the full moon sits right between the two golden ornaments on Osaka Castle’s roof. Photographers line up with tripods to book rooms nearby.'],
        dog: ['這兩尾金魚在搶月亮嗎？', 'Are those golden fish fighting over the moon?'],
        choices: [{label: ['調高本區房價', 'Raise room rates'], effect: 'boom', amount: 3}]
      },
      {
        title: ['扮得太像了', 'A Convincing Uniform'],
        story: ['你穿著戲服在街口扮警察，還真的指揮起交通。真正的警察下車說：「這班我來，你上車。」', 'You dress as a police officer for a play and start directing real traffic. An officer steps out of a patrol car. “I’ll take this shift. Hop in.”'],
        dog: ['警察先生，我演得像吧？', 'Pretty convincing performance, right, officer?'],
        choices: [{label: ['跟警察上車', 'Get in the patrol car'], effect: 'jail', amount: 1}]
      },
      {
        title: ['木屐少了一聲', 'Clop, Clop, Snap'],
        story: ['穿著租來的木屐追公車，腳步聲忽然從「喀噠喀噠」變成「喀、喀」。回頭一看，木屐的齒還留在石縫裡。', 'You chase the bus in rented wooden sandals. Clippety-clop goes down to a single clop. One wooden heel is still wedged between the paving stones.'],
        dog: ['木屐掉牙也要看牙醫嗎？', 'Does my wooden sandal need a dentist?'],
        choices: [{label: ['付修理費', 'Pay for repairs'], effect: 'cash', amount: -190}]
      },
      {
        title: ['櫻花季的最後一桌', 'A Table for Twelve'],
        story: ['賞櫻客散場時，十二位客人找不到座位。你把收起來的矮桌拼成一長排，老闆從廚房探出頭來，說要發收店獎金。', 'Twelve hungry picnickers arrive at closing time. You line up the low tables for one last party. The owner slips you a bonus.'],
        dog: ['十二個客人，有人吃不完嗎？', 'Twelve diners and no leftovers for me?'],
        choices: [{label: ['領收店獎金', 'Collect the bonus'], effect: 'cash', amount: 550}]
      }
    ]
  };
})(typeof module === 'object' && module.exports ? module.exports : window);
