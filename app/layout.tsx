import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 1. GLOBAL SEO CONFIGURATION
export const metadata: Metadata = {
  metadataBase: new URL('https://kora-web.vercel.app'), // Update this if you buy a custom domain
  title: {
    default: "Kora1 - Wiga Amategeko y'Umuhanda",
    template: "%s | Kora1" // Child pages will be: "Isuzuma 1 | Kora1"
  },
  description: "Witegure ikizamini cy'amategeko y'umuhanda (Permis Provisoire) ukoresheje Kora1. Kora amasuzuma 20 agezweho utsinde byoroshye.",
  keywords: ["Permis Provisoire", "Amategeko y'umuhanda", "Rwanda Driving Test", "Provisoire", "Kora1", "Impushya zo gutwara", "Traffic Rules Rwanda"],
  authors: [{ name: "Kora1 Team" }],
  
  // 2. SOCIAL SHARING (WhatsApp, Facebook, LinkedIn)
  openGraph: {
    title: "Kora1 - Wiga Amategeko y'Umuhanda",
    description: "Kora amasuzuma 20 agezweho utsinde ikizamini cya provisoire.",
    url: 'https://kora-web.vercel.app',
    siteName: 'Kora1',
    images: [
      {
        url: '/og-image.png', // Make sure to add this image to your public folder
        width: 1200,
        height: 630,
        alt: 'Kora1 Preview',
      },
    ],
    locale: 'rw_RW',
    type: 'website',
  },
  
  // 3. TWITTER CARDS
  twitter: {
    card: 'summary_large_image',
    title: "Kora1 - Wiga Amategeko y'Umuhanda",
    description: "Witegure Provisoire neza hano.",
    images: ['/og-image.png'], 
  },
  
  icons: {
    icon: "/logos/Logo1.png",
    shortcut: "/logos/Logo1.png",
    apple: "/logos/Logo1.png",
  },
  
  // 4. VERIFICATION (Optional: Add your codes here later)
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* 5. STRUCTURED DATA (JSON-LD) for Google Rich Results */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Kora1",
              "applicationCategory": "EducationalApplication",
              "operatingSystem": "All",
              "offers": {
                "@type": "Offer",
                "price": "200",
                "priceCurrency": "RWF"
              },
              "description": "Platform for preparing for Rwanda provisional driving license exams."
            })
          }}
        />

        {children}
        <Analytics />
      </body>
    </html>
  );
}