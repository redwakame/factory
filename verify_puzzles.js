'use strict';

// 在 repo 根目錄執行 node verify_puzzles.js，不需安裝套件，也不會在遊戲中載入。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadBank(file, key) {
  const browser = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), { window: browser });
  return browser[key];
}
const text = s => typeof s === 'string' && !!s.trim();
const normalized = s => s.normalize('NFKC').replace(/\s+/g, '');

function validate(puzzles, lang) {
  const titles = new Set();

  assert.ok(Array.isArray(puzzles));
  assert.equal(puzzles.length, 108, '總關數');
  for (const [index, p] of puzzles.entries()) {
    const tag = lang + ' 第 ' + (index + 1) + ' 關';
    assert.equal(p.bankId, index + 1, tag + ' 題號不連續');
    for (const field of ['title', 'scene', 'question', 'answerId', 'explanation']) {
      assert.ok(text(p[field]), tag + ' 缺少 ' + field);
    }
    assert.ok(!titles.has(normalized(p.title)), tag + ' 標題重複');
    titles.add(normalized(p.title));
    assert.ok(Number.isInteger(p.difficulty) && p.difficulty >= 1 && p.difficulty <= 5, tag + ' 難度');
    for (const list of [p.clues, p.bonusHints]) {
      assert.ok(Array.isArray(list) && list.length >= 2 && list.every(text), tag + ' 線索或提示不完整');
      assert.equal(new Set(list.map(normalized)).size, list.length, tag + ' 重複線索或提示');
    }
    assert.equal(p.bonusHints.length, 2, tag + ' 應有兩條加碼提示');
    assert.ok(Array.isArray(p.options) && p.options.length === 4, tag + ' 選項數');
    for (const [i, option] of p.options.entries()) {
      assert.equal(option.id, 'opt' + i, tag + ' 選項 ID');
      assert.ok(text(option.label) && text(option.icon), tag + ' 選項內容');
    }
    if (lang === 'EN') {
      const copy = [p.title, p.scene, p.question, ...p.clues, ...p.bonusHints, p.explanation,
        ...p.options.map(o => o.label)];
      for (const field of copy) assert.doesNotMatch(field, /\p{Script=Han}/u, tag + ' 英文版含漢字');
    }
    assert.equal(new Set(p.options.map(o => normalized(o.label))).size, 4, tag + ' 選項文字重複');
    assert.equal(p.options.filter(o => o.id === p.answerId).length, 1, tag + ' 答案 ID');
  }
}

// 將題意獨立寫成限制式。完整配置可能不只一種，但題目問的選項必須唯一。
// 題幹、線索或選項順序有改動時，也要一併核對下方對應關卡的模型。
const range = n => Array.from({ length: n }, (_, i) => i);
function perm(values) {
  if (values.length < 2) return [values];
  return values.flatMap((v, i) => perm(values.filter((_, j) => i !== j)).map(rest => [v, ...rest]));
}

// 兩份題庫各自執行所有模型。等價的線索共用位置代號，字謎則讀取各語言的選項與字串。
function solve(puzzles, lang) {
  validate(puzzles, lang);
  const checked = new Map();
  function check(id, possible) {
    assert.ok(!checked.has(id), '重複驗算第 ' + id + ' 關');
    const p = puzzles[id - 1];
    const candidates = [...new Set(possible)];
    const tag = lang + ' 第 ' + id + ' 關〈' + p.title + '〉';
    assert.equal(candidates.length, 1, tag + ' 無解或有多解 ' + JSON.stringify(candidates));
    const i = candidates[0];
    assert.ok(Number.isInteger(i) && i >= 0 && i < 4, tag + ' 選項索引錯誤');
    assert.equal(p.options[i].id, p.answerId, tag + ' 答案與推導不符');
    checked.set(id, p.options[i].id);
  }

  const context = {
    check, puzzles, english: lang === 'EN',
    labels: id => puzzles[id - 1].options.map(o => o.label)
  };
  for (const group of [intro, neighborhood, travel, campus, workshop, market, mystery, coast, museum]) {
    group(context);
  }
  assert.equal(checked.size, puzzles.length, lang + ' 每關都要有對應的驗算');
  console.log('PASS ' + lang + ' 1–108 關欄位完整，每關 4 個不同選項、2 條加碼提示，邏輯模型均推得唯一正解。');
  return checked;
}

// 第 1–8 關。位置與顏色依題目列出的順序從 0 編號。
function intro({ check }) {
  const three = perm(range(3));
  const four = perm(range(4));
  // 1 花花沒到，豆豆緊跟蔥蔥，糰糰殿後。
  check(1, three.filter(([d, c, t]) => d === c + 1 && t === 2).map(row => row.indexOf(0)));
  // 2 布丁沒上屋頂。依序檢查三隻貓的話，推倒者是唯一說謊者。
  check(2, range(3).filter(i => [i !== 0, i !== 0, i === 0].every((truth, j) => truth === (i !== j))));
  // 3 露露緊鄰且早於晴晴。
  check(3, four.filter(([a, q, l, y]) => a < q && l + 1 === q && y === 1 && a !== 3)
    .map(row => row.indexOf(3)));

  // 四人各從三項中選一項，三項皆有人選。
  const choices = range(81).map(n => range(4).map(i => Math.floor(n / 3 ** i) % 3))
    .filter(row => new Set(row).size === 3);
  const windowSeats = [];
  for (const seats of four) {
    if (seats[3] !== 2 || seats[1] === 1) continue;
    for (const drinks of choices) {
      if (drinks[0] !== 0 || drinks[2] !== 1 || drinks.filter(d => d === 2).length !== 1) continue;
      if (seats[drinks.indexOf(2)] === 0) windowSeats.push(seats.indexOf(0));
    }
  }
  check(4, windowSeats);
  // 5 小雨未到。帽子依紅藍灰、飲料依咖啡紅茶果汁編號。
  check(5, three.flatMap(hats => three.filter(drinks =>
    drinks[0] === 0 && drinks[2] === 1 && hats[1] !== 0 &&
    drinks[hats.indexOf(0)] !== 1 && drinks[hats.indexOf(1)] !== 2).map(() => hats.indexOf(2))));
  // 6 最後離開的人說謊。
  check(6, four.filter(([a, b, c, d], i) => [b < a, c === 3, d > b, d === 0]
    .every((truth, j) => truth === (four[i][j] !== 3))).map(row => row.indexOf(3)));
  // 7 塔頂是唯一燈色搭配正確的房間。
  check(7, four.flatMap(rooms => four.filter(lamps =>
    rooms[2] === 1 && lamps[3] === 0 && lamps[0] !== 3 && ![3, 0].includes(rooms[1]) &&
    rooms.every((room, i) => (room === lamps[i]) === (room === 0))).map(() => rooms.indexOf(2))));
  // 8 列出房間、毛巾與泡湯時段的所有配置，收集每位拿紫色毛巾者。
  const purple = [];
  for (const rooms of choices.filter(r => r[0] === 1 && r[2] === 2 && r[3] !== 2)) {
    for (const colors of choices.filter(c => c[0] === 0)) {
      if (rooms.some((room, i) => room === 0 && colors[i] === 1)) continue;
      for (const times of choices.filter(t => t[2] === 2 && t[1] === 1)) {
        if (times.some((time, i) => (colors[i] === 2 && time !== 0) || (rooms[i] === 1 && time === 0))) continue;
        purple.push(...range(4).filter(i => colors[i] === 2));
      }
    }
  }
  check(8, purple);
}

