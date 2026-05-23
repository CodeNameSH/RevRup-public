module.exports = {
    devIndicators: false,
    outputFileTracingIncludes: {
      '/articles/[id]': ['./lib/image-cache.json'],
      '/': ['./lib/image-cache.json'],
      '/articles': ['./lib/image-cache.json'],
    },
    images: {
      remotePatterns: [
        { protocol: 'https', hostname: 'picsum.photos' },
        { protocol: 'https', hostname: 'pastorscorner.a2hosted.com' },
        { protocol: 'https', hostname: 'images.unsplash.com' },
      ],
    }
}
