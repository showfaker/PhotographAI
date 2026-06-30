import { supabase } from '@/lib/supabase'

// GET — 查询对话列表
export async function GET() {
  const { data, error } = await supabase
    .from('conversations')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return Response.json({ error }, { status: 500 })
  return Response.json({ data })
}

// POST — 新建对话
export async function POST(req: Request) {
  const { title, user_id } = await req.json()

  const { data, error } = await supabase
    .from('conversations')
    .insert({ title, user_id })
    .select()
    .single()

  if (error) return Response.json({ error }, { status: 500 })
  return Response.json({ data }, { status: 201 })
}