// 第 9–20 關
function neighborhood({ check, english, labels, puzzles }) {
  // 9. 依口味、是否加蛋還原每份吐司的旗色與支數。
  const toast = ['薯泥加蛋', '火腿加蛋', '火腿無蛋', '薯泥無蛋'];
  check(9, range(4).filter(i => {
    const color = toast[i].startsWith('火腿') ? '粉紅' : '白';
    const flags = toast[i].endsWith('加蛋') ? 2 : 1;
    return color === '粉紅' && flags === 1;
  }));

  // 10. 下限包含 90，上限不含 120。
  const heights = [89, 120, 125, 90];
  check(10, range(4).filter(i => heights[i] >= 90 && heights[i] < 120));

  // 11. 換到對面看，左右順序顛倒。
  const fish = ['紅', '黃', '藍', '綠'];
  const view = ['綠', '藍', '黃', '紅'].reverse();
  check(11, range(4).filter(i => fish[i] === view[1]));

  // 12. 付現金額等於飯糰、兩瓶豆漿與找零的總和。
  const prices = [19, 25, 31, 50];
  check(12, range(4).filter(i => 31 + 2 * prices[i] + 19 === 100));

  // 13. 順時針以四分之一圈為一步。
  const compass = ['上', '右', '下', '左'];
  const direction = compass[(compass.indexOf('右') + 2 + 1) % 4];
  check(13, range(4).filter(i => ['上', '下', '左', '右'][i] === direction));

  // 14. 中文拆偏旁，英文則從線索中的兩個單字各取一半。
  if (english) {
    const [a, b] = puzzles[13].clues.map(c => c.match(/\b[A-Z]{4}\b/)[0]);
    const word = a.slice(0, 2) + b.slice(2);
    check(14, [labels(14).indexOf(word)]);
  } else {
    const parts = { 林: '木木', 淋: '氵林', 沫: '氵末', 沐: '氵木' };
    check(14, range(4).filter(i => parts[labels(14)[i]] === '氵木'));
  }

  // 15. 星期一到星期日共交班六次。
  const duty = ['琪琪', '小傑', '元元', '小滿'];
  const sunday = duty[(duty.indexOf('小傑') + 6) % duty.length];
  check(15, range(4).filter(i => ['小傑', '元元', '小滿', '琪琪'][i] === sunday));

  // 16. 補回第 5、6 顆後，整串正讀與反讀相同。
  const pairs = ['黃藍', '藍黃', '白藍', '黃白'];
  check(16, range(4).filter(i => {
    const beads = '白藍黃紅' + pairs[i] + '白';
    return beads === [...beads].reverse().join('');
  }));

  // 17. 各信封的相片原主，依序為阿捷、米香、茶茶、夏天的信封。
  check(17, perm(range(4))
    .filter(photos => photos[1] === 2 && photos.filter((owner, i) => owner !== i).length === 2)
    .map(photos => photos.indexOf(1)));

  // 18. 把移動的硬幣還原後，兩邊必須相等。
  const coins = [3, 5, 6, 8];
  check(18, range(4).filter(i => 5 + coins[i] === 11 - coins[i]));

  // 19. 依百、十、個位比較。
  const tickets = ['426', '642', '462', '264'];
  check(19, range(4).filter(i => {
    const [a, b, c] = [...tickets[i]].map(Number);
    return b > a && b > c && c > a;
  }));

  // 20. 依日、月、雲的順序記錄燈號，亮暗互換等同位元 XOR。
  const lights = [0b110, 0b101, 0b011, 0b111];
  const starfish = 0b110, shell = 0b011;
  check(20, range(4).filter(i => lights[i] === (starfish ^ shell)));
}

