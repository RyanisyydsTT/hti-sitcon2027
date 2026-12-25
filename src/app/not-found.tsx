import Link from 'next/link';
import { Edge } from '@/components/Edge';
import { Outlined } from '@/components/Outlined';
export default function NotFound() {
  return (
    <main className="bigcard min-h-dvh">
      <Edge light="#ec3750" dark="#ec3750" />
      <div className="field hero grid min-h-[calc(100dvh-2*clamp(8px,1vw,14px))] place-items-center p-6 text-center" style={{ borderRadius: 'clamp(12px, 1.6vw, 22px)' }}>
        <i className="tone tone-round" aria-hidden />
        <div>
          <p className="tilt text-[7.25rem] leading-none sm:text-[15rem]"><span className="sr-only">404</span><Outlined silent>404</Outlined></p>
          <p className="heavy mt-8 text-2xl sm:text-3xl"><span className="inline-block">找不到這個頁面</span><span className="max-sm:hidden"> · </span><br className="sm:hidden" /><span className="inline-block">Page not found</span></p>
          <Link href="/" className="btn btn-red mt-8 min-h-16 px-10 text-xl">回首頁 · Home</Link>
        </div>
      </div>
    </main>
  );
}
