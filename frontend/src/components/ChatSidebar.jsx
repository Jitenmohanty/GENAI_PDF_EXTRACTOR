import { useState, useEffect } from 'react';
import { MessageSquare, Loader2, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { getUserSessions } from '../services/chatService';
import Card from './ui/Card';
import { clsx } from 'clsx';

const ChatSidebar = ({ currentSessionId, onSessionSelect }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      setLoading(true);
      try {
        const data = await getUserSessions('default_user');
        setSessions(data || []);
      } catch (err) {
        console.error('Failed to fetch sessions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  if (loading) {
    return (
      <Card>
        <Card.Body>
          <div className="flex flex-col items-center justify-center py-8 space-y-3">
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
            <p className="text-sm text-slate-400">Loading sessions...</p>
          </div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card>
      <Card.Header>
        <h2 className="text-lg font-bold text-white">Chat History</h2>
      </Card.Header>
      <Card.Body className="p-0">
        {sessions.length === 0 ? (
          <div className="text-center py-8 px-4">
            <MessageSquare className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No chat sessions yet</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-700/50">
            {sessions.map((session) => (
              <button
                key={session._id}
                onClick={() => onSessionSelect(session._id)}
                className={clsx(
                  'w-full text-left p-4 transition-colors duration-200',
                  currentSessionId === session._id
                    ? 'bg-purple-500/20 border-l-4 border-purple-500'
                    : 'hover:bg-slate-700/30'
                )}
              >
                <h3 className="text-white font-medium mb-1 truncate">
                  {session.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{format(new Date(session.updated_at), 'MMM dd, HH:mm')}</span>
                  <span>•</span>
                  <span>{session.message_count} messages</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default ChatSidebar;
