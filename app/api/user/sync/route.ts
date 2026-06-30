import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: Request) {
  try {
    console.log('🔍 开始同步用户数据到 Supabase')

    const { clerkId, email, name } = await req.json()

    if (!clerkId || !email) {
      return Response.json({ error: '缺少必要参数' }, { status: 400 })
    }

    const { data: existingUser, error: selectError } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('clerk_id', clerkId)
      .single()

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('查询用户失败:', selectError)
      return Response.json({ error: '查询用户失败' }, { status: 500 })
    }

    let result

    if (existingUser) {
      console.log('📝 用户已存在，更新信息...')
      const { data, error } = await supabaseAdmin
        .from('users')
        .update({ email, name, login_status: true })
        .eq('clerk_id', clerkId)
        .select()
        .single()

      if (error) {
        console.error('❌ 更新用户数据失败:', error)
        return Response.json({ error: '数据库更新失败' }, { status: 500 })
      }

      result = data
      console.log('✅ 用户数据更新成功:', result.id)
    } else {
      console.log('📝 创建新用户...')
      const { data, error } = await supabaseAdmin
        .from('users')
        .insert({
          clerk_id: clerkId,
          email,
          name,
          login_status: true,
        })
        .select()
        .single()

      if (error) {
        console.error('❌ 插入用户数据失败:', error)
        return Response.json({ error: '数据库插入失败' }, { status: 500 })
      }

      result = data
      console.log('✅ 用户数据创建成功:', result.id)
    }

    return Response.json({ success: true, data: result })
  } catch (error) {
    console.error('❌ 同步用户数据异常:', error)
    return Response.json(
      { error: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    )
  }
}