// 第 21–36 關
function travel({ check }) {
  const four = range(4);

  // 21 登船券的圖案必須同時符合相鄰關係與星形標記。
  const tickets = ['貝魚星', '月魚貝', '魚貝星', '魚星貝'];
  check(21, four.filter(i => tickets[i].includes('魚貝') && tickets[i].includes('星')));

  // 22 北、東、南、西依序編號。左轉一步，再看背後必須是東。
  check(22, four.filter(i => (i + 3 + 2) % 4 === 1));

  // 23 全部換算成 13:00 之後的分鐘數，取第一班來得及的車。
  const bus = [53, 57, 60, 66];
  check(23, four.filter(i => bus[i] >= 48 + 9 + 2 + 3).slice(0, 1));

  // 24 兩張合照的人次，扣除重複的人數後應等於全團人數。
  check(24, four.filter(i => 9 + 7 - [2, 3, 4, 6][i] === 13));

  // 25 依序交換各人當時背著的包，再找終點時阿金背包的原主。
  const bags = four.slice();
  for (const [a, b] of [[1, 3], [1, 0], [0, 2]]) [bags[a], bags[b]] = [bags[b], bags[a]];
  check(25, four.filter(i => bags[2] === i));

  // 26 列出兩張卡各自可能使用的印泥，取交集。
  const inks = ['紅藍', '藍黃'];
  check(26, four.filter(i => inks.every(pair => pair.includes('紅藍黃黑'[i]))));

  // 27 封閉一條步道，檢查三個「只要開放，就一定開放」。
  check(27, four.filter(closed => [0, 1, 2].every(i => i === closed || i + 1 !== closed)));

  // 28 從週一零時起算，將錄音長度與時差都換算成分鐘。
  const times = [22, 23, 26, 24].map(hour => hour * 60 + 15);
  check(28, four.filter(i => times[i] === 23 * 60 + 40 + 35 + 120));

  // 29 依選項順序編號，本島為 4。四島各停一次，最後才回本島。
  const routes = [[1, 3], [0, 3], [1], [4], [0, 2]];
  const trips = perm(four).filter(order =>
    [4, ...order].every((from, i) => routes[from].includes(order[i] ?? 4)));
  check(29, trips.map(order => order[1]));

  // 30 檢查輪胎數與滿座人數。
  const bikes = 22 / 2;
  check(30, four.filter(i => bikes + [4, 5, 6, 7][i] === 18));

  // 31 各船位置。沿每一排與每一直行分別找最先看到的船。
  const cells = [5, 3, 4, 7, 2];
  const sight = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 4, 7], [2, 5, 8], [3, 6, 9]];
  const visible = sight.map(line => line.find(cell => cells.includes(cell)));
  check(31, four.filter(i => !visible.includes(cells[i])));

  // 32 外套與毯子各選一件，超重的組合不列入。
  const gear = [[3, 4], [5, 7], [2, 3], [4, 5]];
  const scores = [[0, 2], [0, 3], [1, 2], [1, 3]].map(([a, b]) =>
    gear[a][0] + gear[b][0] <= 7 ? gear[a][1] + gear[b][1] : -1);
  check(32, four.filter(i => scores[i] === Math.max(...scores)));

  // 33 消毒結束的那一分鐘即能再借。最多同時占用的台數即為需求量。
  const loans = [[0, 20], [10, 30], [23, 35], [25, 40]];
  const demand = loans.map(([t]) => loans.filter(([a, b]) => a <= t && t < b + 5).length);
  check(33, four.filter(i => i + 1 === Math.max(...demand)));

  // 34 正負代表上下，絕對值 1、2 分別代表白、紅。
  const reflection = [2, -1, 1, -2].map(arrow => -arrow);
  const turned = reflection.reverse().map(arrow => -arrow);
  check(34, four.filter(i => [1, -1, 2, -2][i] === turned[1]));

  // 35 找出第一個同時鳴笛的時刻。
  const whistle = range(60).find(t => t % 8 === 0 && t >= 4 && (t - 4) % 10 === 0);
  check(35, four.filter(i => [12, 16, 20, 24][i] === whistle));

  // 36 列舉全部六種分組，不能只比對有列出的四個選項。
  const pairs = [[0, 1], [1, 2], [0, 2], [0, 3]];
  const groups = perm(four).filter(([a, b, c, d]) => a < b && c < d);
  check(36, groups.filter(([a, b]) => {
    const [nan, qiu, , gui] = four.map(i => a === i || b === i);
    return [!nan, qiu, nan === qiu, nan === gui].filter(Boolean).length === 3;
  }).map(([a, b]) => pairs.findIndex(([x, y]) => x === a && y === b)));
}

