// One bit per preference pair, in EI, SN, TF, JP order. 1 = same letter.
const pairings = {
  '1111': ['同一台收銀機的兩張小票','你才說「順便買個……」，AI 已經把它放進清單兩次。四個字母都一樣，還是往下看看，你們在哪些小事上各有堅持。','Two receipts, one register','You say “While we’re here…” and somehow the same item lands on the list twice. All four letters match. Check the individual picks for the fine print.'],
  '1110': ['同款腦袋，兩個時鐘','買什麼、為什麼買，你們一拍即合。至於現在就去，還是等靈感穿好鞋，兩位請慢慢協商。','Same brain, two clocks','You agree on what to buy and why. Now comes the negotiation. Do you leave at six, or when inspiration finds its shoes?'],
  '1101': ['一車兩票','你們已經走到同一排貨架，連停在哪裡都很有默契。只剩最後一盒餅乾，到底照規矩分，還是留給今天最需要甜食的人？','One cart, two votes','You roll down the same aisle and stop at the same shelf. Now, who gets the last cookie? Time for a fair split or a rescue mission for someone having a rough day?'],
  '1100': ['看同一部片，寫兩種結局','前半段你們笑在同一個地方。到了結尾，一位在想怎麼收得漂亮，另一位突然問主角今晚有沒有飯吃。','One movie, two endings','You laugh at the same scenes. At the finale, one of you wants to tie up loose ends. The other needs to know if the hero got dinner.'],
  '1011': ['雙鏡頭攝影組','出門節奏合拍，挑片也有共識。一台相機對準蛋糕的奶油紋，另一台已經拍出它的前世今生。','Two lenses, one crew','You keep the same pace and agree on the final cut. One camera catches every swirl of icing. The other gets the cake’s entire origin story.'],
  '1010': ['甜點實驗室','你們同意這杯飲料值得救。一個人在量冰塊，另一個人想把它改造成冰沙，吸管還在等最後通知。','Dessert lab','You agree the drink can be saved. One counts ice cubes while the other pitches a smoothie. The straw awaits further instructions.'],
  '1001': ['旅遊節目雙主持','旅程的節奏不用磨合。沿路一位能講出車站的每個出口，另一位正在替路邊小狗安排一段愛情故事。','Travel show cohosts','Your travel rhythm is a perfect fit. One of you knows every station exit. The other is plotting a rom-com for the dog outside.'],
  '1000': ['同頻開場，跨棚演出','開頭那句「好啊」非常同步。五分鐘後，你們手上分別拿著行程表和一顆想種在月球的番茄。','Same opener, different shows','You both say “Absolutely!” Five minutes later, one has an itinerary and the other has a tomato destined for the moon.'],
  '0111': ['一人開麥，一人掌鏡','你們看法很近，連怎麼收尾都合拍。要不要把討論過程也直播，就交給麥克風旁邊那位去爭取。','Mic and camera','You see things much the same way, right down to the ending. Whoever wants to livestream the whole discussion will have to make a pitch.'],
  '0110': ['購物清單與野餐墊','挑食材的眼光一致，連哪顆蘋果比較好都不用吵。問題是野餐到底要揪整群人，還是現在就找棵樹坐下？','The picnic committee','You can pick the perfect apple without a debate. The question is whether to invite the whole crew or find a tree and start lunch.'],
  '0101': ['一張地圖，兩位導遊','你們拿著同一張地圖，步調也剛剛好。遇到迷路的旅人，一位畫路線，另一位可能已經陪人走到轉角。','One map, two guides','Same map, same pace. A lost traveler asks for help. One guide draws directions. The other might already be walking them to the corner.'],
  '0100': ['同一張照片的兩則留言','你們都看到了照片裡那個小細節。接著一位想拉群組討論，一位已經默默做成自己的珍藏版。','One photo, two comments','You spot the same detail in a photo. One wants a group chat about it. The other quietly makes a collector’s edition.'],
  '0011': ['兩條路，同一個結帳口','一位繞去問人，一位靜靜把線索拼起來。走了兩條完全不同的路，最後竟然在同一盒冰淇淋前會合。','Meet at checkout','One asks around. One pieces clues together in silence. After two wildly different routes, you meet at the very same tub of ice cream.'],
  '0010': ['評審席的神祕盟友','兩位看比賽的方式天差地遠。直到亮分數牌的那一刻，才知道對方竟然也選了那隻跳舞的馬鈴薯。','Secret allies on the jury','You watch the show in wildly different ways. Then the scorecards go up. You both voted for the dancing potato.'],
  '0001': ['不約而同的節拍器','從去哪裡到吃什麼都值得開會。神奇的是，你們連什麼時候該結束這場會議都很有默契。','Matching metronomes','Where to go and what to eat both require a meeting. Somehow you agree on exactly when that meeting should end.'],
  '0000': ['購物車的四輪各自導航','一位出門買牛奶，另一位想養一頭牛。先說好今晚只要一杯熱可可，這組合就很有機會發明新口味。','Four wheels, four directions','One wants to buy milk. The other wants to adopt a cow. Agree on one cup of cocoa for tonight and you might invent a whole new flavor.']
};
const axisLines = [
  {E:['聊到店員熄燈，你們還在加開下一輪話題。','Even as the lights go out, you have another topic ready.'],I:['一起安靜十分鐘，兩份草稿同時出爐。','Ten quiet minutes later, two drafts appear.'],mix:['一位邊聊邊冒點子，另一位想好再開口。留一段安靜時間，兩邊都有好戲。','One thinks out loud, the other takes a beat. Leave a little silence for the second act.']},
  {S:['連餅乾少了兩片，你們都能分別提出證據。','You can both supply evidence for the two missing cookies.'],N:['看到一張星星貼紙，你們已經想好續集。','One star sticker and you both have a sequel in mind.'],mix:['一位看見三顆檸檬，一位看見一家檸檬水店。先試做一杯吧。','One sees three lemons. The other sees a lemonade stand. Start with a glass.']},
  {T:['兩人都想訂分配規則，最後一塊蛋糕快要有自己的憲法。','That last slice of cake is about to get its own constitution.'],F:['兩人都想把最後一片讓給對方，餅乾就這樣坐了半小時。','You both offer the other the last cookie. It sits there for half an hour.'],mix:['一位顧規則，一位顧心情。先問大家餓不餓，再談怎麼切蛋糕。','One watches the rules, one reads the room. Check who’s hungry before cutting the cake.']},
  {J:['你們連放空時間都約好了，還設了提醒。','Even your downtime has a calendar invite and a reminder.'],P:['兩人都說「到時候再看」，一路看到了甜點櫃。','You both say “Let’s see” and wander right up to the dessert counter.'],mix:['一位負責訂位，一位負責發現隔壁新開的店。記得先看取消期限。','One books a table. The other discovers the new place next door. Check the cancellation window.']}
];
