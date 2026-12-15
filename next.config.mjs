/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The Worker build is memory tight; types are checked with `tsc --noEmit`.
  typescript: { ignoreBuildErrors: true },
  // Lets the Freebuff preview proxy talk to the dev server.
  allowedDevOrigins: ['*.freebuff.site', '*.agent37.app'],
  serverExternalPackages: ['@opennextjs/cloudflare'],
  // The old home address. Keep the shared link alive and send it to the site.
  async redirects() {
    return [{ source: '/cliff', destination: '/', permanent: true }];
  },
  // The database driver is loaded at runtime, so Vercel must carry it along.
  outputFileTracingIncludes: {
    '/*': [
      './node_modules/@libsql/**/*',
      './node_modules/libsql/**/*',
      './node_modules/js-base64/**/*',
      './node_modules/promise-limit/**/*',
      './node_modules/ws/**/*',
      './node_modules/detect-libc/**/*',
    ],
  },
};

export default nextConfig;
