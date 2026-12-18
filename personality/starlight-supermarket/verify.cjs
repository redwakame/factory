'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const root = __dirname;
const context = vm.createContext(Object.create(null), {
  codeGeneration: { strings: false, wasm: false },
});
for (const filename of ['questions.js', 'profiles.js', 'pairings.js', 'quiz.js']) {
  vm.runInContext(readFileSync(root + '/' + filename, 'utf8'), context, { filename, timeout: 1000 });
}
const { questions, profiles, stars, pairings, axisLines, VERSION, axes } = structuredClone(
  vm.runInContext('({questions, profiles, stars, pairings, axisLines, VERSION, axes})', context)
);
const { makePrompt, complete, parseSheet, score, compareSheets } = vm.runInContext(
  '({makePrompt, complete, parseSheet, score, compareSheets})', context
);

const dims = ['EI', 'SN', 'TF', 'JP'];
const types = dims.reduce((all, pair) => all.flatMap(t => [t + pair[0], t + pair[1]]), ['']);
const languages = ['zh', 'en'];
const id = i => String(i + 1).padStart(2, '0');
const header = 'STARLIGHT-SUPERMARKET';
const unique = (items, label) => assert.equal(new Set(items).size, items.length, label);
function text(value, lang, label) {
  assert.equal(typeof value, 'string', label);
  assert.match(value, lang === 'zh' ? /\p{Script=Han}/u : /[A-Za-z]/, label);
  if (lang === 'en') assert.doesNotMatch(value, /\p{Script=Han}/u, label);
  assert.doesNotMatch(value, /\b(?:TODO|TBD|undefined|null)\b|�/i, label);
}

assert.equal(VERSION, header);
assert.deepEqual(axes, dims);
assert.equal(questions.length, 20);
const groups = dims.map(dim => questions.filter(q => q.key === dim || q.key === dim[1] + dim[0]));
groups.forEach((group, i) => {
  assert.equal(group.length, 5, dims[i] + ' must have five votes');
  assert.ok([2, 3].includes(group.filter(q => q.key === dims[i]).length), 'A/B orientation ' + dims[i]);
});
assert.deepEqual(questions.map(q => q.art).sort((a,b) => a-b), questions.map((_,i) => i+1));
questions.forEach((q, i) => {
  assert.notEqual(q.scene, questions[i-1]?.scene, 'Repeated scene at ' + id(i));
  const art = readFileSync(root + '/art/' + id(i) + '.webp');
  assert.equal(art.toString('ascii', 8, 12), 'WEBP');
});
const scenes = [...new Set(questions.map(q => q.scene))].sort();
assert.deepEqual(scenes, ['daily', 'family', 'friends', 'hobby', 'outing', 'surprise', 'travel', 'work']);
for (const scene of scenes) assert.ok([2,3].includes(questions.filter(q => q.scene === scene).length), scene);

for (const lang of languages) {
  unique(questions.map(q => q[lang][1]), lang + ' repeated questions');
  const blocks = questions.map((q,i) => {
    const fields = q[lang];
    assert.equal(fields.length, 4);
    fields.forEach(value => text(value, lang, lang + ' question ' + id(i)));
    const [title, body, a, b] = fields;
    assert.notEqual(a.trim(), b.trim());
    return [id(i) + ' · ' + title, body, 'A. ' + a, 'B. ' + b].join('\n');
  });
  const [instructions, ...items] = makePrompt(lang).split('\n\n');
  assert.deepEqual(items, blocks, lang + ' assistant question order, wording, choices');
  assert.equal(instructions.split('\n')[0], header);
  assert.match(instructions, lang === 'zh' ? /只回傳兩行/ : /exactly two lines/i);
  assert.match(instructions, /01.*20/);
  assert.doesNotMatch(instructions, /\b[EI][SN][TF][JP]\b|\b(?:EI|SN|TF|JP)\b/);
}
console.log('PASS 20 bilingual questions, 5 per axis, A/B reversal, 8 scenes and exact prompt parity');

const sections = ['name', 'opening', 'interests', 'traits', 'habits', 'relationships', 'career', 'family', 'friends'];
for (const data of [profiles, stars]) assert.deepEqual(Object.keys(data).sort(), [...types].sort());
for (const lang of languages) {
  for (const type of types) {
    const fields = profiles[type][lang];
    assert.equal(fields.length, sections.length, type + ' ' + lang);
    sections.forEach((section,i) => text(fields[i], lang, type + ' ' + section));
    unique(fields, type + ' duplicate profile fields');
  }
  sections.forEach((section,i) => unique(types.map(t => profiles[t][lang][i]), lang + ' duplicate ' + section));
}
for (const type of types) {
  const [name, zh, en, source] = stars[type];
  assert.ok(name.trim(), type + ' public example');
  text(zh, 'zh', type);
  text(en, 'en', type);
  assert.equal(new URL(source).protocol, 'https:', type + ' reference URL');
}
assert.equal(Object.keys(pairings).length, 16);
for (let i = 0; i < 16; i++) {
  const key = i.toString(2).padStart(4,'0');
  assert.equal(pairings[key]?.length, 4, key);
  pairings[key].forEach((field,j) => text(field, j < 2 ? 'zh' : 'en', key));
}
assert.equal(axisLines.length, 4);
dims.forEach((axis,i) => {
  for (const tag of [...axis, 'mix']) {
    const line = axisLines[i][tag];
    assert.equal(line.length, 2);
    languages.forEach((lang,j) => text(line[j], lang, tag));
  }
});
console.log('PASS 16 bilingual profiles × 9 fields, public example metadata, 16 pairings and 12 axis variants');

