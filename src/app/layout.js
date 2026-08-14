import "./globals.css";

export const metadata = {
  title: "SHI Studio - Hero",
  description: "Müasir veb texnologiyaları, fərdi proqram həlləri və strateji rəqəmsal marketinq xidmətləri ilə biznesinizi gələcəyə daşıyırıq.",
  icons: {
    icon: "/images/favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
