function parseReply(raw, runId, room, rowCount) {
  function fail(code) { throw new Error(code); }
  function list(value) {
    return value.replace(/\s+/g, ' ').split(/ ?[,、] ?| /);
  }

  if (typeof raw !== 'string' || raw.length > 8192) fail('length');
  const lines = raw.normalize('NFKC').toUpperCase().split(/[\r\n\u2028\u2029]/)
    .filter(line => line.includes('NF1-') && line.includes('|'));
  if (lines.length > 1) fail('multiple');
  if (!lines.length) fail('format');
  const fields = lines[0].trim().replace(/^(`{1,3})(.+)\1$/, '$2')
    .split('|').map(field => field.trim());
  const [id, stage, value, extra] = fields;
  if (!/^NF1-[A-Z0-9]{5}-[A-Z0-9]{8}$/.test(id) || id !== String(runId).toUpperCase()) fail('run');
  if (![0, 1, 2].includes(room) || stage !== String(room + 1)) fail('room');
  if (fields.length !== (room === 2 ? 3 : 4)) fail('format');

  if (room === 0) {
    if (!/^[1-6]$/.test(value)) fail('holder');
    const seats = list(extra);
    if (seats.length !== 3 || new Set(seats).size !== 3 || !seats.every(s => /^[1-6]$/.test(s))) fail('truth');
    return { holder: Number(value) - 1, truth: seats.map(s => Number(s) - 1) };
  }
  if (room === 1) {
    const digits = /^[1-8]{8}$/.test(value) ? value.split('') : list(value);
    if (digits.length !== 8 || new Set(digits).size !== 8 || !digits.every(d => /^[1-8]$/.test(d))) fail('order');
    if (!/^\d{1,2}$/.test(extra) || !Number.isInteger(rowCount) || Number(extra) < 1 || Number(extra) > rowCount) fail('bad');
    return { order: digits.join(''), bad: Number(extra) - 1 };
  }
  if (value === 'NONE') return { moves: [] };
  const cells = list(value);
  if (cells.length > 36 || new Set(cells).size !== cells.length || !cells.every(c => /^[A-F][1-6]$/.test(c))) fail('moves');
  return { moves: cells.map(c => (Number(c[1]) - 1) * 6 + c.charCodeAt(0) - 65) };
}
