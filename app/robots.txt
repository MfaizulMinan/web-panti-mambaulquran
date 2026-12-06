export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin-8k4m9x2p', '/login-3v7n5r8q', '/api/'],
    },
    sitemap: 'https://www.pantiasuhan-mambaulquran.or.id/sitemap.xml',
  };
}