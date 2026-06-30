// app/page.tsx
import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { UserButton } from '@clerk/nextjs'
import FilmBackground from '@/components/FilmBackground'

export default async function HomePage() {
  const { userId } = await auth()
  const isSignedIn = !!userId

  return (
    <main className="min-h-screen p-8 relative">
      <FilmBackground />
      <nav className="flex justify-between items-center max-w-4xl mx-auto relative z-10">
        <h1 className="text-2xl font-bold text-white">📸 Photo AI</h1>
        
        <div className="flex gap-4 items-center">
          <Link href="/chat" className="hover:underline text-white">
            聊天
          </Link>
          <Link href="/photos" className="hover:underline text-white">
            照片
          </Link>
          
          {isSignedIn ? (
            <div />
          ) : (
            <div className="flex gap-2">
              <Link
                href="/sign-in"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                登录
              </Link>
              <Link
                href="/sign-up"
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                注册
              </Link>
            </div>
          )}
        </div>
      </nav>
      
      <div className="max-w-4xl mx-auto mt-40 text-center relative z-10">
        <h2 className="text-4xl font-bold mb-4 text-white">AI 驱动的摄影助手</h2>
        <p className="text-gray-300 mb-8">
          智能问答 · 照片分析 · 创意建议
        </p>
        <Link
          href={isSignedIn ? "/chat" : "/sign-in"}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          开始使用 →
        </Link>
      </div>
    </main>
  )
}
