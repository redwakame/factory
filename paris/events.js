/* The game supplies the amounts, odds and duration on screen. */
(function (scope) {
  'use strict';
  scope.ParisEvents = {
    chance: [
      {
        title: ['薑餅屋開賣', 'Gingerbread Real Estate'],
        story: ['你在蒙馬特蓋的薑餅屋香得不得了。麵包店想整批收購，市集也剛好空出攤位。', 'Your gingerbread village smells divine. A Montmartre bakery wants the lot, but a market stall just opened up.'],
        dog: ['屋頂那口是我驗收的！', 'I taste-tested the roof!'],
        choices: [
          {label: ['賣給麵包店', 'Take the offer'], effect: 'cash', amount: 300},
          {label: ['自己擺攤', 'Run the stall'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['塞納河上的聖誕夜', 'Carols on the Seine'],
        story: ['你在橋下練唱，塞納河上的遊船都慢了下來。船長揮著水手帽喊：「今晚要幫樂團暖場，還是包下整艘船？」', 'You sing under a bridge and a boat slows on the Seine. The captain waves his sailor cap. “Opening for the band tonight or booking the whole boat?”'],
        dog: ['我的高音能叫得動整艘船！', 'My high notes move boats!'],
        choices: [
          {label: ['包船辦演唱會', 'Charter the boat'], effect: 'risk', amount: 0},
          {label: ['當暖場嘉賓', 'Open for the band'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['婚車迷航記', 'Get Me to the Wedding'],
        story: ['婚車繞著凱旋門轉個不停。你帶司機抄近路，剛好趕上婚禮。', 'A wedding car is stuck circling the Arc de Triomphe. Your shortcut gets the couple there just in time.'],
        dog: ['繞到我都追上自己尾巴了！', 'I finally caught my own tail!'],
        choices: [
          {label: ['請司機順路載我', 'Catch a ride'], effect: 'taxi', amount: 1},
          {label: ['收下新人的喜禮', 'Take a wedding favor'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['旅館的神祕房客', 'The Mystery Guest'],
        story: ['閣樓每晚都傳出腳步聲。你找到了穿著小皮鞋的刺蝟，旅館老闆鬆了口氣。', 'Those footsteps in the attic belonged to a hedgehog in tiny dress shoes. The hotel manager is delighted.'],
        dog: ['那四隻皮鞋比我還吵耶！', 'Those tiny shoes are louder than my bark!'],
        choices: [
          {label: ['領走懸賞', 'Claim the reward'], effect: 'cash', amount: 520},
          {label: ['當旅館的座上賓', 'Join the guest list'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['爪印拉花', 'Paw Print Lattes'],
        story: ['你的爪印拉花在左岸爆紅。要公開教學吸引遊客，還是把祕訣賣給咖啡店？', 'Your paw print latte art is a hit on the Left Bank. Teach the whole neighborhood or sell your secret to a café?'],
        dog: ['這杯的簽名用哪隻爪？', 'Which paw should autograph this latte?'],
        choices: [
          {label: ['辦拉花節', 'Host a latte festival'], effect: 'boom', amount: 3},
          {label: ['獨家授權', 'Sell the recipe'], effect: 'cash', amount: 460}
        ]
      },
      {
        title: ['可頌出庭作證', 'Exhibit A, a Croissant'],
        story: ['律師事務所拍廣告，你叼著證物跑錯棚，意外成了主角。', 'You wander onto a law firm’s film set with the evidence in your mouth. Suddenly you’re the star.'],
        dog: ['證物少一角也能上鏡嗎？', 'Can evidence have a bite missing?'],
        choices: [
          {label: ['收下律師的名片', 'Keep the lawyer’s card'], effect: 'bail', amount: 1},
          {label: ['領取片酬', 'Take the acting fee'], effect: 'cash', amount: 320}
        ]
      },
      {
        title: ['金色的雨傘', 'The Golden Umbrella'],
        story: ['你替旅人撐傘。雨停了，她收起翅膀，問你想結伴同行還是坐車回家。', 'You share your umbrella with a stranger. She folds her wings and offers you company or a ride home.'],
        dog: ['她的翅膀也需要撐傘嗎？', 'Do wings need umbrellas too?'],
        choices: [
          {label: ['陪她逛巴黎', 'Walk with her'], effect: 'luck', amount: 3},
          {label: ['請她幫忙叫車', 'Ask for a cab'], effect: 'taxi', amount: 2}
        ]
      },
      {
        title: ['倒著印的地圖', 'A Map in the Mirror'],
        story: ['印刷廠把巴黎印反了。司機看了直搖頭，你卻發現反著走也挺有趣。', 'The printer flipped all of Paris. Your driver looks worried, but the route does look fun in reverse.'],
        dog: ['難怪我聞到昨天的腳印！', 'No wonder I smell yesterday’s tracks!'],
        choices: [
          {label: ['相信司機', 'Trust the driver'], effect: 'taxi', amount: 1},
          {label: ['相信地圖', 'Trust the map'], effect: 'reverse', amount: 2}
        ]
      },
      {
        title: ['雪堡保衛戰', 'Fort Snowball'],
        story: ['公園裡的雪仗打得正熱鬧。隊長問你要負責築牆，還是替大家開路。', 'A snowball fight is in full swing. The captain needs someone to fortify the walls or clear an escape route.'],
        dog: ['我的鼻子剛好是鏟子形狀！', 'My snout doubles as a snow shovel!'],
        choices: [
          {label: ['築起冰牆', 'Build a wall'], effect: 'barrier', amount: 1},
          {label: ['掃出通道', 'Clear a path'], effect: 'sweep', amount: 2}
        ]
      },
      {
        title: ['睡出好口碑', 'The Mattress Critic'],
        story: ['你試睡到打呼的影片成了旅館招牌廣告。經理想跟你長期合作。', 'A video of you snoring becomes the hotel’s best ad. The manager would love to keep you on.'],
        dog: ['打呼也算有聲演出吧？', 'Does snoring count as voice acting?'],
        choices: [
          {label: ['簽試睡合約', 'Stay on as a tester'], effect: 'shield', amount: 2},
          {label: ['領廣告費', 'Cash out'], effect: 'cash', amount: 650}
        ]
      },
      {
        title: ['巴黎圍巾秀', 'Scarf Season'],
        story: ['你把羊毛圍巾掛在路燈上晾乾。設計師一眼相中，請你把整條街變成伸展台，或用遙控雙骰編排模特兒的步伐。', 'A designer spots your scarf drying on a lamppost. She wants you to turn the street into a runway or choreograph the models’ steps with precision dice.'],
        dog: ['作品名叫「路燈怕冷」如何？', 'How about “The Chilly Lamppost”?'],
        choices: [
          {label: ['全街變伸展台', 'Turn the street into a runway'], effect: 'boom', amount: 3},
          {label: ['編排台步', 'Plan the catwalk routine'], effect: 'taxi', amount: 1}
        ]
      },
      {
        title: ['雪花按鈕', 'The Snow Button'],
        story: ['百貨公司讓你操作造雪機。紅色按鈕寫著「整座巴黎」，藍色按鈕寫著「下班」。', 'The department store puts you in charge of the snow machine. Red says “All of Paris.” Blue says “Clock out.”'],
        dog: ['兩顆按鈕都剛好一爪大！', 'Both buttons are exactly paw-sized!'],
        choices: [
          {label: ['按紅色', 'Press red'], effect: 'snow', amount: 1},
          {label: ['打卡下班', 'Clock out'], effect: 'cash', amount: 300}
        ]
      },
      {
        title: ['馴鹿忘了煞車', 'Reindeer in Reverse'],
        story: ['雪橇滑進百貨公司的櫥窗。店員忙著拍照，你可以幫忙倒車或撿禮物。', 'A sleigh slides into a window display. While the staff take photos, you can help back it out or gather the presents.'],
        dog: ['櫥窗這回真的有馴鹿了！', 'That window display has real reindeer now!'],
        choices: [
          {label: ['指揮倒車', 'Back it out'], effect: 'reverse', amount: 1},
          {label: ['整理包裹', 'Gather the presents'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['書裡的地契', 'The Deed in the Cookbook'],
        story: ['阿姨在遺囑裡留了兩樣東西給你挑。名廚簽名的食譜，還有夾在裡面的地契。', 'Your aunt’s will gives you a choice. Claim the deed tucked inside a signed cookbook, or let a collector buy the book.'],
        dog: ['這張地契聞起來像奶油耶！', 'This deed smells like butter!'],
        choices: [
          {label: ['繼承土地', 'Claim the deed'], effect: 'land', amount: 1},
          {label: ['把食譜賣給藏家', 'Sell the cookbook'], effect: 'cash', amount: 700}
        ]
      },
      {
        title: ['鐘樓卡住了', 'Right on Time'],
        story: ['鐘樓停擺，你從齒輪裡挑出一顆榛果。鐘樓管理員和松鼠都想答謝你。', 'You pry a hazelnut out of the clock tower gears. Both the caretaker and the squirrel want to thank you.'],
        dog: ['松鼠把點心藏到幾點鐘？', 'Which hour hides the squirrel’s snack?'],
        choices: [
          {label: ['挑管理員的工具', 'Pick a tool'], effect: 'sweep', amount: 2},
          {label: ['領松鼠的謝禮', 'Accept the squirrel’s gift'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['劇院大停電', 'Blackout at the Theater'],
        story: ['布幕才剛升起，舞台就暗了。你可以幫忙疏散，也能點起蠟燭演皮影戲。', 'The stage goes dark as the curtain rises. The audience needs ushers, unless you can save the night with shadow puppets.'],
        dog: ['尾巴能演狼也能當路標！', 'My tail plays wolf or points the way!'],
        choices: [
          {label: ['表演皮影戲', 'Put on a shadow show'], effect: 'risk', amount: 0},
          {label: ['引導觀眾離場', 'Usher everyone out'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['主廚失蹤了', 'Where’s the Chef?'],
        story: ['聖誕晚宴快開始了，主廚還在追偷走松露的松鼠。餐廳急著找人救場。', 'Christmas dinner starts soon. The chef is still chasing a squirrel that stole the truffles. The restaurant needs help.'],
        dog: ['這回追松鼠的居然是主廚！', 'The chef stole my squirrel-chasing gig!'],
        choices: [
          {label: ['幫忙送餐', 'Wait tables'], effect: 'cash', amount: 300},
          {label: ['接手廚房', 'Take over the kitchen'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['月台上的夜晚', 'Stranded at Midnight'],
        story: ['末班車剛走，站長翻了翻抽屜，找到合作車行和旅館的招待券。', 'You miss the last train. The station manager finds vouchers for a local cab company and a hotel.'],
        dog: ['我的呵欠也能換張券嗎？', 'Can I trade a yawn for a voucher?'],
        choices: [
          {label: ['叫車趕路', 'Call a cab'], effect: 'taxi', amount: 1},
          {label: ['就近過夜', 'Stay nearby'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['飛到尼斯的行李', 'My Suitcase Went to Nice'],
        story: ['你人在巴黎，泳衣倒是先去尼斯度假了。航空公司送回行李，還讓你選一筆和解金或一張交換卡。', 'You’re in Paris, but your swimsuit took a holiday in Nice. The airline returns your bag and offers you cash or an item swap card.'],
        dog: ['泳衣怎麼比我先學會飛？', 'My swimsuit learned to fly before me!'],
        choices: [
          {label: ['接受和解金', 'Settle now'], effect: 'cash', amount: 530},
          {label: ['收下交換卡', 'Take the swap card'], effect: 'swap', amount: 1}
        ]
      },
      {
        title: ['拿錯的皮箱', 'The Switched Suitcases'],
        story: ['你和律師在旅館拿錯皮箱。換回來後，律師與經理都想請你喝咖啡。', 'You swap suitcases with a lawyer by mistake. Once it’s sorted, both the lawyer and the hotel manager invite you for coffee.'],
        dog: ['兩個皮箱都沾了我的毛！', 'Both suitcases are wearing my fur!'],
        choices: [
          {label: ['認識旅館經理', 'Meet the manager'], effect: 'shield', amount: 1},
          {label: ['跟律師交朋友', 'Befriend the lawyer'], effect: 'bail', amount: 1}
        ]
      },
      {
        title: ['滑冰場的近路', 'The Shortcut on Ice'],
        story: ['滑冰場和人行道凍成一片。市長請你決定要封街溜冰，還是清出一條路。', 'The rink has frozen right across the sidewalk. The mayor lets you decide what to do with the street.'],
        dog: ['四隻腳居然各滑各的！', 'All four paws picked different directions!'],
        choices: [
          {label: ['封街開放溜冰', 'Fence off the rink'], effect: 'barrier', amount: 2},
          {label: ['清冰恢復通行', 'Clear the ice'], effect: 'sweep', amount: 2}
        ]
      },
      {
        title: ['風向變了', 'A Change of Wind'],
        story: ['熱氣球飄到鐵塔旁，風突然轉向。駕駛問你要不要請地勤用路障圍出降落區，還是趁風折返。', 'The wind shifts as your balloon drifts past the Eiffel Tower. The pilot can ask the crew to block off a landing spot or ride the wind back.'],
        dog: ['我的耳朵變成風向旗了！', 'My ears just turned into windsocks!'],
        choices: [
          {label: ['圍出降落區', 'Block off a landing spot'], effect: 'barrier', amount: 1},
          {label: ['掉頭折返', 'Turn back'], effect: 'reverse', amount: 2}
        ]
      },
      {
        title: ['有點安靜的聖誕節', 'A Very Silent Night'],
        story: ['旅館街的合唱團走音走得太有名氣了。鄰居盼著清靜，製作人卻想錄音。', 'The hotel district choir is famously off-key. Neighbors want peace and quiet, but a producer wants a record.'],
        dog: ['我跟著唱反而最準耶！', 'Somehow my howling is in tune!'],
        choices: [
          {label: ['勸遊客換區住', 'Send guests elsewhere'], effect: 'slump', amount: 3},
          {label: ['賣出現場錄音', 'Sell the recording'], effect: 'cash', amount: 250}
        ]
      },
      {
        title: ['聖誕老人徵才', 'Santa Is Hiring'],
        story: ['聖誕老人卡在煙囪裡，隔著壁爐問你：「要用遙控雙骰幫我安排送禮路線，還是幫忙打蝴蝶結？」', 'Stuck in a chimney, Santa calls down to you. “Can you plot my delivery route with these precision dice? Or are you better at tying bows?”'],
        dog: ['聖誕老人還有空面試喔？', 'Santa’s interviewing me from a chimney?'],
        choices: [
          {label: ['安排送禮路線', 'Plan Santa’s route'], effect: 'taxi', amount: 1},
          {label: ['包裝禮物', 'Wrap presents'], effect: 'gift', amount: 2}
        ]
      },
      {
        title: ['幸運餅乾的邀請', 'The Fortune Cookie'],
        story: ['餅乾裡的紙條是一封邀請函。幸運女神在辦舞會，缺舞伴也缺場地。', 'Inside your cookie is an invitation. Lady Luck is throwing a ball and needs both a dance partner and a venue.'],
        dog: ['我跳舞可是有四隻左腳喔！', 'I’ve got four left feet!'],
        choices: [
          {label: ['邀她共舞', 'Ask her to dance'], effect: 'luck', amount: 3},
          {label: ['把舞會帶來這裡', 'Host the ball here'], effect: 'boom', amount: 3}
        ]
      },
      {
        title: ['馴鹿大遊行', 'Reindeer on Parade'],
        story: ['馴鹿堅持走紅毯。你得決定沿街架起圍欄，還是請附近店家提早打烊。', 'The reindeer insist on a red carpet. You can put up crowd barriers or ask the local shops to close early.'],
        dog: ['鹿角也得走紅毯正中央嗎？', 'Do antlers get their own red carpet?'],
        choices: [
          {label: ['架起圍欄', 'Set up barriers'], effect: 'barrier', amount: 1},
          {label: ['整條街放假', 'Close up early'], effect: 'slump', amount: 3}
        ]
      },
      {
        title: ['巨型水晶球', 'Shake for Snow'],
        story: ['廣場上的水晶球真的裝著巴黎。搖一搖就下雪，轉一下底座就會亮起整條燈海。', 'The snow globe in the square holds the real Paris. Shake it for snow or twist the base to light up the street.'],
        dog: ['球裡那隻狗也在看我！', 'That tiny dog is watching me too!'],
        choices: [
          {label: ['搖出白色聖誕', 'Make it snow'], effect: 'snow', amount: 1},
          {label: ['點燈招攬遊客', 'Draw a crowd'], effect: 'boom', amount: 3}
        ]
      },
      {
        title: ['煙囪裡的證人', 'A Witness in the Chimney'],
        story: ['煙囪清潔工看見誰偷吃了聖誕布丁。你想借他的工具，還是請他替你作證？', 'The chimney sweep saw who really ate the Christmas pudding. You could use his tools or his testimony.'],
        dog: ['我嘴邊這圈真的是煤灰！', 'That’s definitely soot on my muzzle!'],
        choices: [
          {label: ['借來清掃工具', 'Borrow his brushes'], effect: 'sweep', amount: 2},
          {label: ['請他證明清白', 'Ask him to testify'], effect: 'bail', amount: 1}
        ]
      },
      {
        title: ['最後的樹幹蛋糕', 'The Last Yule Log'],
        story: ['櫥窗裡只剩一條樹幹蛋糕。晚宴還沒開始，你要現在賣掉，還是等壓軸拍賣？', 'There’s one Yule log left in your window. Do you sell it now or save it for the dessert auction?'],
        dog: ['這根樹幹不能拿來玩接球？', 'We can’t play fetch with this log?'],
        choices: [
          {label: ['接受預訂', 'Take a reservation'], effect: 'cash', amount: 300},
          {label: ['等拍賣槌落下', 'Try the auction'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['外婆的聖誕襪', 'Grandma’s Stocking'],
        story: ['外婆說聖誕襪裡有份家產。左腳塞著捲起來的地契，右腳有個會發光的蝴蝶結。', 'Grandma left you a family treasure. A rolled-up deed peeks out of one stocking. The other has a bow that glows.'],
        dog: ['外婆知道我還有兩隻腳嗎？', 'Does Grandma know I have two more paws?'],
        choices: [
          {label: ['收下左腳那份', 'Take the deed'], effect: 'land', amount: 1},
          {label: ['解開右腳的結', 'Untie the glowing bow'], effect: 'luck', amount: 3}
        ]
      }
    ],
    fate: [
      {
        title: ['影子打了個噴嚏', 'A Sneeze in the Shadows'],
        story: ['路燈下，你的影子多了尖角。你停下腳步，背後傳來咯咯笑聲。', 'Under a streetlamp, your shadow sprouts horns. You stop walking. Something behind you giggles.'],
        dog: ['我可沒長角，誰在笑？', 'Who’s giggling behind those horns?'],
        choices: [{label: ['知道了', 'OK'], effect: 'jinx', amount: 3}]
      },
      {
        title: ['羅浮宮自拍風波', 'A Louvre Selfie Gone Wrong'],
        story: ['你把空畫框搬到窗邊自拍。警衛指著框底的「館藏」標籤，請你跟警察走。', 'You carry an empty frame to the window for a selfie. A guard points to the museum inventory tag. The police are waiting.'],
        dog: ['原來連框框都是寶物！', 'Even the frame belongs in a museum!'],
        choices: [{label: ['知道了', 'OK'], effect: 'jail', amount: 1}]
      },
      {
        title: ['起司大逃亡', 'The Great Cheese Escape'],
        story: ['買來的起司滾下蒙馬特山坡，把花店的玫瑰壓成了乾燥花。', 'Your wheel of cheese rolls down Montmartre and turns the florist’s roses into pressed flowers.'],
        dog: ['我只追過球，沒追過起司！', 'I chase balls, not runaway cheese!'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -280}]
      },
      {
        title: ['馬卡龍骨牌', 'Macaron Dominoes'],
        story: ['你只想拿最底下的開心果口味。整座馬卡龍塔都有意見。', 'You reach for the pistachio macaron at the bottom. The rest of the tower has other ideas.'],
        dog: ['最底下那顆怎麼這麼有份量！', 'One macaron held up that whole tower?'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -350}]
      },
      {
        title: ['噴水池加場演出', 'An Unscheduled Fountain Show'],
        story: ['你把泡泡浴倒進了廣場噴水池。清潔隊忙到天亮，帳單寄到你家。', 'You pour bubble bath into the plaza fountain. The cleanup crew works until dawn and sends you the bill.'],
        dog: ['原來泡泡會寄帳單啊！', 'Since when do bubbles send bills?'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -500}]
      },
      {
        title: ['鴿子搶鏡', 'Photobombed'],
        story: ['你替新人拍的婚紗照，全都對焦在同一隻鴿子身上。只好重拍。', 'Every wedding photo you took is in perfect focus. On the pigeon. Time for a reshoot.'],
        dog: ['鴿子每張都知道看鏡頭！', 'That pigeon nailed every single pose!'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -420}]
      },
      {
        title: ['會漏雨的帽子', 'A Leaky Beret'],
        story: ['古董市集買的貝雷帽淋了雨，在旅館沙發上留下一圈粉紅色。經理遞來清潔帳單：「這張沙發本來是白的喔。」', 'Your rain-soaked vintage beret leaves a pink ring on the hotel sofa. “It used to be white,” says the manager, handing you the cleaning bill.'],
        dog: ['沙發也戴上粉紅貝雷帽了！', 'Now the sofa wears a pink beret!'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -240}]
      },
      {
        title: ['迷路的模特兒', 'Lost and Found'],
        story: ['你迷路闖進畫室。「穿條紋衫的那位，先別動！」等你問到路，全班都畫完了你的肖像，還付了模特兒費。', 'You wander into an art class. “You in the Breton stripes, hold that pose!” By the time you get directions, you’ve earned a modeling fee.'],
        dog: ['憋住尾巴不搖真是門手藝！', 'Holding my tail still takes real talent!'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 260}]
      },
      {
        title: ['替身穿幫', 'A Stunt Double’s Debut'],
        story: ['你誤闖電影片場，把追逐戲演成喜劇。導演決定保留這段，還補了片酬。', 'You accidentally turn a movie chase into a comedy. The director keeps the take and puts you on the payroll.'],
        dog: ['導演說我摔得很有喜感！', 'The director loved my pratfall!'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 400}]
      },
      {
        title: ['暴雪特報', 'Snowed In'],
        story: ['氣象主播才說今年看不到雪，整座巴黎就被埋到膝蓋。大家只能慢慢走。', 'The forecast promised a snowless Christmas. Now everyone in Paris is wading through knee-deep snow.'],
        dog: ['你們的膝蓋是我的下巴耶！', 'Knee-deep for you, chin-deep for me!'],
        choices: [{label: ['知道了', 'OK'], effect: 'snow', amount: 1}]
      },
      {
        title: ['煙火放錯邊', 'Fireworks Across Town'],
        story: ['跨年煙火搬到對岸，這區的飯店只好降價留客。', 'The New Year’s fireworks move across the river. Hotels on this side slash their rates.'],
        dog: ['對岸放煙火，這邊放折扣！', 'Fireworks over there, bargains over here!'],
        choices: [{label: ['知道了', 'OK'], effect: 'slump', amount: 3}]
      },
      {
        title: ['意外的打卡熱點', 'An Accidental Attraction'],
        story: ['路邊的雪人長得太像市長，遊客拖著行李趕來合照，附近旅館都漲價了。', 'A snowman looks just like the mayor. Visitors arrive with suitcases and cameras, and local room rates climb.'],
        dog: ['市長的鼻子原來能吃啊！', 'The mayor’s nose is edible?'],
        choices: [{label: ['知道了', 'OK'], effect: 'boom', amount: 3}]
      },
      {
        title: ['壁爐裡的舊信', 'A Letter in the Fireplace'],
        story: ['你清壁爐時找到一封遲到多年的繼承通知。公證人終於可以把地契交給你了。', 'Behind the grate you find an inheritance notice from years ago. The notary can finally hand you the deed.'],
        dog: ['這封信差點變烤地契！', 'That deed was nearly toast!'],
        choices: [{label: ['知道了', 'OK'], effect: 'land', amount: 1}]
      },
      {
        title: ['空中補給', 'Air Mail'],
        story: ['馴鹿飛過屋頂時抖了抖耳朵，一份綁著銀色緞帶的禮物正好掉進你懷裡。', 'A reindeer flicks an ear as it sails over the rooftops. A silver-ribboned parcel drops into your lap.'],
        dog: ['我接禮物比接飛盤還準！', 'I catch presents better than frisbees!'],
        choices: [{label: ['知道了', 'OK'], effect: 'gift', amount: 1}]
      },
      {
        title: ['紅毯走錯棚', 'The Wrong Red Carpet'],
        story: ['你在飯店大廳鋪的紅毯一路延伸到馬路。警察帶你回去解釋為什麼要封街。', 'Your hotel’s red carpet stretches right across the boulevard. The police take you in for closing the street.'],
        dog: ['這條紅毯直通警局耶！', 'This red carpet leads straight to jail!'],
        choices: [{label: ['知道了', 'OK'], effect: 'jail', amount: 1}]
      },
      {
        title: ['雪人的手臂', 'A Snowman’s Spare Arms'],
        story: ['天氣回暖，雪人揮手道別，把當作手臂的掃帚留給了你。', 'A warm spell rolls in. The snowman waves goodbye and leaves you the brooms he used for arms.'],
        dog: ['下次揮手我替你揮吧！', 'I’ll wave for both of us!'],
        choices: [{label: ['知道了', 'OK'], effect: 'sweep', amount: 2}]
      },
      {
        title: ['櫥窗裡的倒影', 'The Reflection'],
        story: ['你對櫥窗做鬼臉。你都轉身走了，倒影還在笑，接著它跳出來跟上了你。', 'You make a face in a shop window. Your reflection keeps grinning after you turn away, then jumps out to follow you.'],
        dog: ['等等，我明明把笑容收了！', 'Wait, I stopped smiling ages ago!'],
        choices: [{label: ['知道了', 'OK'], effect: 'jinx', amount: 3}]
      },
      {
        title: ['幸運星迷路了', 'A Lost Star'],
        story: ['你把掉落的星星掛回聖誕樹頂。幸運女神拍拍身上的松針，說要陪你走一段。', 'You put a fallen star back on the tree. Lady Luck brushes off the pine needles and joins you for a stroll.'],
        dog: ['女神的松針比我的毛還多！', 'She sheds more pine needles than I shed fur!'],
        choices: [{label: ['知道了', 'OK'], effect: 'luck', amount: 3}]
      },
      {
        title: ['反方向的旋轉木馬', 'The Backward Carousel'],
        story: ['杜樂麗花園的木馬突然倒著轉。下馬時，你拿到一張畫著迴轉箭頭的票。', 'The carousel in the Tuileries suddenly spins backward. You step off with a ticket stamped with a U-turn arrow.'],
        dog: ['我的耳朵還在倒轉耶！', 'My ears are still spinning backwards!'],
        choices: [{label: ['知道了', 'OK'], effect: 'reverse', amount: 1}]
      },
      {
        title: ['麋鹿叫車服務', 'Reindeer Rides'],
        story: ['你叫的車長了鹿角。司機說拉雪橇只是兼差，下次還能指定找他。', 'Your cab has antlers. The driver says pulling sleighs is just a side gig and gives you a ride voucher.'],
        dog: ['車頂那對鹿角能掛燈嗎？', 'Can we hang lights on those antlers?'],
        choices: [{label: ['知道了', 'OK'], effect: 'taxi', amount: 1}]
      },
      {
        title: ['屋頂上的停機坪', 'Rooftop Landing'],
        story: ['聖誕老人把你家屋頂當成停機坪，壓扁了煙囪。他留下一張指定轉移卡，讓你把這份霉運送出去。', 'Santa lands on your roof and flattens the chimney. He leaves a Pass the Jinx card so you can send your bad luck elsewhere.'],
        dog: ['霉運能送走，煙囪誰來修？', 'Great, but who’s fixing the chimney?'],
        choices: [{label: ['收好指定轉移卡', 'Keep the card'], effect: 'transfer', amount: 1}]
      },
      {
        title: ['老闆睡過頭', 'Locked Out'],
        story: ['旅館老闆睡得太熟，讓你在門外唱完整本聖誕歌集。下次住宿算他的。', 'The innkeeper sleeps through your entire carol book before letting you in. Your next stay is on him.'],
        dog: ['整本唱完他才翻個身！', 'One whole songbook and he barely stirred!'],
        choices: [{label: ['知道了', 'OK'], effect: 'shield', amount: 1}]
      },
      {
        title: ['律師的聖誕卡', 'Season’s Greetings from Counsel'],
        story: ['你幫律師找到藏在雪堆裡的公事包。他寄來賀卡，裡面附了出獄券。', 'You find a lawyer’s briefcase in a snowdrift. His holiday card comes with a jail pass tucked inside.'],
        dog: ['這張賀卡比鑰匙還好用！', 'This card works better than a key!'],
        choices: [{label: ['知道了', 'OK'], effect: 'bail', amount: 1}]
      },
      {
        title: ['迷你施工隊', 'The Tiny Road Crew'],
        story: ['玩具工人修好模型鐵路，收工時送你一座貨真價實的路障。', 'A crew of toy workers fixes the model railway. Before clocking out, they hand you a full-size roadblock.'],
        dog: ['這路障比整隊工人還高！', 'That barrier towers over the whole crew!'],
        choices: [{label: ['知道了', 'OK'], effect: 'barrier', amount: 1}]
      },
      {
        title: ['糖粉大雪崩', 'A Flurry of Sugar'],
        story: ['甜點大賽的糖粉機失控，整座巴黎白茫茫。連馴鹿都放慢了腳步。', 'A sugar duster runs wild at the pastry contest. Paris disappears in a sweet whiteout. Even the reindeer slow down.'],
        dog: ['這場雪怎麼聞起來像甜點？', 'Why does this blizzard smell like dessert?'],
        choices: [{label: ['知道了', 'OK'], effect: 'snow', amount: 1}]
      },
      {
        title: ['榴槤起司火鍋', 'Durian Fondue'],
        story: ['餐廳推出聖誕限定口味。香氣飄了好幾條街，附近旅館只好降價求租。', 'A restaurant debuts its festive fondue. You can smell it blocks away. Local hotels cut prices to fill their rooms.'],
        dog: ['我的鼻子要請三天假！', 'My nose needs three days off!'],
        choices: [{label: ['知道了', 'OK'], effect: 'slump', amount: 3}]
      },
      {
        title: ['聖誕市集搬家', 'The Market Moves In'],
        story: ['聖誕市集臨時搬到這裡。天還沒黑，附近的房價就跟熱紅酒一起升溫了。', 'The Christmas market moves onto this street. By dusk, the mulled wine and the room rates are both heating up.'],
        dog: ['熱紅酒還沒滾，房價先滾了！', 'Room rates heated up faster than the wine!'],
        choices: [{label: ['知道了', 'OK'], effect: 'boom', amount: 3}]
      },
      {
        title: ['鐵塔的開關', 'Lights Out in Paris'],
        story: ['你以為那是熱可可機的開關。鐵塔的燈全滅了，警衛請你去警局喝杯水。', 'You thought that switch was for the cocoa machine. The Eiffel Tower goes dark. A guard escorts you to the station.'],
        dog: ['我點的是可可，沒點熄燈！', 'I ordered cocoa, not a blackout!'],
        choices: [{label: ['知道了', 'OK'], effect: 'jail', amount: 1}]
      },
      {
        title: ['會唱歌的包裹', 'The Singing Parcel'],
        story: ['你寄出的禮物一路唱到郵局打烊。郵差退回包裹，附上隔音包裝的帳單。', 'Your present sings until the post office closes. It comes back with a bill for soundproof wrapping.'],
        dog: ['包裹連退貨都要唱安可！', 'Even the return trip gets an encore!'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -190}]
      },
      {
        title: ['壓軸的鈴鐺', 'The Last Jingle'],
        story: ['你撿到馴鹿隊長的鈴鐺，及時送回雪橇。聖誕老人把懸賞塞進你的襪子。', 'You return the lead reindeer’s bell just before takeoff. Santa slips the reward into your stocking.'],
        dog: ['襪子叮噹響，這次是錢耶！', 'This time my stocking jingles with coins!'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 550}]
      }
    ]
  };
})(typeof module === 'object' && module.exports ? module.exports : window);
