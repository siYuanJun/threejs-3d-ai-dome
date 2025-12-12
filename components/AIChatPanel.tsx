import React, { useState, useRef, useEffect } from 'react';
import { Send, Upload, X, Loader2, MessageCircle, Image as ImageIcon } from 'lucide-react';
import { chatWithGemini, analyzeImageWithGemini } from '../services/geminiService';
import { ChatMessage } from '../types';

const AIChatPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Hello! I am your creative assistant. Ask me about the particle shapes or upload an image to analyze.' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if ((!inputText.trim()) || isProcessing) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsProcessing(true);

    // Call Gemini
    const aiResponse = await chatWithGemini(userMsg.text);

    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: aiResponse
    }]);
    setIsProcessing(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    
    // Read file as Base64
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      
      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text: 'Analyze this image:',
        image: base64
      };
      setMessages(prev => [...prev, userMsg]);

      const aiResponse = await analyzeImageWithGemini(base64, "Describe the artistic elements, colors, and mood of this image.");

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: aiResponse
      }]);
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
    
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-full shadow-lg hover:bg-white/20 transition-all z-50 group"
      >
        <MessageCircle className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 md:w-96 h-[500px] bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
           <span className="text-white font-medium text-sm">Gemini Assistant</span>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
             <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
               msg.role === 'user' 
                 ? 'bg-blue-600/30 text-white border border-blue-500/30' 
                 : 'bg-white/10 text-gray-200 border border-white/5'
             }`}>
               {msg.image && (
                 <img src={msg.image} alt="Upload" className="w-full h-32 object-cover rounded-lg mb-2 border border-white/10" />
               )}
               <p>{msg.text}</p>
             </div>
          </div>
        ))}
        {isProcessing && (
           <div className="flex items-start">
             <div className="bg-white/10 p-3 rounded-2xl">
               <Loader2 className="w-4 h-4 text-white animate-spin" />
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/10 bg-black/40">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileUpload}
          />
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI..."
            className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder-white/30"
          />
          <button 
            onClick={handleSend}
            disabled={!inputText.trim() || isProcessing}
            className="p-2 text-blue-400 hover:text-blue-300 disabled:opacity-50 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChatPanel;