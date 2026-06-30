// GET /api/photos — 查询列表
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = searchParams.get('page') || '1'

  // 下周接真实数据库，现在先返回假数据
  const photos = [
    { id: 1, name: 'IMG_001.jpg', score: 8.5 },
    { id: 2, name: 'IMG_002.jpg', score: 6.2 },
  ]
  return Response.json({ photos, page })
}

// POST /api/photos — 新增
export async function POST(req: Request) {
  const body = await req.json()
  // body.name, body.score ...
  return Response.json(
    { success: true, id: Date.now() },
    { status: 201 }
  )
}

export async function DELETE(req: Request) {
  const url = new URL(req.url)
  const id = url.pathname.split('/').pop()
  return Response.json({ deleted: id })
}