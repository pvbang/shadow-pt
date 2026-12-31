import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin', 'vietnamese'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo',
  description:
    'Ứng dụng huấn luyện thể hình tại nhà không dụng cụ theo trường phái Isometric & High-Tension Calisthenics: giảm mỡ bụng, thân trên rõ nét và cân bằng lệch mặt.',
  openGraph: {
    title: 'SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo',
    description:
      'Lộ trình 7 ngày Isometric không dụng cụ: Ca Sáng đốt mỡ bụng & lệch mặt, Ca Tối tăng cơ thân trên với PT rảnh tay.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo',
    description:
      'Lộ trình 7 ngày Isometric không dụng cụ với đồng hồ PT rảnh tay và theo dõi tiến độ.',
  },
};

export const viewport: Viewport = {
  themeColor: '#090D16',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#090D16] text-slate-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-200 overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
