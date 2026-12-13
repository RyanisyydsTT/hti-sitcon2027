import type { Metadata } from 'next';
import { Quiz } from './Quiz';
export const metadata: Metadata = { title: 'Quiz 測驗', robots: { index: false } };
export default function Page() { return <Quiz />; }
