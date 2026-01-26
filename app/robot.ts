import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/'], // Don't let Google crawl admin or API
    },
    sitemap: 'https://kora-web.vercel.app/sitemap.xml',
  }
}