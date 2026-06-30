'use client';

type MessageProps = {
    id: number
    role: 'user' | 'assistant'
    content: string
}

import { useState } from "react";

function Message( {msg} : {msg : MessageProps}) {
    const isUser = msg.role === 'user';
    
    return (
        <div style={{
            textAlign: isUser ? 'right' : 'left',
            margin: '10px 0',
        }}>
            <span style={{
                background: isUser ? '#1D9E75' : '#eee',
                color: isUser ? 'white' : '#333',
                padding: '6px 12px',
                borderRadius: '12px',
                display: 'inline-block'
            }}>
                {msg.content}
            </span>
        </div>
    )
}

export default function MessageList() {
    const [msgs, setMsgs] = useState<MessageProps[]>([
        { id: 1, role: 'user', content: 'Hello!' },
        { id: 2, role: 'assistant', content: '有什么可以帮你的?' },
    ]);

    return (
        <div>
            {msgs.map(msg => (
                <Message key={msg.id} msg={msg} />
            ))}
        </div>
    )
}