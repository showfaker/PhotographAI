'use client'

import { useUser } from '@clerk/nextjs'
import { useEffect, useState } from 'react'

export default function SyncUser() {
  const { user, isLoaded } = useUser()
  const [synced, setSynced] = useState(false)

  useEffect(() => {
    const syncUserToSupabase = async () => {
      if (!isLoaded || !user || synced) return

      try {
        const response = await fetch('/api/user/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clerkId: user.id,
            email: user.emailAddresses[0]?.emailAddress || '',
            name: user.fullName || user.username || '未命名用户',
          }),
        })

        if (response.ok) {
          const result = await response.json()
          console.log('✅ 用户数据同步结果:', result)
          setSynced(true)
        } else {
          console.error('❌ 同步失败:', await response.text())
        }
      } catch (error) {
        console.error('❌ 同步用户数据异常:', error)
      }
    }

    syncUserToSupabase()
  }, [user, isLoaded, synced])

  return null
}
