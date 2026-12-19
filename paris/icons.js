// Tiny hand-drawn, self-contained travel badges for both the controls and board.
(() => {
  const ink = '#342e40', brass = '#ffc558', cream = '#fff3ca', white = '#fffdf3'
  const blue = '#447eb9', slate = '#546d90', red = '#dc4438'
  const edge = (fill, stroke, w) => `fill="${fill}" stroke="${stroke}" stroke-width="${w}"`
  const path = (d, fill, stroke = 'none', w = 1.8) => `<path d="${d}" ${edge(fill,stroke,w)}/>`
  const line = (d, stroke = ink, w = 1.6) => path(d,'none',stroke,w)
  const rect = (x, y, width, height, fill, radius = 0, stroke = 'none', w = 1.8) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" ${edge(fill,stroke,w)}/>`
  const dot = (cx, cy, r, fill, stroke = 'none', w = 1.8) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" ${edge(fill,stroke,w)}/>`
  const pair = (xs, draw) => xs.map(draw).join('')

  const speaker = path('M3 18h9L24 8h3v32h-3L12 30H3Z','#bbcdda',ink)
    + path('M5 20h8l11-9v4l-10 8H5Z',white)
    + path('M5 26h8l10 6 2-2v8L13 29H5Z','#6882a6')
    + line('M12 19v10M23 13v21',slate,1.5)

  const art = {
    bag: line('M15 14V8l3-3h12l3 3v6',ink,5)
      + line('M15 14V8l3-3h12l3 3v6','#a4562b',2.2)
      + line('M18 5h12',brass,1.3)
      + path('M3 18l5-5 31-2 6 5v22l-5 4H7l-4-4Z','#9b4929',ink)
      + path('M4 30v8l4 3h31l5-4V23l-8 4-2 9H7Z','#6e3224')
      + path('M4 18l5-4 30-2 4 4-6 2Z',brass)
      + path('M4 18l33-2v10Q20 32 4 28Z','#ca7138','#602f21',1.5)
      + line('M5 19l30-2m6 0h1v17M5 27h5m6 0h7m4 0h5','#ffbe60')
      + pair([9,29],x => rect(x,15,4,26,'#803c25',1,'#51291d',1.2)
        + rect(x+1,16,1.4,22,'#f5ac59') + rect(x-1,24,6,6,brass,1,ink,1.2)
        + rect(x+1,26,2,2,'#815037'))
      + rect(17,24,8,9,'#e99527',1,'#5e351e',1.5)
      + line('M18 25h5v2',cream) + dot(21,29,1.4,ink)
      + line('M37 17v20l-3 4','#4f2f28'),

    bank: rect(7,15,34,24,'#7e92a5',1,ink)
      + rect(8,17,32,5,'#47516d')
      + pair([8,17,26,35], x => rect(x,18,5,19,'#f3e7cd',0,ink,1.4)
        + rect(x+3,19,1.5,17,'#b8b6b2') + rect(x-1,17,7,3,white,0,ink,1.2)
        + rect(x-1,34,7,3,cream,0,ink,1.2))
      + path('M3 14L24 3l21 11v4H3Z','#d7ddda',ink)
      + path('M8 14l16-8 16 8Z','#758598',ink,1.25)
      + line('M5 16h38',white) + dot(24,11,3,brass,'#72512e',1.3)
      + path('M3 44v-4h3v-3h36v3h3v4Z','#a2a8b6',ink)
      + line('M8 38h32M5 41h38',white),

    stocks: rect(3,6,40,38,'#bed6df',2,ink)
      + rect(5,8,36,33,white,1)
      + line('M6 16h34M6 25h34M6 34h34M12 9v31M22 9v31M32 9v31','#c3d7db',1.2)
      + pair([9,17,25,33], (x,i) => {
        const y = [33,27,30,21][i]
        return rect(x,y,5,39-y,blue,0,ink,1.2) + rect(x+1,y+1,2,37-y,'#8fd9ea')
      })
      + path('M5 24L17 12l8 6L35 9l-5-4 15-2-2 15-4-5-13 12-9-6-10 10Z',red,'#652934',1.7)
      + line('M7 24l10-10 8 6M35 6l7-1','#ffa67b',1.6),

    map: path('M3 9l14-4 13 5 15-5v34l-15 5-13-5-14 4Z','#c0dc7e',ink)
      + path('M17 6l13 5v32l-13-5Z','#7fb071')
      + path('M4 31l13-5 13 6 14-5v6l-14 5-13-6-13 5Z','#63bdd3')
      + line('M5 18l12-4 13 6 13-5M5 26l12-4 13 5 13-5M10 10v29m12-30v30m16-29v29',cream,2.5)
      + line('M17 6v32m13-26v30','#526443',1.3)
      + line('M6 11l9-3m17 4 11-4',white)
      + path('M31 29C28 24 21 17 21 12a10 10 0 0 1 20 0c0 5-7 12-10 17Z','#b83335',ink)
      + path('M31 26c-3-5-8-10-8-14a8 8 0 0 1 14-5Q42 13 31 26Z','#f34e36')
      + dot(31,12,4,white,'#972524',1.2) + line('M25 8l3-2','#ffcda2',2),

    book: path('M3 10q10-4 21 2 11-6 21-2v31q-12-4-21 2-10-6-21-2Z','#944b28',ink)
      + path('M5 8q10-3 19 2 9-5 19-2v29q-10-3-19 2-9-5-19-2Z','#edbf75',ink,1.4)
      + path('M6 6q10-2 18 3 8-5 18-3v28q-10-2-18 3-8-5-18-3Z','#fff3d2',ink,1.4)
      + path('M20 9l4 2 4-2v24l-4 2-4-2Z','#e9cc93')
      + line('M24 10v26','#9b6e35',1.3)
      + pair([17,22,27], y => line(`M9 ${y}l10 1m10 0 10-1`, '#90775e',1.3))
      + line('M9 11l8 1m12 0 7-1',blue,2.5)
      + path('M31 5l6-1v17l-3-3-3 3Z',red,'#752732',1.3),

    globe: dot(24,24,21,'#164987',ink)
      + dot(23,22,19,'#3e96d0') + dot(21,20,15,'#65b4df')
      + path('M5 20l3-7 8-6 6-2 4 4-5 3-1 5-5 1v4l-2 1-3-4-2 2 5 5-1 1-5-3Z','#f6d161')
      + path('M13 25l5-1 3 3 6 2-1 4-4 2-1 3-4 3-1-6-4-5ZM29 9l4-1 6 5 3 6-5 1-2 4-3-5-5-2v-5ZM29 22l3-1 4 4-3 8-2 1-3-7-2-1Z','#e7c95b')
      + line('M12 14l4-4 4-1m9 4 3-2',cream,2)
      + dot(24,24,20.2,'none',white,1.6),

    sun: pair([0,45,90,135,180,225,270,315],a =>
        `<g transform="rotate(${a} 24 24)">${line('M24 3v5','#70411f',5)+line('M24 3v5','#fff0a4',3)}</g>`)
      + dot(24,24,12,'#ff922a','#8c4524')
      + dot(23,22,10,'#ffd043') + line('M16 21q2-6 7-6',white,2.7),

    settings: path('M20 3h8l1 6 4 2 5-3 5 6-4 5 1 2 6 1v7l-6 1-2 4 3 5-6 5-5-4-3 1v4h-8l-1-6-4-2-5 3-5-6 4-5-1-3-5-1v-7l6-1 2-3-3-5 6-5 5 4 2-1Z','#99acbd',ink)
      + line('M5 23v-3l5-1 2-5-2-4 3-3 5 3 4-1V5h4M34 13l4-2 2 3M40 23h4',white,2)
      + dot(24,24,13,'#d7e3e9',slate)
      + dot(24,24,7,'#25446b',ink) + line('M18 28a7 7 0 0 0 12 0',white,2),

    sound: speaker + line('M32 17q6 7 0 14m6-20q12 13 0 26',ink,5)
      + line('M32 17q6 7 0 14m6-20q12 13 0 26',white,2.6),
    mute: speaker + line('M31 18l13 13m0-13L31 31',ink,6) + line('M31 18l13 13m0-13L31 31','#ff7969',3.5),

    train: line('M17 34L9 44m22-10 8 10M13 41h22',ink,3)
      + rect(8,4,32,32,'#e4eef4',6,ink)
      + rect(9,22,30,10,blue,2)
      + rect(18,2,12,5,brass,2,ink)
      + rect(12,10,24,11,'#385682',2,ink,1.4)
      + path('M13 17v-6h8l-6 7Zm13-6h7l-8 9h-7Z','#82c8e2')
      + line('M24 11v9',white,1.8)
      + pair([15,33], x => dot(x,27,3,cream,ink,1.4)),

    gift: rect(7,19,34,25,'#c22c33',2,ink)
      + rect(9,22,27,19,'#ec4f40')
      + line('M10 26v13h5','#ff8874',2)
      + path('M24 14Q5 16 9 6q7-9 15 8Q32-3 39 6q4 10-15 8Z',brass,ink)
      + line('M14 8l5 3m15-3-5 3','#ac4d27',2.7)
      + rect(4,14,40,9,'#fa6348',2,ink) + line('M7 16h34','#ffb799',1.6)
      + rect(20,14,8,30,brass,0,ink,1.6) + line('M22 16v25',cream,2)
      + rect(19,10,10,6,'#ffde72',2,ink,1.6),

    home: rect(31,8,7,14,'#cf6341',0,ink)
      + rect(9,21,30,22,'#edc181',1,ink)
      + path('M10 24l14-12 10 11v18H10Z',cream)
      + path('M3 22L24 4l21 18-4 5-17-14L7 27Z','#c94831',ink)
      + line('M7 22L24 7l15 13','#ff9662',2)
      + rect(19,28,10,15,'#9b5338',1,ink)
      + dot(26,36,1.2,brass) + rect(20,20,8,5,'#7ccde9',1,ink,1.5),

    luck: pair([0,1], side => `<g transform="${side ? 'translate(48 0) scale(-1 1)' : ''}">`
        + path('M14 37C8 39 6 36 7 33Q2 32 4 27Q0 24 2 18L15 25Z','#c2e3ec',ink)
        + path('M3 20l10 6-1 3-7-4Z',white)
        + line('M4 27l5 2M7 33l4 1',slate,1.4) + '</g>')
      + path('M10 26Q7 11 24 10Q41 11 38 26Q43 32 38 36Q38 43 29 41H19Q10 43 10 36Q5 32 10 26Z','#df862a',ink)
      + dot(24,24,14,brass)
      + path('M11 27Q23 25 25 17Q29 24 37 26V30Q36 41 24 41Q12 41 11 30Z','#ffe1c5',ink)
      + pair([18,30],x=>rect(x-1.8,27,3.6,5.5,ink,2)+dot(x-.4,28.5,.8,white))
      + line('M14 34h2m16 0h2','#f28a81',2)
      + line('M21.5 34q2.5 3.5 5 0',ink,1.6)
      + path('M15 15l-3-10 7 4 5-7 5 7 7-4-3 10Z','#f2b128',ink)
      + line('M17 12l4 1 3-7 3 7 4-1','#ffec7f',2)
      + dot(24,11,2.3,'#37bea3',ink,1.3),

    jinx: path('M7 22Q7 9 24 9Q40 9 41 23Q40 32 45 36Q41 42 34 38Q34 45 27 42Q15 49 10 40Q4 40 3 36Q9 31 7 22Z','#7855bc',ink)
      + path('M10 22Q11 10 24 11Q37 11 39 23Q39 31 41 35Q38 37 31 33Q31 40 25 38Q15 44 9 36Q12 27 10 22Z','#b794f9')
      + path('M8 18Q2 13 6 3Q11 10 17 11Q17 17 8 18ZM40 18Q46 13 42 3Q37 10 31 11Q31 17 40 18Z','#e97760',ink)
      + line('M7 9l3 5M41 9l-3 5','#ffd393',2)
      + path('M13 21l8 4Q19 31 15 28Q13 26 13 21ZM35 21l-8 4Q29 31 33 28Q35 26 35 21Z',ink)
      + path('M18 30q6 4 12 0-5 12-12 0Z',white,ink,1.4)
      + line('M18 16l4-2','#e9dafe',2)
      + line('M12 30h2m20 0h2','#ed7f9b',2.5),

    jail: rect(5,6,38,35,'#313347',0,ink)
      + pair([6,16,26,36],x=>rect(x,7,6,33,'#718297',0,ink,1.5)
        + rect(x+1,9,2,29,'#bccbda'))
      + pair([4,36],y=>rect(3,y,42,7,'#7a8ea7',1,ink)
        + line(`M5 ${y+2}h38`,'#b9ccdc',1.6)
        + pair([8,40],x=>dot(x,y+3.5,1.3,ink)))
      + line('M18 27v-5a6 6 0 0 1 12 0v5',ink,7)
      + line('M18 27v-5a6 6 0 0 1 12 0v5','#f1dfc8',3.5)
      + rect(12,24,24,20,'#c67d2a',3,ink,2.3)
      + rect(14,26,20,14,brass,2)
      + line('M16 28h7',cream,2)
      + dot(24,32,3.3,ink) + line('M24 33v5',ink,3.5),

    build: rect(5,23,25,20,'#ffe1a3',1,ink)
      + path('M2 24L17 10l16 14-4 4-12-10L5 28Z','#d24a32',ink)
      + line('M5 23l12-10 5 5','#ff9662',1.8)
      + rect(10,31,8,12,'#99532f',1,ink)
      + rect(20,29,6,6,'#9bdeea',1,ink,1.3)
      + path('M34 14L17 41l6 4 17-27Z','#b85c22',ink,2)
      + line('M35 17L20 40','#ffc155',2.5)
      + path('M22 10q6-10 14-4l6 4 1-1 4 3-6 10-5-3 1-2-6-5q-4-3-9-2Z','#8298ae',ink,2)
      + line('M29 6l5 1 6 4m4 2-3 5',white,1.7),

    chance: rect(7,3,34,42,'#197c8f',4,ink,2)
      + rect(9,5,30,35,'#30c4bf',3)
      + line('M12 14V8h6m12 30h6v-6',cream,2)
      + line('M17 18C17 9 32 9 32 17C32 24 24 22 24 28','#175c72',8)
      + line('M17 17C17 8 32 8 32 16C32 23 24 21 24 27',white,5)
      + dot(24,35,3.3,'#175c72') + dot(24,34,2.8,white),

    fate: path('M2 11l25-8 11 33-25 8Z','#654094',ink)
      + line('M14 40L5 13l12-4','#e2a7f6',1.8)
      + '<g transform="rotate(11 30 24)">'
      + rect(15,5,28,39,'#542e87',3,ink,2)
      + rect(18,8,22,33,'#8860bb',1,'#e5b5ff',1.6)
      + path('M29 12L32 21 38 24 32 27 29 36 26 27 20 24 26 21Z',brass,ink,1.5)
      + path('M29 17L31 23 35 24 30 25 29 31 28 25 23 24 28 23Z',white)
      + dot(22,13,1.6,cream) + dot(36,36,1.6,cream) + '</g>',

    poop: path('M13 43C1 43-1 31 8 27Q3 17 15 15C15 9 28 11 22 3Q35 4 34 16Q44 17 40 27C50 32 46 43 36 43Z','#92472d',ink,2.2)
      + path('M7 38Q1 30 14 28Q3 18 19 16Q16 13 23 11Q28 9 26 6Q34 10 29 17Q42 17 35 28Q44 32 39 37Q24 42 7 38Z','#c87844')
      + line('M12 21q3-3 10-3m3-6 2-2M7 34q0-2 3-3','#f6b36e',2.6)
      + pair([16,32],x=>dot(x,27,4,white,ink,1.4)+dot(x,27.5,2.2,ink))
      + path('M19 32q5 2 10 0-5 10-10 0Z',white,ink,1.4)
      + line('M12 33h2m20 0h2','#f59884',2.8),

    barrier: pair([0,27], x => `<g transform="translate(${x} 0)">`
        + path('M3 39l6-30h3l6 30Z','#fa751c',ink,2)
        + path('M6 30h9l1 5H5Z',white)
        + rect(1.5,38,18,5,'#ed621b',1.5,ink)
        + dot(10.5,8,4.5,'#ff9c1e',ink) + dot(9.7,7,1.7,cream) + '</g>')
      + rect(2,15,44,13,'#ec641a',1,ink,2)
      + pair([3,15,27], x=>path(`M${x} 26l6-10h6l-6 10Z`,white))
      + line('M4 17h40','#ffce91',1.3),

    redlight: pair([7,20,33], y=>path(`M4 ${y}h40l-8 9H12Z`,'#495361',ink))
      + rect(12,2,24,44,'#e7a637',5,ink,2)
      + rect(15,4,18,40,'#253546',4,ink,1.2)
      + dot(24,11,6.2,'#ff302d','#ffaaa2',1.2)
      + line('M21 10q0-2 3-2',white,2.2)
      + dot(24,24,5.2,'#726749','#171e30',1.5)
      + dot(24,37,5.2,'#35645b','#171e30',1.5)
      + line('M20 23l2-2m-2 15 2-2','#a8aaa2',1.5),

    envelope: '<g transform="rotate(10 24 24)">'
      + rect(9,4,30,41,'#af2835',3,ink,2)
      + rect(11,6,26,35,'#eb4335',2)
      + path('M10 9Q24 25 38 9V6Q38 4 35 4H13Q10 4 10 6Z','#ff7660',ink)
      + line('M12 8l3 3M13 34v6h5m17-6v6h-5M14 7h20','#ffdd86',1.8)
      + dot(24,23,9,'#df7b1b','#8a2d1b',1.6) + dot(24,22,7.5,brass)
      + rect(21,19,6,6,'#d44d21',0,'#ffe682',1.4)
      + line('M19 21q1-3 4-4',cream,1.8) + '</g>',

    kit: line('M16 15V9l3-3h10l3 3v6',ink,5)
      + line('M16 15V9l3-3h10l3 3v6',slate,2)
      + rect(4,14,40,28,'#225589',3,ink,2)
      + rect(6,26,36,11,blue)
      + rect(2,13,44,12,'#61b8e3',3,ink)
      + line('M5 18v-2h37','#b9eff8',2)
      + pair([7,35],x=>rect(x,21,6,8,brass,1,ink,1.5)+rect(x+1,22,4,2,cream))
      + path('M15 34l10-10Q24 16 33 17l-5 5 2 2 5-5Q36 28 28 27L19 37Q14 39 15 34Z',white,ink,1.5)
      + dot(18,35,1,slate),

    star: path('M24 2L31 16 46 18 35 29 38 44 24 37 10 44 13 29 2 18 17 16Z','#e78322',ink,2.2)
      + path('M24 4L30 17 44 19 33 28 35 40 24 34 13 40 15 28 5 19 18 17Z','#ffcf3a')
      + line('M10 20l9-1 5-10','#fff6a8',2.5)
      + pair([18,30],x=>rect(x-1.7,21,3.4,6,ink,1.7))
      + line('M21 28q3 5 6 0',ink,1.8)
      + line('M14 29h2m16 0h2','#f18b54',2),

    sweep: line('M21 28L43 5',ink,7)
      + line('M21 28L43 5','#b26833',3.5)
      + line('M24 23L41 5','#ffcc73',1.3)
      + path('M17 19L29 31Q26 42 17 46Q7 43 2 33Q12 32 17 19Z','#de8e28',ink,2)
      + path('M4 34Q11 34 17 23l9 8Q22 39 15 42Z',brass)
      + line('M9 39l7-7m-3 10 7-7m-2 9 4-5','#9c5028',1.5)
      + path('M14 22l6-6 12 12-6 6Z','#38b3ae',ink,1.8)
      + line('M18 21l10 10','#c9ffff',1.8)
      + path('M8 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z','#ffed87','#8a5922',1.3)
      + line('M36 33v9m-4-5h8','#e79520',2.5),

    coupon: '<g transform="rotate(-17 24 24)">'
      + path('M4 11h40v9a4 4 0 0 0 0 8v9H4v-9a4 4 0 0 0 0-8Z','#f19741',ink,2)
      + path('M6 13h36v5q-8 6 0 12v4H6v-4q8-6 0-12Z','#ffdf92')
      + line('M31 12v3m0 5v2m0 4v2m0 4v4','#8b5638',2)
      + line('M14 15h12m-12 17h12M36 16v4m0 8v4',red,1.8)
      + rect(14,18,12,10,blue,2,ink,1.3)
      + rect(16,20,8,4,white,1)
      + line('M16 28l-2 2m10-2 2 2',ink,1.6) + '</g>',

    coin: dot(24,25,20,'#be6323',ink)
      + dot(24,23,20,'#ffcb41',ink)
      + dot(24,23,15,'#e8951b','#9f521e',1.5)
      + dot(24,24,13,'#ffbd2c')
      + line('M8 19A17 17 0 0 1 23 6M36 35l3-4',cream,2.5)
      + path('M24 12l4 7 6 2-5 5 1 7-6-3-6 3 1-7-5-5 6-2Z','#ffec7f','#bf6817',1.4)
      + line('M9 8v8m-4-4h8',white,2.6)
  }
  window.icon = name => `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round">${art[name] || ''}</svg>`
})()