// 第 37–52 關
function campus({ check, english, labels }) {
  const four = range(4);
  const orders = perm(four);
  // 37：枚舉六場勝負。選手依序是子謙、思妤、岳衡、立言。
  const games = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  const reports = [[1,0],[3,1],[3,2],[2,0]];
  check(37, range(64).flatMap(mask => {
    const wins = four.map(() => []);
    games.forEach(([a,b], i) => (mask & (1 << i)) ? wins[a].push(b) : wins[b].push(a));
    if (wins[0].length !== 2 || !wins[3].includes(0) || !wins[2].includes(1) ||
        wins[1].length !== 1 || wins[3].length !== 2) return [];
    return four.filter(i => wins[reports[i][0]].includes(reports[i][1]));
  }));

  // 38. 五張卡的末字（字母）和下一張的首字（字母）相同。
  const cards = [...labels(38), english ? 'ACTION' : '新聞'];
  check(38, perm(cards).filter(p => four.every(i => p[i].endsWith(p[i + 1][0])))
    .map(p => cards.indexOf(p[2])));

  // 39：七個起音逐一試奏。
  check(39, range(7).map(i => i + 1).filter(x => x + 4 <= 7 && x + 2 + x + 4 === 12)
    .map(x => [2,3,5,4].indexOf(x + 1)));

  // 40：前排位置 0、1、2，後排 3、4、5。依選項，再接阿文、阿莘。
  check(40, perm(range(6)).filter(([qin,ying,li,sen,wen]) =>
    li >= 3 && Math.abs(li - qin) === 1 && Math.abs(li - ying) === 1 &&
    sen + 3 === li && wen + 3 === qin && wen >= 0 && wen < sen
  ).map(p => p.indexOf(p[5] + 3)));

  // 41：以芊芊、阿禾、育安、曉月為序，p[i] 是 i 抽到的人。
  const records = [[3,2],[1,0],[1,3],[2,1]];
  check(41, orders.filter(p => p.every((v,i) => v !== i && p[v] !== i) && p[0] === 2 && p[3] !== 0)
    .flatMap(p => four.filter(i => p[records[i][0]] === records[i][1])));

  // 42：甲、乙、丙、丁四管，酸、中、鹼分別為 -1、0、1。
  check(42, orders.map(p => p.map(i => [-1,-1,0,1][i])).filter(([a,b,c,d]) =>
    a >= 0 && b >= 0 && [b,c,d].filter(v => v === 1).length === 1
  ).map(p => [p[1],p[2],p[3],p[0]].indexOf(0)));

  // 43：需要某本書時，只能繼續放書，或掃走最上層的那一本。
  const scans = labels(43).map(normalized);
  check(43, four.filter(i => {
    const queue = [...(english ? 'ABCD' : '甲乙丙丁')], stack = [];
    return [...scans[i]].every(book => {
      while (queue.length && stack[stack.length - 1] !== book) stack.push(queue.shift());
      return stack.pop() === book;
    });
  }));

  // 44：按蓋一、二、三個章的卡片張數，核對總章數。
  check(44, range(28).filter(n => n + 2 * (30 - 3 - n) + 3 * 3 === 20 + 18 + 14)
    .map(n => [8,14,11,16].indexOf(n)));

  // 45：取消佳霖的第一跳，比完最遠成績再比第二遠。
  const jumps = [[421,459,447],[463,459,446],[457,458,455],[459,436,445]];
  jumps[1].shift();
  jumps.forEach(row => row.sort((a,b) => b - a));
  check(45, four.filter(i => jumps.every(([a,b]) =>
    jumps[i][0] > a || (jumps[i][0] === a && jumps[i][1] >= b))));

  // 46：逐顆計算四個外側面及頂面，底面不算。
  let pieces = 0;
  for (const x of range(4)) for (const y of range(3)) for (const z of range(3)) {
    if ([x === 0,x === 3,y === 0,y === 2,z === 2].filter(Boolean).length === 2) pieces++;
  }
  check(46, four.filter(i => [16,14,10,18][i] === pieces));

  // 47：選票用兩個名字的編號表示，依序為恩恩、阿和、晴子、樂樂。
  const splits = ['01','02','03','12','13','23'];
  const ballots = four.map(i => splits.filter(s => !s.includes(String(i))));
  const possible = new Set();
  for (const a of ballots[0]) for (const b of ballots[1]) {
    for (const c of ballots[2]) for (const d of ballots[3]) {
      const votes = [a,b,c,d];
      if (a.includes('3') && [2,2,3,1].every((n,i) =>
        votes.filter(s => s.includes(String(i))).length === n)) votes.forEach(s => possible.add(s));
    }
  }
  check(47, ['02','12','13','01'].flatMap((s,i) => possible.has(s) ? [] : [i]));

  // 48：兩次咬合分別改變轉向及轉數。
  const turnsB = -1.5 * 12 / 18, turnsC = -turnsB * 18 / 24;
  check(48, four.filter(i => [-8,6,8,-6][i] === -8 * turnsC));

  // 49：各圖案的印刷次序，從背面看到的那層比較早印。
  check(49, orders.filter(([pine,star,wave,bird]) => pine < bird && wave < pine && bird < star)
    .map(p => p.indexOf(0)));

  // 50：奇偶頁互為背面，同一面的兩頁和為 25。
  const sheet = [7,8].flatMap(n => [n, 1 + 24 - n]);
  check(50, four.filter(i => sheet.includes([6,15,19,17][i])));

  // 51：每對最多超越一次，所以交換次數就是終點排序的逆序數。
  const inversions = p => p.reduce((s,v,i) => s + p.slice(i + 1).filter(w => w < v).length, 0);
  check(51, orders.filter(p => inversions(p) === 4 && p[2] === 3 && p[3] === 0)
    .map(p => [1,2,3,0].indexOf(p[0])));

  // 52：窮舉合法的工作先後與人員指派，依前置工作及場務可用時間計算完工時間。
  const durations = [8,6,4,5,5], prerequisites = [[],[],[],[0,2],[1]];
  let fastest = Infinity;
  for (const order of perm(range(5))) for (const team of range(32)) {
    const free = [0,0], done = [];
    for (const job of order) {
      const who = (team >> job) & 1;
      if (prerequisites[job].some(k => done[k] === undefined)) break;
      done[job] = Math.max(free[who], ...prerequisites[job].map(k => done[k])) + durations[job];
      free[who] = done[job];
    }
    if (order.every(job => done[job] !== undefined)) fastest = Math.min(fastest, Math.max(...free));
  }
  check(52, four.filter(i => [15,14,16,17][i] === fastest));
}

