import Link from 'next/link';
import { Edge } from '@/components/Edge';
import { Lines } from '@/components/Lines';
import { Outlined } from '@/components/Outlined';
export default function NotFound() {
  return (
    <main className="bigcard min-h-dvh">
      <Edge light="#ec3750" dark="#ec3750" />
      <div className="field hero lost grid min-h-dvh place-items-center p-6 text-center">
        <Lines className="lost-lines" />
        <div>
          <p className="tilt text-[min(7.25rem,26vw)] leading-none sm:text-[min(15rem,34dvh)]"><span className="sr-only">404</span><Outlined silent>404</Outlined></p>
          <p className="heavy mt-8 text-2xl sm:mt-[min(4rem,9dvh)] sm:text-3xl"><span className="inline-block">找不到這個頁面</span><span className="max-sm:hidden"> · </span><br className="sm:hidden" /><span className="inline-block">Page not found</span></p>
          <Link href="/" className="btn btn-red mt-[min(2rem,5dvh)] min-h-16 px-10 text-xl">回首頁 · Home</Link>
        </div>
      </div>
    </main>
  );
}
