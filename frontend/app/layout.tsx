import type { Metadata } from "next";
import { DM_Mono, DM_Serif_Display } from "next/font/google";
import { AuthProvider } from "@/components/features/auth/AuthProvider";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

/**
 * 本文の日本語フォントは next/font を使わない。約120ファイルに分かれており、
 * サーバーが一度に取得してタイムアウトすると全ページが500になるため、
 * 必要な範囲だけブラウザに取得させる。失敗しても端末のフォントで表示できる。
 */
const NOTO_SANS_JP_URL =
  "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap";

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  weight: "400",
  subsets: ["latin"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  weight: "500",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Frontier 社員情報管理システム",
    template: "%s | Frontier",
  },
  description: "社員の検索、座席の確認、サンクスメッセージの送信ができる社内システム",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${dmSerif.variable} ${dmMono.variable}`}>
      <body>
        <link rel="stylesheet" href={NOTO_SANS_JP_URL} precedence="default" />
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