// 第 53–68 關
function workshop({ check, english, labels, puzzles }) {
  const ids = range(4);
  const orders = perm(ids);

  // 53. 以 13:00 為第 0 分鐘，訪談的半小時必須整段落在空檔。
  check(53, ids.filter(i => {
    const start = [5, 25, 120, 100][i], end = start + 30;
    return ((start >= 10 && end <= 75) || (start >= 100 && end <= 150)) &&
      (end <= 50 || start >= 90) && (end <= 80 || start >= 110);
  }));

  // 54. 先還原燈到紙偶的距離，再移動紙偶。
  const initialDistance = 18 * 120 / 48;
  check(54, ids.filter(i => [36, 33, 42, 64][i] * (initialDistance + 15) === 18 * 120));

  // 55. 每個日期先拆成十進位數字，再數出所有的 1。
  const digits = range(31).map(i => i + 1).join('');
  check(55, ids.filter(i => [16, 14, 12, 13][i] === [...digits].filter(d => d === '1').length));

  // 56. 與接收值逐格比較。
  const codes = ['01011', '10001', '00100', '11110'];
  check(56, ids.filter(i => [...codes[i]].filter((bit, k) => bit !== '01111'[k]).length === 1));

  // 57. 只加總原版閃電之前的剪接變化。
  const edits = [[35, -15], [50, 8], [70, 5]];
  const lightning = edits.reduce((t, [at, delta]) => at < 58 ? t + delta : t, 58);
  check(57, ids.filter(i => [43, 56, 66, 51][i] === lightning));

  // 58. 讀取實際排版字串，行首不能放標點。
  let copy = puzzles[57].scene.match(/[「“]([^」”]+)[」”]/)[1];
  const marks = english ? ',.' : '，。';
  for (let row = 0; row < 2; row++) copy = copy.slice(marks.includes(copy[6]) ? 5 : 6);
  check(58, [labels(58).indexOf(copy[0])]);

  // 59. 找出所有合法三人組的交集，五位依序為主編、法務、插畫師、校對、譯者。
  const teams = perm(range(5)).map(order => order.slice(0, 3)).filter(team => {
    const [editor, law, art, , translator] = range(5).map(i => team.includes(i));
    return (editor || art) && (!editor || law) && !(law && art) && art === translator;
  });
  check(59, range(5).filter(i => teams.length && teams.every(team => team.includes(i))));

  // 60. 用各語言的按鍵與選項模擬相鄰消字。
  const keys = english ? 'WMF?PPMSS' : '風山火?林林山海海';
  check(60, ids.filter(i => {
    let text = '';
    for (const ch of keys.replace('?', labels(60)[i])) {
      text = text.endsWith(ch) ? text.slice(0, -1) : text + ch;
    }
    return text === keys[0];
  }));

  // 61. 推出同一件合金在三台秤上的讀數再取平均。
  const a = 246, b = a - 5, c = b - 8;
  check(61, ids.filter(i => [241, 240, 238, 245][i] * 3 === a + b + c));

  // 62. 窮舉四段成品各自從哪根木條取下，每段另損耗 4 毫米。
  const scraps = [];
  for (const mask of range(16)) {
    const lengths = [1200, 1200];
    [680, 620, 440, 400].forEach((size, i) => { lengths[(mask >> i) & 1] -= size + 4; });
    if (Math.min(...lengths) >= 0) scraps.push(...lengths);
  }
  check(62, ids.filter(i => [132, 176, 172, 180][i] === Math.max(...scraps)));

  // 63. 列舉四分鐘的升降指令，排除連降三次和超出溫度範圍者。
  const temperatures = [];
  for (const sequence of range(16)) {
    const moves = sequence.toString(2).padStart(4, '0');
    if (moves.includes('000')) continue;
    let t = 4;
    const values = [...moves].map(x => t += x === '1' ? 2 : -1);
    if (values.every(v => v >= 3 && v <= 6) && values.includes(6)) temperatures.push([3, 4, 5, 6].indexOf(t));
  }
  check(63, temperatures);

  // 64. 測試結果把候選分成兩組，每組都需能用剩下兩次二選一辨別。
  const defects = range(15).map(i => i + 1).filter(n => n > 3 && n <= 11);
  check(64, ids.filter(i => {
    const bad = defects.filter(n => n <= [7, 6, 8, 9][i]).length;
    return Math.max(bad, defects.length - bad) <= 2 ** 2;
  }));

  // 65. 每張選票四個分數各用一次，驗算橋影高於潮汐、月蝕領先一分。
  check(65, orders.filter(([field, moon, bridge, tide]) =>
    bridge > tide && 6 + moon === 1 + Math.max(7 + field, 5 + bridge, 6 + tide)
  ).map(votes => votes.indexOf(0)));

  // 66. 從線索讀取三個片段，用四種字卡窮舉七格片頭。
  const alphabet = labels(66);
  const strips = [...puzzles[65].clues[1].matchAll(/[「“]([^」”]+)[」”]/g)]
    .map(m => m[1].split(english ? ' ' : '').map(word => alphabet.indexOf(word)).join(''));
  assert.equal(strips.length, 3);
  const frames = [];
  for (const code of range(4 ** 7)) {
    const clip = code.toString(4).padStart(7, '0');
    if (strips.every(part => clip.includes(part))) frames.push(Number(clip[3]));
  }
  check(66, frames);

  // 67. 對每種順序，各件商品在拍完且修圖師有空時立即開修。
  check(67, orders.filter(order => {
    let photo = 0, retouch = 0;
    for (const i of order) {
      photo += [3, 2, 1, 4][i];
      retouch = Math.max(retouch, photo) + [4, 1, 3, 2][i];
    }
    return retouch <= 11;
  }).map(order => order[1]));

  // 68. 依移液順序逐次更新，不能逆推成同一時間全部流通。
  check(68, ids.filter(source => {
    const glowing = new Set([source]);
    for (const [from, to] of [[0, 3], [1, 3], [2, 0], [1, 2], [2, 1]]) {
      if (glowing.has(from)) glowing.add(to);
    }
    return glowing.size === 3 && glowing.has(3);
  }));
}

