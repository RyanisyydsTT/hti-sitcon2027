// Hacker Type Indicator (HTI) — dimensions, questions and deterministic scoring.
// See README.md → "Scoring algorithm" for the full write-up.

export type Locale = 'zh' | 'en';
export type L = { zh: string; en: string };

/** The four dimensions, always in this order. Each has a first (A) and second (B) pole. */
export const DIMENSIONS = [
  { id: 'motivation', a: 'B', b: 'E', label: { zh: '動機', en: 'Motivation' },
    aName: { zh: '建造者 Builder', en: 'Builder' }, bName: { zh: '探索者 Explorer', en: 'Explorer' },
    aShort: { zh: '建造', en: 'Builder' }, bShort: { zh: '探索', en: 'Explorer' },
    aDesc: { zh: '想把東西做出來、讓人用', en: 'Driven to make things that work and get used' },
    bDesc: { zh: '想搞懂世界、追著好奇心跑', en: 'Driven by curiosity and figuring things out' } },
  { id: 'thinking', a: 'L', b: 'C', label: { zh: '思考', en: 'Thinking' },
    aName: { zh: '邏輯派 Logical', en: 'Logical' }, bName: { zh: '創意派 Creative', en: 'Creative' },
    aShort: { zh: '邏輯', en: 'Logical' }, bShort: { zh: '創意', en: 'Creative' },
    aDesc: { zh: '先拆解、找規律、講道理', en: 'Breaks problems down and follows the logic' },
    bDesc: { zh: '靠直覺、玩美感、找新角度', en: 'Follows intuition, aesthetics and new angles' } },
  { id: 'collaboration', a: 'I', b: 'S', label: { zh: '協作', en: 'Collaboration' },
    aName: { zh: '獨行俠 Independent', en: 'Independent' }, bName: { zh: '揪團派 Social', en: 'Social' },
    aShort: { zh: '獨立', en: 'Independent' }, bShort: { zh: '社交', en: 'Social' },
    aDesc: { zh: '一個人專心時最有能量', en: 'Recharges and focuses best on your own' },
    bDesc: { zh: '跟大家一起做最有能量', en: 'Gets energy from building with others' } },
  { id: 'workflow', a: 'P', b: 'H', label: { zh: '節奏', en: 'Workflow' },
    aName: { zh: '規劃派 Planner', en: 'Planner' }, bName: { zh: '即興派 Hacker', en: 'Hacker' },
    aShort: { zh: '規劃', en: 'Planner' }, bShort: { zh: '即興', en: 'Hacker' },
    aDesc: { zh: '先想清楚、照計畫走', en: 'Thinks it through, then follows the plan' },
    bDesc: { zh: '先動手、邊做邊改', en: 'Starts hacking, iterates on the fly' } },
] as const;

export type DimIndex = 0 | 1 | 2 | 3;
export type Pole = 'B' | 'E' | 'L' | 'C' | 'I' | 'S' | 'P' | 'H';

export type Question = {
  id: string;
  dim: DimIndex;
  /** Tie-breaker question for its dimension (exactly one per even-count dimension). */
  anchor?: boolean;
  icon: string;
  prompt: L;
  options: [{ pole: Pole; text: L }, { pole: Pole; text: L }];
};

