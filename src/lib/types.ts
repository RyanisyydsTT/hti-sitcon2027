import type { L } from './hti';

export type ResourceKey =
  | 'slack' | 'clubs' | 'programs' | 'hackathons' | 'sprig' | 'blot' | 'onboard'
  | 'jams' | 'workshops' | 'toolbox' | 'hackatime' | 'hcb' | 'events';

export const RESOURCES: Record<ResourceKey, { url: string; icon: string; name: L; desc: L }> = {
  slack: { url: 'https://hackclub.com/slack/', icon: 'slack',
    name: { zh: 'Hack Club Slack', en: 'Hack Club Slack' },
    desc: { zh: '全球青少年 maker 聚集的線上社群，隨時有人陪你一起做東西、問問題。', en: 'The online hangout where teen makers worldwide share projects and help each other 24/7.' } },
  clubs: { url: 'https://hackclub.com/clubs/', icon: 'clubs',
    name: { zh: 'Hack Club 社團', en: 'Hack Club Clubs' },
    desc: { zh: '在你的學校成立或加入一個由學生主導的程式社團，每週一起動手做。', en: 'Start or join a student-led coding club at your school and build together every week.' } },
  programs: { url: 'https://hackclub.com/programs/', icon: 'bag',
    name: { zh: 'You Ship, We Ship', en: 'You Ship, We Ship' },
    desc: { zh: '你完成作品，Hack Club 寄給你真的獎勵——硬體、貼紙、甚至旅費補助。', en: 'You ship a project, Hack Club ships you something real — hardware, swag, even travel grants.' } },
  hackathons: { url: 'https://hackathons.hackclub.com/', icon: 'code',
    name: { zh: '高中生黑客松', en: 'High School Hackathons' },
    desc: { zh: '找到世界各地由高中生舉辦的黑客松，或者自己辦一場。', en: 'Find hackathons run by and for high schoolers around the world — or host your own.' } },
  sprig: { url: 'https://sprig.hackclub.com/', icon: 'game-controller',
    name: { zh: 'Sprig', en: 'Sprig' },
    desc: { zh: '用 JavaScript 做小遊戲，在瀏覽器裡就能玩；作品被收錄還能拿到實體掌機。', en: 'Make tiny JavaScript games right in your browser — get one merged and earn a real handheld console.' } },
  blot: { url: 'https://blot.hackclub.com/', icon: 'tablet-draw',
    name: { zh: 'Blot', en: 'Blot' },
    desc: { zh: '用程式碼畫畫，再讓一台真的繪圖機器把它畫出來。', en: 'Make art with code, then watch a real drawing machine plot it on paper.' } },
  onboard: { url: 'https://hackclub.com/onboard/', icon: 'bolt',
    name: { zh: 'OnBoard', en: 'OnBoard' },
    desc: { zh: '設計你的第一塊電路板（PCB），Hack Club 補助你把它印出來。', en: 'Design your first circuit board (PCB) and get a grant to have it manufactured.' } },
  jams: { url: 'https://jams.hackclub.com/', icon: 'mug-hot',
    name: { zh: 'Jams', en: 'Jams' },
    desc: { zh: '一兩個小時就能和朋友一起完成的合作實作活動，很適合社團聚會。', en: 'Collaborative build sessions you can finish with friends in an hour or two — perfect for club meetings.' } },
  workshops: { url: 'https://workshops.hackclub.com/', icon: 'easel-play',
    name: { zh: 'Workshops', en: 'Workshops' },
    desc: { zh: '從零開始的實作教學，跟著做就能完成一個小作品。', en: 'Step-by-step tutorials that take you from zero to a finished mini project.' } },
  toolbox: { url: 'https://toolbox.hackclub.com/', icon: 'package',
    name: { zh: 'Toolbox', en: 'Toolbox' },
    desc: { zh: 'Hack Club 所有工具和資源的總整理，一個頁面找到全部。', en: 'Every Hack Club tool and resource, collected on one page.' } },
  hackatime: { url: 'https://hackatime.hackclub.com/', icon: 'timer',
    name: { zh: 'Hackatime', en: 'Hackatime' },
    desc: { zh: '自動記錄你寫程式的時間，很多 Hack Club 活動都靠它計算投入。', en: 'Automatically tracks your coding time — many Hack Club programs use it to count your hours.' } },
  hcb: { url: 'https://hackclub.com/fiscal-sponsorship/', icon: 'bank-account',
    name: { zh: 'HCB', en: 'HCB' },
    desc: { zh: '幫學生團隊管理活動經費和贊助的財務平台，辦活動不用自己開公司。', en: 'Financial tools that let student teams raise and manage money for events — no company needed.' } },
  events: { url: 'https://events.hackclub.com/', icon: 'broadcast',
    name: { zh: 'Hack Club 線上活動', en: 'Hack Club Events' },
    desc: { zh: '社群裡的線上講座、Demo 分享和交流活動，隨時都能參加。', en: 'Online talks, demos and community calls you can drop into anytime.' } },
};

