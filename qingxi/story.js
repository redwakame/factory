// 第一章試玩。對話預覽不寫入存檔，只有翻過對應台詞才執行 run。
(() => {
  'use strict';
  const names = {
    inn: '周掌櫃', zi: '唐紫鈴', su: '蘇晚晴', ye: '葉紅綾', smith: '陸鐵匠',
    girl: '小滿', cat: '糯米', boat: '船夫', herb: '藥草', sign: '告示',
    wolf: '霧狼', fox: '小狐狸', cave: '狼王白夜', shrine: '山神祠', chest:'舊木匣',
    flower: '夜光花', back: '回青溪鎮', claw: '爪印'
  };
  const route = [
    ['inn', '故人一碗麵', '到客棧找周掌櫃，打聽娘的消息。'],
    ['zi', '無字水燈', '拿著阿禾的水燈，找唐紫鈴驗字。'],
    ['su', '苦味從哪來', '請藥舖的蘇晚晴辨一辨燈油。'],
    ['boat', '最後一班船', '去渡口問船夫，誰看見孩子上岸？'],
    ['ye', '折翅的銀蝶', '帶著渡口的線索，找守著入山口的葉紅綾。'],
    ['claw', '泥裡的腳步', '查一查林間的爪印，找孩子的去向。'],
    ['wolf', '守路的霧狼', '接近霧狼，替同伴開路。'],
    ['shrine', '三長兩短', '進山神祠找找聲音的來源。'],
    ['cave', '霧林有狼', '前往洞口，與狼王白夜交鋒。'],
    ['cave', '第一道裂隙', '這段旅程暫告一段落。']
  ];
  // 舊存檔的 stage 仍代表同一件大事。入隊前的小任務各自記錄起點與回報。
  function destination(s) {
    const f = s.flags;
    if (s.map === 'town' && s.stage >= 5) return ['ye', '再入霧林', '回到入山口，繼續尋人。'];
    if (s.stage === 1 && (f.bell || f.shield)) return f.birdHome
      ? ['zi', '雀兒歸巢', '把捎來紙條的紙雀送回紫鈴手上。']
      : ['sign', '追著紙雀走', '沿著紙雀飛去的方向，看看橋頭的尋人告示。'];
    if (s.stage === 2 && (f.tea || f.lesson)) return f.woke
      ? ['su', '想起來的那碗麵', '把客棧的燈芯交給晚晴，比對水燈上的油跡。']
      : ['inn', '一盞清心燈', '帶著晚晴的清心燈回到客棧，找阿禾幫忙。'];
    if (s.stage === 4) {
      if (f.rear || f.lead) return ['ye', '整裝入林', '準備好了就向紅綾示意，一同進山。'];
      if (f.wing) return ['ye', '銀蝶認路', '把修補好的銀蝶交還紅綾，看看牠認得哪條路。'];
      if (f.brokenWing) return ['smith', '借一點爐火', '帶著折了翼的銀蝶到鐵舖，請陸師傅幫忙。'];
    }
    return route[s.stage] || route[0];
  }
  function quest(s) {
    const [id, title, hint] = destination(s);
    return { id, title, hint };
  }
  function available(s, id) {
    switch (id) {
      case 'chest': return s.map==='woods'&&s.stage>=7;
      case 'wolf': return s.stage < 7;
      case 'herb': case 'flower': return !s.flags[id];
      case 'cat': return !s.flags.cat || s.flags.reward;
      default: return !!names[id];
    }
  }
  const line = (who, text, extra) => ({ who, text, ...extra });
  const laugh = { face: 'laugh', voice: 'laugh' };
  const startled = { face: 'shock', voice: 'pant' };
  const tears = { face: 'cry', voice: 'sob' };
  const shy = { face: 'shy' };
  const scene = (text, extra) => line('旁白', text, extra);
  const opt = (label, ...nodes) => ({ label, next: () => nodes });
  const choose = (text, ...choices) => line('shen', text, { choices });
  const trust = (s, who, n = 1) => { s.bond[who] += n; };
  const join = (s, who) => { if (!s.party.includes(who)) s.party.push(who); };
  const once = (key, fn, extra) => ({
    ...extra,
    run(s) {
      if (s.flags[key]) return;
      s.flags[key] = true;
      if (fn) fn(s);
    }
  });
  const advance = (stage, fn, extra) => ({
    ...extra,
    run(s) {
      if (s.stage !== stage - 1) return;
      if (fn) fn(s);
      s.stage = stage;
    }
  });
  const enterForest = { map: 'woods' };
  const scenes = {
    intro: () => [
      scene('闊別十二年，沈長風帶著一壺桂花酒，回青溪鎮替娘掃墓。'),
      line('shen', '周伯的客棧還開著！以前我踮著腳，才看得見那口滷蛋鍋。', laugh)
    ],

    inn(s) {
      if (s.map==='town' && s.stage>=3 && Object.values(s.vitals||{}).length) return [
        line('阿禾','樓上那間我給你們留著呢。被褥才曬過，你們先歇會兒，我替你們顧著行李。',{
          choices:[
            opt('住一晚，養足氣血與靈力',scene('歇過一夜，阿禾替每人端來一碗熱粥。大家的氣血和靈力都恢復了。',{restAtInn:true})),
            opt('先不住，跟周伯打聲招呼',line('周掌櫃','長風，明兒記得回來吃麵。我把你愛吃的那顆滷蛋藏起來了。'))
          ]
        })
      ];
      if (s.stage === 2 && (s.flags.tea || s.flags.lesson) && !s.flags.woke) return [
        scene('阿禾端著兩碗麵，站在灶前。兩碗都涼透了。'),
        line('阿禾', '他一直問我要不要加蛋。我說了七次「好」，他還在問。'),
        line('zi', '把門窗都打開。我去熄舊燈，長風，你來點晚晴那一盞。'),
        scene('一圈清光從燈底漫開，罩住周伯的雙手。他放下湯杓，望著女兒。'),
        choose('清心燈只能撐一會兒。趁周伯還清醒……',
          opt('讓阿禾坐下，陪爹吃麵',
            line('阿禾', '爹，我今天不想吃蛋。'),
            line('周掌櫃', '騙人。妳只是不愛吃蛋黃。來，把黃的挑給爹。', once('meal', s => trust(s, 'su')))),
          opt('請周伯想想昨晚的孩子',
            line('周掌櫃', '阿豆拿走了我的碗，說要把敲碗的暗號教給船夫。那個小滑頭……'),
            line('阿禾', '爹，你記得他了！', once('bowl', s => trust(s, 'zi'))))),
        line('周掌櫃', '阿禾，再拿副筷子給爹。妳看，手上全是油，洗都洗不掉。'),
        scene('清光淡去。阿禾替爹挽起袖子，把舊燈芯包好，託你帶回藥舖。', once('woke'))
      ];
      if (s.flags.woke) return [
        line('阿禾', s.flags.meal ? '他又忘了我叫什麼，可是你看，每顆蛋他都把蛋黃挑掉了。' : '爹又忘了阿豆，可他說要等孩子還碗才打烊。'),
        line('周掌櫃', '小兄弟，若是遇到那幾個孩子，就說麵錢我不收，讓他們早點回來。')
      ];
      if (s.stage) return [
        line('周掌櫃', s.flags.letter ? '信我收在袖裡。瞧，我還在手上寫了個「袖」字！' : '今晚收攤，得記得留兩雙筷子。'),
        line('阿禾', '阿豆那孩子怕黑。要是聽見有人敲三長兩短，就敲回去，他聽得懂。')
      ];
      return [
        line('周掌櫃', '阿禾！來碗陽春麵，多擱一顆滷蛋。長風，長這麼大啦！'),
        line('shen', '周伯，我娘沈知秋的墳，還得從老渡口繞過去嗎？'),
        line('周掌櫃', '沈……知秋？你娘叫這名字？'),
        line('阿禾', '爹，你昨晚還說，沈姨最愛偷吃鍋底那顆滷蛋。'),
        scene('掌櫃伸手接麵，碰著姑娘腰際那串鑰匙。'),
        line('周掌櫃', '姑娘，妳哪位？怎麼有我家後門的鑰匙？'),
        line('shen', '周伯？您剛剛才喊了阿禾的名字啊！', startled),
        line('阿禾', '……又來了。沈大哥，爹昨晚留了封信，說他要是又忘了我，就請你念給他聽。'),
        choose('信封上歪歪斜斜寫著「給明早的我」。',
          opt('坐到周伯身旁念信',
            line('shen', '「阿禾是你親閨女。別問她怎麼證明。上回你問了，她躲在廚房哭了一整夜。」'),
            line('周掌櫃', '哦……那妳坐。爹、爹再去給妳盛一碗。', once('letter'))),
          opt('請阿禾一起念給他聽',
            line('阿禾', '「別再讓她站著吃飯。收攤留兩雙筷子，陪她把麵吃完。」'),
            line('周掌櫃', '這字可真醜。姑娘……阿禾，妳肯坐下陪我吃嗎？', once('chopsticks')))),
        line('阿禾', '昨晚去放燈的三個孩子也沒回來。官差來問，爹竟說咱們店裡沒住過孩子。'),
        line('阿禾', '最小的阿豆是我帶大的。我們隔著牆敲碗，三長兩短，意思是「我在這裡」。'),
        scene('阿禾從圍裙裡取出一盞濕透的水燈。紙上只剩一團白。'),
        line('阿禾', '這是他們放的燈，我明明寫了名字……能請算命攤的紫鈴幫我看看嗎？', advance(1))
      ];
    },

    zi(s) {
      if (s.stage === 0) return [line('zi', '少俠，你今天命帶貴人，還有顆滷蛋。去客棧就知道我準不準啦！')];
      if (s.stage > 1) return [line('zi', s.flags.bell ? '你替我拿好鈴鐺。噓，有人在裡頭說夢話。' : '跟著我就對了。要是走錯……那叫多算了一卦。', s.flags.bell ? {} : laugh)];
      if (s.flags.birdHome) return [
        scene('紙雀收攏翅膀，縮進紫鈴掌心。她抹平翅膀上的皺摺，一道一道，手指有點抖。'),
        line('zi', s.flags.knock ? '牠啄了我三長兩短。這暗號，阿豆也教過你？' : '牠肯把紙條交出來？以前只有阿豆喊牠「胖啾」，牠才肯張嘴。'),
        line('shen', s.flags.knock ? '阿禾剛教我的。妳也認識阿豆？' : '我只替牠解了線。妳也認識阿豆？'),
        line('zi', '他每天放學都來折一隻給我，折完就坐在這兒，等我把牠叫醒。'),
        line('zi', '今早我數了數，一共三十七隻。一隻都沒少。可我想了半天，連他的臉都想不起來。', tears),
        line('shen', '等找到他，妳就有第三十八隻了。'),
        line('zi', '好。這次換我教他一招，讓他自己召出來。你往哪走？我跟你去。'),
        line('shen', '先去藥舖。這張紙一股苦味，像小時候我娘熬的藥。'),
        scene('紫鈴收起卦攤，一把拉住長風，走了兩步又停下來。'),
        line('zi', '你倒是鬆手呀……咦，是我還牽著你。', advance(2, s => join(s, 'zi'), shy))
      ];
      if (s.flags.bell || s.flags.shield) return [line('zi', '我得留在這裡搖鈴。勞你去橋頭看看，胖啾一定停在告示那裡。')];
      return [
        line('zi', '看手相三文，找失物五文，找負心漢要看他跑多遠。', laugh),
        line('shen', '找三個孩子。算多少？'),
        line('zi', '……阿禾那盞燈？把你手借我，幫忙擋風。這回算我的。'),
        scene('紫鈴鋪了黃符，銅鈴忽然猛晃。燈紙上冒出細細的黑線，直往她手腕爬。'),
        choose('符角就要燒穿了！',
          opt('握住銅鈴，替她分攤',
            line('zi', '喂，燙啊！咦，你這人……手都紅了，還在替我擋風。', once('bell', s => trust(s, 'zi', 2), startled))),
          opt('翻過燈座，隔開火苗',
            line('zi', '好眼力！差一點，我這招牌就得換成烤地瓜了。', once('shield', s => trust(s, 'zi'))))),
        scene('鈴聲一轉，一隻胖嘟嘟的紙雀從桌上跳了起來，啄了一口燈紙，搖搖晃晃往橋頭飛。'),
        line('zi', '胖啾聞到一樣的墨了！我一停鈴，牠就會掉下來。你替我跟到橋頭告示那兒，好不好？')
      ];
    },

    su(s) {
      if (s.stage < 2) return [line('su', '長風？是你嗎？等我包好這服藥。你有空，幫我瞧瞧周伯，他這兩天不太對勁。')];
      if (s.stage > 2) {
        if (s.coins < 5) return [line('su', '藥櫃一包五文，錢不夠就別硬湊。林子裡的夜光花也能做藥。')];
        return [choose(`藥舖的櫃上放著配好的金瘡藥。身上還有 ${s.coins} 文。`,
          opt('花五文買一份金瘡藥',
            scene('留下五文，包好一份金瘡藥。', { run(s) {
              if (s.coins < 5) return;
              s.coins -= 5;
              s.bag.potion++;
            } })),
          opt('先不用', line('su', '也好。林子裡找得到夜光花，我可以教你採。')))];
      }
      if (s.flags.woke) return [
        scene('晚晴把燈芯放進清水裡。藍色的油花散開，凝成一小節指紋。'),
        line('su', '和水燈裡的一樣。客棧整晚都點這種燈，難怪周伯會忘事。你們回去時，他還認得人嗎？'),
        line('shen', s.flags.meal ? '有一會兒。他還記得阿禾不吃蛋黃。' : '他記得阿豆借過他的碗，也記得孩子說要去找船夫。'),
        line('su', '那就還來得及。你再看一眼這張方子，看看底下簽的誰的名。'),
        line('shen', '……沈知秋。娘的字！'),
        line('su', '十二年前，沈姨把清心燈交給我，說遇上忘了回家的人，就替他點一盞。'),
        line('su', '我拿它守著藥舖，從沒想過，迷路的孩子怎麼會自己找上門呢？'),
        scene('她把剩下的燈油分給夥計，交代他挨家挨戶換燈。最後一盞，她掛上了自己的藥箱。'),
        line('su', '走吧，先找渡口的老江。若有人受傷，交給我。你記得替我看著燈。', advance(3, s => join(s, 'su')))
      ];
      if (s.flags.tea || s.flags.lesson) return [line('su', '客棧那頭就拜託你們了。清心燈要放在周伯身旁，回來時記得帶一截舊燈芯。')];
      return [
        line('su', '左手伸出來。'),
        line('shen', '十二年沒見，妳開口第一句就要把脈？'),
        line('su', '這道疤還在。嗯，真是那個爬上屋頂救了貓，自己下不來的長風。', laugh),
        line('zi', '這麼要緊的事，容我先記在帳上。'),
        line('shen', '那、那天瓦片滑。妳連這個都記得啊？', shy),
        line('su', '這燈油裡摻了眠草。霧林的獵戶拿它薰野獸，孩子聞了，腿都會軟。'),
        scene('晚晴將水燈湊近鼻尖。她忽然扶住櫃檯，手裡的筆掉了。'),
        choose('她還想再試一次。',
          opt('收起燈，陪她坐一會兒',
            line('su', '你還記得我暈的時候不能喝熱茶……我以為，只有我記得那些小事。', once('tea', s => trust(s, 'su', 2), shy))),
          opt('打開窗，請她教我辨藥',
            line('su', '別直接聞，抹在白紙上。對，日光下會透藍。這次你學得比我快。', once('lesson', s => trust(s, 'su'))))),
        line('su', '這味道……今早周伯送來的食盒上也有。我得守著這鍋藥，差一步就能煎好。'),
        scene('晚晴蘸著藥湯，在一盞紙燈上畫了個圈。火苗倏地變成淺藍色。'),
        line('su', '借我兩雙手吧。去客棧換掉舊燈，把這盞清心燈放在周伯身邊，能讓他清醒一會兒。再帶舊燈芯回來給我看。')
      ];
    },

    boat(s) {
      if (s.stage < 3) return [line('船夫', '這幾天河水怪得很。昨夜漂下去的燈，早上又從下游漂回來了。')];
      if (s.stage >= 5) return [line('船夫', '我在船頭點了燈，回來晚了也不怕找不到渡口。')];
      if (s.stage === 4) return [line('船夫', '那位戴銀鈴的葉統領守著入山的路，見著她，把我的話說清楚啊。')];
      return [
        line('船夫', '昨晚？有個孩子光腳跑回來，嘴裡直喊有狼。我去拿篙，轉眼人就沒了。'),
        line('zi', '那你怎麼跟捕快說是狼把他叼走的？'),
        line('船夫', '我看見岸邊一雙綠眼睛。大夥兒問得急，我、我就……'),
        line('su', '長風，你看船篷上有一道藍手印，旁邊還掛著半張官符！', startled),
        choose('船夫嚇得直搓手。',
          opt('請他把所見如實告訴捕快',
            line('船夫', '唉，害他們往山上追了大半夜。我去說，罰就罰吧。', once('witness', s => trust(s, 'ye', 2)))),
          opt('拓下符印，留他守著渡口',
            line('zi', '好，讓我來拓。萬一有人回來，船上總得有盞燈。', once('rubbing', s => trust(s, 'zi'))))),
        line('船夫', '你們拿著這條魚乾吧，孩子要是餓了，多少能墊個肚子。'),
        scene('收下魚乾。入山路口，葉統領正召集人手。', advance(4, s => { s.bag.fish++; }))
      ];
    },

    ye(s) {
      if (s.stage < 4) return [line('ye', '鎮契司辦案。進山的路先封著，有那三個孩子的消息就來找我。')];
      if (s.stage >= 5) return [line('ye', '都到齊了？走。', enterForest)];
      const leave = choose('離開前還能找鐵匠整備。進了霧林，也能原路回來。',
        opt('四人一起進霧林',
          line('zi', '誰跟我換個位子？我這邊的草叢剛才笑了一聲。', advance(5, s => join(s, 'ye'), { ...enterForest, ...startled }))),
        opt('先留在鎮上',
          line('ye', '我在這兒等。想走了就來喊我。')));
      if (s.flags.lead || s.flags.rear) return [leave];
      if (!s.flags.brokenWing) return [
        line('ye', s.flags.witness ? '老江來改了口供。既然他沒親眼見著狼叼人，這張獵狼令，我得再想想。' : '這是你們拓下來的？鎮契司的押運符……誰拿來貼水燈了？'),
        scene('一隻銀蝶從葉統領靛藍的袖口跌出來。長風伸手接住，掌心一陣細癢。'),
        line('ye', '別抓牠。這是我從南嶺帶來的引路銀蝶，昨晚跟著孩子們進山，回來就成了這樣。'),
        line('su', '左翅上有個洞，像是火星燙的。'),
        line('ye', '那是護翅的銀片。傷了銀片，牠飛不起來。我得守著路口，不能讓獵戶帶火把進林子。'),
        line('shen', '我去找陸師傅。他補過我娘的銀簪，接頭細得連頭髮都不會勾到。'),
        line('ye', '你捧穩些。牠叫阿絳，怕燙。一路上跟牠說說話，牠聽得懂。', once('brokenWing'))
      ];
      if (!s.flags.wing) return [line('ye', '陸師傅的鐵舖就在街尾。別讓阿絳靠近爐火，拜託了。')];
      return [
        scene('紅綾解開腕上的銀鈴。阿絳振翅繞了一圈，竟又停回長風肩上。'),
        line('ye', s.flags.scarf ? '你的紅巾怎麼缺了一角？……阿絳！你身上那件小披風哪來的？' : '牠一害怕就往人袖子裡鑽，倒是頭一回肯聽人唱歌。'),
        line('zi', '快看，翅膀底下的灰落在獵狼令上了。是字！'),
        scene('「子時封洞。生人勿近。」紅綾看了半晌，提筆在獵狼令上劃了個大叉。'),
        line('ye', '山洞裡還有人。若等衙門批下來，我們只能去挖石頭了。'),
        line('ye', '我叫葉紅綾。違令的事我自己擔。你們肯讓我和阿絳帶路嗎？'),
        choose('紅綾把一根小樹枝插在地上，等我畫出隊形。',
          opt('我走前面，請她守住後路',
            line('ye', '知道留退路，還行。趕路我殿後，真打起來，記得讓我提盾上前。', once('rear', s => trust(s, 'ye'), laugh))),
          opt('問她怎麼走，跟她配合',
            line('ye', '你跟著阿絳。牠一收翅就停，千萬別拔劍。', once('lead', s => trust(s, 'ye', 2), laugh)))),
        line('ye', '還有一條，誰找到孩子，誰就先帶他們走。別回頭數戰功。'),
        line('shen', '有妳在，我就放心了，葉統領。'),
        line('ye', '別一口一個統領的。你……叫我紅綾就好。', shy),
        leave
      ];
    },

    smith(s) {
      if (s.stage === 4 && s.flags.brokenWing && !s.flags.wing && !s.flags.lead && !s.flags.rear) return [
        line('陸鐵匠', '噢，阿絳！小傢伙還記得我哪。讓我看看……銀片烤裂了，得先把它拆下來。'),
        scene('爐火一響，阿絳腿一縮，勾住長風的紅巾不放。'),
        choose('陸師傅在等我把阿絳哄下來。',
          opt('割下紅巾一角，給牠墊腳',
            line('shen', '這塊布先借你，等你帶我們找到孩子，再還我。', once('scarf', s => trust(s, 'ye')))),
          opt('哼一段晚晴教過的童謠',
            scene('晚晴輕輕跟著唱。阿絳順著曲子，一步步爬到長風掌心。', once('humming', s => trust(s, 'su'))))),
        line('陸鐵匠', '別急，待我把銀片敲薄。好啦，還給牠。'),
        scene('新銀片扣上，蝶翼下露出幾點黑灰，怎麼吹也吹不掉。帶阿絳回去給紅綾看看。', once('wing'))
      ];
      if (s.bag.sword) return [line('陸鐵匠', '別嫌它生鏽。劍柄裡有東西在響，改天帶去鑄劍山莊，找個懂行的瞧瞧。')];
      if (s.coins < 10) return [line('陸鐵匠', '想要這把劍，湊十文就來找我。')];
      return [
        line('陸鐵匠', '箱底掏出把老劍，刻了個「秋」字。劍穗還挺講究，跟你圍巾一樣打了雙結。'),
        line('shen', '娘教過我這種結。裡面藏著個活扣，兩手一拉就開。'),
        choose('劍鋒雖舊，握在手裡倒是趁手。買下會直接提高攻擊力。',
          opt('花十文買下',
            line('陸鐵匠', '這把生鏽鐵劍就歸你了。要是忽然會說話，可別半夜來敲我家門。', once('blade', s => {
              s.coins -= 10;
              s.bag.sword = 1;
            }))),
          opt('暫時不買',
            line('陸鐵匠', '替你留著。反正它也在箱底躺了十二年啦。')))
      ];
    },

    girl(s) {
      if (s.flags.reward) return [line('小滿', '糯米又在裝睡了。你喊「開飯」，看牠耳朵動不動！')];
      if (s.flags.cat) return [
        line('小滿', '糯米！你這個小壞蛋，怎麼把大哥哥的圍巾當被子？'),
        line('shen', '我不敢抽出來。牠剛才夢見自己是老虎。', laugh),
        line('小滿', '這是我分到的魚乾，送你一條。剩下這條，咱們撕成兩半，好不好，糯米？'),
        scene('把糯米送回家。得到魚乾與金瘡藥各一份。', once('reward', s => {
          s.bag.fish++; s.bag.potion++;
        }))
      ];
      if (s.flags.askedCat) return [line('小滿', '鐵舖旁邊暖，牠最喜歡在那邊曬肚皮。記得，要喊「開飯」唷！')];
      return [
        line('小滿', s.flags.sawCat ? '我就是小滿！大哥哥，你找我有事嗎？' : '大哥哥，有沒有看到一隻貓？白白胖胖，叫糯米。'),
        line('shen', s.flags.sawCat ? '有隻貓的項圈上繡著妳的名字。我喊牠糯米，牠倒像是嫌我打擾牠睡覺。' : '這名字聽起來像是肚子餓的時候取的。'),
        line('小滿', '牠跟我玩捉迷藏，躲到吃飯都沒回來。你喊牠「糯米」牠會裝沒聽到。喊「開飯」，保證有用！', once('askedCat'))
      ];
    },

    cat(s) {
      if (s.flags.reward) return [
        line('糯米', '喵嗚！（牠把腦袋塞進你手心，催你再摸兩下。）'),
        line('小滿', '牠記得你耶！咦，糯米，你怎麼又把人家的圍巾踩住啦？', { sound:'purr' })
      ];
      if (s.flags.cat) return [scene('糯米窩在你懷裡。帶牠去找小滿吧。')];
      if (!s.flags.askedCat) return s.flags.sawCat
        ? [line('糯米', '喵？（牠指指項圈上的名字，又把頭埋進尾巴裡。去街尾問問小滿吧。）')]
        : [
          line('糯米', '喵嗚……（一隻胖貓翻了個身，露出繡著「小滿家的糯米」的項圈。）'),
          line('shen', '糯米？糯米大俠？……小滿！'),
          scene('糯米用尾巴掃了掃你的鞋。街尾有個小姑娘踮起腳，朝你揮了揮手。', once('sawCat'))
        ];
      return [
        scene('一隻圓得像顆飯糰的貓，盤在陽光底下，瞇起眼看你。'),
        line('糯米', '……喵？（一聽見小滿的名字，兩隻耳朵都轉了過來。）'),
        choose('牠的項圈上繡著「小滿家的糯米」。',
          opt('喊一聲「開飯囉！」',
            line('糯米', '呼嚕嚕……（糯米咻地一聲躍進懷裡。抱著牠去找小滿吧。）', { ...once('cat'), sound:'purr' })),
          opt('輕手輕腳抱起來',
            scene('糯米往地上一攤，變得又扁又長，從你胳膊底下流了出去。'),
            line('shen', '行行行，我不抱。小滿說要喊什麼來著？')))
      ];
    },

    herb(s) {
      return s.flags.herb ? [scene('留些嫩葉，明年這裡又會長一叢。')] : [
        scene('石縫裡長著一把止血草。採下成熟的葉子，得到藥草一份。', once('herb', s => { s.bag.herb++; }))
      ];
    },

    sign(s) {
      if (s.stage === 1 && (s.flags.bell || s.flags.shield) && !s.flags.birdHome) return [
        scene('胖啾正和尋人告示角力。牠咬著紙背露出的一小截黑線，爪子卻被纏住了。'),
        choose('一隻手得托住胖啾，另一隻手……',
          opt('敲敲竹竿，三長兩短',
            scene('紙雀也敲了三長兩短。黑線像聽見暗號，一鬆，露出裡頭的紙條。', once('knock', s => trust(s, 'zi')))),
          opt('用劍尖挑開紙背的結',
            scene('黑線勾住劍尖。長風順勢一轉，整條線鬆開了，紙縫裡滑出一張紙條。', once('thread', s => trust(s, 'ye'))))),
        scene('「三人。渡口。子時。」紙雀叼走紙條，縮在你掌心不肯飛了。帶牠回去找紫鈴吧。', once('birdHome'))
      ];
      return [
        scene('「尋人。三名孩童昨夜在渡口放燈後失蹤。知情者請洽葉統領。」'),
        scene('名字那一欄刮得一片毛白，紙背卻透出三道小小的手印。')
      ];
    },

    claw(s) {
      if (s.stage > 5) return [line('ye', '這爪印一深一淺。牠背著個孩子，一路都沒放下。')];
      return [
        scene('石板上有三道深深的抓痕。泥裡三排小腳印，到了這裡只剩兩排，旁邊多了一串大得離譜的狼爪印。'),
        line('ye', '看，狼爪突然陷得很深，跑起來一瘸一拐。地上沒血。'),
        line('shen', '一個孩子走不動了。牠……是在背他？'),
        line('zi', '那咱們可得趕快。前頭那隻狼，脖子上纏著官符呢。', advance(6))
      ];
    },

    wolf(s) {
      if (s.stage < 6) return [line('ye', '先看清楚地上那些爪印。我可不想追錯方向。')];
      if (s.stage >= 7) return [scene('霧狼已經跑遠了。')];
      return [
        line('ye', s.flags.lead ? '阿絳收翅了……停！看牠脖子，那道符勒進肉裡了。' : '後路我守著！看牠脖子，那道符勒進肉裡了。'),
        line('su', '別傷牠性命，想辦法把符打落！'),
        scene('霧狼撲了過來！先用攻擊試探，需要時讓晚晴替同伴療傷。', { battle: 'scout' })
      ];
    },

    fox(s) {
      if (s.flags.fox) return [scene(s.flags.bandage ? '白狐睡得肚皮朝天，尾巴掃過地上的藥渣，後腿的傷口已經不再滲血。' : '白狐蜷著尾巴，鼻尖埋在毛裡，睡夢中還在嚼魚乾。')];
      const foxLesson=scene('白狐將尾端一星藍火輕輕抹在紙雀上。紫鈴試著搖鈴，火光跳到同伴掌心。紫鈴悟得「狐火引」。',{sound:'rare'});
      const opts = [];
      if (s.bag.herb) opts.push(opt('用一份藥草替牠止血',
        line('su', '你扶著牠，別讓牠看見傷口……好了。你看，牠願意靠著你睡了。', once('fox', s => {
          s.bag.herb--; s.flags.bandage = true; trust(s, 'su', 2);
        })), foxLesson));
      if (s.bag.fish) opts.push(opt('用一條魚乾哄牠靠近',
        line('zi', '吃慢點，誰跟你搶呀？長風，你看我跟牠的眼睛……算了，等會兒再問你。', once('fox', s => {
          s.bag.fish--; trust(s, 'zi', 2);
        })), foxLesson));
      if (!opts.length) return [line('su', '小狐狸的腿傷了。找點藥草，或帶條魚乾來哄牠吧。')];
      opts.push(opt('等會兒再來', line('su', '好，我留一點水在這裡。')));
      return [
        scene('一隻白狐被荊棘勾住了後腿。晚晴剪開細刺，小傢伙卻怕得直發抖。'),
        line('小狐狸', '嗚……（牠用鼻尖輕輕碰了碰你的手心。）'),
        choose('晚晴備好了傷藥。要怎麼幫忙？', ...opts)
      ];
    },

    flower(s) {
      return s.flags.flower ? [scene('淡綠的花粉還飄在空中。')] : [
        line('su', '夜光花的葉子能止血，花心還可以入藥。你猜怎麼知道它開了？'),
        line('zi', '夜裡看它亮不亮？'),
        line('su', '聞。開了花，方圓十丈都是臭襪子味。', laugh),
        scene('忍著氣味採下花葉。晚晴調好金瘡藥一份，另得到藥草一份。', once('flower', s => {
          s.bag.herb++; s.bag.potion++;
        }))
      ];
    },

    chest(s) {
      if (s.map!=='woods'||s.stage<7) return [];
      if (s.flags.chest) return [scene('空匣裡還刻著那五道劍痕。長風伸手比了比，劍柄上也有相同的刻痕。')];
      if (s.stage<8) return [line('shen','這匣子沒有鎖眼，倒有五個敲出來的凹痕。祠裡那聲音……先去聽聽。')];
      return [
        line('ye','匣蓋下藏了根簧片。敲錯了，扣子就會彈回去。'),
        choose('長風翻過劍身，握住劍柄。該怎麼敲？',
          opt('兩長三短', scene('喀的一下，扣子又卡住了。回想孩子們在祠裡敲碗的節奏，再試一次吧。')),
          opt('三長兩短',
            scene('銅扣彈開，匣蓋裡刻著五道劍痕。三道深，兩道淺。旁邊是娘的字：「重三下，留兩分力給身後的人。」'),
            line('shen','小時候我總想把碗敲得比她響。原來最後兩下，是要給接劍的人留個空當。'),
            scene('長風循著刻痕練成「叩泉式」。匣底還有玉肌散一份。',once('chest',s=>{s.bag.potion2=(s.bag.potion2||0)+1;},{sound:'rare'}))),
          opt('先別動它',line('shen','等聽清楚了再回來。')))
      ];
    },

    shrine(s) {
      if (s.stage < 7) return [scene('石像旁有兩隻缺口的碗。霧狼還在附近徘徊，聽不清遠處的動靜。')];
      if (s.stage >= 8) return [line('ye', '聲音從山洞傳來。我聽得分明，三長兩短。')];
      return [
        scene('山神像腳邊，倒扣著一隻缺了角的麵碗。洞口忽然傳來敲擊聲。'),
        scene('噹——噹——噹——叮、叮。'),
        line('shen', '我在這裡。阿禾教過我的暗號！'),
        choose('敲擊聲停了，像是在等人回應。',
          opt('用劍柄敲回三長兩短',
            scene('晚晴跟你一起敲。洞裡傳來一聲輕笑，又有兩個孩子跟著敲起來，敲得亂七八糟。', once('echo', s => trust(s, 'su')))),
          opt('請紅綾護著，靠近聽',
            line('ye', '我在，放心往前。……有三個孩子的聲音，還有一個在哄人別哭。', once('listen', s => trust(s, 'ye'))))),
        line('su', '三個人都還活著。太好了，我一直怕……', tears),
        line('zi', '晚晴，妳看。山神像的影子怎麼在往洞裡爬？', startled),
        line('ye', '狼王出來了。先看好傷勢，再到洞口跟我會合。', advance(8))
      ];
    },

    cave(s) {
      if (s.stage < 8) return [line('ye', '這裡霧太重，先照著線索走，別驚動狼王。')];
      if (s.stage === 9) return [scene('霧裡，水燈一盞接一盞亮起。', { end: true })];
      return [
        scene('白狼攔在洞口。牠的角上纏著三道黑符，腳邊緊緊護著兩個小小的身影。'),
        line('zi', '跟阿禾那盞燈上的符一模一樣！再過一會兒，咱們連自己來找誰都忘了。'),
        line('ye', '我用金城陣守著大夥。紫鈴，召出紙雀，引狼王把頭抬高些。'),
        line('zi', '胖啾，別怕。找到阿豆，讓他給你折個伴！'),
        choose('要現在迎戰嗎？',
          opt('合力破符，救出孩子',
            scene('狼王長嘯，整座山谷都在震動。', { battle: 'king' })),
          opt('先退回林間整備',
            line('su', '趁霧還沒散，先把傷處理好。')))
      ];
    },
    back: () => [choose('沿來路回到青溪鎮？',
      opt('回鎮上補給', scene('循著紅綾沿途留下的記號，四人回到了鎮口。', { map: 'town' })),
      opt('繼續留在霧林', line('shen', '再找找看。')))]
  };

  function companion(s) {
    // 只有一人特別信任時才有私心話；並列時保留並肩同行的結尾。
    const top = Math.max(s.bond.zi, s.bond.su, s.bond.ye);
    const closest = ['zi', 'su', 'ye'].filter(who => s.bond[who] === top);
    return closest.length === 1 && top >= 2 ? closest[0] : 'all';
  }

  const farewell = {
    zi: [
      scene('紫鈴折了一隻歪歪扭扭的小雀，鄭重擱在長風掌心。'),
      line('shen', '第三十八隻？'),
      line('zi', '那個位子得留給阿豆。這一隻歸你。哪天我連你都忘了，你就拿牠來找我。', tears)
    ],
    su: [
      scene('晚晴把清心燈放在兩人中間。微光裡，她輕輕接上了搖籃曲的後半段。'),
      line('shen', '我一直以為，這支曲子沒唱完。'),
      line('su', '每次唱到這裡你就睡著了。今晚我陪你聽完，好不好？')
    ],
    ye: [
      scene('紅綾解下銀鈴。阿絳飛了個小圈，安穩地落在長風的紅巾上。'),
      line('shen', '妳把引路銀蝶給了我，自己怎麼辦？'),
      line('ye', '我跟你並肩走。若是我也忘了回去的路，就勞你們兩個，帶我回家。', shy)
    ],
    all: [
      line('zi', '我讓紙雀飛在前頭，每轉一個彎就留一隻。'),
      line('su', '我替牠們點燈。'),
      line('ye', '回去時一隻也不能少。人也一樣。'),
      scene('長風回過頭。來時一個人走的路，如今有四道影子。')
    ]
  };

  function afterBattle(s, kind) {
    if (kind === 'scout') return [
      scene('官符落地。霧狼沒有回頭咬人，反倒咬住長風的衣襬，朝山神祠拉了兩下。'),
      line('zi', s.flags.rubbing ? '這道符跟船篷上拓下來的印一模一樣！' : '這枚官印……紅綾，妳認得嗎？'),
      line('ye', '這是……我爹的官印！怎麼會在牠身上？', startled),
      line('ye', '小時候，爹用這枚印，替我蓋過一張「不怕黑」的獎狀。怎麼會……', tears),
      line('shen', '紅綾，先把符收好。妳聽，有人在敲碗。'),
      scene('霧狼鑽進樹叢，為你們讓開了路。長風照牠護爪的姿勢橫過劍，紅綾回身舉盾護住紫鈴，紫鈴趁勢搖鈴引氣。晚晴拾起一塊被狼爪震裂的石子。'),
      scene('長風悟出「橫舟式」，紫鈴學會「引靈鈴」，晚晴習得「碎岩訣」，紅綾領悟「回身援護」。', advance(7, s => {
        // Legacy mid-scene saves predate the victory ledger.
        if(!s.awards?.scout)s.bag.potion+=2;
      }))
    ];
    if (kind !== 'king') return [];
    return [
      scene('最後一道黑符裂開。白狼低頭舔去爪尖的血，把兩個熟睡的孩子往你們這裡輕輕一推。'),
      line('su', '還有呼吸！只是睡熟了。可阿豆呢？'),
      ...(s.flags.fox ? [scene('那隻白狐從石縫跳出來，嘴裡叼著一隻小布鞋。牠將鞋擱在你腳邊，回頭望向岩壁。')] : []),
      scene('岩壁上一道細縫慢慢睜開。更深處，傳來一個孩子的哭聲。'),
      line('阿豆', s.flags.echo ? '哥哥，你剛才敲得好大聲……再敲一次，我怕我走反了。' : '阿禾姊姊？怎麼這裡好多人，都想不起自己叫什麼了？'),
      line('shen', '阿豆，聽著！我數到三，跟著聲音走。'),
      scene('他舉起劍柄。白狼卻咬住他頸間的紅巾，鼻尖在那個線結上停了很久。'),
      ...(s.bag.sword ? [scene('腰間那柄生鏽的鐵劍，竟也隔著劍鞘輕輕應了一聲。')] : []),
      line('白夜', '這個結……當年我咬了好久也解不開。'),
      line('shen', '要從裡面拉。這是我娘……'),
      line('白夜', '知秋的孩子，竟已長這麼大了。'),
      scene('長風回鄉後，頭一個不必提醒就能喚出娘名字的，竟是一頭狼。'),
      line('shen', '你……你認得我娘？', { face: 'cry', voice: 'cry' }),
      line('白夜', '當年那艘小船，是我替她送過河的。現在，換我們去接一個孩子。'),
      scene('風從裂隙那頭送來一支搖籃曲。長風攥著紅巾，眼淚一顆顆滾下來。'),
      ...farewell[companion(s)],
      scene('長風用劍柄敲出三長兩短。白夜俯下身，與他一起踏向裂隙。', advance(9, null, { end: true }))
    ];
  }

  function recap(s) {
    const personal = {
      zi: '紫鈴為你折了一隻不會忘記你的紙雀。',
      su: '晚晴把記了十二年的搖籃曲唱給你聽。',
      ye: '紅綾把引路的阿絳交給了你。',
      all: '紙雀與燈照著回家的路，你們相約一個也不能少。'
    };
    return [
      s.flags.letter ? '周伯把阿禾的信收在袖裡。' : '周伯為阿禾留了一雙筷子。',
      s.flags.witness ? '老江答應更正口供。' : '你保留了船篷上那枚官印的拓本。',
      ...[s.flags.reward ? '糯米回到了小滿身邊。' : s.flags.cat ? '糯米還等著回家。' : '',
          s.flags.fox ? '白狐記得你的善意，銜回了小布鞋。' : '',
          s.bag.sword ? '生鏽的鐵劍記得一個「秋」字。' : ''].filter(Boolean),
      personal[companion(s)]
    ].slice(-5);
  }

  window.Story = { names, quest, available, talk: (s, id) => scenes[id]?.(s) || [], afterBattle, recap };
})();
