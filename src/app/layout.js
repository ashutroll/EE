import { Orbitron, JetBrains_Mono, Noto_Sans_TC } from 'next/font/google';
import './globals.css';

const orbitron = Orbitron({ subsets:['latin'], weight:['400','600','700','900'], variable:'--font-orbitron', display:'swap' });
const jetbrains = JetBrains_Mono({ subsets:['latin'], weight:['300','400','600'], variable:'--font-mono', display:'swap' });
const noto = Noto_Sans_TC({ subsets:['latin'], weight:['300','400','500','700'], variable:'--font-sans', display:'swap' });

export const metadata = {
  title: '元素進化 | Element Evolution',
  description: '選擇元素族群，收集電子，進化至更高型態。',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-TW" className={`${orbitron.variable} ${jetbrains.variable} ${noto.variable}`}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body>{children}</body>
    </html>
  );
}
