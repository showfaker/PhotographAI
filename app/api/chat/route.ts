import { supabase, supabaseAdmin } from "@/lib/supabase"

export async function POST(req: Request) {
    const { message, history, userId } = await req.json()

    console.log('📤 收到消息:', message)
    console.log('📚 历史记录:', history?.length || 0, '条')
    console.log('💬 用户 ID:', userId)

    // 1. 先把用户消息存库（可选：可以等流结束再统一存，但先存更安全）
    if (userId) {
        const { error } = await supabaseAdmin.from('messages').insert({
            user_id: userId,
            role: 'user',
            content: message,
        })
        if (error) {
            console.error('❌ 存用户消息失败:', error)
            // 不阻断流程，只记录日志
        }
    }

    try {
        const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [
                    {
                        role: 'system',
                        content: '你是一个专业的摄影助手，帮助用户解答摄影相关问题。'
                    },
                    ...(history || []),
                    { role: 'user', content: message }
                ],
                stream: true
            })
        })

        if (!response.ok) {
            const errorText = await response.text()
            console.error('❌ DeepSeek API 错误:', response.status, errorText)
            return Response.json({
                success: false,
                error: `API 错误: ${response.status}`
            }, { status: response.status })
        }

        console.log('✅ DeepSeek API 连接成功，开始流式传输')

        // 2. 创建流式处理
        let fullReply = ''
        let isStreamEnded = false

        const { readable, writable } = new TransformStream({
            async transform(chunk, controller) {
                // 转发给前端
                controller.enqueue(chunk)

                // 解析并累积完整回复
                const text = new TextDecoder().decode(chunk)
                // console.log('Received:', text)
                const lines = text.split('\n').filter(line => line.trim().startsWith('data: '))
                console.log('lines:', lines)

                for (const line of lines) {
                    const jsonStr = line.slice(6).trim()  // 去掉 "data: "
                    if (jsonStr === '[DONE]') continue
                    try {
                        const json = JSON.parse(jsonStr)
                        const content = json.choices?.[0]?.delta?.content || ''
                        if (content) {
                            fullReply += content
                        }
                    } catch (e) {
                        // 忽略解析错误
                        console.debug('解析 SSE 数据失败:', jsonStr)
                    }
                }
            },
            async flush() {
                // 3. 流结束时存库
                if (isStreamEnded) return  // 防止重复执行
                isStreamEnded = true

                console.log('💾 流结束，完整回复:', fullReply)
                console.log('📊 回复长度:', fullReply.length)

                if (userId && fullReply) {
                    const { error } = await supabaseAdmin.from('messages').insert({
                        user_id: userId,
                        role: 'assistant',
                        content: fullReply,
                    })
                    if (error) {
                        console.error('❌ 存 AI 回复失败:', error)
                    } else {
                        console.log('✅ AI 回复已存库')
                    }
                }
            }
        })

        // 4. 将 response.body 通过 pipe 连接到 TransformStream
        // ✅ 注意：pipeTo 返回 Promise，但我们不需要 await，因为返回 readable 给前端
        // 但为了确保 flush 执行，需要捕获错误
        const pipePromise = response.body!.pipeTo(writable)
        console.log('pipePromise:', pipePromise)
        console.log('response:', response)
        
        // 如果 pipe 失败，记录错误
        pipePromise.catch((error) => {
            console.error('❌ 流传输失败:', error)
        })

        // 5. 返回 readable 给前端（浏览器）
        return new Response(readable, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            }
        })

    } catch (error) {
        console.error('❌ 请求失败:', error)
        return Response.json({
            success: false,
            error: error instanceof Error ? error.message : '服务器内部错误'
        }, { status: 500 })
    }
}