// 第 69–84 關
function market({ check, english, labels, puzzles }) {
  // 69. 以雞排的可能價格逐一還原另外兩種單價。
  const bills = [];
  for (const chicken of range(101)) {
    const yam = 120 - chicken, tofu = 100 - chicken;
    if (yam + 2 * tofu === 95) bills.push(chicken + 2 * yam + tofu);
  }
  check(69, bills.map(cost => [185, 175, 190, 195].indexOf(cost)));

  // 70. 由第一個空格嘗試向右或向下鋪紅紙，檢查是否能鋪滿。
  function tile(open) {
    if (!open.length) return true;
    const [pos, ...rest] = open;
    const next = pos % 4 === 3 ? [pos + 4] : [pos + 1, pos + 4];
    return next.some(n => rest.includes(n) && tile(rest.filter(x => x !== n)));
  }
  const gold = [11, 5, 10, 15];
  check(70, range(4).filter(i => tile(range(16).filter(n => n !== 0 && n !== gold[i]))));

  // 71. 三種原料各有兩種選擇。
  const drinks = [];
  for (const mint of [true, false]) for (const osmanthus of [true, false]) {
    for (const lemon of [true, false]) {
      if (mint === osmanthus || (!mint && !lemon)) continue;
      if ((lemon && osmanthus) || (!lemon && !osmanthus)) continue;
      drinks.push(mint ? (lemon ? 3 : 1) : (lemon ? 0 : 2));
    }
  }
  check(71, drinks);

  // 72. 各步驟都必須能整除。
  check(72, [80, 84, 88, 96].flatMap((start, i) => {
    const a = start * 3 / 4 - 1, b = a / 2 - 1, c = b * 2 / 3 - 2;
    return [a, b].every(Number.isInteger) && c === 18 ? [i] : [];
  }));

  // 73. 分開追蹤總體積和咖啡量。
  const cups = [{ml: 240, coffee: 0}, {ml: 180, coffee: 180}];
  for (const [from, to, ml] of [[0, 1, 60], [1, 0, 80], [0, 1, 65]]) {
    const coffee = cups[from].coffee * ml / cups[from].ml;
    cups[from].ml -= ml; cups[from].coffee -= coffee;
    cups[to].ml += ml; cups[to].coffee += coffee;
  }
  check(73, [[120, 145, 150, 135].indexOf(cups[1].coffee)]);

  // 74. 順序為午仔、鱸魚、石斑、金鯧。
  const weights = range(9).map(i => i + 1), fish = [];
  for (const a of weights) for (const b of weights) {
    for (const c of weights) for (const d of weights) {
      const load = [a, b, c, d];
      if (new Set(load).size < 4) continue;
      if (a+c > b+d && c+d > a+b && c+b > a+d) fish.push(load.indexOf(Math.max(...load)));
    }
  }
  check(74, fish);

  // 75. 固定豆花在位置 0，順時針為正向。0–3 號攤位依選項順序，4 為烤玉米。
  check(75, perm([0, 1, 2, 3, 4]).flatMap(order => {
    const ring = [5, ...order], corn = ring.indexOf(4);
    if (ring[3] !== 3 || Math.abs(corn - 3) !== 1 || ring.indexOf(0) > corn) return [];
    if (ring.indexOf(1) + 1 !== ring.indexOf(2)) return [];
    return [ring[(corn + 3) % 6]];
  }));

  // 76. 列舉梨、蘋、芭、葡、櫻、鳳各自進站的時點。
  check(76, perm(range(6)).flatMap(([pear, apple, guava, grape, cherry, pineapple]) => {
    if (!(pear < apple && apple < guava && guava < grape && cherry < pineapple)) return [];
    if (cherry !== apple + 1 || Math.abs(pineapple - grape) !== 2) return [];
    return [[guava, pineapple, cherry, grape].indexOf(3)];
  }));

  {
    // 77. 窮舉四攤的 24 種結帳順序。每次依折抵後的金額決定下一張券。
    const prices = [100, 80, 120, 170];
    const bills = perm(range(4)).map(order => {
      let total = 0, coupon = 0;
      for (const i of order) {
        const paid = prices[i] - coupon;
        total += paid;
        coupon = paid >= 150 ? 50 : paid >= 100 ? 20 : 0;
      }
      return { first: order[0], total };
    });
    const cheapest = Math.min(...bills.map(b => b.total));
    check(77, bills.filter(b => b.total === cheapest).map(b => b.first));
  }

  // 78. 交換後，涼筍改由紅蟳停下的位置出發。
  const seat = (pos, moves) => (pos - 1 + moves) % 8 + 1;
  const bamboo = [];
  for (const a of range(8)) for (const b of range(8)) {
    if (seat(1, b) !== 4 || seat(6, a+b) !== 3) continue;
    for (const pos of range(8).map(i => i + 1)) {
      if (seat(pos, a) === 5) bamboo.push([1, 7, 3, 5].indexOf(pos));
    }
  }
  check(78, bamboo);

  // 79. 用三種盒子試裝區間內所有可能的總量。
  const cookieCounts = range(71).map(i => i + 30);
  check(79, cookieCounts.filter(n => n % 4 === 1 && n % 5 === 3 && n % 7 === 2)
    .map(n => [73, 93, 53, 33].indexOf(n)));

  // 80. 各語言分別讀取三次嘗試與命中數，只算同字同格。
  const pattern = english ? /^([ASTL]{4}) has (?:exactly )?(\d+) / : /^「(.{4})」恰?有 (\d+) /;
  const guesses = puzzles[79].clues.map(clue => {
    const [, guess, count] = pattern.exec(clue);
    return { guess, count: Number(count) };
  });
  check(80, perm([...(english ? 'ASTL' : '茶鹽梅糖')]).filter(order =>
    guesses.every(({ guess, count }) => order.filter((v, i) => v === guess[i]).length === count)
  ).map(order => labels(80).indexOf(order.join(''))));

  {
    // 81. 八個起點逐一模擬。刪除一碗後，原索引指向順時針鄰碗。
    const starts = range(8).filter(start => {
      const bowls = range(8).map(i => i + 1);
      let i = start, step = 1;
      while (bowls.length > 1) {
        i = (i + 2 * step + bowls.length) % bowls.length;
        bowls.splice(i, 1);
        step = -step;
        i = (i + (step < 0 ? -1 : 0) + bowls.length) % bowls.length;
      }
      return bowls[0] === 1;
    });
    check(81, starts.map(i => [1, 2, 6, 8].indexOf(i + 1)));
  }

  // 82. 兩趟總重 36 公斤，第一趟必須剛好 18 公斤。
  const boxes = [];
  for (const mask of range(256)) {
    const trip = range(8).filter(i => mask & (1 << i)).map(i => i + 1);
    if (trip.length !== 4 || !trip.includes(1) || trip.reduce((a, b) => a + b) !== 18) continue;
    if (trip.includes(2) === trip.includes(8) || trip.includes(6) === trip.includes(7)) continue;
    for (const i of range(4)) if (trip.includes(i + 2)) boxes.push(i);
  }
  check(82, boxes);

  // 83. 任選兩台異常機器，模擬含盒重與秤的誤差。
  const sampleSizes = [1, 2, 4, 8];
  const pairs = [];
  for (const i of range(4)) for (const j of range(4)) {
    if (j <= i) continue;
    const total = sampleSizes.reduce((g, n, k) => g + n * (k === i || k === j ? 14 : 12), 0);
    if (total + 35 - 3 === 232) pairs.push(['13', '03', '12', '23'].indexOf('' + i + j));
  }
  check(83, pairs);

  // 84. 枚舉從左上到右下的所有走法。
  const street = [[1, 2, 9, 1], [5, 7, 1, 5], [8, 1, 4, 3], [2, 3, 7, 1]];
  function collect(row, col) {
    if (row > 3 || col > 3) return -Infinity;
    if (row === 3 && col === 3) return street[row][col];
    return street[row][col] + Math.max(collect(row + 1, col), collect(row, col + 1));
  }
  check(84, range(4).filter(i => [25, 26, 28, 27][i] === collect(0, 0)));
}

