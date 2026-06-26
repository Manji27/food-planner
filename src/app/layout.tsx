import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700", "800"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mon assiette",
  description:
    "Construis des semaines de repas variées, rassasiantes et sereines. Sans régime, sans culpabilité.",
  applicationName: "Mon assiette",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mon assiette",
  },
  icons: {
    icon: [
      { url: "/icons/app/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/app/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/app/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#f7efd9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${baloo.variable} ${nunito.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
