import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import Script from 'next/script'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'OmniLearn - Learn Without Limits',
    template: '%s | OmniLearn'
  },
  description: 'Discover thousands of courses from expert instructors. Master new skills, advance your career, and achieve your goals with OmniLearn - the comprehensive learning management platform.',
  keywords: [
    'online learning',
    'courses',
    'education',
    'e-learning',
    'skill development',
    'professional development',
    'programming',
    'design',
    'business',
    'technology',
    'indonesia',
    'omnilearn'
  ],
  authors: [{ name: 'OmniLearn Team' }],
  creator: 'OmniLearn',
  publisher: 'OmniLearn',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
    languages: {
      'id-ID': '/id',
      'en-US': '/en',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    title: 'OmniLearn - Learn Without Limits',
    description: 'Discover thousands of courses from expert instructors. Master new skills, advance your career, and achieve your goals.',
    siteName: 'OmniLearn',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'OmniLearn - Online Learning Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OmniLearn - Learn Without Limits',
    description: 'Discover thousands of courses from expert instructors. Master new skills, advance your career, and achieve your goals.',
    images: ['/og-image.jpg'],
    creator: '@omnilearn',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className={inter.className}>
        {/* Google Analytics */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', {
                  page_title: document.title,
                  page_location: window.location.href,
                });
              `}
            </Script>
          </>
        )}

        {/* Structured Data */}
        <Script id="structured-data" type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            "name": "OmniLearn",
            "description": "Comprehensive online learning platform offering courses in technology, business, design, and more.",
            "url": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
            "logo": {
              "@type": "ImageObject",
              "url": "/logo.png"
            },
            "sameAs": [
              "https://twitter.com/omnilearn",
              "https://facebook.com/omnilearn",
              "https://linkedin.com/company/omnilearn"
            ],
            "contactPoint": {
              "@type": "ContactPoint",
              "contactType": "customer service",
              "email": "support@omnilearn.com"
            }
          })}
        </Script>

        <Providers>
          <Navigation />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}