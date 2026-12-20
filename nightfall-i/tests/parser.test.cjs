const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const parseReply = runInNewContext(readFileSync(join(__dirname, '..', 'src', 'parser.js'), 'utf8') + '\nparseReply');
const id = 'NF1-TEST0-ABCDEFG1';
const line = (room, body) => `${id} | ${room + 1} | ${body}`;
const parse = (room, text) => structuredClone(parseReply(text, id, room, 12));
function reject(room, text, code) {
  assert.throws(() => parse(room, text), { name: 'Error', message: code });
}

test('room 1 accepts an overlapping holder and unsorted seats in a Markdown block', () => {
  const text = ['```txt', 'ｎｆ１－ｔｅｓｔ０－ａｂｃｄｅｆｇ１｜１｜６｜６、 ２ ，４', '```'].join('\r\n');
  assert.deepEqual(parse(0, text), { holder: 5, truth: [5, 1, 3] });
  assert.deepEqual(parse(0, line(0, '1| 2  5\t6')), { holder: 0, truth: [1, 4, 5] });
});

test('room 2 preserves order and supports a leading zero in the row', () => {
  assert.deepEqual(parse(1, line(1, '87654321|02')), { order: '87654321', bad: 1 });
  assert.deepEqual(parse(1, line(1, '1, 4、2 3 8 7 5 6 | 12')), { order: '14238756', bad: 11 });
  assert.equal(parse(1, line(1, '12345678 | 1')).bad, 0);
});

test('room 3 uses row-major indexes and supports NONE', () => {
  assert.deepEqual(parse(2, line(2, 'a1, F1、Ａ２ d4 f6')), { moves: [0, 5, 6, 21, 35] });
  assert.deepEqual(parse(2, line(2, 'none')), { moves: [] });
});

test('envelope validation rejects oversized, ambiguous, stale, or malformed replies', () => {
  const text = line(2, 'NONE');
  reject(2, ' '.repeat(8193) + text, 'length');
  reject(2, 'No response', 'format');
  reject(2, text + '\nComment', 'multiple');
  reject(2, 'Comment\n' + text, 'multiple');
  reject(2, text + '\u200b', 'moves');
  reject(2, text + '\n' + line(0, '1|2 3 4').toLowerCase(), 'multiple');
  reject(2, text.replace('TEST0', 'TEST1'), 'run');
  reject(2, text.replace('TEST0', 'TEST'), 'run');
  reject(0, text, 'room');
  reject(2, text + '|', 'format');
  reject(0, line(0, '1'), 'format');
  reject(1, line(1, '12345678|03|1'), 'format');
});

test('invalid fields are rejected without guessing corrections', () => {
  for (const s of ['0', '7', '01', '2.5']) reject(0, line(0, s + '|1 2 3'), 'holder');
  for (const s of ['1 1 3', '1 2', '123', '1 2 3 4', '2 7 4', '1,,2,3']) reject(0, line(0, '6|' + s), 'truth');
  for (const s of ['1234567', '12345677', '12345679', '12,34,56,78']) reject(1, line(1, s + '|2'), 'order');
  for (const s of ['00', '13', '002', '-1', '1.0', '2x']) reject(1, line(1, '12345678|' + s), 'bad');
  for (const s of ['', 'F0', 'G1', 'A7', 'A1 a1', 'B5D1', 'NONE A4', 'A1,', '<b>A1</b>']) reject(2, line(2, s), 'moves');
});
