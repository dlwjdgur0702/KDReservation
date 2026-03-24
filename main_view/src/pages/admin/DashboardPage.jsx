import { useState, useRef } from "react"
import SockJS from "sockjs-client"
import Stomp from "stompjs"

const DashboardPage = () => {
    const [connected, setConnected] = useState(false)
    const [messages, setMessages] = useState([])
    const [inputMessage, setInputMessage] = useState("")
    const clientRef = useRef(null)

    const connectWebSocket = () => {
        const socket = new SockJS('http://localhost:8080/ws');
        const client = Stomp.over(socket);

        client.connect({}, () => {
            console.log("WebSocket 연결 성공")
            setConnected(true)
            clientRef.current = client

            client.subscribe('/topic/messages', (msg) => {
                const received = JSON.parse(msg.body)
                console.log("받은 메시지:", received)
                setMessages(prev => [...prev, { sender: 'received', content: received.content }])
            });

            setMessages(prev => [...prev, { sender: 'system', content: 'WebSocket 연결됨' }])
        }, (error) => {
            console.error("WebSocket 연결 실패:", error)
            setMessages(prev => [...prev, { sender: 'error', content: '연결 실패: ' + error }])
        });
    }

    const disconnectWebSocket = () => {
        if (clientRef.current) {
            clientRef.current.disconnect(() => {
                console.log("WebSocket 연결 해제")
                setConnected(false)
                setMessages(prev => [...prev, { sender: 'system', content: 'WebSocket 연결 해제됨' }])
                clientRef.current = null
            })
        }
    }

    const sendMessage = () => {
        if (clientRef.current && connected && inputMessage.trim()) {
            clientRef.current.send('/app/chat', {}, JSON.stringify({ sender: 'user', content: inputMessage }))
            setMessages(prev => [...prev, { sender: 'sent', content: inputMessage }])
            setInputMessage("")
        }
    }

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">WebSocket 테스트</h1>

            {/* 연결 컨트롤 */}
            <div className="mb-4 flex gap-2">
                {!connected ? (
                    <button
                        onClick={connectWebSocket}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        연결하기
                    </button>
                ) : (
                    <button
                        onClick={disconnectWebSocket}
                        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                        연결해제
                    </button>
                )}
                <span className={`px-3 py-2 rounded ${connected ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    상태: {connected ? '연결됨' : '연결안됨'}
                </span>
            </div>

            {/* 메시지 입력 */}
            <div className="mb-4 flex gap-2">
                <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="메시지를 입력하세요..."
                    disabled={!connected}
                    className="flex-1 px-3 py-2 border rounded disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
                <button
                    onClick={sendMessage}
                    disabled={!connected}
                    className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                    전송
                </button>
            </div>

            {/* 메시지 로그 */}
            <div className="border rounded p-4 h-64 overflow-y-auto bg-gray-50">
                <h2 className="font-semibold mb-2">메시지 로그</h2>
                {messages.length === 0 ? (
                    <p className="text-gray-500">메시지가 없습니다</p>
                ) : (
                    <div className="space-y-1">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`text-sm ${
                                msg.sender === 'sent' ? 'text-blue-600 text-right' :
                                msg.sender === 'received' ? 'text-green-600' :
                                msg.sender === 'error' ? 'text-red-600' :
                                'text-gray-500'
                            }`}>
                                <span className="font-medium">[{msg.sender}]</span> {msg.content}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default DashboardPage