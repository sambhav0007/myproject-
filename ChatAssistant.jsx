import { useState } from 'react';
import { motion } from 'framer-motion';

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);

  const sendMessage = async (msg) => {
    setMessages((prev) => [...prev, { from: 'user', text: msg }]);

    try {
      const res = await fetch('http://localhost:5000/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: msg }),
      });

      const data = await res.json();
      setMessages((prev) => [...prev, { from: 'ai', text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { from: 'ai', text: 'Error reaching backend.' },
      ]);
    }
  };

  return (
    <div className="fixed bottom-6 right-6">
      {!open && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          onClick={() => setOpen(true)}
          className="p-4 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 shadow-xl text-white"
        >
          🤖
        </motion.button>
      )}
      {open && (
        <div className="w-80 h-96 flex flex-col bg-white bg-opacity-10 backdrop-blur-md p-4 rounded-xl shadow-xl">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-white">AI Assistant</h3>
            <button
              onClick={() => setOpen(false)}
              className="text-white hover:text-red-500"
            >
              ✖
            </button>
          </div>
          <div className="flex-1 overflow-y-auto mb-2 space-y-2">
            {messages.map((m, i) => (
              <div key={i} className={`my-1 ${m.from === 'user' ? 'text-right' : ''}`}>
                <span className="inline-block bg-white bg-opacity-20 text-white p-2 rounded-xl">
                  {m.text}
                </span>
              </div>
            ))}
          </div>
          <input
            className="bg-white bg-opacity-20 text-white p-2 rounded-xl outline-none placeholder-white"
            placeholder="Type here..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                sendMessage(e.target.value.trim());
                e.target.value = '';
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
