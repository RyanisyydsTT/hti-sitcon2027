import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <p className="text-7xl font-bold text-red">404</p>
        <p className="mt-2 text-xl font-bold">找不到這個頁面 · Page not found</p>
        <Link href="/" className="btn btn-red mt-6">回首頁 · Home</Link>
      </div>
    </main>
  );
}
