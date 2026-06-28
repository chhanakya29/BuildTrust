import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, Phone, Video, MoreVertical, CheckCheck, Image, Paperclip, Smile, Plus } from 'lucide-react';
import { MOCK_WORKERS } from '../constants/mockData';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

interface ChatScreenProps {
  workerId: string;
  onBack: () => void;
}

export default function ChatScreen({ workerId, onBack }: ChatScreenProps) {
  const workerList = React.useMemo(() => {
    const saved = localStorage.getItem('bt_admin_workers');
    return saved ? JSON.parse(saved) : MOCK_WORKERS;
  }, []);
  const worker = workerList.find((w: any) => w.id === workerId) || workerList[0];
  const [message, setMessage] = React.useState('');
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: '1',
      text: `Hello! I'm interested in your ${worker.role} services.`,
      sender: 'me',
      timestamp: '10:30 AM',
      status: 'read'
    },
    {
      id: '2',
      text: "Hello! Yes, I'm available. What kind of work do you have in mind?",
      sender: 'other',
      timestamp: '10:32 AM',
      status: 'read'
    },
    {
      id: '3',
      text: "I need some brick work done for my garden wall.",
      sender: 'me',
      timestamp: '10:35 AM',
      status: 'read'
    }
  ]);

  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: message,
      sender: 'me',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent'
    };

    setMessages([...messages, newMessage]);
    setMessage('');

    // Simulate response
    setTimeout(() => {
      const response: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sure, I can help with that. Could you share some photos of the area?",
        sender: 'other',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'read'
      };
      setMessages(prev => [...prev, response]);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 md:py-6">
      <div className="flex-1 max-w-4xl mx-auto w-full bg-white md:rounded-[2rem] md:shadow-md border border-transparent md:border-slate-100 overflow-hidden flex flex-col h-full relative">
        {/* Header */}
        <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="md:hidden p-2 -ml-2 rounded-full hover:bg-slate-50 transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-900" />
          </button>
          <div className="flex items-center gap-3">
            <div className="relative">
              <img 
                src={worker.photo} 
                alt={worker.name} 
                className="w-10 h-10 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">{worker.name}</h4>
              <p className="text-[10px] text-green-600 font-bold">Online</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="p-2 text-slate-400 hover:text-primary transition-colors">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 text-slate-400 hover:text-primary transition-colors">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2 text-slate-400 hover:text-primary transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-4 no-scrollbar"
      >
        <div className="flex justify-center mb-4">
          <span className="bg-slate-200/50 text-slate-500 text-[10px] font-bold px-3 py-1 rounded-full">TODAY</span>
        </div>

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={cn(
                "flex flex-col max-w-[80%]",
                msg.sender === 'me' ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div className={cn(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                msg.sender === 'me' 
                  ? "bg-primary text-white rounded-tr-none" 
                  : "bg-white text-slate-700 rounded-tl-none border border-slate-100"
              )}>
                {msg.text}
              </div>
              <div className="flex items-center gap-1 mt-1 px-1">
                <span className="text-[9px] text-slate-400 font-medium">{msg.timestamp}</span>
                {msg.sender === 'me' && (
                  <CheckCheck className={cn(
                    "w-3 h-3",
                    msg.status === 'read' ? "text-blue-500" : "text-slate-300"
                  )} />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-100 p-4 pb-8 md:pb-4">
        <form onSubmit={handleSend} className="flex items-center gap-3">
          <div className="flex gap-1">
            <button type="button" className="p-2 text-slate-400 hover:text-primary transition-colors">
              <Plus className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex-1 relative">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pl-4 pr-10 outline-none focus:border-primary focus:bg-white transition-all text-sm"
            />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Smile className="w-5 h-5" />
            </button>
          </div>

          <button 
            type="submit"
            disabled={!message.trim()}
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center transition-all active:scale-90",
              message.trim() ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-slate-100 text-slate-300"
            )}
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}
