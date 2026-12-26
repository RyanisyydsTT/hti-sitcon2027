import { asset } from '@/lib/site';

/** Hack Club's drawing of a parts kit, traced from hackclub.com: the background of every page but the quiz. */
export function Lines({ className = '' }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={asset('/kit.svg')} alt="" aria-hidden width={1920} height={840} draggable={false} className={'lines ' + className} />;
}
