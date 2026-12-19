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
