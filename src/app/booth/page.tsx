import type { Metadata } from 'next';
import { Booth } from './Booth';
export const metadata: Metadata = { title: 'Booth 攤位看板', robots: { index: false } };
export default function Page() { return <Booth />; }
