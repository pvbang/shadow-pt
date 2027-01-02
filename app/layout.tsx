import type { Metadata, Viewport } from 'next';
import './globals.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: 'SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo',
  description:
    'Ứng dụng huấn luyện thể hình tại nhà không dụng cụ theo trường phái Isometric & High-Tension Calisthenics: giảm mỡ bụng, thân trên rõ nét, cải thiện lệch mặt và core kiểm soát.',
  applicationName: 'SHADOW PT',
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: `${basePath}/icon.svg`, type: 'image/svg+xml' },
      { url: `${basePath}/icon-192.png`, sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: `${basePath}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'SHADOW PT',
  },
  openGraph: {
    title: 'SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo',
    description:
      'Lộ trình Isometric không dụng cụ: mặc định 1 buổi tối tổng hợp (bụng phẳng, thân trên, mặt – cổ – dáng) hoặc chọn 2 ca Sáng + Tối, PT rảnh tay, video tiếng Việt, lịch 30 ngày và cẩm nang kiến thức.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SHADOW PT — Huấn Luyện Viên Cá Nhân Tà Đạo',
    description:
      'Lộ trình 7 ngày Isometric không dụng cụ với đồng hồ PT rảnh tay, video hướng dẫn sẵn có và theo dõi tiến độ.',
  },
};

export const viewport: Viewport = {
  themeColor: '#090D16',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark">
      <body
        suppressHydrationWarning
        className="bg-[#090D16] text-slate-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-200 overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
