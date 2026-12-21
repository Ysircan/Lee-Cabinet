import "./globals.css";
export const metadata = {
  title: "LEE CABINET · KAI × LEE",
  description: "橱柜项目协作看板",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
