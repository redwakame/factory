// 第一章試玩。對話預覽不寫入存檔，只有翻過對應台詞才執行 run。
(() => {
  'use strict';
  const names = {
    inn: '周掌櫃', zi: '唐紫鈴', su: '蘇晚晴', ye: '葉紅綾', smith: '陸鐵匠',
    girl: '小滿', cat: '糯米', boat: '船夫', herb: '藥草', sign: '告示',
    wolf: '霧狼', fox: '小狐狸', cave: '狼王白夜', shrine: '山神祠',
    flower: '夜光花', back: '回青溪鎮', claw: '爪印'
  };
  const route = [
    ['inn', '故人一碗麵', '到客棧找周掌櫃，打聽娘的消息。'],
    ['zi', '無字水燈', '拿著阿禾的水燈，找唐紫鈴驗字。'],
    ['su', '苦味從哪來', '請藥舖的蘇晚晴辨一辨燈油。'],
    ['boat', '最後一班船', '去渡口問船夫，誰看見孩子上岸？'],
    ['ye', '一起進山', '找葉紅綾會合，準備進入霧林。'],
    ['claw', '泥裡的腳步', '查一查林間的爪印，找孩子的去向。'],
    ['wolf', '守路的霧狼', '接近霧狼，替同伴開路。'],
    ['shrine', '三長兩短', '進山神祠找找聲音的來源。'],
    ['cave', '霧林有狼', '前往洞口，與狼王白夜交鋒。'],
    ['cave', '第一道裂隙', '這段旅程暫告一段落。']
  ];
  function quest(s) {
    const [id, title, hint] = s.map === 'town' && s.stage >= 5
      ? ['ye', '再入霧林', '回到葉紅綾所在的路口，繼續尋人。']
      : route[s.stage] || route[0];
    return { id, title, hint };
  }
  function available(s, id) {
    switch (id) {
      case 'wolf': return s.stage < 7;
      case 'herb': case 'flower': return !s.flags[id];
      case 'cat': return !s.flags.cat;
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
        line('zi', '看，字還在，是有人拿符把名字蓋住了。符底下還有一行小字……'),
        scene('「三人。渡口。子時。」墨跡一閃就散了。'),
        line('shen', '這股苦味……小時候我娘熬的藥也是這味道。'),
        line('zi', '去藥舖問晚晴！你倒是鬆手呀……咦，是我還牽著你。', advance(2, s => join(s, 'zi'), shy))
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
        line('su', '得快點。渡口最後一班船是老江撐的，他一定見過那幾個孩子。'),
        line('su', '我帶上藥箱跟你們去。路上誰再逞強，我就把藥煎得比小時候還苦。', advance(3, s => join(s, 'su')))
      ];
    },

    boat(s) {
      if (s.stage < 3) return [line('船夫', '這幾天河水怪得很。昨夜漂下去的燈，早上又從下游漂回來了。')];
      if (s.stage > 3) return [line('船夫', '那位穿紅衣的葉統領守著入山的路，見著她，把我的話說清楚啊。')];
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
      return [
        line('ye', s.flags.witness ? '老江剛來改口供了。能叫他說實話，有點本事。' : '你手上這張拓印給我看。這是鎮契司的押運符……誰拿來貼水燈了？'),
        line('ye', '我是葉紅綾。我只帶能聽令的人進山。萬一碰上狼群，你想怎麼走？'),
        choose('紅綾把一根小樹枝插在地上，等我畫出隊形。',
          opt('我走前面，請她守住後路',
            line('ye', '知道留退路，還行。讓我殿後，你只管看著前面。', once('rear', s => trust(s, 'ye'), laugh))),
          opt('問她怎麼走，跟她配合',
            line('ye', '我帶路，你看我的刀。刀尖朝下就停，千萬別拔劍。', once('lead', s => trust(s, 'ye', 2), laugh)))),
        line('ye', '還有一條，誰找到孩子，誰就先帶他們走。別回頭數戰功。'),
        line('shen', '有妳在，我就放心了，葉統領。'),
        line('ye', '別一口一個統領的。你……叫我紅綾就好。', shy),
        leave
      ];
    },

    smith(s) {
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
      return [
        line('小滿', '大哥哥，有沒有看到一隻貓？白白胖胖，叫糯米。'),
        line('小滿', '你喊牠「糯米」牠會裝沒聽到。喊「開飯」，保證有用！', once('askedCat'))
      ];
    },

    cat(s) {
      if (s.flags.cat) return [scene('糯米窩在你懷裡。帶牠去找小滿吧。')];
      return [
        scene('一隻圓得像顆飯糰的貓，盤在陽光底下，瞇起眼看你。'),
        line('糯米', s.flags.askedCat ? '……喵？（一聽見小滿的名字，兩隻耳朵都轉了過來。）' : '呼嚕，呼嚕……'),
        choose('牠的項圈上繡著「小滿家的糯米」。',
          opt('喊一聲「開飯囉！」',
            scene('糯米咻地一聲躍進懷裡。你連貓帶圍巾抱了起來，去找小滿吧。', once('cat'))),
          opt('輕手輕腳抱起來',
            scene('糯米往地上一攤，變得又扁又長，從你胳膊底下流了出去。')))
      ];
    },

    herb(s) {
      return s.flags.herb ? [scene('留些嫩葉，明年這裡又會長一叢。')] : [
        scene('石縫裡長著一把止血草。採下成熟的葉子，得到藥草一份。', once('herb', s => { s.bag.herb++; }))
      ];
    },

    sign: () => [
      scene('「尋人。三名孩童昨夜在渡口放燈後失蹤。知情者請洽葉統領。」'),
      scene('名字那一欄刮得一片毛白，紙背卻透出三道小小的手印。')
    ],

    claw(s) {
      if (s.stage > 5) return [line('ye', '這爪印一深一淺。牠背著個孩子，一路都沒放下。')];
      return [
        scene('泥裡有三排小腳印，到了這裡，只剩兩排。旁邊多了一串大得離譜的狼爪印。'),
        line('ye', '看，狼爪突然陷得很深，跑起來一瘸一拐。地上沒血。'),
        line('shen', '一個孩子走不動了。牠……是在背他？'),
        line('zi', '那咱們可得趕快。前頭那隻狼，脖子上纏著官符呢。', advance(6))
      ];
    },

    wolf(s) {
      if (s.stage < 6) return [line('ye', '先看清楚地上那些爪印。我可不想追錯方向。')];
      if (s.stage >= 7) return [scene('霧狼已經跑遠了。')];
      return [
        line('ye', s.flags.lead ? '刀尖朝下……停！看牠脖子，那道符勒進肉裡了。' : '後路我守著！看牠脖子，那道符勒進肉裡了。'),
        line('su', '別傷牠性命，想辦法把符打落！'),
        scene('霧狼撲了過來！先用攻擊試探，需要時讓晚晴替同伴療傷。', { battle: 'scout' })
      ];
    },

    fox(s) {
      if (s.flags.fox) return [scene('小狐狸在草堆裡睡得肚皮朝天。牠用尾巴把你落在地上的藥渣掃了掃。')];
      const opts = [];
      if (s.bag.herb) opts.push(opt('用一份藥草替牠止血',
        line('su', '你扶著牠，別讓牠看見傷口……好了。你看，牠願意靠著你睡了。', once('fox', s => {
          s.bag.herb--; s.flags.bandage = true; trust(s, 'su', 2);
        }))));
      if (s.bag.fish) opts.push(opt('用一條魚乾哄牠靠近',
        line('zi', '吃慢點，誰跟你搶呀？長風，你看我跟牠的眼睛……算了，等會兒再問你。', once('fox', s => {
          s.bag.fish--; trust(s, 'zi', 2);
        }))));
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
        line('ye', '我來牽制狼王，你們找機會破符。'),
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
    zi: line('zi', '手再借我一下。……這回沒燙著。我就是想牽著你，等你開口。', tears),
    su: line('su', '我想起來了。沈姨以前哄你睡覺，就唱這首。我陪你把它聽完。'),
    ye: line('ye', '我把刀收起來了。接下來這段路，想跟你並肩走。'),
    all: scene('紅綾收刀，晚晴提燈，紫鈴悄悄站到了你身旁。')
  };

  function afterBattle(s, kind) {
    if (kind === 'scout') return [
      scene('官符落地。霧狼沒有回頭咬人，反倒咬住長風的衣襬，朝山神祠拉了兩下。'),
      line('zi', s.flags.rubbing ? '這道符跟船篷上拓下來的印一模一樣！' : '這枚官印……紅綾，妳認得嗎？'),
      line('ye', '這是……我爹的官印！怎麼會在牠身上？', startled),
      line('ye', '小時候，爹用這枚印，替我蓋過一張「不怕黑」的獎狀。怎麼會……', tears),
      line('shen', '紅綾，先把符收好。妳聽，有人在敲碗。'),
      scene('從翻倒的行囊找回兩份金瘡藥。霧狼鑽進樹叢，為你們讓開了路。', advance(7, s => { s.bag.potion += 2; }))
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
      farewell[companion(s)],
      scene('長風用劍柄敲出三長兩短。白夜俯下身，與他一起踏向裂隙。', advance(9, null, { end: true }))
    ];
  }

  function recap(s) {
    const personal = {
      zi: '紫鈴主動牽起了你的手。',
      su: '晚晴和你一起聽見了兒時的歌。',
      ye: '紅綾第一次收起雙刀，與你並肩。',
      all: '四人同踏霧林，從此有了同行的約定。'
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
