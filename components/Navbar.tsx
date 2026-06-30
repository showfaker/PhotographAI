'use client'

import { UserButton, useUser } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const { user } = useUser()
  const isSignedIn = !!user
  const pathname = usePathname()
  console.log("pathname:", pathname)
  const isHomePage = pathname === '/'

  return (
    <nav className='text-white' style={{
      height: '60px',
      padding: '12px 24px', 
      borderBottom: '1px solid #eee', 
      display: 'flex', gap: '16px', 
      alignItems: 'center',
      ...(!isHomePage ? { color: 'black' } : { color: 'white' })
    }}>
      <a href="/">首页</a>
      <a href="/chat">AI 对话</a>
      <a href="/photos">选片</a>
      <div style={{ marginLeft: 'auto' }}>
        <UserButton />
      </div>
    </nav>
  )
}