// 15 questions: Motivation ×4, Thinking ×4, Collaboration ×4, Workflow ×3.
// Interleaved M,T,C,W,… so consecutive questions never test the same dimension.
// Pole order inside a question is deliberately mixed so "always pick the left one" ≠ one type.
export const QUESTIONS: Question[] = [
  { id: 'q1', dim: 0, icon: 'sun',
    prompt: { zh: '難得有一整個週末沒事，你打開電腦是要……', en: 'A whole free weekend, finally. You open your laptop to…' },
    options: [
      { pole: 'B', text: { zh: '把 README 寫著「施工中」已經三個月的作品做完', en: 'Finally finish the project whose README has said “WIP” for three months' } },
      { pole: 'E', text: { zh: '玩玩看最近大家都在吹的新東西，從安裝教學開始', en: 'Try the new thing everyone’s hyping, starting from the install guide' } } ] },
  { id: 'q2', dim: 1, icon: 'easel',
    prompt: { zh: '要上台分享一個主題，你最先動手的是……', en: 'You’re giving a talk. The first thing you work on is…' },
    options: [
      { pole: 'C', text: { zh: '封面、配色，還有那張讓台下笑出來的迷因', en: 'The title slide, the colors, and the meme that makes the audience laugh' } },
      { pole: 'L', text: { zh: '把內容整理成架構清楚、Q&A 被問倒也不怕的大綱', en: 'An outline so solid no Q&A question can catch you off guard' } } ] },
  { id: 'q3', dim: 2, icon: 'message',
    prompt: { zh: '半夜十二點，一個問題已經卡了你兩小時，你會……', en: 'Midnight. One problem has had you stuck for two hours. You…' },
    options: [
      { pole: 'S', text: { zh: '在群組丟一句：「有人遇過這個嗎……」', en: 'Drop an “anyone seen this before??” in the group chat' } },
      { pole: 'I', text: { zh: '默默開了十五個分頁，自己查到解開為止', en: 'Quietly open fifteen tabs and dig until you crack it yourself' } } ] },
  { id: 'q4', dim: 3, icon: 'timer',
    prompt: { zh: '重要的東西兩週後要交，你的狀態是……', en: 'Something important is due in two weeks. You…' },
    options: [
      { pole: 'P', text: { zh: '第一天就開好待辦清單，每週進度排得清清楚楚', en: 'Make a to-do list on day one, with every week planned out' } },
      { pole: 'H', text: { zh: '先衝一個能動的版本，剩下的……最後三天會很精彩', en: 'Rush out something that works. The rest? The last three days will be… exciting' } } ] },
  { id: 'q5', dim: 0, icon: 'view',
    prompt: { zh: '滑 IG 看到有人用紙箱做出會走路的機器人，你的第一反應是……', en: 'You scroll past someone’s walking robot made from a cardboard box. Your first reaction…' },
    options: [
      { pole: 'E', text: { zh: '「等等，這到底怎麼動的？」然後開始挖留言區', en: '“Wait, how does that even move?” — and you dive into the comments' } },
      { pole: 'B', text: { zh: '截圖存起來：「這週末我也要做一台」', en: 'Screenshot it: “I’m building one this weekend.”' } } ] },
  { id: 'q6', dim: 1, icon: 'bug',
    prompt: { zh: 'Demo 前一小時，你做的東西突然壞掉了', en: 'One hour before the demo, the thing you made suddenly breaks' },
    options: [
      { pole: 'L', text: { zh: '深呼吸，一步一步縮小範圍，把兇手抓出來', en: 'Deep breath. Narrow it down step by step and catch the culprit' } },
      { pole: 'C', text: { zh: '乾脆換個做法，說不定這樣還更酷', en: 'Scrap that approach and try another — maybe it’ll be even cooler' } } ] },
  { id: 'q7', dim: 2, anchor: true, icon: 'headphones',
    prompt: { zh: '你寫 code（或專心做事）最有效率的地方是……', en: 'Where are you most productive coding (or focusing)?' },
    options: [
      { pole: 'I', text: { zh: '戴上耳機、門關起來的自己房間', en: 'Your own room, door closed, headphones on' } },
      { pole: 'S', text: { zh: '共同工作空間或咖啡廳，朋友就坐在對面', en: 'A coworking space or café, with friends across the table' } } ] },
  { id: 'q8', dim: 3, icon: 'explore',
    prompt: { zh: '跟朋友出去玩，行程是誰排的？', en: 'Day trip with friends — who planned it?' },
    options: [
      { pole: 'H', text: { zh: '沒有行程，到了再說，路上亂找的小店最好吃', en: 'No plan. We’ll figure it out — the random places are the best ones' } },
      { pole: 'P', text: { zh: '我啊，連要搭哪一班車都查好了', en: 'Me. I even checked which bus we’re catching' } } ] },
  { id: 'q9', dim: 0, anchor: true, icon: 'trophy',
    prompt: { zh: '哪一個瞬間最讓你爽？', en: 'Which moment feels the best?' },
    options: [
      { pole: 'B', text: { zh: '朋友說：「欸你做的那個好好用，可以傳給我嗎？」', en: 'A friend says, “Hey, the thing you made is so useful — can you send it to me?”' } },
      { pole: 'E', text: { zh: '凌晨兩點，終於看懂那個一直搞不懂的東西', en: 'At 2 a.m., something that never made sense finally clicks' } } ] },
  { id: 'q10', dim: 1, anchor: true, icon: 'game-controller',
    prompt: { zh: '玩 Minecraft 的時候，你比較像……', en: 'When you play Minecraft, you’re more likely to…' },
    options: [
      { pole: 'C', text: { zh: '蓋一座超美的城堡，實不實用？不重要', en: 'Build a gorgeous castle. Practical? Who cares' } },
      { pole: 'L', text: { zh: '研究紅石電路，做一座全自動農場', en: 'Study redstone and build a fully automatic farm' } } ] },
  { id: 'q11', dim: 2, icon: 'people-3',
    prompt: { zh: '在黑客松現場，你通常是……', en: 'At a hackathon, you’re usually…' },
    options: [
      { pole: 'S', text: { zh: '狂吃披薩、猛灌能量飲料，跟每一桌都混熟的人', en: 'The one full of pizza and energy drinks who knows every table by now' } },
      { pole: 'I', text: { zh: '廢寢忘食，埋頭瘋狂 code（or vibe）的人', en: 'The one who forgot to eat or sleep, head down, coding (or vibing) like mad' } } ] },
  { id: 'q12', dim: 3, anchor: true, icon: 'idea',
    prompt: { zh: '洗澡洗到一半，想到一個超讚的點子，你……', en: 'Mid-shower, you get an amazing idea. You…' },
    options: [
      { pole: 'P', text: { zh: '先記下來，畫個草圖、想清楚再開工', en: 'Write it down, sketch it out, and think it through before starting' } },
      { pole: 'H', text: { zh: '頭髮都還沒吹乾，就打開電腦開幹', en: 'Hair still wet, laptop already open — let’s go' } } ] },
  { id: 'q13', dim: 0, icon: 'map-pin',
    prompt: { zh: '在 SITCON 逛攤位，你的模式是……', en: 'Walking around the SITCON booths, you…' },
    options: [
      { pole: 'E', text: { zh: '每一攤都停下來聽，貼紙跟新知識一起收集', en: 'Stop at every booth — collecting stickers and new ideas alike' } },
      { pole: 'B', text: { zh: '聽完一場議程就手癢，想直接打開筆電開工', en: 'One talk in, your hands are itching to open your laptop and build' } } ] },
  { id: 'q14', dim: 1, icon: 'post',
    prompt: { zh: '翻開你的筆記，最常看到的是……', en: 'Flip through your notes and you’ll mostly find…' },
    options: [
      { pole: 'L', text: { zh: '用不同顏色分類的重點、表格和流程圖', en: 'Color-coded key points, tables and flowcharts' } },
      { pole: 'C', text: { zh: '邊緣的塗鴉、亂飛的箭頭，還有一隻畫到一半的貓', en: 'Doodles in the margins, arrows everywhere, and a half-drawn cat' } } ] },
  { id: 'q15', dim: 2, icon: 'send',
    prompt: { zh: '作品終於上線了！你第一件事是……', en: 'Your project is finally live! The first thing you do is…' },
    options: [
      { pole: 'I', text: { zh: '把開發過程寫成一篇心得，留給未來的自己', en: 'Write up how you built it — a note for future you' } },
      { pole: 'S', text: { zh: '丟到每一個群組：「快來玩，有 bug 跟我說！」', en: 'Post it in every group chat: “Go try it, tell me if it breaks!”' } } ] },
];

