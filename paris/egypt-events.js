/* Nile edition. Keep the shared effect IDs and odds. The snow effect here is a sandstorm. */
(function (scope) {
  'use strict';
  scope.EgyptEvents = {
    chance: [
      {
        title: ['亞斯文的紅寶石', 'Rubies of Aswan'],
        story: ['你泡的冰洛神花茶紅得像寶石。穿白棉長袍的攤商喊：「整桶我包了！」遠處，駱駝賽的觀眾也正排隊進場。', '“I’ll take the lot!” A vendor in a white cotton galabeya eyes your ruby-red hibiscus tea. Crowds are lining up at the camel races, too.'],
        dog: ['這桶茶，駱駝也排隊嗎？', 'Are the camels lining up for tea too?'],
        choices: [
          {label: ['整桶賣給小販', 'Sell the batch'], effect: 'cash', amount: 300},
          {label: ['到賽場擺攤', 'Sell at the track'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['風箏借東風', 'A Kite with Ambition'],
        story: ['你在屋頂放的巨型鱷魚風箏，連開羅塔上都看得到。有人想買，也有人慫恿你報名特技賽。', 'They can see your giant rooftop kite from Cairo Tower. A buyer wants the crocodile, but you could enter it in a stunt contest.'],
        dog: ['這隻鱷魚比我還會翻跟斗！', 'That croc does better flips than me!'],
        choices: [
          {label: ['報名拚獎金', 'Enter the contest'], effect: 'risk', amount: 0},
          {label: ['賣掉大鱷魚', 'Sell the croc'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['迷途的麵包山', 'Bread on the Move'],
        story: ['單車外送員頭頂一大盤埃及烤餅，連路牌都看不見。你領他到店，客人搶著答謝你。', 'A cyclist balancing a mountain of flatbread on his head can’t see the street signs. You guide him to a café full of grateful customers.'],
        dog: ['烤餅山後面竟然有個人！', 'There’s a cyclist behind that bread mountain!'],
        choices: [
          {label: ['跟司機搭便車', 'Ride with a driver'], effect: 'taxi', amount: 1},
          {label: ['拿麵包店福袋', 'Take a bakery bag'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['夜半蛙鳴', 'The Phantom Frog'],
        story: ['老街旅館每晚都傳出蛙鳴。你守到半夜，才發現是櫃檯的門鈴卡住了。', 'An inn in the old quarter has a frog that never sleeps. Your midnight stakeout reveals a stuck doorbell behind the desk.'],
        dog: ['原來青蛙住在門鈴裡！', 'So the frog lives in the doorbell!'],
        choices: [
          {label: ['領取修理費', 'Bill for repairs'], effect: 'cash', amount: 520},
          {label: ['換張住宿券', 'Take a free stay'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['會跳舞的銅燈', 'Dancing Lanterns'],
        story: ['你在銅燈上打了幾個小孔，轉動燈罩，牆上的駱駝就活了起來。市集裡的燈鋪都來敲門。', 'Tiny holes in your spinning lantern cast a parade of camels on the wall. Every lamp maker in the bazaar wants in.'],
        dog: ['牆上的駱駝會跟我賽跑嗎？', 'Can I race the camel on the wall?'],
        choices: [
          {label: ['辦整條街的燈展', 'Light up the street'], effect: 'boom', amount: 3},
          {label: ['賣出設計圖', 'Sell the design'], effect: 'cash', amount: 460}
        ]
      },
      {
        title: ['法庭上的鸚鵡', 'The Feathered Witness'],
        story: ['鸚鵡把開羅律師背熟的結辯詞全學走了。你幫忙排練，讓牠只在該鼓掌的時候拍翅膀。', 'A parrot has memorized a Cairo lawyer’s closing argument. You train it to stick to applause.'],
        dog: ['牠拍翅膀，我能拍尾巴嗎？', 'Wings for applause, a tail for the encore!'],
        choices: [
          {label: ['留個人情', 'Bank a legal favor'], effect: 'bail', amount: 1},
          {label: ['收訓練費', 'Collect your fee'], effect: 'cash', amount: 320}
        ]
      },
      {
        title: ['金龜子搭便車', 'A Scarab Hitches a Ride'],
        story: ['你讓小金龜子躲進帽沿避暑。到了金字塔下，牠化成幸運女神，攤開手心露出兩顆金骰子。', 'You let a scarab ride in the shade of your hat. At the pyramids it turns into Lady Luck, holding out two golden dice.'],
        dog: ['帽子裡居然住著一位女神！', 'A goddess hid under my hat!'],
        choices: [
          {label: ['邀女神同行', 'Invite her along'], effect: 'luck', amount: 3},
          {label: ['帶走兩顆金骰子', 'Take the gold dice'], effect: 'taxi', amount: 2}
        ]
      },
      {
        title: ['回頭才看得到', 'The Other Way Around'],
        story: ['路克索的嚮導揮著頭巾喊：「回頭看，整排石柱都變長頸鹿了！」司機卻已經替你拉開車門，準備去下一站。', 'Your Luxor guide waves his headscarf. “Look back! The whole row of columns turns into giraffes!” Your driver already has the car door open.'],
        dog: ['我脖子都快轉成長頸鹿了！', 'All this twisting is stretching my neck!'],
        choices: [
          {label: ['請司機帶路', 'Let the driver lead'], effect: 'taxi', amount: 1},
          {label: ['來回多看兩趟', 'Double back twice'], effect: 'reverse', amount: 2}
        ]
      },
      {
        title: ['迷你吉薩', 'Giza in Miniature'],
        story: ['小朋友在市集入口堆了三座沙雕金字塔，連獅身人面像都做好了。買菜的人快來了！', 'Kids have built three sand pyramids at the market gates, right down to a tiny sphinx. The morning rush is about to start!'],
        dog: ['我的腳印比小金字塔還大！', 'My pawprints dwarf those tiny pyramids!'],
        choices: [
          {label: ['圍住小金字塔', 'Fence off the pyramids'], effect: 'barrier', amount: 1},
          {label: ['掃出一條便道', 'Sweep a detour'], effect: 'sweep', amount: 2}
        ]
      },
      {
        title: ['最涼的房間', 'A Breeze for Two'],
        story: ['你把亞斯文民宿的百葉窗轉了半圈，涼風一路吹到廚房。老闆想跟你學這招。', 'One twist of the shutters at an Aswan guesthouse sends a breeze all the way to the kitchen. The owner wants a lesson.'],
        dog: ['百葉窗一轉，耳朵就起飛！', 'One twist and my ears take flight!'],
        choices: [
          {label: ['抵兩晚房錢', 'Take two free nights'], effect: 'shield', amount: 2},
          {label: ['收顧問費', 'Charge for advice'], effect: 'cash', amount: 650}
        ]
      },
      {
        title: ['會開花的牆', 'A Wall in Bloom'],
        story: ['你在老街的土牆上畫滿九重葛，鄰居天天來澆花。街坊想辦畫展，孩子們則捧來遙控雙骰，想請你畫一條跳格子的小路。', 'Neighbors keep watering the bougainvillea you painted on a wall. The locals want an art fair. The kids bring you precision dice and ask for a hopscotch course.'],
        dog: ['難怪這些花聞起來像顏料！', 'No wonder those flowers smell like paint!'],
        choices: [
          {label: ['在老街辦畫展', 'Host a street show'], effect: 'boom', amount: 3},
          {label: ['畫跳格子小路', 'Paint a hopscotch course'], effect: 'taxi', amount: 1}
        ]
      },
      {
        title: ['沙漠片的最後一鏡', 'One Last Take'],
        story: ['片場只差一場沙塵暴就能收工。導演問你敢不敢開那台比房子還大的風扇。', 'The film crew needs one final sandstorm. The director hands you the switch to a fan the size of a house.'],
        dog: ['風扇一開，我算不算特技狗？', 'Does that fan make me a stunt dog?'],
        choices: [
          {label: ['開到最大風速', 'Crank up the wind'], effect: 'snow', amount: 1},
          {label: ['領今天的工錢', 'Take the day’s pay'], effect: 'cash', amount: 300}
        ]
      },
      {
        title: ['日期弄反了', 'Wrong Date, Right Dates'],
        story: ['椰棗商把送貨日期的日、月寫反了。整車禮盒提早好幾個月抵達。', 'A date merchant mixed up the day and month on an order. A truckload of gift boxes is months early.'],
        dog: ['椰棗的日期也會倒著走？', 'Even dates get their dates mixed up?'],
        choices: [
          {label: ['讓貨車掉頭', 'Turn the truck around'], effect: 'reverse', amount: 1},
          {label: ['幫忙分裝椰棗', 'Pack a box to keep'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['祖父的兩把鑰匙', 'Keys to the Courtyard'],
        story: ['祖父在遺囑裡讓你選一把鑰匙。一把開院子的大門，另一把開收藏老銀幣的木箱。', 'Grandpa’s will lets you choose a key. One opens the gate to a plot of land. The other unlocks a chest of silver coins.'],
        dog: ['哪把鑰匙聞起來像爺爺？', 'Which key smells more like Grandpa?'],
        choices: [
          {label: ['接手這塊地', 'Keep the land'], effect: 'land', amount: 1},
          {label: ['兌換老銀幣', 'Cash in the coins'], effect: 'cash', amount: 700}
        ]
      },
      {
        title: ['風車的祕密', 'A Windmill with a Secret'],
        story: ['市集入口的木風車停了，你從葉片間抽出一個包裹。玩具商說可以送你兩把新掃帚或這份神祕禮物。', 'You free a parcel caught in a wooden windmill at the bazaar. The toymaker offers you two new brooms or the mystery parcel.'],
        dog: ['風車也會偷偷藏禮物？', 'Even windmills have secret stashes?'],
        choices: [
          {label: ['選一對掃帚', 'Pick the brooms'], effect: 'sweep', amount: 2},
          {label: ['拆開包裹', 'Open the parcel'], effect: 'gift', amount: 1}
        ]
      },
      {
        title: ['兩鍋鷹嘴豆', 'The Chickpea Challenge'],
        story: ['開羅的街頭小吃賽臨時多了一鍋鷹嘴豆。你可以拿它做新菜參賽，或留在台下幫忙分碗。', 'A Cairo street food contest has a spare pot of chickpeas. You can enter a dish of your own or take a shift serving samples.'],
        dog: ['兩鍋鷹嘴豆，廚師有幾隻手？', 'How many paws for two pots of chickpeas?'],
        choices: [
          {label: ['挑戰評審的味蕾', 'Cook for the judges'], effect: 'risk', amount: 0},
          {label: ['接下分裝的班', 'Work the counter'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['聽聲辨攤', 'Name That Stall'],
        story: ['磨香料、敲銅盤、搖冰塊，電台把開羅市集的聲音全錄了下來。製作人問你想剪音檔還是上台猜攤位。', 'Grinding spices, ringing brass, rattling ice. A radio host has recorded Cairo’s bazaar and needs an editor or a contestant to identify the stalls.'],
        dog: ['猜攤位可以用鼻子嗎？', 'Can I sniff out the stalls?'],
        choices: [
          {label: ['幫忙剪音檔', 'Edit the clips'], effect: 'cash', amount: 300},
          {label: ['上節目猜攤位', 'Guess the stalls'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['多出來的一天', 'A Day to Spare'],
        story: ['你提早一天抵達吉薩，旅行社送來兩張招待券。傍晚前只能兌換一張。', 'You reach Giza a day early. Your travel agent offers two vouchers, but you can only use one before sunset.'],
        dog: ['吉薩的夕陽能看兩次嗎？', 'Can I watch the Giza sunset twice?'],
        choices: [
          {label: ['包車看夕陽', 'Book a sunset ride'], effect: 'taxi', amount: 1},
          {label: ['入住景觀房', 'Take a room with a view'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['鸛鳥的旅行照', 'A Stork’s Eye View'],
        story: ['一隻白鸛叼走你的迷你相機，沿著路克索拍了一圈。旅遊雜誌想刊登這組空拍照，開出授權費或交換卡讓你挑。', 'A stork borrows your tiny camera and snaps a bird’s-eye view of Luxor. A travel magazine offers you cash or an item swap card for the photos.'],
        dog: ['白鸛拍照會喊看鏡頭嗎？', 'Does the stork tell everyone to smile?'],
        choices: [
          {label: ['收照片授權費', 'License the photos'], effect: 'cash', amount: 530},
          {label: ['用照片換交換卡', 'Trade the shots for a swap card'], effect: 'swap', amount: 1}
        ]
      },
      {
        title: ['棋盤邊的約定', 'Checkmate in the Old Quarter'],
        story: ['老街咖啡館裡，你接連贏了旅館老闆和律師兩盤棋。兩人都想約你明晚再戰。', 'You beat an innkeeper and a lawyer at chess in an old café. Both want a rematch tomorrow night.'],
        dog: ['棋盤旁還能排第三位嗎？', 'Is there room for a third challenger?'],
        choices: [
          {label: ['到旅館下棋抵房租', 'Play for a free room'], effect: 'shield', amount: 1},
          {label: ['換律師幫忙', 'Play for legal help'], effect: 'bail', amount: 1}
        ]
      },
      {
        title: ['彩磚還沒乾', 'Fresh Tiles Ahead'],
        story: ['巷口剛鋪好彩色地磚。師傅擔心有人踩歪，請你幫忙看守或清理隔壁的舊路。', 'Fresh mosaic tiles need time to set. The tiler needs someone to block both ends or clear the old path next door.'],
        dog: ['這地磚可別印上我的肉球！', 'These tiles don’t need my pawprints!'],
        choices: [
          {label: ['封住兩邊入口', 'Block both ends'], effect: 'barrier', amount: 2},
          {label: ['掃乾淨舊路', 'Clear the old path'], effect: 'sweep', amount: 2}
        ]
      },
      {
        title: ['日出後的熱氣球', 'Up with the Sun'],
        story: ['熱氣球飛過路克索，神殿石柱剛染上金光，你卻忘了裝底片。你可以請地勤用路障圍出降落區，或先折返拿底片。', 'Sunlight spills over the temple columns below your balloon in Luxor. You forgot the film! Ask the crew to cordon off a landing site or turn back for the film.'],
        dog: ['底片沒裝，眼睛有拍到！', 'My eyes got the shot, at least!'],
        choices: [
          {label: ['圍出降落區', 'Mark out a landing site'], effect: 'barrier', amount: 1},
          {label: ['折返補拍', 'Go back for the shot'], effect: 'reverse', amount: 2}
        ]
      },
      {
        title: ['深夜試音', 'The Midnight Sound Check'],
        story: ['新鼓手半夜還在排練，旅客想換飯店。偏偏你的錄音被唱片公司相中了。', 'The new drummer rehearses past midnight. Guests want to move hotels, but a record label loves your recording.'],
        dog: ['這鼓聲連我的尾巴都吵醒了！', 'That drum woke up my tail!'],
        choices: [
          {label: ['協助旅客搬走', 'Relocate the guests'], effect: 'slump', amount: 3},
          {label: ['賣出試聽帶', 'Sell the demo'], effect: 'cash', amount: 250}
        ]
      },
      {
        title: ['芒果專車', 'Mangoes on the Move'],
        story: ['芒果大豐收，果農拿出一組遙控雙骰，請你幫貨車安排沿路送貨的站點。旁邊還有兩個禮籃等著裝滿。', 'It’s a bumper mango harvest. The grower hands you precision dice to plan the truck’s stops. Two gift baskets still need filling, too.'],
        dog: ['貨車聞起來像一大杯芒果汁！', 'That truck smells like a giant smoothie!'],
        choices: [
          {label: ['安排送貨站點', 'Plan the delivery stops'], effect: 'taxi', amount: 1},
          {label: ['留下來裝果籃', 'Pack two baskets'], effect: 'gift', amount: 2}
        ]
      },
      {
        title: ['第七盞燈', 'The Seventh Lantern'],
        story: ['老街的第七盞燈亮起，幸運女神提著滿籃烤餅現身了。她想逛夜市，也想請整條街吃晚餐。', 'As the seventh lantern flickers on, Lady Luck appears with a basket of flatbread. She’s up for a market stroll or dinner with the whole street.'],
        dog: ['第七盞燈原來是烤餅暗號！', 'The seventh light is code for flatbread!'],
        choices: [
          {label: ['結伴逛市集', 'Stroll together'], effect: 'luck', amount: 3},
          {label: ['辦街坊宴', 'Throw a street feast'], effect: 'boom', amount: 3}
        ]
      },
      {
        title: ['伸錯方向的吊臂', 'The Long Arm of the Crane'],
        story: ['亞斯文的雕刻展運來一塊巨大的花崗岩。要讓吊車轉彎，得挪出半條街的空間。', 'A huge block of granite arrives for an Aswan sculpture show. The crane needs half the street just to turn.'],
        dog: ['這塊石頭轉彎要打方向燈嗎？', 'Does that rock need a turn signal?'],
        choices: [
          {label: ['架路障分流', 'Redirect traffic'], effect: 'barrier', amount: 1},
          {label: ['讓附近店家休業', 'Close nearby shops'], effect: 'slump', amount: 3}
        ]
      },
      {
        title: ['瓶中的吉薩', 'Giza in a Bottle'],
        story: ['沙畫瓶裡的小金字塔跟外頭一模一樣。瓶口一冒沙，窗外的風就跟著變大。', 'The tiny pyramids in your sand art bottle match the ones outside. A pinch of sand escapes, and the wind picks up.'],
        dog: ['打個噴嚏會不會刮起沙暴？', 'Could one sneeze start a sandstorm?'],
        choices: [
          {label: ['拔開瓶塞引來沙塵暴', 'Uncork a sandstorm'], effect: 'snow', amount: 1},
          {label: ['封好瓶子辦特展', 'Put it on display'], effect: 'boom', amount: 3}
        ]
      },
      {
        title: ['失蹤的印章', 'The Missing Stamp'],
        story: ['市集管理處的印章不見了，你是最後一個經手的人。清潔員看見一隻貓把它撥進櫃子底下。', 'You were the last to use the missing market seal. A cleaner saw a cat bat it under a cabinet.'],
        dog: ['那隻貓該不會想幫我蓋章吧？', 'Was the cat trying to stamp my papers?'],
        choices: [
          {label: ['借掃帚找印章', 'Borrow the brooms'], effect: 'sweep', amount: 2},
          {label: ['請清潔員作證', 'Call the witness'], effect: 'bail', amount: 1}
        ]
      },
      {
        title: ['開羅最後一盤甜點', 'The Last Tray in Cairo'],
        story: ['你烤的堅果千層酥只剩最後一盤。隔壁咖啡館想包下，今晚的甜點盲拍也還能報名。', 'You have one tray of baklava left. The café next door wants it, and there’s still a spot in tonight’s blind auction.'],
        dog: ['蒙著眼睛也聞得到這盤酥！', 'I’d know that pastry blindfolded!'],
        choices: [
          {label: ['送去咖啡館', 'Take the café deal'], effect: 'cash', amount: 300},
          {label: ['參加盲拍', 'Enter the blind auction'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['外婆的織布機', 'Grandma’s Loom'],
        story: ['外婆留下兩捲手織布。藍布裡捲著地契，金布上織的女神正在對你招手。', 'Grandma left two rolls of cloth. A deed is tucked inside the blue one. A goddess woven into the gold one is waving at you.'],
        dog: ['外婆的金布在跟我打招呼！', 'Grandma’s golden fabric just waved at me!'],
        choices: [
          {label: ['展開藍布繼承土地', 'Unroll the deed'], effect: 'land', amount: 1},
          {label: ['向金布上的女神揮手', 'Wave back'], effect: 'luck', amount: 3}
        ]
      }
    ],
    fate: [
      {
        title: ['多了一雙腳印', 'One Pair Too Many'],
        story: ['亞斯文的沙丘上多了一雙腳印。你往左跳，腳印也往左跳。倒楣鬼終於忍不住笑出聲。', 'An extra set of footprints trails you over the dunes near Aswan. You hop left. So do the prints. Jinx bursts out laughing.'],
        dog: ['腳印跟著跳就算了，還會笑？', 'Since when do pawprints giggle?'],
        choices: [{label: ['被跟上了', 'There goes my luck'], effect: 'jinx', amount: 3}]
      },
      {
        title: ['太逼真的木乃伊', 'Wrapped Up in Trouble'],
        story: ['你裹著繃帶在博物館打烊後嚇人，卻把手電筒拿反了。警衛一眼就認出你。', 'You dress as a mummy to scare the museum guards after hours. Holding your flashlight backward gives you away.'],
        dog: ['繃帶包不住我這條尾巴！', 'No bandage can hide this tail!'],
        choices: [{label: ['跟警衛走', 'Go with the guards'], effect: 'jail', amount: 1}]
      },
      {
        title: ['會散步的西瓜', 'Watermelons on Tour'],
        story: ['忘記拉手煞車，西瓜攤自己逛起開羅老街。還好只撞壞兩張咖啡桌。', 'You forget the handbrake. Your watermelon cart takes a tour of old Cairo and retires two café tables.'],
        dog: ['西瓜沒長腳也能逛老街！', 'Those melons went sightseeing without legs!'],
        choices: [{label: ['賠兩張桌子', 'Replace the tables'], effect: 'cash', amount: -280}]
      },
      {
        title: ['陶壺合唱團', 'Pitch Perfect'],
        story: ['你想聽市集裡哪個陶壺的音最高。一聲清脆的高音過後，老闆默默拿出帳本。', 'You tap the market’s clay jugs to find the highest note. One hits a perfect high C, then cracks. The potter opens his ledger.'],
        dog: ['這個高音怎麼有碎片啊？', 'Why did that high note shatter?'],
        choices: [{label: ['買下破掉的陶壺', 'Pay for the jug'], effect: 'cash', amount: -350}]
      },
      {
        title: ['染錯的棚子', 'Pretty in Purple'],
        story: ['你在染布坊打翻一桶紫色染料。師傅望著門口的帳篷嘆氣：「我說要染的是這條棉披肩啊！」明天市集規定只能用白帳篷。', 'You spill a vat of purple dye on a market tent. “I meant the cotton shawl!” sighs the dyer. Only white tents are allowed at tomorrow’s market.'],
        dog: ['紫帳篷連駱駝都認得出來！', 'Even camels can spot that purple tent!'],
        choices: [{label: ['賠一頂白帳篷', 'Replace the tent'], effect: 'cash', amount: -500}]
      },
      {
        title: ['少了一座金字塔', 'Mind the Thumb'],
        story: ['你替全團拍的吉薩合照，左邊那座金字塔每張都被你的拇指擋住。旅行社只好再租一天車。', 'Every Giza group photo shows two pyramids and your thumb. The tour company has to book the bus for another day.'],
        dog: ['我的爪子比金字塔還上相！', 'My paw stole the pyramid’s spotlight!'],
        choices: [{label: ['補付車資', 'Cover the bus fare'], effect: 'cash', amount: -420}]
      },
      {
        title: ['甘蔗汁的吸引力', 'A Sticky Situation'],
        story: ['甘蔗汁漏進背包，你把民宿的鑰匙和房東的貓黏在一起了。寵物美容師趕來救場。', 'Cane juice leaks in your bag. Your room key sticks to the innkeeper’s cat. A groomer comes to the rescue.'],
        dog: ['這下房東的貓自備鑰匙了！', 'Now the cat carries its own key!'],
        choices: [{label: ['付美容費', 'Pay the groomer'], effect: 'cash', amount: -240}]
      },
      {
        title: ['月台上的節拍', 'Platform Percussion'],
        story: ['你在亞斯文月台敲著行李箱打拍子。「鼓手，別停！」戴紅色圓筒帽的樂手領著整團加入，散場還分你一份打賞。', 'You drum on your suitcase at Aswan station. “Keep it up, drummer!” A bandleader in a red fez cues the band and splits the tips with you.'],
        dog: ['我的行李箱出道當鼓了！', 'My suitcase just made its drumming debut!'],
        choices: [{label: ['收下打賞', 'Pocket the tips'], effect: 'cash', amount: 260}]
      },
      {
        title: ['貓咪的翻譯員', 'Fluent in Cat'],
        story: ['開羅的貓只肯聽你指揮。廣告導演請你站在鏡頭後面，示範怎麼唸「鮪魚」。', 'Only you can get Cairo’s cats to look at the camera. A director hires you to stand behind it and say “tuna.”'],
        dog: ['我一說鮪魚，整條街都喵！', 'One “tuna” and the whole street meows!'],
        choices: [{label: ['領取片酬', 'Collect the fee'], effect: 'cash', amount: 400}]
      },
      {
        title: ['風沙來敲門', 'A Wall of Sand'],
        story: ['沙塵暴從西邊捲來。一轉眼，前面的駱駝只剩鈴鐺聲，大家都得放慢腳步。', 'A sandstorm rolls in from the west. The camel ahead vanishes, leaving only the sound of its bell. Everyone slows down.'],
        dog: ['看不見駱駝，耳朵來帶路！', 'Invisible camels, perfectly audible bells!'],
        choices: [{label: ['小心慢行', 'Take it slow'], effect: 'snow', amount: 1}]
      },
      {
        title: ['駱駝隊改道', 'A Caravan Detour'],
        story: ['沙丘把老路埋了，駱駝商隊這幾天都繞到隔壁區過夜。旅館老闆把空房招牌又放大了一倍。', 'A dune buries the old road. Caravans stop in the next district instead, and local inns double the size of their vacancy signs.'],
        dog: ['空房招牌比我的耳朵還醒目！', 'That vacancy sign outshines my ears!'],
        choices: [{label: ['調降房租', 'Lower the rates'], effect: 'slump', amount: 3}]
      },
      {
        title: ['會打哈欠的獅身人面像', 'The Yawning Sphinx'],
        story: ['麵包師傅烤出一尊會打哈欠的獅身人面像。大家特地住一晚，等它打第二個。', 'A baker makes a sphinx out of bread. It yawns. Visitors book rooms nearby to catch the next one.'],
        dog: ['烤餅打哈欠，我也好睏喔！', 'That yawning loaf makes me sleepy!'],
        choices: [{label: ['迎接住客', 'Welcome the guests'], effect: 'boom', amount: 3}]
      },
      {
        title: ['椰棗樹下的界碑', 'Under the Date Palm'],
        story: ['清點家產時，測量員在椰棗樹下找到一塊界碑。原來你還繼承了另一塊空地。', 'A surveyor finds a boundary stone under a date palm. Turns out the family left you one more plot of land.'],
        dog: ['椰棗樹下居然還能挖到地！', 'I dug up land under a date palm!'],
        choices: [{label: ['簽收地契', 'Sign the deed'], effect: 'land', amount: 1}]
      },
      {
        title: ['風吹來的禮物', 'Special Delivery'],
        story: ['一陣風把彩色降落傘吹到你腳邊。傘下綁著一個小包裹，收件人居然就是你。', 'A gust of wind drops a tiny parachute at your feet. Tied to it is a little parcel with your name on it.'],
        dog: ['包裹比我還會玩降落傘！', 'That parcel lands better than I do!'],
        choices: [{label: ['拆開看看', 'Unwrap it'], effect: 'gift', amount: 1}]
      },
      {
        title: ['廣場飛車', 'A Shortcut Too Far'],
        story: ['你騎著送貨三輪車抄近路，直接穿過封鎖中的廣場。警車已經在出口等你了。', 'Your delivery trike takes a shortcut through a closed square. A patrol car is waiting at the other end.'],
        dog: ['這條捷徑直通警察叔叔！', 'That shortcut led straight to the police!'],
        choices: [{label: ['停車配合', 'Pull over'], effect: 'jail', amount: 1}]
      },
      {
        title: ['棕櫚葉的新工作', 'A Clean Sweep'],
        story: ['一陣風吹落幾片老棕櫚葉。鄰居教你抽出葉脈，紮成兩把結實的掃帚。', 'A gust brings down some old palm fronds. Your neighbor shows you how to strip the leaves and tie the ribs into two sturdy brooms.'],
        dog: ['棕櫚葉一落地就有工作了！', 'Those palm leaves found work fast!'],
        choices: [{label: ['收好掃帚', 'Pack the brooms'], effect: 'sweep', amount: 2}]
      },
      {
        title: ['回音多一聲', 'One Echo Too Many'],
        story: ['你在石牆邊拍了兩下手，卻聽到第三聲。倒楣鬼從石牆後面探出頭，說這局跟定你了。', 'You clap twice by a stone wall and hear three claps back. Jinx peeks around the corner and falls into step beside you.'],
        dog: ['我才拍兩下，誰多拍一下？', 'Who added that third clap?'],
        choices: [{label: ['認命了', 'Here we go'], effect: 'jinx', amount: 3}]
      },
      {
        title: ['沙丘上的小腳印', 'Tiny Tracks'],
        story: ['你把迷路的大耳狐送回洞口。沙丘上亮起一串金色腳印，幸運女神正沿著腳印朝你走來。', 'You lead a lost fennec fox back to its den. Golden tracks light up the dune, and Lady Luck follows them your way.'],
        dog: ['大耳狐回家，換金腳印來了！', 'Golden tracks where the fox went home!'],
        choices: [{label: ['一起出發', 'Walk together'], effect: 'luck', amount: 3}]
      },
      {
        title: ['風向標的玩笑', 'About Face'],
        story: ['屋頂的風向標轉了半圈。你跟著轉身，正好接住風送來的轉向卡。', 'A rooftop weather vane spins halfway around. You turn with it and catch a Reverse card on the breeze.'],
        dog: ['風向標一轉，我也跟著轉！', 'The weather vane spun and so did I!'],
        choices: [{label: ['收下轉向卡', 'Keep the card'], effect: 'reverse', amount: 1}]
      },
      {
        title: ['六點到站', 'Right on the Dot'],
        story: ['開羅的計程車司機把兩顆骰子掛在後照鏡下。你猜中兩顆的點數，他讓你下次自己指定目的地。', 'Two dice dangle from a Cairo cabbie’s mirror. You call both numbers right, so next time you get to pick the exact stop.'],
        dog: ['後照鏡裡的骰子也聽我話！', 'Even the mirror dice obey me!'],
        choices: [{label: ['領取遙控雙骰', 'Take the dice'], effect: 'taxi', amount: 1}]
      },
      {
        title: ['路克索的第一道光', 'First Light in Luxor'],
        story: ['你幫路克索的熱氣球隊解開打結的繫繩。駕駛送你一張指定轉移卡：「下次倒楣鬼來纏你，就換牠去纏別人！」', 'You untangle a balloon crew’s ropes in Luxor. The pilot hands you a Pass the Jinx card. “Next time Jinx tags along, send him to someone else!”'],
        dog: ['繩結解開了，霉運也能解？', 'Does that work on bad luck, too?'],
        choices: [{label: ['收下指定轉移卡', 'Pocket the card'], effect: 'transfer', amount: 1}]
      },
      {
        title: ['比鬧鐘更準時', 'The Dawn Patrol'],
        story: ['民宿的公雞凌晨三點就開始叫。你跟牠輪流打哈欠到天亮，老闆答應下次不收房錢。', 'The guesthouse rooster starts at three in the morning. By sunrise you’re both yawning. The owner promises a free stay.'],
        dog: ['公雞三點叫，房租睡掉了！', 'Free rent for a 3 a.m. wake-up call!'],
        choices: [{label: ['拿免租券', 'Take the pass'], effect: 'shield', amount: 1}]
      },
      {
        title: ['遺忘在茶館的卷宗', 'Tea and Testimony'],
        story: ['你把落在茶館的卷宗送到法院。律師趕上開庭，特地留了一張出獄券給你。', 'You return a file left at a tea house just in time for a hearing. The lawyer leaves you a jail pass in thanks.'],
        dog: ['叼對卷宗比叼球還有用！', 'Fetching files pays better than fetching balls!'],
        choices: [{label: ['收好出獄券', 'Keep the pass'], effect: 'bail', amount: 1}]
      },
      {
        title: ['退役的三角錐', 'Off Duty'],
        story: ['路克索的單車賽結束了。裁判說你守路口守得好，送你一個選手簽名的三角錐。', 'You guard a junction during a bike race in Luxor. The marshal gives you a traffic cone signed by the riders.'],
        dog: ['第一次拿到會擋路的簽名！', 'My first autograph that stops traffic!'],
        choices: [{label: ['帶走路障', 'Pack the cone'], effect: 'barrier', amount: 1}]
      },
      {
        title: ['像海浪的沙牆', 'Surf’s Up in the Desert'],
        story: ['駱駝嚮導指著地平線說浪來了。你正想問哪來的海，沙塵暴已經追上整隊人馬。', 'Your guide points out a breaking wave on the horizon. Before you can ask where the sea is, a sandstorm catches the caravan.'],
        dog: ['說好是浪，怎麼滿嘴沙？', 'They promised waves, so why the sand?'],
        choices: [{label: ['拉緊頭巾', 'Cover up'], effect: 'snow', amount: 1}]
      },
      {
        title: ['不肯謝幕的鑽頭', 'Encore at the Roadworks'],
        story: ['飯店門口連夜修路，工人每鑽一下，床頭燈就閃一下。旅客紛紛要求打折。', 'Overnight drilling outside the hotel makes every bedside lamp flicker in time. Guests ask for a discount.'],
        dog: ['這盞床頭燈在跟電鑽跳舞！', 'My bedside lamp dances to the drill!'],
        choices: [{label: ['調整房價', 'Cut room rates'], effect: 'slump', amount: 3}]
      },
      {
        title: ['廣場露天電影節', 'Movies by Moonlight'],
        story: ['放映師把巨型銀幕架在廣場中央。附近旅館的陽台一夜之間成了最搶手的包廂。', 'A giant movie screen goes up in the town square. Hotel balconies become the hottest box seats in town overnight.'],
        dog: ['陽台變包廂，爆米花在哪？', 'Balcony seats, but where’s the popcorn?'],
        choices: [{label: ['開放訂房', 'Open bookings'], effect: 'boom', amount: 3}]
      },
      {
        title: ['廣播忘了關', 'Still on the Air'],
        story: ['你借車站麥克風找走失的朋友，開玩笑說今天火車全放假。站警請你去做筆錄。', 'You borrow the station microphone to find a friend and joke that the trains have the day off. Railway police want a word.'],
        dog: ['火車沒放假，換我去報到！', 'No holiday for trains or naughty dogs!'],
        choices: [{label: ['交還麥克風', 'Hand back the mic'], effect: 'jail', amount: 1}]
      },
      {
        title: ['夜宿的房客', 'A Guest in the Saddle'],
        story: ['一隻沙漠跳鼠把你租的駱駝鞍袋咬了個洞，還在裡面鋪好床。店家收了修補費。', 'A jerboa nibbles a hole in your rented saddlebag and makes itself a bed. The shop charges for repairs.'],
        dog: ['這位跳鼠房客付押金了嗎？', 'Did our tiny tenant pay a deposit?'],
        choices: [{label: ['付修補費', 'Pay for repairs'], effect: 'cash', amount: -190}]
      },
      {
        title: ['末班巴士', 'The Last Bus'],
        story: ['你揮著手電筒，讓司機看到金字塔旁的站牌下還有一整支足球隊。全隊搭上末班巴士，教練塞給你一筆謝禮。', 'You flash your torch at the last bus by the pyramids. The driver spots a whole football team waiting at the stop. Their coach slips you a reward.'],
        dog: ['手電筒一揮，整隊都上車啦！', 'One flash and the whole team’s aboard!'],
        choices: [{label: ['收下謝禮', 'Take the reward'], effect: 'cash', amount: 550}]
      }
    ]
  };
})(typeof module === 'object' && module.exports ? module.exports : window);
