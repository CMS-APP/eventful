import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Playfair_Display } from "next/font/google";
import localFont from "next/font/local";

import { APP_STORE_LINK, GOOGLE_PLAY_LINK } from "@/lib/appLinks";
import { getRequestLanguage } from "@/lib/i18n/server";

import "./design-system.css";
import "./globals.css";
import { Providers } from "./providers";

const poppinsBold = localFont({
  src: "./fonts/Poppins-Bold.ttf",
  variable: "--font-poppins-bold",
  weight: "700"
});

const poppinsMedium = localFont({
  src: "./fonts/Poppins-Medium.ttf",
  variable: "--font-poppins-medium",
  weight: "500"
});

const poppinsRegular = localFont({
  src: "./fonts/Poppins-Regular.ttf",
  variable: "--font-poppins-regular",
  weight: "300"
});

const SITE_URL = "https://app.eventfulapp.com";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  weight: ["500", "600", "700"]
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1
};

const SITE_TITLE = "Eventful Web App | Sign In to Your Event Planner";
const SITE_DESCRIPTION =
  "Sign in to the Eventful web app to manage your account. Plan events, send invites, track RSVPs and share photo booth pictures with Eventful.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Eventful | Sign In",
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630 }]
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630 }]
  }
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Eventful",
      url: "https://eventfulapp.com",
      logo: `${SITE_URL}/icon.png`,
      sameAs: [APP_STORE_LINK, GOOGLE_PLAY_LINK]
    },
    {
      "@type": "MobileApplication",
      name: "Eventful",
      description: SITE_DESCRIPTION,
      operatingSystem: "iOS, Android",
      applicationCategory: "LifestyleApplication",
      offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
      downloadUrl: [APP_STORE_LINK, GOOGLE_PLAY_LINK]
    },
    {
      "@type": "WebSite",
      name: "Eventful",
      url: SITE_URL
    }
  ]
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getRequestLanguage();
  return (
    <html lang={language}>
      <body
        className={`${poppinsBold.variable} ${poppinsMedium.variable} ${poppinsRegular.variable} ${playfairDisplay.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c")
          }}
        />
        <Providers language={language}>{children}</Providers>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
