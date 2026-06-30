import { auth } from '@clerk/nextjs/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const { userId } = await auth()
  if (!userId) {
    return Response.json({ error: '未登录' }, { status: 401 })
  }

  // 查询用户信息
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    return Response.json({ error: '获取用户信息失败' }, { status: 500 })
  }

  return Response.json({ data })
}