import { MetadataRoute } from 'next'

const sitemap = (): MetadataRoute.Sitemap => {
  const baseUrl = 'https://kora-web.vercel.app' 

  const routes = [
    '',
    '/login',
    '/dashboard',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 1,
  }))

  const tests = Array.from({ length: 20 }, (_, i) => i + 1).map((id) => ({
    url: `${baseUrl}/test/${id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [...routes, ...tests]
}

// Separate default export
export default sitemap;