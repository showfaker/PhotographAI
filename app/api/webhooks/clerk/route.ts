// app/api/webhooks/clerk/route.ts
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/lib/supabase'; // 使用之前配置的 admin 客户端

export async function POST(req: Request) {
  console.log('🔍 请求路径，检查有无走进此地址:', req.url)
  // 1. 获取 Clerk 的 Webhook 签名
  const headerPayload = await headers();
  const svixId = headerPayload.get('svix-id');
  const svixTimestamp = headerPayload.get('svix-timestamp');
  const svixSignature = headerPayload.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new Response('缺少必要的 Webhook 头信息', { status: 400 });
  }

  // 2. 验证 Webhook 来源（确保是 Clerk 发出的）
  const payload = await req.json();
  const body = JSON.stringify(payload);
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET!;

  const wh = new Webhook(webhookSecret);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Webhook 验证失败:', err);
    return new Response('Webhook 签名无效', { status: 401 });
  }

  // 3. 处理 'user.created' 事件
  if (evt.type === 'user.created') {
    const { id, email_addresses, first_name, last_name } = evt.data;

    // 获取第一个邮箱地址
    const primaryEmail = email_addresses?.[0]?.email_address;

    if (!primaryEmail) {
      console.error('用户没有邮箱地址:', id);
      return new Response('缺少邮箱', { status: 400 });
    }

    // 4. 在 Supabase 中创建用户记录
    // 注意：这里假设 user 表有 id, email, clerk_id, name 等字段
    const { error } = await supabaseAdmin
      .from('users') // 替换为你的实际表名，比如 'users'
      .insert({
        clerk_id: id,          // 存储 Clerk 的用户 ID
        email: primaryEmail,
        name: `${first_name || ''} ${last_name || ''}`.trim() || '未命名用户',
        // 根据你的表结构添加其他字段，如 avatar_url
      });

    if (error) {
      console.error('插入用户数据到 Supabase 失败:', error);
      return new Response('数据库插入失败', { status: 500 });
    }

    console.log(`✅ 用户 ${id} 数据已同步到 Supabase`);
  } else {
    // 可以处理其他事件，如 user.deleted, user.updated 等
    console.log(`收到非 'user.created' 事件: ${evt.type}`);
  }

  return new Response('Webhook 处理成功', { status: 200 });
}