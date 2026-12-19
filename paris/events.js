/* The game supplies the amounts, odds and duration on screen. */
(function (scope) {
  'use strict';
  scope.ParisEvents = {
    chance: [
      {
        title: ['屋頂草莓園', 'Rooftop Strawberries'],
        story: ['蒙馬特的草莓熟了。果醬店想全收，市集也剛好空出攤位。', 'Your Montmartre strawberries are ripe. A jam maker wants the lot, but a market stall just opened up.'],
        choices: [
          {label: ['賣給果醬店', 'Take the offer'], effect: 'cash', amount: 300},
          {label: ['自己擺攤', 'Run the stall'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['塞納河上的歌聲', 'A Song on the Seine'],
        story: ['你在橋下練唱，連遊船都放慢了速度。船長招手邀你上台。', 'You rehearse under a bridge. A riverboat slows down to listen, and the captain waves you aboard.'],
        choices: [
          {label: ['包下整晚的秀', 'Produce the show'], effect: 'risk', amount: 0},
          {label: ['當暖場嘉賓', 'Open for the band'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['婚車迷航記', 'Get Me to the Wedding'],
        story: ['婚車繞著凱旋門轉個不停。你帶司機抄近路，剛好趕上婚禮。', 'A wedding car is stuck circling the Arc de Triomphe. Your shortcut gets the couple there just in time.'],
        choices: [
          {label: ['請司機順路載我', 'Catch a ride'], effect: 'taxi', amount: 1},
          {label: ['收下新人的謝禮', 'Take the thank-you gift'], effect: 'cash', amount: 360}
        ]
      },
      {
        title: ['旅館的神祕房客', 'The Mystery Guest'],
        story: ['閣樓每晚都傳出腳步聲。你找到了穿著小皮鞋的刺蝟，旅館老闆鬆了口氣。', 'Those footsteps in the attic belonged to a hedgehog in tiny dress shoes. The hotel manager is delighted.'],
        choices: [
          {label: ['領走懸賞', 'Claim the reward'], effect: 'cash', amount: 520},
          {label: ['當旅館的座上賓', 'Join the guest list'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['爪印拉花', 'Paw Print Lattes'],
        story: ['你發明的爪印拉花紅遍左岸。咖啡店想把它印在招牌上。', 'Your paw print latte art is all over the Left Bank. The café wants it on the sign.'],
        choices: [
          {label: ['一起經營', 'Become a partner'], effect: 'shares', amount: 5},
          {label: ['賣出設計稿', 'Sell the design'], effect: 'cash', amount: 460}
        ]
      },
      {
        title: ['可頌出庭作證', 'Exhibit A, a Croissant'],
        story: ['律師事務所拍廣告，你叼著證物跑錯棚，意外成了主角。', 'You wander onto a law firm’s film set with the evidence in your mouth. Suddenly you’re the star.'],
        choices: [
          {label: ['收下律師的名片', 'Keep the lawyer’s card'], effect: 'bail', amount: 1},
          {label: ['領取片酬', 'Take the acting fee'], effect: 'cash', amount: 320}
        ]
      },
      {
        title: ['金色的雨傘', 'The Golden Umbrella'],
        story: ['你替淋雨的旅人撐傘。雨停了，她收起翅膀，笑著說要陪你逛巴黎。', 'You share your umbrella with a stranger. When the rain stops, she folds her wings and asks to tag along.'],
        choices: [{label: ['知道了', 'OK'], effect: 'luck', amount: 3}]
      },
      {
        title: ['老唱片的祕密', 'Sleeve Notes'],
        story: ['舊唱片一直卡針。你拆開封套，掉出外公當年在巴黎買的證券。', 'An old record keeps skipping. As you open the sleeve, Grandpa’s long-lost Paris stock certificates flutter out.'],
        choices: [{label: ['知道了', 'OK'], effect: 'shares', amount: 3}]
      },
      {
        title: ['巴黎活地圖', 'Better Than GPS'],
        story: ['導航把車導進噴水池。幸好你及時提醒，司機說下次出門找他就好。', 'The GPS says to drive straight into a fountain. You stop the driver just in time. He owes you a lift.'],
        choices: [{label: ['知道了', 'OK'], effect: 'taxi', amount: 1}]
      },
      {
        title: ['翻身高手', 'The Mattress Critic'],
        story: ['你試睡到打呼的影片成了旅館招牌廣告。老闆替你留了間套房。', 'A video of you snoring becomes the hotel’s best ad. The owner keeps a suite ready for you.'],
        choices: [{label: ['知道了', 'OK'], effect: 'shield', amount: 1}]
      },
      {
        title: ['巴黎時裝週', 'Paris Fashion Week'],
        story: ['披著餐巾走錯伸展台，時尚雜誌搶著買你的封面照。', 'You stumble onto the runway in a napkin cape. Fashion magazines start bidding for the cover shot.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 700}]
      },
      {
        title: ['不融化的雪人', 'A Snowman in July'],
        story: ['甜點師把你的雪人素描做成馬林糖。客人排隊排到街角。', 'A pastry chef turns your snowman sketch into a meringue. The line wraps around the block.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 420}]
      },
      {
        title: ['小巷導覽員', 'Backstreet Tour'],
        story: ['你帶遊客穿過瑪黑區的小巷，找到巴黎最安靜的玫瑰庭院。', 'You lead a tour through the alleys of Le Marais to the quietest rose garden in Paris.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 350}]
      },
      {
        title: ['河畔書攤挖寶', 'A Bookseller’s Find'],
        story: ['塞納河畔買的食譜藏著名廚簽名。收藏家捨不得放手。', 'A cookbook from a riverside stall bears a famous chef’s signature. A collector just has to have it.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 610}]
      },
      {
        title: ['鐘樓報喜', 'Right on Time'],
        story: ['鐘樓停擺，你從齒輪裡挑出一顆榛果。鐘聲響起，廣場響起掌聲。', 'You pry a hazelnut out of the clock tower gears. As the bells chime, the crowd below cheers.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 480}]
      }
    ],
    fate: [
      {
        title: ['劇院大停電', 'Blackout at the Theater'],
        story: ['布幕才剛升起，舞台就暗了。你可以幫忙疏散，也能點起蠟燭演皮影戲。', 'The stage goes dark as the curtain rises. The audience needs ushers, unless you can save the night with shadow puppets.'],
        choices: [
          {label: ['表演皮影戲', 'Put on a shadow show'], effect: 'risk', amount: 0},
          {label: ['引導觀眾離場', 'Usher everyone out'], effect: 'cash', amount: 200}
        ]
      },
      {
        title: ['主廚失蹤了', 'Where’s the Chef?'],
        story: ['晚宴快開始了，主廚還在追偷走松露的松鼠。餐廳急著找人救場。', 'Dinner starts soon. The chef is still chasing a squirrel that stole the truffles. The restaurant needs help.'],
        choices: [
          {label: ['幫忙送餐', 'Wait tables'], effect: 'cash', amount: 300},
          {label: ['接手廚房', 'Take over the kitchen'], effect: 'risk', amount: 0}
        ]
      },
      {
        title: ['月台上的夜晚', 'Stranded at Midnight'],
        story: ['末班車剛走，站長翻了翻抽屜，找到合作車行和旅館的招待券。', 'You miss the last train. The station manager finds vouchers for a local cab company and a hotel.'],
        choices: [
          {label: ['叫車趕路', 'Call a cab'], effect: 'taxi', amount: 1},
          {label: ['就近過夜', 'Stay nearby'], effect: 'shield', amount: 1}
        ]
      },
      {
        title: ['飛到尼斯的行李', 'My Suitcase Went to Nice'],
        story: ['你人在巴黎，泳衣倒是先度假去了。航空公司讓你選擇補償方案。', 'You’re in Paris. Your swimsuit is having a lovely holiday on the Riviera. The airline offers compensation.'],
        choices: [
          {label: ['接受和解金', 'Settle now'], effect: 'cash', amount: 330},
          {label: ['看好旅遊業', 'Back the travel sector'], effect: 'shares', amount: 3}
        ]
      },
      {
        title: ['失物招領的皮箱', 'The Switched Suitcases'],
        story: ['你和律師在旅館拿錯皮箱。換回來後，律師與經理都想請你喝咖啡。', 'You swap suitcases with a lawyer by mistake. Once it’s sorted, both the lawyer and the hotel manager invite you for coffee.'],
        choices: [
          {label: ['認識旅館經理', 'Meet the manager'], effect: 'shield', amount: 1},
          {label: ['跟律師交朋友', 'Befriend the lawyer'], effect: 'bail', amount: 1}
        ]
      },
      {
        title: ['雨中的單車賽', 'A Race in the Rain'],
        story: ['雨勢太大，比賽臨時取消。主辦單位安排選手返程，也缺人整理器材。', 'The bike race is rained out. Organizers offer rides home and need a hand packing up.'],
        choices: [
          {label: ['留下來幫忙', 'Help pack up'], effect: 'cash', amount: 380},
          {label: ['搭接駁車', 'Take the shuttle'], effect: 'taxi', amount: 1}
        ]
      },
      {
        title: ['影子打了個噴嚏', 'A Sneeze in the Shadows'],
        story: ['路燈下，你的影子多了尖角。你停下腳步，背後傳來咯咯笑聲。', 'Under a streetlamp, your shadow sprouts horns. You stop walking. Something behind you giggles.'],
        choices: [{label: ['知道了', 'OK'], effect: 'jinx', amount: 3}]
      },
      {
        title: ['羅浮宮自拍風波', 'A Louvre Selfie Gone Wrong'],
        story: ['你把空畫框搬到窗邊自拍。警衛指著框底那張寫著「館藏」的標籤。', 'You carry an empty frame to the window for a selfie. A guard points to the museum inventory tag.'],
        choices: [{label: ['知道了', 'OK'], effect: 'jail', amount: 1}]
      },
      {
        title: ['起司大逃亡', 'The Great Cheese Escape'],
        story: ['買來的起司滾下蒙馬特山坡，把花店的玫瑰壓成了乾燥花。', 'Your wheel of cheese rolls down Montmartre and turns the florist’s roses into pressed flowers.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -280}]
      },
      {
        title: ['馬卡龍骨牌', 'Macaron Dominoes'],
        story: ['你只想拿最底下的開心果口味。整座馬卡龍塔都有意見。', 'You reach for the pistachio macaron at the bottom. The rest of the tower has other ideas.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -350}]
      },
      {
        title: ['噴水池加場演出', 'An Unscheduled Fountain Show'],
        story: ['你把泡泡浴倒進了廣場噴水池。清潔隊忙到天亮。', 'You pour bubble bath into the plaza fountain. The cleanup crew works until dawn.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -500}]
      },
      {
        title: ['鴿子搶鏡', 'Photobombed'],
        story: ['你替新人拍的婚紗照，全都對焦在同一隻鴿子身上。只好重拍。', 'Every wedding photo you took is in perfect focus. On the pigeon. Time for a reshoot.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -420}]
      },
      {
        title: ['會漏雨的帽子', 'A Leaky Beret'],
        story: ['古董市集買的貝雷帽遇雨掉色，旅館的白沙發變成了粉紅色。', 'Your vintage beret bleeds dye in the rain. The hotel’s white sofa is now pink.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: -240}]
      },
      {
        title: ['迷路的模特兒', 'Lost and Found'],
        story: ['你迷路闖進美術教室。等問到路，全班都畫完了你的肖像。', 'You wander into an art class to ask for directions. By the time you get an answer, everyone’s drawn your portrait.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 260}]
      },
      {
        title: ['替身穿幫', 'A Stunt Double’s Debut'],
        story: ['你誤闖電影片場，把追逐戲演成喜劇。導演決定保留這段。', 'You accidentally turn a movie chase into a comedy. The director insists on keeping the take.'],
        choices: [{label: ['知道了', 'OK'], effect: 'cash', amount: 400}]
      }
    ]
  };
})(typeof module === 'object' && module.exports ? module.exports : window);
