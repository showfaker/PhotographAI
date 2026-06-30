// photo-ai\proxy.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// 哪些路由需要登录才能访问
const isProtected = createRouteMatcher([
  '/chat(.*)',
  '/photos(.*)',
  '/api/chat(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  console.log('🔍 请求路径:', req.url)
  console.log('🔍 是否受保护:', isProtected(req))

  if (isProtected(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    '/chat/:path*',    // 匹配 /chat 及其子路由
    '/photos/:path*',  // 匹配 /photos 及其子路由
    '/api/:path*',     // 匹配所有 API 路由
    '/((?!_next|.*\\..*).*)'
  ],
}