import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Decidi Tu",
  description: "Confronta opzioni con criteri pesati. Trasparente e deterministico.",
  manifest: "/manifest.webmanifest",
  themeColor: "#0b1220",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
        {process.env.NODE_ENV === "production" && (
  <script
    dangerouslySetInnerHTML={{
      __html: `
        if ('serviceWorker' in navigator) {
          window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').catch(() => {});
          });
        }
      `,
    }}
  />
)}
      </body>
    </html>
  );
}
