import { useState } from 'react';
import ChatInterface from '../components/ChatInterface';
import ChatSidebar from '../components/ChatSidebar';

const Chat = () => {
  const [currentSessionId, setCurrentSessionId] = useState(null);

  const handleSessionSelect = (sessionId) => {
    setCurrentSessionId(sessionId);
  };

  const handleSessionCreated = (sessionId) => {
    setCurrentSessionId(sessionId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">AI Chat</h1>
        <p className="text-slate-400">Ask questions about your documents</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6 h-[calc(100vh-16rem)]">
        {/* Sidebar - Hidden on mobile, shown on large screens */}
        <div className="hidden lg:block lg:col-span-1 overflow-y-auto">
          <ChatSidebar 
            currentSessionId={currentSessionId}
            onSessionSelect={handleSessionSelect}
          />
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-3 h-full">
          <ChatInterface 
            sessionId={currentSessionId}
            onSessionCreated={handleSessionCreated}
          />
        </div>
      </div>
    </div>
  );
};

export default Chat;
