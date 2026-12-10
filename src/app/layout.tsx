/**
 * @file アプリケーションのページで共通して利用されるレイアウトコンポーネント
 */
// import "./globals.css";

import { Metadata, Viewport } from "next";
import { ReactNode } from "react";
import { siteConfig } from "@/data/site";

// import StoreProvider from "@/app/StoreProvider";
// import { Header, Main } from "@/components/features";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10b981",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
  /*   return (
    <html lang="ja">
      <body className="h-svh">
        <StoreProvider>
          <div className="flex h-full flex-col">
            <Header className="flex-none" />
            <Main className="grow overflow-y-auto overflow-x-hidden">
              {children}
            </Main>
          </div>
        </StoreProvider>
      </body>
    </html>
  ); */
}
