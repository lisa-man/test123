import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "汪喵净舍 | 宠物洗护预约",
  description: "移动端优先的宠物洗护预约网站，支持服务介绍、预约下单与二维码支付说明。"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