export type HackerType = {
  code: string;
  no: number;
  color: string;
  /** Hack Club icon glyph shown on the mascot's prop sticker. */
  glyph: string;
  name: L;
  tagline: L;
  description: L;
  strengths: { zh: string[]; en: string[] };
  challenges: { zh: string[]; en: string[] };
  projects: { zh: string[]; en: string[] };
  resources: ResourceKey[];
};

const T = (t: Omit<HackerType, 'no'>) => t;

const LIST = [
  T({ code: 'BLIP', color: '#338eda', glyph: 'diagram-3',
    name: { en: 'The Architect', zh: '系統架構師' },
    tagline: { en: 'Measure twice, ship once.', zh: '先畫好藍圖，再蓋城堡。' },
    description: {
      en: 'You like knowing how every piece fits before you start. Give you a quiet afternoon and a clear goal, and you’ll come back with something sturdy, tidy and built to last — the kind of project other people quietly start depending on.',
      zh: '你喜歡在動手之前，先搞清楚每個零件要放在哪裡。給你一個安靜的下午和明確的目標，你就能交出一個穩固、整齊、經得起時間考驗的作品——那種大家用著用著就離不開的東西。' },
    strengths: {
      en: ['Turns fuzzy ideas into a clear structure', 'Builds things that still work months later', 'Stays focused without needing a crowd'],
      zh: ['能把模糊的想法整理成清楚的架構', '做出來的東西，幾個月後還是好好的', '一個人也能穩穩地專注'] },
    challenges: {
      en: ['Might polish the plan longer than needed', 'Can forget to show work-in-progress to others'],
      zh: ['有時規劃得太久，遲遲沒開始動手', '容易忘記把半成品拿給別人看'] },
    projects: {
      en: ['A personal dashboard combining your class schedule, weather and bus arrivals', 'A home server on an old laptop running your own cloud drive', 'A command-line tool that automates a chore you hate'],
      zh: ['整合課表、天氣和公車到站時間的個人儀表板', '用舊筆電架一台自己的雲端硬碟伺服器', '幫你自動完成某件麻煩雜事的指令列小工具'] },
    resources: ['hackatime', 'programs', 'toolbox'] }),

  T({ code: 'BLIH', color: '#ff8c37', glyph: 'settings',
    name: { en: 'The Tinkerer', zh: '深夜修補匠' },
    tagline: { en: 'If it’s broken, I’m already holding a screwdriver.', zh: '東西壞了？我螺絲起子已經拿在手上了。' },
    description: {
      en: 'You learn by taking things apart. Docs are optional; a working prototype by 2 a.m. is not. You love the moment a stubborn bug finally gives in — and you’ve probably fixed something today that nobody else even noticed was broken.',
      zh: '你的學習方式，就是把東西拆開來看。說明書可以晚點讀，但凌晨兩點前一定要先讓它跑起來。你最愛頑固的 bug 終於投降的那一刻——而且你今天大概已經默默修好了某個大家根本沒發現壞掉的東西。' },
    strengths: {
      en: ['Not afraid to break things, because you can fix them', 'Stays calm while debugging under pressure', 'Turns spare parts into working gadgets'],
      zh: ['不怕弄壞東西，因為你修得回來', '壓力越大，除錯越冷靜', '能用手邊的零件拼出會動的小裝置'] },
    challenges: {
      en: ['Quick fixes can pile up into a tangled mess', 'Often skips writing down how it actually works'],
      zh: ['臨時解法疊太多，最後變成一團義大利麵', '常常忘了寫下它到底是怎麼運作的'] },
    projects: {
      en: ['Revive an old phone or laptop as a useful gadget', 'An automatic plant waterer powered by a microcontroller', 'A browser extension that fixes a website you use every day'],
      zh: ['把舊手機或舊筆電改造成實用的小裝置', '用微控制器做一台自動澆花器', '寫一個瀏覽器擴充功能，修好你每天都在用的某個網站'] },
    resources: ['onboard', 'hackatime', 'slack'] }),

  T({ code: 'BLSP', color: '#4f5bd5', glyph: 'list-checked',
    name: { en: 'The Captain', zh: '專案艦長' },
    tagline: { en: 'Everyone gets a role. Everyone ships.', zh: '每個人都有位置，每個人都能上線。' },
    description: {
      en: 'You see the whole map: who’s good at what, what has to happen first, and how to land it on time. People trust you to keep the team moving, and you genuinely love watching a group of friends ship something none of them could have built alone.',
      zh: '你看得見整張地圖：誰擅長什麼、哪件事要先做、怎樣才能準時完成。大家信任你帶著團隊往前走，而你也真心喜歡看著一群朋友，一起做出單打獨鬥做不到的東西。' },
    strengths: {
      en: ['Breaks big goals into tasks people can actually finish', 'Keeps the team calm as deadlines get close', 'Makes sure everyone’s work gets seen'],
      zh: ['能把大目標拆成大家做得完的小任務', '死線逼近時，讓團隊保持冷靜', '讓每個人的付出都被看見'] },
    challenges: {
      en: ['Can end up coordinating more than building', 'Sudden plan changes can feel stressful'],
      zh: ['忙著協調，自己動手的時間反而變少', '計畫突然改變時，容易感到焦慮'] },
    projects: {
      en: ['Organize a mini hackathon at your school', 'A task board for your club’s projects', 'An app your whole class actually uses, like a lost-and-found board'],
      zh: ['在學校辦一場小型黑客松', '幫社團做一個專案任務看板', '做一個全班真的會用的 App，例如失物招領板'] },
    resources: ['clubs', 'hackathons', 'hcb'] }),

  T({ code: 'BLSH', color: '#ec3750', glyph: 'trophy',
    name: { en: 'The Hackathon Hero', zh: '黑客松戰神' },
    tagline: { en: '36 hours, 4 friends, 1 wild demo.', zh: '36 小時、4 個隊友、1 個超扯的 Demo。' },
    description: {
      en: 'You come alive when the clock is ticking and the team is buzzing. You grab whatever tool gets the job done, wire the pieces together on the fly, and somehow it all works on stage. The demo is the best part — and so are the friends you make along the way.',
      zh: '時間越緊、團隊越熱鬧，你就越有活力。什麼工具能用就拿什麼，邊做邊把東西接起來，最後在台上居然真的跑得動。Demo 是最精彩的部分——一路上認識的戰友也是。' },
    strengths: {
      en: ['Ships working prototypes impressively fast', 'Thrives in high-energy teams', 'Great at picking the right tool for the moment'],
      zh: ['做出可用原型的速度快得驚人', '在高能量的團隊裡如魚得水', '很會挑當下最合適的工具'] },
    challenges: {
      en: ['Projects often stop right after the demo', 'Sleep schedule: questionable'],
      zh: ['作品常常 Demo 完就停在那裡', '作息……嗯，有待商榷'] },
    projects: {
      en: ['Join (or run!) a weekend hackathon', 'A multiplayer web game built with friends in 48 hours', 'A Discord or Slack bot your friend group uses every day'],
      zh: ['參加（或自己辦！）一場週末黑客松', '和朋友用 48 小時做出一款多人連線網頁遊戲', '寫一個朋友群每天都在用的 Discord 或 Slack 機器人'] },
    resources: ['hackathons', 'slack', 'programs'] }),

  T({ code: 'BCIP', color: '#22b98d', glyph: 'bounding-box',
    name: { en: 'The Craftsperson', zh: '細節職人' },
    tagline: { en: 'Every pixel has a reason.', zh: '每一個像素，都有它的理由。' },
    description: {
      en: 'You care about how things feel, not just whether they work. You’ll happily spend an evening adjusting the curve of a button or the click of a keyboard switch, because you know the details are what make people fall in love with a project.',
      zh: '你在乎的不只是東西能不能用，還有用起來的感覺。為了調一個按鈕的圓角、一顆鍵盤軸的手感，你可以開心地花上一整晚，因為你知道，讓人愛上一個作品的，往往就是這些細節。' },
    strengths: {
      en: ['Notices details everyone else misses', 'Makes polished, beautiful work', 'Has deep patience for craft'],
      zh: ['看得見別人忽略的細節', '作品精緻又好看', '對手藝有超乎常人的耐心'] },
    challenges: {
      en: ['“Almost perfect” can feel like “not ready yet”', 'May hesitate to share until it’s flawless'],
      zh: ['「差不多完美」在你眼裡等於「還沒好」', '不到完美，就不太敢拿出來分享'] },
    projects: {
      en: ['Design and build your own mechanical keyboard', 'A portfolio site full of delightful tiny animations', 'A custom PCB badge that lights up'],
      zh: ['設計並組裝一把自己的機械鍵盤', '充滿小巧思動畫的個人作品集網站', '畫一塊會發光的客製 PCB 徽章'] },
    resources: ['onboard', 'blot', 'programs'] }),

  T({ code: 'BCIH', color: '#a633d6', glyph: 'lightbulb',
    name: { en: 'The Mad Inventor', zh: '瘋狂發明家' },
    tagline: { en: 'What if… it also shot confetti?', zh: '如果……它還會噴彩帶呢？' },
    description: {
      en: 'Your ideas show up uninvited at 1 a.m., and you can’t help building them right away. Half your projects make people ask “why?” and the other half make them ask “how?!” Either way, nobody else would have made them.',
      zh: '你的點子總在半夜一點不請自來，而你忍不住當下就要把它做出來。你的作品有一半讓人問「為什麼？」，另一半讓人問「怎麼做到的？！」——不管哪一種，都是只有你做得出來的東西。' },
    strengths: {
      en: ['An endless supply of original ideas', 'Comfortable figuring things out with zero instructions', 'Turns weird experiments into unforgettable projects'],
      zh: ['原創點子源源不絕', '沒有說明書也能自己摸索出來', '能把奇怪的實驗變成令人難忘的作品'] },
    challenges: {
      en: ['A drawer full of half-finished projects', 'New ideas keep pulling you away from the current one'],
      zh: ['抽屜裡躺著一堆做到一半的作品', '新點子常常把你從手上的專案拉走'] },
    projects: {
      en: ['A ridiculous chain-reaction machine triggered by a chat message', 'A tiny handheld game console', 'A robot that draws pictures with code'],
      zh: ['一台由聊天訊息觸發的超荒謬連鎖反應機', '一台迷你掌上遊戲機', '一台用程式畫畫的機器人'] },
    resources: ['sprig', 'blot', 'slack'] }),

  T({ code: 'BCSP', color: '#f1c40f', glyph: 'game-controller',
    name: { en: 'The Game Director', zh: '遊戲總監' },
    tagline: { en: 'Big worlds need a good map — and a great crew.', zh: '再大的世界，也需要一張好地圖和一群好夥伴。' },
    description: {
      en: 'You dream big and creative, but you also know how to get there. You’re the one who turns a group chat full of “what if we…” into a real game, comic or event — with a schedule, roles and a launch day everyone looks forward to.',
      zh: '你的夢想又大又有創意，但你也知道怎麼抵達。群組裡一堆「如果我們來做……」，你就是那個把它們變成真正的遊戲、漫畫或活動的人——有時程、有分工，還有一個大家都期待的上線日。' },
    strengths: {
      en: ['Balances imagination with a realistic plan', 'Brings artists, writers and coders together', 'Keeps everyone’s creativity pointed the same way'],
      zh: ['想像力和務實規劃兼具', '擅長把畫師、寫手和工程師湊在一起', '讓大家的創意朝同一個方向前進'] },
    challenges: {
      en: ['Cutting favorite features when time runs out is hard', 'Sometimes carries the whole vision alone'],
      zh: ['時間不夠時，很難割捨心愛的功能', '有時把整個願景都扛在自己身上'] },
    projects: {
      en: ['Make a game with friends at a game jam', 'A collaborative comic or zine with your club', 'An interactive story website with multiple endings'],
      zh: ['和夥伴參加 Game Jam，一起做一款遊戲', '跟社團一起出一本合作漫畫或小誌', '有多重結局的互動故事網站'] },
    resources: ['sprig', 'clubs', 'jams'] }),

  T({ code: 'BCSH', color: '#ff5fa2', glyph: 'party',
    name: { en: 'The Party Starter', zh: '揪團發起人' },
    tagline: { en: 'Let’s build something silly together — right now.', zh: '來啦，現在就一起做個好玩的東西！' },
    description: {
      en: 'Your energy is contagious. You turn “that would be funny” into “let’s do it tonight”, pull in whoever’s around, and make building feel like a party. Even people who’ve never written code feel like they belong when you’re in the room.',
      zh: '你的熱情很有感染力。「這應該會很好笑」到你嘴裡就變成「今晚就來做」，順手把身邊的人都拉進來，讓做東西像在辦派對。就算是從沒寫過程式的人，在你身邊也會覺得自己屬於這裡。' },
    strengths: {
      en: ['Gets people excited to start making', 'Makes beginners feel welcome', 'Comes up with ideas everyone wants to join'],
      zh: ['很會讓大家燃起動手的欲望', '讓新手感到自在', '想出的點子大家都想參一腳'] },
    challenges: {
      en: ['Momentum can fade once the fun part is done', 'Might skip the boring-but-important steps'],
      zh: ['好玩的部分做完，動力就容易消退', '可能會跳過無聊但重要的步驟'] },
    projects: {
      en: ['Host a “build something silly” night with friends', 'A meme generator or photo booth website', 'An interactive installation for your school festival'],
      zh: ['和朋友辦一場「做點蠢東西」之夜', '迷因產生器或拍貼機網站', '為校慶做一個互動裝置'] },
    resources: ['jams', 'clubs', 'slack'] }),

  T({ code: 'ELIP', color: '#0f9e9a', glyph: 'web',
    name: { en: 'The Cartographer', zh: '知識地圖師' },
    tagline: { en: 'Every rabbit hole deserves a map.', zh: '每一個兔子洞，都值得畫一張地圖。' },
    description: {
      en: 'You love going deep. When something sparks your curiosity, you read the docs, the papers and the forum threads from 2009 — taking notes the whole way. You don’t just learn things; you organize them so clearly that others can follow your path.',
      zh: '你喜歡往深處挖。一旦某件事勾起好奇心，你會把文件、論文、甚至 2009 年的論壇討論串都翻出來看，還一路做筆記。你不只是學會而已，還能整理得清楚到別人也能跟著你走。' },
    strengths: {
      en: ['Researches thoroughly — and remembers it', 'Explains complicated things clearly', 'A strong self-directed learner'],
      zh: ['研究得徹底，而且記得住', '能把複雜的東西講得清清楚楚', '自主學習能力很強'] },
    challenges: {
      en: ['Research can quietly replace building', 'May feel you must know everything before starting'],
      zh: ['研究著研究著，就忘了動手做', '總覺得要全部搞懂才能開始'] },
    projects: {
      en: ['A digital garden or blog of everything you’ve learned', 'An interactive explainer of how the internet works', 'A data visualization about your city'],
      zh: ['把所學整理成數位花園或部落格', '用互動網頁解釋網路是怎麼運作的', '為你住的城市做一個資料視覺化'] },
    resources: ['workshops', 'toolbox', 'slack'] }),

  T({ code: 'ELIH', color: '#3fb2d6', glyph: 'search-magic',
    name: { en: 'The Detective', zh: '除錯偵探' },
    tagline: { en: 'There’s always a clue. I’ll find it.', zh: '線索一定藏在某處，我會找到它。' },
    description: {
      en: 'Puzzles pull you in. A mysterious error message, a locked-down gadget, a capture-the-flag challenge — you’ll poke at it from every angle until it cracks. You trust your instincts, follow hunches, and love the “aha!” moment more than anything.',
      zh: '謎題對你有莫名的吸引力。一個神秘的錯誤訊息、一台被鎖住的裝置、一道 CTF 題目——你會從各個角度戳它，直到破解為止。你相信直覺、跟著線索走，最愛那一聲「啊哈！」的瞬間。' },
    strengths: {
      en: ['A sharp eye for patterns and anomalies', 'Persistent when problems get weird', 'Learns new systems fast by exploring them'],
      zh: ['對規律和異常特別敏銳', '問題越詭異，越不放棄', '靠著到處探索，很快就摸透新系統'] },
    challenges: {
      en: ['Can vanish into a puzzle for hours', 'Often forgets to write up what you discovered'],
      zh: ['一頭栽進謎題，就消失好幾個小時', '常常忘了把發現記錄下來'] },
    projects: {
      en: ['Play a CTF — or write your own challenges', 'Find out how your favorite app talks to its server', 'A puzzle-hunt website for your friends'],
      zh: ['玩一場 CTF，或者自己出題', '研究你最愛的 App 是怎麼跟伺服器溝通的', '為朋友做一個解謎尋寶網站'] },
    resources: ['hackathons', 'programs', 'slack'] }),

  T({ code: 'ELSP', color: '#2e9e5b', glyph: 'easel',
    name: { en: 'The Mentor', zh: '社群導師' },
    tagline: { en: 'We level up faster together.', zh: '一起升級，學得更快。' },
    description: {
      en: 'You love figuring things out — and then turning around to help the next person. You start study groups, write the guide you wish had existed, and remember every question you once had. Communities grow around people like you.',
      zh: '你喜歡把事情搞懂——然後轉身拉下一個人一把。你會揪讀書會、寫出那份你當初希望存在的教學，而且記得自己曾經卡住的每一個問題。社群，就是圍繞著像你這樣的人長出來的。' },
    strengths: {
      en: ['Explains ideas patiently and clearly', 'Designs structured learning paths', 'Makes communities feel organized and welcoming'],
      zh: ['解釋事情有耐心又清楚', '能設計出有條理的學習路線', '讓社群既有秩序又溫暖'] },
    challenges: {
      en: ['Helping others can crowd out your own projects', 'May hesitate to share things you’re still learning'],
      zh: ['幫別人太多，自己的專案反而沒時間做', '還在學的東西，會不好意思分享'] },
    projects: {
      en: ['Start a weekly coding club at your school', 'Write a beginner-friendly workshop on something you love', 'A flashcard or quiz app for your classmates'],
      zh: ['在學校成立每週聚會的程式社團', '為你喜歡的主題寫一份新手友善的教學', '幫同學做一個單字卡或測驗 App'] },
    resources: ['clubs', 'workshops', 'jams'] }),

  T({ code: 'ELSH', color: '#c2672e', glyph: 'explore',
    name: { en: 'The Pathfinder', zh: '開路先鋒' },
    tagline: { en: 'Found a new tool. Tried it. Told everyone.', zh: '發現新工具、試完了、全世界都知道了。' },
    description: {
      en: 'You’re always first to try the new thing — a fresh framework, a strange gadget, an experimental API — and you can’t wait to drag your friends along. You learn by doing, share as you go, and your “hey, look at this!” messages have started more projects than you know.',
      zh: '新東西一出來，你永遠是第一個試的人——新框架、怪怪的新裝置、實驗中的 API——然後迫不及待把朋友一起拖下水。你邊做邊學、邊學邊分享，你那些「欸你們看這個！」的訊息，其實催生了比你想像中更多的專案。' },
    strengths: {
      en: ['Picks up new tech incredibly fast', 'Spreads excitement and knowledge', 'Comfortable in unknown territory'],
      zh: ['學新技術的速度快得嚇人', '很會散播熱情與知識', '在未知領域也很自在'] },
    challenges: {
      en: ['Might hop to the next shiny thing before going deep', 'Notes and docs? Maybe later…'],
      zh: ['還沒深入，就被下一個新玩具吸走', '筆記和文件？呃……之後再說'] },
    projects: {
      en: ['Try a new programming language each month and share a tiny demo', 'A tech-news bot for your friend group', 'Lead a hackathon team using a tool none of you have tried'],
      zh: ['每個月試一種新程式語言，做個小 Demo 分享出來', '幫朋友群做一個科技新聞小機器人', '帶隊參加黑客松，挑戰一個大家都沒碰過的工具'] },
    resources: ['hackathons', 'programs', 'slack'] }),

  T({ code: 'ECIP', color: '#3b4bb0', glyph: 'moon-star',
    name: { en: 'The Worldbuilder', zh: '世界觀設計師' },
    tagline: { en: 'I’m not making a game. I’m making a universe.', zh: '我不是在做遊戲，我是在打造一個宇宙。' },
    description: {
      en: 'Your imagination comes with lore, maps and color palettes. You love exploring ideas in your head and carefully shaping them into worlds — stories, games, art, music — that other people can step inside. You plan quietly, then reveal something wonderful.',
      zh: '你的想像力自帶設定集、地圖和配色表。你喜歡在腦中探索各種點子，再細心地把它們捏成一個個世界——故事、遊戲、藝術、音樂——讓別人可以走進去。你總是默默規劃，然後端出令人驚豔的作品。' },
    strengths: {
      en: ['A rich imagination with real depth', 'A patient, thoughtful creator', 'Designs experiences that feel complete'],
      zh: ['想像力豐富又有深度', '有耐心、思慮周全的創作者', '設計出的體驗完整又有沉浸感'] },
    challenges: {
      en: ['The world can grow faster than the project', 'Sharing early drafts can feel scary'],
      zh: ['世界觀長得比作品還快', '拿出草稿給別人看，會有點害怕'] },
    projects: {
      en: ['A story-driven game set in a world you invented', 'A generative art piece that grows a tiny world', 'A soundtrack website for a story you’re writing'],
      zh: ['以自創世界為舞台的劇情遊戲', '一件會長出小小世界的生成藝術', '為你正在寫的故事做一個原聲帶網站'] },
    resources: ['sprig', 'blot', 'programs'] }),

  T({ code: 'ECIH', color: '#d63fd0', glyph: 'wand-stars',
    name: { en: 'The Glitch Artist', zh: '故障藝術家' },
    tagline: { en: 'Happy accidents are my favorite feature.', zh: '美麗的意外，是我最愛的功能。' },
    description: {
      en: 'You explore by playing. You poke at code, sound and images just to see what happens, and some of your best work comes from mistakes you decided to keep. You follow curiosity wherever it goes — and it goes to very interesting places.',
      zh: '你用玩的方式探索。你會亂戳程式碼、聲音和影像，只為了看看會發生什麼事，而你最棒的作品，有些就來自你決定留下來的錯誤。你跟著好奇心走，而它總會帶你去很有趣的地方。' },
    strengths: {
      en: ['Experimental and fearless', 'Finds beauty in unexpected places', 'Makes truly one-of-a-kind work'],
      zh: ['勇於實驗、無所畏懼', '能在意想不到的地方發現美感', '作品獨一無二'] },
    challenges: {
      en: ['Hard to explain how you made it', 'Finishing is less fun than exploring'],
      zh: ['很難說清楚自己是怎麼做出來的', '完成作品總沒有探索來得好玩'] },
    projects: {
      en: ['Creative-coding sketches that react to sound', 'A glitchy camera filter for your webcam', 'A drawing machine that turns random noise into art'],
      zh: ['會跟著聲音變化的創意程式草圖', '幫網路攝影機做一個故障風濾鏡', '一台用隨機雜訊畫畫的繪圖機'] },
    resources: ['blot', 'jams', 'slack'] }),

  T({ code: 'ECSP', color: '#a23b72', glyph: 'photos',
    name: { en: 'The Curator', zh: '策展人' },
    tagline: { en: 'Great ideas deserve a great stage.', zh: '好點子，值得一個好舞台。' },
    description: {
      en: 'You collect ideas, people and inspiration — then arrange them into something everyone can enjoy. Exhibitions, zines, showcases, community events: you’re the one who makes other people’s creativity shine, with just the right amount of planning.',
      zh: '你收集點子、人和靈感，再把它們編排成大家都能享受的東西。展覽、小誌、成果發表會、社群活動——你讓別人的創意閃閃發光，而且規劃得剛剛好。' },
    strengths: {
      en: ['Connects people and ideas in creative ways', 'Great taste and a strong sense of presentation', 'Organizes events people remember'],
      zh: ['用有創意的方式串起人與點子', '品味好、懂得呈現', '辦的活動讓人難忘'] },
    challenges: {
      en: ['Busy spotlighting others, you may forget your own work', 'Juggling lots of people takes energy'],
      zh: ['忙著讓別人發光，忘了自己的作品', '同時照顧很多人，很耗能量'] },
    projects: {
      en: ['Curate an online gallery of your club’s projects', 'Organize a demo day or showcase', 'A community zine website with submissions from friends'],
      zh: ['為社團作品策劃一個線上展覽', '舉辦一場 Demo Day 或成果發表會', '收錄朋友投稿的社群小誌網站'] },
    resources: ['clubs', 'events', 'hcb'] }),

  T({ code: 'ECSH', color: '#8fbf1f', glyph: 'dice',
    name: { en: 'The Wildcard', zh: '鬼點子王' },
    tagline: { en: 'No idea is too weird to try with friends.', zh: '再怪的點子，揪朋友試了再說。' },
    description: {
      en: 'You bounce between ideas, people and topics like a pinball — and it works. Brainstorms are your playground, and you’re great at spotting connections nobody else sees. Put you in a room of curious people and something unexpected will happen.',
      zh: '你在點子、人群和話題之間像彈珠一樣彈來彈去——而且還彈得很好。腦力激盪是你的遊樂場，你特別會發現別人看不到的連結。把你丟進一群好奇的人裡，一定會發生意想不到的事。' },
    strengths: {
      en: ['Brilliant at brainstorming', 'Connects ideas from different worlds', 'Keeps team energy high'],
      zh: ['腦力激盪的高手', '能把不同領域的點子串在一起', '讓團隊保持高昂士氣'] },
    challenges: {
      en: ['Often starts more than you finish', 'A planner teammate helps with the last mile'],
      zh: ['開始的比完成的多', '最後一哩路，很需要一位擅長規劃的隊友'] },
    projects: {
      en: ['A mashup app combining two totally unrelated things', 'An online music or art jam with friends', 'Pitch 10 wild ideas at a hackathon, then build the best one'],
      zh: ['把兩個八竿子打不著的東西合在一起的混搭 App', '和朋友線上即興合作音樂或藝術', '在黑客松丟出 10 個瘋狂點子，挑最棒的一個做出來'] },
    resources: ['jams', 'hackathons', 'slack'] }),
];

export const TYPES: HackerType[] = LIST.map((t, i) => ({ ...t, no: i + 1 }));
export const TYPE_MAP: Record<string, HackerType> = Object.fromEntries(TYPES.map((t) => [t.code, t]));

/** Pick readable text colour (ink or white) for a given accent. */
export function onColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // contrast vs white and vs ink (#17171d, relative luminance ≈ 0.009); prefer white on ties for punchier cards
  return 1.05 / (lum + 0.05) >= ((lum + 0.05) / 0.059) * 0.8 ? '#ffffff' : '#17171d';
}

export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/** Accent colour usable as text on light backgrounds (darkens light accents like yellow/lime). */
export const textColor = (hex: string) => (onColor(hex) === '#ffffff' ? hex : shade(hex, -0.38));