// 第 85–100 關
function mystery({ check, english, labels, puzzles }) {
  // 85. 依序編號松、霧、鐘、茶、書、畫。前兩座橋分別為松茶、霧畫。
  const bridges = [[0, 3], [1, 5], [0, 4], [3, 4], [2, 1], [2, 5], [4, 2]];
  function walk(here, used) {
    if (used.length === 7) return used.indexOf(0) < used.indexOf(1) ? [here] : [];
    return bridges.flatMap(([a, b], i) => used.includes(i) || (here !== a && here !== b)
      ? [] : walk(a === here ? b : a, used.concat(i)));
  }
  check(85, range(6).flatMap(i => walk(i, [])));

  // 86. 逐分鐘累計，分鐘數以 18:00 為零。
  check(86, range(4).filter(i => {
    const start = [5, 8, 10, 12][i];
    let burned = 0;
    for (let min = start; min < 23 + 4; min++) burned += min >= 10 && min < 20 ? 3 : 1;
    return burned === 42;
  }));

  // 87. 順時針距離經過鏡射會變成逆時針距離。
  const key = range(8).map(i => i + 1).filter(door => (door - 1) % 8 === (5 - 8 + 8) % 8);
  check(87, key.map(door => [1, 2, 4, 3].indexOf((door - 1 + 5) % 8 + 1)));

  // 88. 狐、鹿、鶴、熊中選守門人和刻印人，三張字條各一真一假。
  const masks = ['狐', '鹿', '鶴', '熊'];
  check(88, masks.flatMap(g => masks.filter(s => s !== g &&
    (g === '狐') !== (g === '鶴') && (g === '熊') !== (s === '鹿') &&
    [g, s].includes('鶴') !== [g, s].includes('鹿')).map(() => '鹿狐熊鶴'.indexOf(g))));

  // 89. 星、月、日依序為 s、m、d。
  const digits = range(10).slice(1);
  check(89, digits.flatMap(s => digits.flatMap(m => digits.filter(d =>
    new Set([s, m, d]).size === 3 && 11 * (s + m) === 101 * d + 10 * s
  ).map(() => labels(89).indexOf(String(m))))));

  // 90. 將兩種密文依複製及旋轉順序對應回原文第 5、6 格。
  const positions = [8, 6, 4, 2, 1, 3, 5, 7];
  for (let i = 0; i < 2; i++) positions.unshift(positions.pop());
  const cipher = puzzles[89].clues[1].match(english ? /\b([A-Z]{8})\b/ : /「(.{8})」/)[1];
  const pair = [5, 6].map(n => cipher[positions.indexOf(n)]).join('');
  check(90, [labels(90).indexOf(pair)]);

  // 91. 記錄上下端互換後，各座沙漏距離流完的時間。
  let short = 7, long = 11, elapsed = 0;
  for (const turn of ['短', '短', '兩座', '長', '開門']) {
    const dt = Math.min(short || Infinity, long || Infinity);
    elapsed += dt;
    short = Math.max(0, short - dt);
    long = Math.max(0, long - dt);
    if (turn === '短' || turn === '兩座') short = 7 - short;
    if (turn === '長' || turn === '兩座') long = 11 - long;
  }
  check(91, range(4).filter(i => [29, 26, 30, 33][i] === elapsed));

  // 92. 前排三箱堆為 a、b、c，後排為 d、e、f。
  const boxes = range(729).map(i => [...i.toString(3).padStart(6, '0')].map(x => +x + 1));
  check(92, boxes.filter(([a, b, c, d, e, f]) => a + b + c + d + e + f === 13 &&
    a + b + c === d + e + f + 1 && Math.max(d, e, f) === 2 &&
    Math.max(a, d) === 3 && Math.max(b, e) === 2 && Math.max(c, f) === 3
  ).map(([a, b, c, d, e]) => [d, e, b, c].indexOf(1)));

  // 93. 每一排的相鄰珠同色就沿用，異色則選出第三色。
  check(93, range(4).filter(i => {
    const [a, b] = ['黃紅', '藍黃', '紅藍', '黃藍'][i];
    let row = ['紅', '黃', a, '紅', b, '藍'];
    while (row.length > 1) row = row.slice(1).map((v, j) => v === row[j] ? v :
      ['紅', '黃', '藍'].find(x => x !== row[j] && x !== v));
    return row[0] === '紅';
  }));

  // 94. x、y 為相對西北角的位移，檢查四個角的報告。
  check(94, [1, 3, 5].flatMap(x => range(7).flatMap(y => {
    const distances = [x + y, 6 - x + y, 12 - x - y, 6 + x - y];
    const errors = range(4).filter(i => distances[i] !== [5, 5, 9, 7][i]);
    return errors.length === 1 ? errors : [];
  })));

  // 95. 每輪發言後只保留與當下公開資訊相容的場次。
  const slots = [[2, 3], [1, 2], [2, 3, 4, 5], [1, 4, 5, 6]];
  const halls = range(4).filter(i => slots[i].length > 1 &&
    slots[i].every(n => slots.filter(s => s.includes(n)).length > 1));
  const known = i => slots[i].filter(n => halls.filter(j => slots[j].includes(n)).length === 1);
  check(95, halls.filter(i => known(i).length === 1));

  // 96. 只要對方找不到必勝的回應，該步就是必勝走法。
  function winningMoves(left, last) {
    return [1, 2, 3, 4].filter(n => n <= left && n !== last && !winningMoves(left - n, n).length);
  }
  check(96, winningMoves(7, 0).map(n => [2, 4, 1, 3].indexOf(n)));

  // 97. 遍歷六鍵中任選三鍵的全部組合。
  const tests = [[4, 5, 6], [3, 5, 6], [2, 3, 4]];
  const keys = range(64).map(bits => range(6).filter(i => bits & (1 << i)).map(i => i + 1));
  check(97, keys.filter(k => k.length === 3 && tests.every((trial, j) =>
    trial.filter(n => k.includes(n)).length === [2, 2, 1][j]
  )).map(k => ['135', '146', '256', '346'].indexOf(k.join(''))));

  // 98. 求所有未湊成結界的組合中，最多能抽幾枚。
  let largest = 0;
  for (const r of range(6)) for (const g of range(5))
    for (const b of range(4)) for (const v of range(3)) {
      const bag = [r, g, b, v];
      if (bag.every((x, i) => x < 2 || bag[(i + 1) % 4] < 2)) largest = Math.max(largest, r + g + b + v);
    }
  check(98, range(4).filter(i => [11, 10, 9, 12][i] === largest + 1));

  // 99. 宅主兩名女兒的母親同為「主」。其餘三名各從兩位母親中選一位。
  const mothers = [];
  for (const [a, b, c, d, e] of perm([...'蘭芹杏桂梅'])) {
    for (const bits of range(8)) {
      const mom = { [a]: '主', [b]: '主' };
      [c, d, e].forEach((name, i) => { mom[name] = bits & (1 << i) ? a : b; });
      if (mom.蘭 === mom.芹 && mom.杏 !== '主' && mom.桂 !== '主' && mom.杏 !== mom.桂 &&
          mom.梅 !== '主' && mom.梅 !== '蘭' && mom[mom.梅] === mom.蘭 &&
          Object.values(mom).filter(m => m === mom.桂).length === 1) mothers.push('蘭芹桂梅'.indexOf(mom.杏));
    }
  }
  check(99, mothers);

  // 100. 逐步展開點燈條件，直到再也沒有新燈。
  const rules = [['海', '青'], ['松', '青'], ['雪', '金'], ['星', '金'], ['金', '松'],
    ['青雪', '海'], ['海金', '星'], ['星海', '雪']];
  check(100, range(4).filter(i => {
    const lit = new Set(['海星松雪'[i]]);
    let before;
    do {
      before = lit.size;
      for (const [need, lamp] of rules) if ([...need].every(x => lit.has(x))) lit.add(lamp);
    } while (lit.size > before);
    return lit.size === 6;
  }));
}

