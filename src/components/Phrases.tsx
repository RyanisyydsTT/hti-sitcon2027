/** Words that must stay in one piece where a clause is longer than the line (questions, strengths, project ideas). */
const WORDS = /(「[^」]{1,8}」|大家做得完的|大家都|大家|上一個|下一個|拼出|到底是|改造成|攤位|整理|到站時間的|時間|一台|變成|數位花園|數位|網路|一份|單字卡|科技|都沒|舞台|點子|三個月|也不怕|這個|兩週|我也要做一台|也要|哪一班車|專心時|專心|一起做|週末|有效率|那個|你的|一直|分類|寫成|東西|\d+ (?:小時|個)|自己的|都在用的|觸發的|變化的|麻煩雜事的|小小世界的|不認識的人|在你眼裡|是怎麼|Demo Day)/;
const keep = (text: string) => text.split(WORDS).map((w, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{w}</span> : w));

/** Keeps phrases in one piece, so lines break after punctuation wherever they fit: Chinese clauses, and the sentences of a short English line. */
export function Phrases({ children }: { children: string }) {
  if (/[一-鿿]/.test(children)) {
    const parts = children.match(/[^，。、！？：；…]+[，。、！？：；…」』）]*|[，。、！？：；…「『（]+/g) ?? [children];
    return <>{parts.map((p, i) => (/[一-鿿]/.test(p) ? <span key={i} className="inline-block text-balance">{keep(p)}</span> : p))}</>;
  }
  const parts = children.length < 72 ? children.split(/(?<=[.?!]) (?=\S)|(?<= [·•]) /) : [children];
  if (parts.length < 2) return children;
  return <>{parts.map((p, i) => <span key={i}>{i ? ' ' : ''}<span className="inline-block text-balance">{p}</span></span>)}</>;
}
