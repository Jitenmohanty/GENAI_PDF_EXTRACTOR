import { useState, useEffect, useRef } from 'react';
import { Send, Loader2, FileText, Sparkles, Brain, Clock, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import { sendChatQuery } from '../services/chatService';
import { getDocuments } from '../services/documentService';
import Badge from './ui/Badge';
import { clsx } from 'clsx';
import { X } from 'lucide-react';

const ChatInterface = ({ sessionId, onSessionCreated }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [llmPreference, setLlmPreference] = useState('auto');
  const [currentSessionId, setCurrentSessionId] = useState(sessionId);
  const [documents, setDocuments] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [isDocSelectorOpen, setIsDocSelectorOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const data = await getDocuments();
        setDocuments(data.documents || []);
      } catch (err) {
        console.error('Failed to fetch documents for selection', err);
      }
    };
    fetchDocs();
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: inputMessage,
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await sendChatQuery({
        question: inputMessage,
        userId: 'default_user',
        llm: llmPreference,
        sessionId: currentSessionId,
        documentIds: selectedDocIds.length > 0 ? selectedDocIds : null,
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        llm_used: response.llm_used,
        created_at: response.created_at,
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (!currentSessionId && response.session_id) {
        setCurrentSessionId(response.session_id);
        if (onSessionCreated) {
          onSessionCreated(response.session_id);
        }
      }
    } catch (err) {
      let friendlyMessage = `System Analysis Interrupted: ${err.message}`;

      // Handle specific API errors gracefully
      if (err.message?.includes('429') || err.message?.includes('quota')) {
        friendlyMessage = "⚠️ AI Engine Quota Exceeded. You've reached the usage limit for the selected model. Please try switching to a different engine (like Gemini) or check your API billing details.";
      } else if (err.message?.includes('404')) {
        friendlyMessage = "⚠️ Neural Engine Configuration Error. The selected AI model could not be found. Please notify the administrator or try a different engine.";
      } else if (err.message?.includes('timeout') || err.message?.includes('Network Error')) {
        friendlyMessage = "⚠️ Connectivity Disruption. The neural link timed out. Please check your internet connection and try again.";
      }

      const errorMessage = {
        role: 'assistant',
        content: friendlyMessage,
        created_at: new Date().toISOString(),
        isError: true,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* AI Controls */}
      <div className="bg-slate-900 ring-1 ring-white/5 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-500/10 rounded-lg">
            <Brain className="w-5 h-5 text-brand-400" />
          </div>
          <span className="text-sm font-black uppercase tracking-widest text-white">Neural Processor</span>
        </div>
        <div className="flex gap-1.5 p-1 bg-slate-800/80 rounded-xl border border-white/5">
          {['auto', 'gemini', 'openai'].map((llm) => (
            <button
              key={llm}
              onClick={() => setLlmPreference(llm)}
              className={clsx(
                'px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-300',
                llmPreference === llm
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              {llm}
            </button>
          ))}
        </div>
      </div>

      {/* Document Selector */}
      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500">
            <FileText className="w-4 h-4" />
            <span>Search Sources:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedDocIds([])}
              className={clsx(
                'px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all',
                selectedDocIds.length === 0
                  ? 'bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/30'
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              All Files
            </button>
            {documents.slice(0, 3).map(doc => (
              <button
                key={doc._id}
                onClick={() => {
                  setSelectedDocIds(prev => 
                    prev.includes(doc._id) 
                      ? prev.filter(id => id !== doc._id)
                      : [...prev, doc._id]
                  )
                }}
                className={clsx(
                  'px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all max-w-[120px] truncate',
                  selectedDocIds.includes(doc._id)
                    ? 'bg-brand-500/20 text-brand-400 ring-1 ring-brand-500/30'
                    : 'bg-slate-800/50 text-slate-500 hover:text-slate-300'
                )}
              >
                {doc.filename}
              </button>
            ))}
            {documents.length > 3 && (
              <button 
                onClick={() => setIsDocSelectorOpen(!isDocSelectorOpen)}
                className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-300 flex items-center gap-1"
              >
                {isDocSelectorOpen ? 'Less' : `+${documents.length - 3} More`}
              </button>
            )}
          </div>
        </div>
        
        {isDocSelectorOpen && (
          <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {documents.slice(3).map(doc => (
              <button
                key={doc._id}
                onClick={() => {
                  setSelectedDocIds(prev => 
                    prev.includes(doc._id) 
                      ? prev.filter(id => id !== doc._id)
                      : [...prev, doc._id]
                  )
                }}
                className={clsx(
                  'px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-left truncate',
                  selectedDocIds.includes(doc._id)
                    ? 'bg-brand-500/20 text-brand-400 ring-1 ring-brand-500/30'
                    : 'bg-slate-800/50 text-slate-500 hover:text-slate-300'
                )}
              >
                {doc.filename}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 min-h-0 relative group">
        <div className="absolute -inset-1 bg-gradient-to-b from-brand-600/10 to-indigo-600/10 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
        <div className="relative h-full bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-[2rem] flex flex-col overflow-hidden">
          
          <div className="flex-1 overflow-y-auto p-6 scrollbar-hide space-y-8">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <div className="relative">
                   <div className="absolute inset-0 bg-brand-500 blur-3xl opacity-20 animate-pulse"></div>
                   <div className="relative bg-slate-800 p-6 rounded-3xl border border-white/5 animate-float">
                      <Sparkles className="w-10 h-10 text-brand-400" />
                   </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tighter uppercase">Ready for Analysis</h3>
                  <p className="text-slate-500 font-medium max-w-sm mx-auto">
                    Input your inquiry. I will parse through your indexed documents and synthesize a response with precise citations.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={clsx('flex flex-col', message.role === 'user' ? 'items-end' : 'items-start')}
                  >
                    <div
                      className={clsx(
                        'max-w-[85%] rounded-[2rem] px-6 py-4 shadow-xl relative group transition-all duration-300',
                        message.role === 'user'
                          ? 'bg-gradient-to-br from-brand-600 to-indigo-600 text-white rounded-tr-none'
                          : message.isError
                          ? 'bg-red-500/10 border border-red-500/20 text-red-100 rounded-tl-none'
                          : 'bg-slate-800/80 border border-white/5 text-slate-100 rounded-tl-none'
                      )}
                    >
                      <p className="text-lg leading-relaxed font-medium whitespace-pre-wrap">{message.content}</p>
                      
                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-brand-400" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Verified Evidence</span>
                          </div>
                          <div className="grid gap-3">
                            {message.sources.map((source, idx) => (
                              <div
                                key={idx}
                                className="bg-slate-950/40 p-3 rounded-2xl border border-white/5 flex flex-col gap-2"
                              >
                                <div className="flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-2 overflow-hidden">
                                     <FileText className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                                     <span className="text-xs font-bold text-slate-300 truncate">{source.filename}</span>
                                  </div>
                                  <Badge variant="purple">{(source.relevance_score * 100).toFixed(0)}% ACC</Badge>
                                </div>
                                <p className="text-[11px] font-medium text-slate-500 italic leading-relaxed line-clamp-2">
                                  "{source.content_preview}"
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className={clsx('mt-3 flex items-center gap-4 text-[9px] font-black uppercase tracking-widest', message.role === 'user' ? 'text-white/60' : 'text-slate-500')}>
                        <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {format(new Date(message.created_at), 'HH:mm')}</span>
                        {message.llm_used && <span>• {message.llm_used} engine</span>}
                      </div>
                    </div>
                  </div>
                ))}
                
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-800/80 border border-white/5 rounded-[1.5rem] rounded-tl-none px-6 py-4 flex items-center space-x-4">
                      <div className="relative">
                         <div className="absolute inset-0 bg-brand-500/20 blur-lg animate-pulse"></div>
                         <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
                      </div>
                      <span className="text-xs font-black uppercase tracking-widest text-slate-400">Processing Neural Pathways...</span>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} className="h-4" />
              </>
            )}
          </div>

          {/* Input Box */}
          <div className="p-6 border-t border-white/5 bg-slate-900/40">
            <form onSubmit={handleSendMessage} className="relative group/input">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-600/20 to-indigo-600/20 rounded-2xl blur opacity-0 group-focus-within/input:opacity-100 transition duration-500"></div>
              <div className="relative flex items-center gap-2 bg-slate-800/80 border border-white/5 rounded-2xl p-2 pl-6 focus-within:border-brand-500/50 transition-all duration-300">
                <input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Inquire knowledge base..."
                  disabled={loading}
                  className="bg-transparent border-none focus:ring-0 text-white placeholder-slate-600 w-full py-2 outline-none text-lg font-medium"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim() || loading}
                  className={clsx(
                    'p-3 rounded-xl transition-all duration-500 flex items-center justify-center',
                    inputMessage.trim() && !loading
                      ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  )}
                >
                  <Send className="w-5 h-5 translate-x-0.5 -translate-y-0.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
