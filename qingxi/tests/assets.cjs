const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name));

test('四位隊員各有五組不同立繪與地圖表情、七種反應聲', () => {
  const images = new Set();
  for (const who of ['shen','zi','su','ye']) {
    for (const face of ['normal','shock','cry','shy','laugh']) {
      const suffix = face === 'normal' ? '' : '-' + face;
      for (const file of ['p-'+who+suffix, 'c-'+who+'-'+face]) {
        const data = read('art/'+file+'.webp');
        assert.equal(data.toString('ascii',8,12),'WEBP',file);
        images.add(data.toString('base64'));
      }
    }
    for (const cue of ['attack','hurt','heavy','pant','laugh','sob','cry']) {
      assert.ok(read('audio/voice/'+who+'-'+cue+'.mp3').length>1000);
    }
  }
  assert.equal(images.size,40);
});

test('頁面、戰鬥、走路圖、音樂及授權檔案均可讀取', () => {
  for (const file of ['index.html','style.css','battle.css']) {
    const text = read(file).toString();
    for (const [,asset] of text.matchAll(/(?:href="|src="|url\("?)(art\/[\w.-]+|[\w-]+\.(?:js|css))/g))
      assert.ok(read(asset).length,asset);
  }
  for (const id of ['shen','su','ye','zi','king','wolf']) assert.ok(read('art/b-'+id+'.webp').length);
  for (const id of ['town','woods','battle']) assert.ok(read('audio/'+id+'.mp3').length);
  for (const file of ['art/OFL.txt','audio/CREDITS.md','audio/voice/CREDITS.md']) assert.ok(read(file).length);
});
