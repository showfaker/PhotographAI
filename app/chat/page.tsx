'use client'

import { auth } from '@clerk/nextjs/server'
import { useState, useRef, useEffect } from "react"

type Message = {
    role: "user" | 'assistant'
    content: string
}
export default function ChatBox() {
    const [msgs, setMsgs] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const bottomRef = useRef<HTMLDivElement>(null)
    // ✅ 用 ref 保存累积的内容，不受 React 状态更新影响
    const accumulatedContent = useRef<string>('')

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [msgs])

    async function send() {
        if (!input.trim() || loading) return

        const userMsg: Message = { role: 'user', content: input }
        // 保存当前输入，因为后面要传给 API
        const currentInput = input
        const { userId } = await auth()
        
        // 1. 添加用户消息
        setMsgs(prev => [...prev, userMsg])
        setInput('')
        setLoading(true)

        // 2. 占位 AI 消息（空内容）
        setMsgs(prev => [...prev, { role: 'assistant', content: '' }])
        // ✅ 重置累积内容
        accumulatedContent.current = ''

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: currentInput,  // 用保存的 input，而不是状态（状态可能还没更新）
                    history: msgs,
                    userId
                }),
            })

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`)
            }

            const reader = res.body!.getReader()
            const decoder = new TextDecoder()
            let buffer = ''  // 用于处理跨 chunk 的不完整数据
            let lastProcessedContent = ''  // ✅ 记录上一次处理的内容

            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                // 将新的数据追加到缓冲区
                buffer += decoder.decode(value, { stream: true })
                
                // 按行分割
                const lines = buffer.split('\n')
                // 保留最后一行（可能不完整）
                buffer = lines.pop() || ''

                for (const line of lines) {
                    const trimmed = line.trim()
                    if (!trimmed) continue
                    if (!trimmed.startsWith('data:')) continue

                    // ✅ 修复：正确提取 JSON 字符串
                    const jsonStr = trimmed.slice(5).trim()  // 去掉 "data:" 和空格
                    if (jsonStr === '[DONE]') continue

                    try {
                        const json = JSON.parse(jsonStr)
                        const content = json.choices?.[0]?.delta?.content || ''
                        
                        if (content) {
                            // ✅ 累积到 ref 中
                            accumulatedContent.current += content
                            
                            // ✅ 只在内容发生变化时更新 UI
                            if (accumulatedContent.current !== lastProcessedContent) {
                                lastProcessedContent = accumulatedContent.current
                                
                                setMsgs(prev => {
                                    const copy = [...prev]
                                    const lastIndex = copy.length - 1
                                    if (lastIndex >= 0 && copy[lastIndex].role === 'assistant') {
                                        copy[lastIndex] = {
                                            ...copy[lastIndex],
                                            content: accumulatedContent.current
                                        }
                                    }
                                    return copy
                                })
                            }
                        }
                    } catch (e) {
                        // 忽略解析错误，继续
                        console.debug('解析 SSE 数据失败:', jsonStr)
                    }
                }
            }
        } catch (error) {
            console.error('发送消息失败:', error)
            // 更新最后一条消息为错误提示
            setMsgs(prev => {
                const copy = [...prev]
                const last = copy[copy.length - 1]
                if (last && last.role === 'assistant') {
                    last.content = '❌ 网络错误，请重试'
                }
                return copy
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
            {/* 消息列表 */}
            <div style={{
                width: '800px',
                height: '600px',
                overflowY: 'auto',
                border: '1px solid #eee',
                borderRadius: '8px',
                padding: '12px',
                background: '#fafafa'
            }}>
                {msgs.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        color: '#999',
                        marginTop: '160px',
                        fontSize: '14px'
                    }}>
                        💬 开始提问摄影问题吧！
                    </div>
                ) : (
                    msgs.map((m, index) => (
                        <div key={index} style={{
                            textAlign: m.role === 'user' ? 'right' : 'left',
                            margin: '8px 0'
                        }}>
                            <span style={{
                                background: m.role === 'user' ? '#1D9E75' : '#f0f0f0',
                                color: m.role === 'user' ? 'white' : '#333',
                                padding: '8px 14px',
                                borderRadius: '16px',
                                display: 'inline-block',
                                maxWidth: '80%',
                                textAlign: 'left',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word'
                            }}>
                                {m.content || (loading && index === msgs.length - 1 ? '▌' : '')}
                            </span>
                        </div>
                    ))
                )}
                <div ref={bottomRef}></div>
            </div>

            {/* 输入框 */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                    placeholder="输入消息，按 Enter 发送"
                    disabled={loading}
                    style={{
                        flex: 1,
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        outline: 'none',
                        fontSize: '14px'
                    }}
                />
                <button
                    onClick={send}
                    disabled={loading || !input.trim()}
                    style={{
                        padding: '8px 16px',
                        background: loading || !input.trim() ? '#ccc' : '#1D9E75',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        transition: 'background 0.2s'
                    }}
                >
                    {loading ? '⏳' : '发送'}
                </button>
            </div>
        </div>
    )
}