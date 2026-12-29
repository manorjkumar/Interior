import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "FRESHBEES INTERIOR | Luxury Architectural & Bespoke Interior Design",
  description:
    "Crafting Spaces. Creating Experiences. FRESHBEES INTERIOR transforms residences into timeless architectural living spaces through thoughtful design, curated materials, and bespoke craftsmanship.",
  keywords: [
    "FRESHBEES INTERIOR",
    "luxury interior design",
    "architectural interiors",
    "bespoke furniture",
    "modular kitchens",
    "custom wardrobes",
    "turnkey residential interiors",
    "3D interior visualization",
  ],
  openGraph: {
    title: "FRESHBEES INTERIOR | Crafting Spaces. Creating Experiences.",
    description:
      "Bespoke residential architecture, turnkey interiors, and curated materiality.",
    type: "website",
    siteName: "FRESHBEES INTERIOR",
    images: [
      {
        url: "/images/hero-living.jpg",
        width: 1344,
        height: 756,
        alt: "FRESHBEES INTERIOR luxury architectural living room",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FRESHBEES INTERIOR | Crafting Spaces. Creating Experiences.",
    description:
      "Bespoke residential architecture, turnkey interiors, and curated materiality.",
    images: ["/images/hero-living.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#302820",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} antialiased`}
    >
      <body className="min-h-screen bg-ivory-white text-espresso selection:bg-espresso selection:text-antique-gold">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