export const QUESTION_COUNT = QUESTIONS.length; // 15

export type Answers = (0 | 1 | null)[];

export type Result = {
  code: string;
  /** For each dimension, % of answers that went to the first pole (B, L, I, P), 0–100 rounded. */
  pct: [number, number, number, number];
};

/**
 * Deterministic scoring.
 * 1. For each dimension count answers for pole A (B/L/I/P) and pole B (E/C/S/H).
 * 2. The pole with more answers wins that letter.
 * 3. Tie (only possible in the 4-question dimensions, 2–2): the dimension's anchor question decides.
 * 4. Workflow has 3 questions so it can never tie.
 */
export function score(answers: Answers): Result {
  const a = [0, 0, 0, 0], tot = [0, 0, 0, 0];
  const anchorPole: (Pole | null)[] = [null, null, null, null];
  QUESTIONS.forEach((q, i) => {
    const ans = answers[i];
    if (ans === null || ans === undefined) return;
    const pole = q.options[ans].pole;
    tot[q.dim]++;
    if (pole === DIMENSIONS[q.dim].a) a[q.dim]++;
    if (q.anchor) anchorPole[q.dim] = pole;
  });
  let code = '';
  const pct = [0, 0, 0, 0] as Result['pct'];
  DIMENSIONS.forEach((d, i) => {
    const first = a[i], second = tot[i] - a[i];
    let letter: string;
    if (first > second) letter = d.a;
    else if (second > first) letter = d.b;
    else letter = anchorPole[i] ?? d.a; // anchor decides; unanswered fallback = first pole
    code += letter;
    pct[i] = tot[i] ? Math.round((first / tot[i]) * 100) : 50;
  });
  return { code, pct };
}

export const ALL_CODES: string[] = (() => {
  const out: string[] = [];
  for (const m of ['B', 'E']) for (const t of ['L', 'C']) for (const c of ['I', 'S']) for (const w of ['P', 'H']) out.push(m + t + c + w);
  return out;
})();

export const isCode = (c: unknown): c is string => typeof c === 'string' && ALL_CODES.includes(c);

/** Encode/decode the share-link score param: "75-50-25-67". Only aggregates, never answers. */
export const encodePct = (p: Result['pct']) => p.join('-');
export function decodePct(code: string, s: string | null): Result['pct'] | null {
  if (!s) return null;
  const parts = s.split('-').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 100)) return null;
  // must agree with the letters (50 = tie, either letter allowed)
  for (let i = 0; i < 4; i++) {
    const first = code[i] === DIMENSIONS[i].a;
    if ((first && parts[i] < 50) || (!first && parts[i] > 50)) return null;
  }
  return parts as Result['pct'];
}

/** Default pct for a type when no score is known (used on gallery pages and shared links without s). */
export const defaultPct = (code: string): Result['pct'] =>
  DIMENSIONS.map((d, i) => (code[i] === d.a ? 75 : 25)) as Result['pct'];