// 第 101–104 關。兩種語言的數字、方位及選項順序相同。
function coast({ check, labels }) {
  const numbers = id => labels(id).map(s => Number(s.match(/[\d.]+/)[0]));
  // 101 窮舉缺失的兩位數字，分別檢查一般和與加權和。
  const codes = labels(101);
  check(101, range(10).flatMap(a => range(10).filter(b =>
    a + b === 11 && (3 + 2 * a + 3 * 4 + 4 * b) % 11 === 0
  ).map(b => codes.indexOf('3' + a + '4' + b))));

  // 102 跳躍長度各兩次，逐步排除連續相同與落水情況。
  const fourth = [];
  function hop(path, left, last) {
    const stone = path.at(-1);
    if (path.length === 7) {
      if (stone === 12) fourth.push(numbers(102).indexOf(path[4]));
      return;
    }
    for (const step of [1, 2, 3]) {
      if (!left[step] || step === last || [1, 3, 6].includes(stone + step)) continue;
      left[step]--;
      hop([...path, stone + step], left, step);
      left[step]++;
    }
  }
  hop([0], [0, 2, 2, 2], 0);
  check(102, fourth);

  // 103 以第一次同時抵達時的差值校正第二次的抵達時差。
  const west = numbers(103);
  const delay = (7 - 3) - (2 - 0);
  check(103, range(4).filter(i => ((9 - west[i]) - west[i]) / 1.5 === delay));

  // 104 北、東、南、西依序編號，窮舉六個按鈕各按 0～3 次的所有組合。
  const board = [[2, 0, 1], [0, 2, 3], [3, 1, 2]];
  let minimum = Infinity;
  for (let n = 0; n < 4 ** 6; n++) {
    const presses = range(6).map(k => Math.floor(n / 4 ** k) % 4);
    if (board.every((row, r) => row.every((arrow, c) =>
      (arrow + presses[r] + presses[3 + c]) % 4 === 0))) {
      minimum = Math.min(minimum, presses.reduce((a, b) => a + b, 0));
    }
  }
  check(104, range(4).filter(i => numbers(104)[i] === minimum));
}

// 第 105–108 關
function museum({ check, labels }) {
  // 105. 木屑重量比 3:1，分別計算原木及新木的銀粉總量。
  const fresh = 12 / 4;
  check(105, range(4).filter(i => {
    const age = parseInt(labels(105)[i], 10);
    return fresh * 32 + (12 - fresh) * 32 / 2 ** (age / 200) === 132;
  }));

  // 106. 貓頭鷹、老虎、海豚、烏龜、大象。枚舉十場勝負。
  const duels = range(5).flatMap(a => range(5).filter(b => a < b).map(b => [a, b]));
  const holders = [];
  for (let mask = 0; mask < 2 ** duels.length; mask++) {
    const wins = range(5).map(() => []);
    duels.forEach(([a, b], k) => {
      if (mask & (1 << k)) wins[a].push(b);
      else wins[b].push(a);
    });
    if (!wins[3].includes(2) || !wins[1].includes(2)) continue;
    if (wins.every((row, i) => row.length === [3, 3, 2, 1, 1][i])) {
      holders.push(wins.findIndex(row => row.includes(0)) - 1);
    }
  }
  check(106, holders);

  // 107. 枚舉開演時間，將跨日的時刻換回四位數。
  const stamp = m => [Math.floor(m / 60) % 24, m % 60].map(n => String(n).padStart(2, '0')).join('');
  const frames = [];
  for (let start = 21 * 60; start < 24 * 60; start++) {
    const digits = [...stamp(start)];
    const duration = 4 * 60 + 52;
    const end = start + duration;
    if (end >= 30 * 60 || digits.reduce((n, d) => n + Number(d), 0) !== 7) continue;
    if (digits.reverse().join('') === stamp(end)) {
      frames.push(labels(107).map(time => time.replace(':', '')).indexOf(stamp(start + duration / 2)));
    }
  }
  check(107, frames);

  // 108. 枚舉三根內齒，逐一比較十組距離（含重複次數）。
  const middles = [];
  for (let a = 1; a < 11; a++) {
    for (let b = a + 1; b < 12; b++) {
      for (let c = b + 1; c < 13; c++) {
        if (a >= 13 - c) continue;
        const teeth = [0, a, b, c, 13];
        const spans = teeth.flatMap((x, k) => teeth.slice(k + 1).map(y => y - x));
        if (spans.sort((x, y) => x - y).join() === '1,2,4,5,6,7,8,9,11,13') {
          middles.push(labels(108).indexOf(String(b)));
        }
      }
    }
  }
  check(108, middles);
}

const zh = loadBank('puzzles.js', 'MIZIA_PUZZLES');
const en = loadBank('puzzles.en.js', 'MIZIA_PUZZLES_EN');
const zhAnswers = solve(zh, '繁中');
const enAnswers = solve(en, 'EN');
for (const [i, p] of zh.entries()) {
  const tag = '第 ' + p.bankId + ' 關';
  assert.equal(p.difficulty, en[i].difficulty, tag + ' 難度不一致');
  assert.equal(zhAnswers.get(p.bankId), enAnswers.get(p.bankId), tag + ' 中英文解答不一致');
}
console.log('PASS 108 關中英文推導出的選項 ID 與難度一致。');
