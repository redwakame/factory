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
    sakura: pair([0,72,144,216,288],a=>'<g transform="rotate('+a+' 24 24)">'+
      path('M24 26Q11 13 19 3L24 7L29 3Q37 12 24 26','#ffc6db','#942852',1.5)+
      line('M24 24V14','#de567e',2)+dot(24,14,1.5,cream)+'</g>')+dot(24,24,5,brass,'#942852'),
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

    keeper: path('M6 22Q4 8 24 8Q44 8 42 22Q48 27 41 32Q41 39 34 40Q29 46 24 46Q19 46 14 40Q7 39 7 32Q0 27 6 22Z','#c7dedc',ink,2)
      + path('M8 31Q8 38 16 38Q22 46 27 42L25 40Q38 41 39 31L35 22H11Z',white)
      + pair([7,41],x=>dot(x,26,4.2,'#f4ac7e',ink,1.6))
      + path('M10 17H38Q37 21 39 24Q41 33 33 33H15Q7 33 9 24Q11 21 10 17Z','#ffcf96')
      + line('M12 28h3m18 0h3','#f88870',3)
      + line('M13 25q3-5 6 0m10 0q3-5 6 0',ink,2.1)
      + line('M13 21l5-1m12 0 5 1',white,2.3)
      + path('M20 32h8q-4 10-8 0Z','#a8433a',ink,1.5)
      + path('M24 29C19 25 17 33 11 31Q14 39 24 33Q34 39 37 31C31 33 29 25 24 29Z',white,'#796458',1.2)
      + rect(20.5,26,7,5,'#f59860',2.5,'#89442b',1.3)
      + rect(31,3,6,10,'#dc863b',1,ink)
      + path('M5 16l5-10h26l6 10Z','#278873',ink,2)
      + path('M8 15l3-8h22l4 8Z','#70d6ac')
      + line('M12 8h17m-14 3-1 3m18-3 1 3','#ccf6cb',1.6)
      + rect(3,15,42,4,brass,2,ink,1.7)
      + path('M18 16V9l6-5 6 5v7Z','#fff8cd',ink,1.7)
      + rect(21,10,6,6,brass,1,'#794a21',1.4)
      + line('M17 9l7-6 7 6',ink,2.4),

    jinx: path('M7 22Q7 9 24 9Q40 9 41 23Q40 32 45 36Q41 42 34 38Q34 45 27 42Q15 49 10 40Q4 40 3 36Q9 31 7 22Z','#7855bc',ink)
      + path('M10 22Q11 10 24 11Q37 11 39 23Q39 31 41 35Q38 37 31 33Q31 40 25 38Q15 44 9 36Q12 27 10 22Z','#b794f9')
      + path('M8 18Q2 13 6 3Q11 10 17 11Q17 17 8 18ZM40 18Q46 13 42 3Q37 10 31 11Q31 17 40 18Z','#e97760',ink)
      + line('M7 9l3 5M41 9l-3 5','#ffd393',2)
      + path('M13 21l8 4Q19 31 15 28Q13 26 13 21ZM35 21l-8 4Q29 31 33 28Q35 26 35 21Z',ink)
      + path('M18 30q6 4 12 0-5 12-12 0Z',white,ink,1.4)
      + line('M18 16l4-2','#e9dafe',2)
      + line('M12 30h2m20 0h2','#ed7f9b',2.5),

    jail: rect(6,14,36,28,'#596882',1,ink)
      + rect(3,40,42,4,'#99a9bb',1,ink,1.6)
      + pair([3,34], x=>rect(x,9,11,31,'#a3abc0',1,ink)
        + rect(x+3,17,5,7,'#273347',1)
        + line('M'+(x+5.5)+' 17v7','#c2d4e8',1.4)
        + path('M'+(x-1)+' 11l3-6h7l3 6v3h-13Z','#546785',ink,1.6)
        + line('M'+(x+2)+' 11h7M'+(x+2)+' 25v12','#d2dce9',1.4))
      + rect(16,20,16,20,'#293246',2,ink)
      + pair([19,24,29],x=>rect(x-1,22,2,18,'#b9c3d6'))
      + line('M20 17v-5a4 4 0 0 1 8 0v5',ink,6)
      + line('M20 17v-5a4 4 0 0 1 8 0v5',white,2.5)
      + rect(15,14,18,13,'#df831c',2,ink,2)
      + rect(16,15,16,9,brass,1)
      + line('M18 17h5',cream,2)
      + dot(24,20,2.4,ink) + line('M24 21v2',ink,2.5),

    build: rect(5,23,25,20,'#ffe1a3',1,ink)
      + path('M2 24L17 10l16 14-4 4-12-10L5 28Z','#d24a32',ink)
      + line('M5 23l12-10 5 5','#ff9662',1.8)
      + rect(10,31,8,12,'#99532f',1,ink)
      + rect(20,29,6,6,'#9bdeea',1,ink,1.3)
      + path('M34 14L17 41l6 4 17-27Z','#b85c22',ink,2)
      + line('M35 17L20 40','#ffc155',2.5)
      + path('M22 10q6-10 14-4l6 4 1-1 4 3-6 10-5-3 1-2-6-5q-4-3-9-2Z','#8298ae',ink,2)
      + line('M29 6l5 1 6 4m4 2-3 5',white,1.7),

    chance: path('M4 21Q4 9 13 9h22q9 0 9 12v19q0 2-3 2H7q-3 0-3-2Z','#b3692b',ink,2.2)
      + path('M6 21Q6 11 13 11h22q7 0 7 10Z','#ee9b1a')
      + line('M14 13h20M9 19h30','#ffce4a',3)
      + rect(7,27,34,11,'#dd7e23')
      + pair([7,35],x=>rect(x,10,6,30,'#ffc64a',1,'#85451e',1.5)
        + rect(x+1,12,2,24,'#ffe688') + dot(x+3,35,1.3,'#8f461b'))
      + rect(3,21,42,5,'#ffce4a',1,ink)
      + rect(17,20,14,13,'#e29224',2,ink)
      + rect(18,21,12,9,'#ffde63',1)
      + dot(24,25,2.6,ink) + line('M24 26v3',ink,2.6)
      + path('M34 1l2 6 6 2-6 2-2 7-2-7-6-2 6-2Z','#fffcd8','#be6e13',1.1),

    landmark: path('M4 15L16 22 24 6 32 22 44 15 39 37H9Z','#e9881b',ink,2.3)
      + path('M6 17L16 24 24 9 32 24 42 17 36 31H12Z','#ffcb34')
      + path('M10 21L16 25 13 30ZM16 30L24 12 32 30Z','#ffe882')
      + path('M24 17L30 25 24 33 18 25Z','#d7364d','#904323',1.6)
      + path('M24 19L28 25H20Z','#ff8975')
      + line('M22 24l2-3',white,1.6)
      + rect(7,33,34,8,'#dd7725',2,ink,2)
      + rect(8,34,32,4,'#ffcf3f',1)
      + line('M11 35h25',cream,1.3)
      + pair([14,34],x=>dot(x,37,2,'#39bad0','#985027',1))
      + pair([[5,14],[24,6],[43,14]],([x,y])=>dot(x,y,3.6,brass,ink,1.8)+dot(x-1,y-1,1.3,white)),

    fate: dot(24,20,17,'#542881',ink,2)
      + dot(23,19,15,'#8b52c9') + dot(22,16,12,'#b889ed')
      + line('M12 18q2-10 12-10','#f2dcff',2.8)
      + path('M25 10l3 8 7 2-7 3-3 8-3-8-7-3 7-2Z',white,'#9956cf',1.3)
      + path('M13 35h22l5 7q0 5-32 0Z','#774137',ink)
      + path('M9 31q15 5 30 0l-3 6q-12 4-24 0Z',brass,ink)
      + line('M13 41h22','#eeb354',2)
      + dot(24,37,3.3,'#55b6de',ink,1.5)
      + path('M39 2l1.5 5L45 9l-4.5 1.5L39 15l-2-4-5-2 5-2Z','#ffeb7f','#9c562f',1.2),

    pyramids: dot(33,12,8,'#ffcb5e','#7c4729',1.5)
      + path('M19 40 33 20 47 40Z','#ffdb81',ink,2)
      + path('M1 40 19 6 38 40Z','#ffde89',ink,2)
      + path('M19 6 16 40H38Z','#ce7737',ink,1.5)
      + line('M11 28h5m6-4h6M8 34h6m12-1h6','#9f5424',1.6)
      + line('M4 44h9m4 0h25','#72dfdc',2),
    tree: rect(20,35,8,11,'#a15c31',1,ink)
      + path('M24 17L4 39l8-1-2 3 9-1 5 2 5-2 9 1-2-3 8 1Z','#176949','#163936')
      + path('M24 11L8 29l7-1-1 3 10-3 8 3-1-3 9 1Z','#178052','#163936')
      + path('M24 6L12 21l8-1 4 2 4-2 8 1Z','#30a468','#163936')
      + line('M13 31q8 3 22-2M15 19q9 4 17-3','#ffda79',1.7)
      + line('M11 37l3-3m4-10-3 3m5-11 3-4','#a5e4a3',2)
      + dot(15,32,2.4,'#ff4845','#7a3526',1.1) + dot(33,25,2.3,'#ff5251','#7a3526',1.1)
      + dot(32,36,2.4,'#fddb56','#9e501e',1.1) + dot(20,19,2,'#ffdd62','#9e501e',1)
      + dot(23,26,2.4,'#85e5ff','#2f477a',1.1) + dot(28,16,2,'#e95142','#7a3526',1)
      + dot(24,34,1.6,white) + dot(17,24,1.4,white)
      + path('M24 1l2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1Z','#ffe066','#844315',1.4),

    police: rect(16,7,15,7,red,2,ink)
      + rect(24,8,6,5,'#52bce9',1)
      + line('M19 9h2m6 0h1',white,1.3)
      + line('M12 8L8 5m16-1V2m11 6 4-3','#fcb530',2.1)
      + path('M2 34V22l5-1 5-8h17l7 9 7 2 3 4v7H2Z','#3370b2',ink,2.2)
      + path('M10 22l4-7h6v7ZM23 15h5l6 7H23Z','#b9effc',ink,1.4)
      + line('M13 20l3-3m9 3 2-2',white,1.9)
      + path('M4 24H37l5 2v6H4Z',white)
      + path('M19 23h10l-1 7-4 3-4-3Z','#21569e',ink,1.3)
      + dot(24,27,2.2,'#ffcc41')
      + rect(3,25,4,5,red,1,ink,1.3) + rect(40,26,5,5,brass,1,ink,1.3)
      + pair([11,36],x=>dot(x,35,6,ink)+dot(x,35,3.3,'#c5d3e4')+dot(x,35,1.6,slate)),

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

    mystery: rect(6,2,36,44,'#bb772d',4,ink,2)
      + rect(7,3,34,40,'#ffdb74',3)
      + rect(9,5,30,36,'#18375e',2)
      + path('M10 7H38V15L10 31Z','#205080')
      + path('M11 30L37 15V20L11 35Z','#1a436f')
      + pair([0,180],a=>`<g transform="rotate(${a} 24 24)">`
        + line('M11 16v-4q4 0 4-5h5m8 0h5q0 5 4 5v4',brass,1.25)
        + path('M24 5l4 2-4 3-4-3Z',cream)
        + path('M13 18l1 3 2 1-2 1-1 3-1-3-2-1 2-1Z',cream) + '</g>')
      + line('M18 18C18 10 31 10 31 18C31 23 24 22 24 27',ink,7.5)
      + line('M18 18C18 10 31 10 31 18C31 23 24 22 24 27','#ffd254',5)
      + line('M17 18C17 13 24 10 28 14',cream,1.45)
      + dot(24,33,3.3,'#ffcf52',ink,1.1) + dot(23.35,32.15,1.3,cream)
      + line('M9 4h17M11 42h8',cream,1.2),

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

    shield: path('M24 2Q32 8 43 8v11Q43 37 24 46Q5 37 5 19V8Q16 8 24 2Z','#e6a535',ink,2.3)
      + path('M24 5q7 5 17 5l-4 8-13 23Q7 33 7 10Q17 10 24 5Z','#fff4ac')
      + path('M24 8q6 4 14 5v6q0 13-14 21-14-8-14-21v-6q8-1 14-5Z','#275694',ink,1.4)
      + path('M24 10v28q-13-9-13-19v-5q7-1 13-4Z','#4caadd')
      + line('M16 22l6 6 10-12','#163c6f',6)
      + line('M16 21l6 6 10-12',white,4),

    bail: path('M4 33L23 14Q23 1 36 3Q49 6 44 19Q41 27 31 24l-6 6-4-1 1 5-5-1 1 6-6-1 1 6H4Z','#dd8724',ink,2)
      + path('M5 34L25 15Q26 4 34 5Q45 5 43 15Q41 23 30 22L6 42Z','#ffd750')
      + line('M8 34l19-19M29 10q2-4 7-3',cream,2)
      + dot(36,12,4,'#fff2cc',ink,2)
      + line('M10 37l14-14','#c88323',2)
      + path('M11 4l2 6 6 2-6 2-2 7-2-7-6-2 6-2Z','#fff6a5','#9c5e23',1.4),

    taxi: '<g transform="rotate(-14 16 16)">'
      + rect(4,5,24,24,'#b9c5dc',4,ink,2)
      + rect(5.3,6.3,21,19,white,3)
      + dot(16,16,4.7,red,'#b1392e',1.2)
      + '</g><g transform="rotate(12 30 30)">'
      + rect(18,17,25,25,'#acb9c9',4,ink,2.1)
      + rect(19.5,18.5,21,20,white,3)
      + pair([24,36],x=>dot(x,23,2.4,ink)+dot(x,34,2.4,ink)) + dot(30,28.5,2.4,ink)
      + '</g>' + path('M35 6h9l-4.5 7Z',brass,ink,1.6)
      + path('M5 37h10l-5-7Z',brass,ink,1.6),

    reverse: path('M2 16L19 3v8h8Q45 11 45 28Q45 44 27 44H11V33h16q7 0 7-5t-7-6h-8v8Z','#da6b29',ink,2)
      + path('M4 16L17 7v6h11Q44 13 43 28Q41 41 25 41H13v-6h14q9 0 9-7 0-8-9-8H17v6Z','#ffc14a')
      + line('M9 16l6-4m5 3h8q10 0 12 9M15 37h11',cream,2.4),

    flight: path('M6 20l5-5 15 2L37 6q6-5 8-2t-2 8L32 23l2 15-5 5-6-14-9 7v7l-4 2-2-7-6-3 2-3h7l7-9Z','#aacbe0',ink,2)
      + path('M8 20l4-3 15 2L38 7q6-5 6-1L15 33l6-11Z',white)
      + path('M25 27l5-4 2 13-3 3Z',white)
      + path('M8 20l4-3 6 1-4 3ZM28 34l4-4v7l-3 2Z',blue)
      + line('M35 12l2 2M5 34l5 2 2 5',red,2.6)
      + line('M13 10l5-5m-1 8 7-7M37 33l5-5','#3d91c0',2),

    music: path('M14 34V10L41 3v27l-6 1V15l-15 4v16Z','#265d89',ink,2)
      + path('M16 12l23-6v5l-23 6Z','#61c6d9')
      + line('M17 20v12m21-17v12','#91e3f6',1.6)
      + pair([[12,37],[33,31]],([x,y])=>`<g transform="rotate(-20 ${x} ${y})">`
        + rect(x-8,y-6,16,12,blue,6,ink,1.8) + line(`M${x-4} ${y-2}h5`,'#a8e8fd',2.2)+'</g>'),

    coin: dot(24,25,20,'#be6323',ink)
      + dot(24,23,20,'#ffcb41',ink)
      + dot(24,23,15,'#e8951b','#9f521e',1.5)
      + dot(24,24,13,'#ffbd2c')
      + line('M8 19A17 17 0 0 1 23 6M36 35l3-4',cream,2.5)
      + path('M24 12l4 7 6 2-5 5 1 7-6-3-6 3 1-7-5-5 6-2Z','#ffec7f','#bf6817',1.4)
      + line('M9 8v8m-4-4h8',white,2.6)
  }
  art.swap = pair([0,180], (angle,i)=>`<g transform="rotate(${angle} 24 24)">`
      + path('M8 12Q10 5 18 5H29V1L40 8 29 15V11H18Q11 11 8 12Z',
        i ? '#4da3ea' : '#33c39a',ink,1.8)
      + line('M15 7h16V5',i ? '#c1e7ff' : '#b2ffdc',1.7)
      + '</g>')
    + '<g transform="translate(0 12) scale(.5)">' + art.gift + '</g>'
    + '<g transform="translate(24 12) scale(.5)">' + art.kit + '</g>'
  art.steal = '<g transform="translate(26 0) rotate(16 11 11) scale(.46)">' + art.gift + '</g>'
    + path('M15 5l8 8-10 10q-5 5 0 11t11 0l10-10 8 8-10 10q-12 10-26-2-11-13-1-25Z','#a52537',ink,2)
    + path('M16 11l3 4-9 9q-4 7 3 13t15 0l8-8 3 3-10 9q-13 6-22-4-8-10 0-18Z','#f45042')
    + line('M10 18l-4 6v6','#ffa48b',2)
    + pair([[15,5],[34,24]],([x,y])=>`<g transform="translate(${x} ${y})">`
      + path('M0 0L8 8 2 14-6 6Z','#82b8d6',ink,1.8)
      + line('M0 3l5 5',white,2.2) + '</g>')
    + path('M31 13l-2 7 4 1-11 11 2-8-5-1Z','#ffdb43','#a65321',1.5)
  art.summon = '<g transform="rotate(-9 22 24)">'
    + rect(6,4,31,41,'#ca6e23',4,ink,2)
    + rect(7,4,29,38,brass,3)
    + rect(10,7,23,32,'#205170',2,ink,1.5)
    + path('M11 9H32V18L11 33Z','#217d8e')
    + line('M10 5.5H21M8.5 8V17',cream,1.9)
    + line('M15 36Q20 33 27 36','#8cece1',1.6)
    + path('M13 21C13 9 30 9 30 20Q30 24 27 27Q26 29 31 29Q24 34 18 30Q13 27 13 21Z','#89ede1',ink,1.7)
    + dot(21,20,6.7,white)
    + pair([18,24],x=>dot(x,20,1.4,ink))
    + line('M20 23Q21 24 22 23',ink,1.1)
    + '</g>'
    + path('M37 1L39.6 8L46 11L39.6 13L37 20L34.5 13L28 11L34.5 8Z','#ffdc52',ink,1.7)
    + dot(37,10.5,1.8,white)
    + path('M6 22L8 27L13 29L8 31L6 36L4 31L1 29L4 27Z',cream,ink,1.3)
  art.transfer = rect(3,2,34,42,'#9179c8',4,ink,2)
    + rect(5,4,30,37,'#f5e7ff',2)
    + '<g transform="translate(3 3) scale(.69)">' + art.jinx + '</g>'
    + path('M12 34H31V27L46 36 31 46V40H12Z','#ed8821',ink,2)
    + path('M13 35H32V29L43 36 32 43V38H13Z','#ffd63d')
    + line('M15 35.5h18v-3',cream,1.6)
  window.icon = name => `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round">${art[name] || ''}</svg>`
})()
