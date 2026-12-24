import type { Metadata } from "next";
import localFont from "next/font/local";
import { WillowHeader } from "./components/WillowHeader";
import { WillowFooter } from "./components/WillowFooter";
import styles from "./willow.module.css";
import "./globals.css";

const serif = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
      weight: "500",
    },
  ],
  variable: "--font-willow-serif",
  adjustFontFallback: "Times New Roman",
});
const sans = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2",
      weight: "600",
    },
  ],
  variable: "--font-willow-sans",
});
export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://127.0.0.1:4320"),
  title: { default: "Willow Dental", template: "%s | Willow Dental" },
  description:
    "Explore services and try booking a weekday visit at a fictional dental studio in Chicago.",
  openGraph: {
    title: "Willow Dental",
    images: ["/willow/smile.webp"],
    type: "website",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${serif.variable} ${sans.variable} ${styles.willowShell}`}
      >
        <a href="#main" className={styles.skipLink}>
          Skip to main content
        </a>
        <WillowHeader />
        <main id="main" className={styles.main}>
          {children}
        </main>
        <WillowFooter />
      </body>
    </html>
  );
}
