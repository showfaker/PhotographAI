'use client';

import { useState, useEffect, use } from "react";

export default function Demo() {
    const [count, setCount] = useState(0);
    const title = "Demo Component";
    const description = "This is a simple demo component to demonstrate how to create a React component.";
    const [name, setName] = useState('');

    
    console.log("Count:", count);

    // setCount(count + 1);

    useEffect(() => {
        console.log("组件挂载了");
        // fetchData();

        return () => {
            cleanup();
        }
    }, []);

    const cleanup = () => {
        console.log("组件卸载了");
    }

    // const fetchData = async () => {
    //     const response = await fetch("/api/data");
    //     const data = await response.json();
    //     console.log("数据:", data);
    // }

    const [user, seUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("https://jsonplaceholder.typicode.com/users/1")
            .then(response => response.json())
            .then(data => {
                seUser(data);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
        <h1>{title}</h1>
        <p>{description}</p>
        {/* 事件绑定：Vue 的 @click 变成 onClick */}
        <button onClick={() => setCount(count + 1)}>
            点击了 {count} 次
        </button>
        <p>Count: {count}</p>
        
        {/* 双向绑定：Vue 的 v-model 变成 value + onChange */}
        <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="输入名字"
        />
        <p>你好，{name}</p>
        </div>
    );
} 