// Build answers by desired votes, independently of the game scorer.
function answersFor(type, dissent = []) {
  const seen = [0,0,0,0];
  return questions.map(({key}) => {
    const dim = dims.findIndex(d => d.includes(key[0]));
    const opposes = dissent.includes(seen[dim]++);
    return (key[0] === type[dim]) !== opposes ? 'A' : 'B';
  }).join('');
}
const encode = answers => header + '\n' + Array.from(answers, (c,i) => id(i) + c).join(' ');
const masks = new Set();
let comparisons = 0;
function checkPair(left, right, a, b, expectedSame) {
  const mask = [...left].map((letter,i) => Number(letter === right[i])).join('');
  const letters = mask.split('1').length - 1;
  const result = structuredClone(compareSheets(a,b));
  assert.deepEqual(result, {
    left, right, mask, sameLetters: letters, sameAnswers: expectedSame,
    personality: letters * 25, sync: expectedSame * 5,
  }, left + ' vs ' + right + ' (' + expectedSame + ' shared choices)');
  masks.add(mask);
  comparisons++;
}
for (const left of types) {
  const a = answersFor(left);
  const closeA = answersFor(left, [0,1]);
  const votes = dims.map((dim,i) => dim[0] === left[i] ? [5,0] : [0,5]);
  assert.deepEqual(structuredClone(score(a)), {type: left, votes});
  assert.deepEqual(structuredClone(score(closeA)), {
    type: left, votes: votes.map(row => row.map(value => value ? 3 : 2)),
  });
  for (const sheet of [a, closeA]) assert.equal(parseSheet(encode(sheet)).answers, sheet);
  for (const right of types) {
    const shared = [...left].filter((letter,i) => right[i] === letter).length;
    checkPair(left, right, a, answersFor(right), shared * 5);
    // Two disjoint minorities per axis give 1/5 shared picks on equal axes, 4/5 on opposite ones.
    checkPair(left, right, closeA, answersFor(right, [3,4]), shared + (4-shared)*4);
  }
}
assert.equal(masks.size, 16);
assert.equal(comparisons, 512);
const first = 'A'.repeat(20);
for (let i = 0; i <= 20; i++) {
  const actual = compareSheets(first, 'A'.repeat(i) + 'B'.repeat(20-i));
  assert.equal(actual.sameAnswers, i);
  assert.equal(actual.sync, i*5);
}
console.log('PASS all 256 ordered type pairs × 2 widths of majorities, 16 masks, and 21 raw answer agreement levels');
console.log('PASS independent metrics: same type at 20% choice agreement, opposite types at 80%');

const canonical = encode('AB'.repeat(10));
for (const ending of ['\n', '\r\n']) {
  for (const suffix of ['',ending]) {
    const raw = canonical.replace('\n',ending) + suffix;
    assert.deepEqual(structuredClone(parseSheet(raw)), {answers: 'AB'.repeat(10)});
  }
}
const invalid = [
  '', header, '01A', canonical.toLowerCase(), canonical.replace(header, 'N03'),
  canonical.replace(header, header + ' '), canonical.replace('\n',' '), canonical + '\n\n',
  'Hello\n' + canonical, canonical + '\nComment', canonical.slice(0,-4), canonical + ' 21A',
  canonical.replace('01A', '1A'), canonical.replace('01A 02B', '02B 01A'),
  canonical.replace('02B', '01A'), canonical.replace('20B','00B'),
  canonical.replace('01A','01a'), canonical.replace('01A','01X'), canonical.replace('01A','01AB'),
  canonical.replace('01A','01Ａ'), canonical.replace('01A','01 A'), canonical.replace('01A','０１A'),
  ...['  ', '\t', '\n', '　', ', ', ''].map(sep => canonical.replace(' ',sep)),
  canonical + ' ', canonical + '.', canonical.replace('20B', '20B\u200b'),
];
for (const raw of invalid) {
  const result = parseSheet(raw);
  assert.ok(result.error && !('answers' in result), 'Should reject ' + JSON.stringify(raw));
}
const invalidScores = ['', first.slice(1), first+'A', first.toLowerCase(), first.slice(1)+'C', null, 123, [...first]];
for (const bad of invalidScores) {
  assert.equal(complete(bad), false);
  assert.throws(() => score(bad), /Incomplete/);
  assert.throws(() => compareSheets(first,bad), /Incomplete/);
  assert.throws(() => compareSheets(bad,first), /Incomplete/);
}
console.log('PASS LF/CRLF and optional trailing newline, rejected ' + invalid.length + ' malformed imports and ' + invalidScores.length + ' invalid score inputs');
