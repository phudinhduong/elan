import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elan Orchid Farm — Lan hồ điệp cao cấp",
  description: "Lan hồ điệp cao cấp từ Công ty TNHH Hoa Lan Nghĩa Hưng Đà Lạt — vườn lạnh Lâm Đồng và vườn nóng TP. Hồ Chí Minh.",
  icons: { icon: "/sites/thtfarm/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
