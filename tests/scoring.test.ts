import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, DIMENSIONS, ALL_CODES, score, decodePct, encodePct, type Answers } from '../src/lib/hti.ts';
import { TYPES, RESOURCES } from '../src/lib/types.ts';
import { S, fmt } from '../src/lib/strings.ts';

const all = (): Answers[] => {
  const out: Answers[] = [];
  for (let m = 0; m < 1 << 15; m++) out.push(Array.from({ length: 15 }, (_, i) => ((m >> i) & 1) as 0 | 1));
  return out;
};

test('exactly 15 questions, two options each, covering all four dimensions (4/4/4/3)', () => {
  assert.equal(QUESTIONS.length, 15);
  const per = [0, 0, 0, 0];
  for (const q of QUESTIONS) {
    per[q.dim]++;
    const d = DIMENSIONS[q.dim];
    assert.deepEqual(new Set(q.options.map((o) => o.pole)), new Set([d.a, d.b]), q.id);
  }
  assert.deepEqual(per, [4, 4, 4, 3]);
});

test('each even-count dimension has exactly one anchor (tie-breaker)', () => {
  for (const dim of [0, 1, 2]) assert.equal(QUESTIONS.filter((q) => q.dim === dim && q.anchor).length, 1);
});

test('first option is not always the same pole (no positional bias)', () => {
  for (const dim of [0, 1, 2, 3]) {
    const firsts = QUESTIONS.filter((q) => q.dim === dim).map((q) => q.options[0].pole);
    assert.ok(new Set(firsts).size === 2, `dimension ${dim} always lists the same pole first`);
  }
});

test('all 32,768 answer sets give a valid, deterministic code; every type is reachable', () => {
  const seen = new Map<string, number>();
  for (const a of all()) {
    const r = score(a);
    assert.ok(ALL_CODES.includes(r.code));
    assert.deepEqual(score(a), r);
    assert.ok(decodePct(r.code, encodePct(r.pct)), `pct must agree with letters for ${r.code}`);
    seen.set(r.code, (seen.get(r.code) ?? 0) + 1);
  }
  assert.equal(seen.size, 16);
  // symmetric design: every type is reached by the same number of answer sets
  assert.equal(new Set(seen.values()).size, 1, JSON.stringify(Object.fromEntries(seen)));
});

test('2–2 ties are decided by the anchor question', () => {
  const a: Answers = Array(15).fill(0);
  // Motivation questions: q1,q5,q9(anchor),q13 → make it 2–2 with anchor = E
  const idx = (id: string) => QUESTIONS.findIndex((q) => q.id === id);
  const pick = (id: string, pole: string) => { const i = idx(id); a[i] = QUESTIONS[i].options[0].pole === pole ? 0 : 1; };
  pick('q1', 'B'); pick('q5', 'B'); pick('q9', 'E'); pick('q13', 'E');
  assert.equal(score(a).code[0], 'E');
  assert.equal(score(a).pct[0], 50);
  pick('q9', 'B'); pick('q1', 'E');
  assert.equal(score(a).code[0], 'B');
});

test('share param rejects tampering and contradictions', () => {
  assert.deepEqual(decodePct('BLSH', '75-75-25-33'), [75, 75, 25, 33]);
  assert.equal(decodePct('BLSH', '25-75-25-33'), null); // B but <50
  assert.equal(decodePct('BLSH', '75-75-25'), null);
  assert.equal(decodePct('BLSH', '75-75-25-x'), null);
  assert.equal(decodePct('BLSH', '75-75-25-133'), null);
});

test('16 complete, bilingual profiles with unique codes and colours', () => {
  assert.equal(TYPES.length, 16);
  assert.deepEqual(TYPES.map((t) => t.code).sort(), [...ALL_CODES].sort());
  assert.equal(new Set(TYPES.map((t) => t.color)).size, 16);
  assert.equal(new Set(TYPES.map((t) => t.glyph)).size, 16);
  for (const t of TYPES) {
    for (const k of ['name', 'tagline', 'description'] as const) { assert.ok(t[k].zh.length > 1, t.code + k); assert.ok(t[k].en.length > 1, t.code + k); }
    for (const k of ['strengths', 'challenges', 'projects'] as const) { assert.ok(t[k].zh.length >= 2); assert.equal(t[k].zh.length, t[k].en.length, t.code + k); }
    for (const r of t.resources) assert.ok(RESOURCES[r], r);
  }
});

test('the text for a post reads well with every type name', () => {
  for (const t of TYPES) for (const l of ['zh', 'en'] as const) {
    const text = fmt(S.caption[l], { name: t.name[l], code: t.code, url: 'https://example.com/' });
    assert.ok(!/\{|\ban? The\b/.test(text), text);
  }
});

test('Traditional Chinese copy avoids common Mainland terms', () => {
  const zh = JSON.stringify(TYPES.map((t) => [t.name.zh, t.tagline.zh, t.description.zh, t.strengths.zh, t.challenges.zh, t.projects.zh])) + JSON.stringify(QUESTIONS.map((q) => [q.prompt.zh, q.options.map((o) => o.text.zh)]));
  for (const bad of ['项目', '視頻', '视频', '軟件', '软件', '質量', '信息', '默認', '屏幕', '程序員', '網絡', '鼠標', '博客', '用戶'])
    assert.ok(!zh.includes(bad), `found "${bad}"`);
});
