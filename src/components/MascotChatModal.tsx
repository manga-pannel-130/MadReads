import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Sparkles, Coffee, BookOpen, Flame, Zap } from 'lucide-react';
import {
  mascotHearth,
  mascotCyber,
  mascotAstro,
  mascotPhantom,
  mascotSprout,
  mascotBotanist,
} from '../assets/images';
import { ThemeId } from '../types';

interface MascotChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  streakDays: number;
  currentBookTitle?: string;
  themeId?: ThemeId;
}

interface ChatMessage {
  id: string;
  sender: 'madworm' | 'user';
  text: string;
  timestamp: string;
}

export const MascotChatModal: React.FC<MascotChatModalProps> = ({
  isOpen,
  onClose,
  streakDays,
  currentBookTitle = 'your current book',
  themeId = 'scifi',
}) => {
  let mascotImg = mascotCyber;
  let mascotName = 'Cyber MadWorm';
  let mascotSubtitle = 'HUD Visor & Data Cloak';

  if (themeId === 'cozy') {
    mascotImg = mascotHearth;
    mascotName = 'Hearth MadWorm';
    mascotSubtitle = 'Cozy Beanie & Steaming Mug';
  } else if (themeId === 'space') {
    mascotImg = mascotAstro;
    mascotName = 'Astro MadWorm';
    mascotSubtitle = 'Zero-G Celestial Helmet';
  } else if (themeId === 'horror') {
    mascotImg = mascotPhantom;
    mascotName = 'Phantom MadWorm';
    mascotSubtitle = 'Gothic Trenchcoat & Crimson Lantern';
  } else if (themeId === 'cute') {
    mascotImg = mascotSprout;
    mascotName = 'Sprout MadWorm';
    mascotSubtitle = 'Leaf Bud & Beats Headset';
  } else if (themeId === 'flower') {
    mascotImg = mascotBotanist;
    mascotName = 'Botanist MadWorm';
    mascotSubtitle = 'Flower Crown & Loupe Lens';
  }

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'madworm',
      text: `Yo! ${mascotName} here. Ready to conquer some pages today? How is your reading of "${currentBookTitle}" going?`,
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/mascot-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: query,
          streakDays,
          currentBookTitle,
          mascotName,
        }),
      });

      const data = await res.json();
      const madwormReply: ChatMessage = {
        id: `m-${Date.now()}`,
        sender: 'madworm',
        text: data.response || `Keep going! Every page logged builds real reading mastery.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, madwormReply]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: `p-${Date.now()}`,
          sender: 'madworm',
          text: 'Put on your headphones, set a 20-minute timer, and dive in. You got this!',
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickPrompts = [
    'How do I maintain deep focus while reading?',
    'Give me a punchy reading quote for motivation.',
    'How to tackle dense 600+ page books?',
    'Suggest a nighttime reading ritual without screens.',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="bg-stone-900 border border-stone-800 w-full sm:max-w-md h-[85vh] sm:h-[600px] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden text-stone-100"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-stone-850 border-b border-stone-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl overflow-hidden border border-cyan-500/50 bg-stone-800 shrink-0 shadow-xs">
              <img
                src={mascotImg}
                alt={mascotName}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h3 className="font-serif font-bold text-white text-base leading-tight">{mascotName}</h3>
              <p className="text-[11px] text-cyan-400 flex items-center gap-1 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                <span>{mascotSubtitle} · {streakDays}d streak</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start items-start gap-2.5'}`}
            >
              {m.sender === 'madworm' && (
                <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-cyan-500/50 mt-1">
                  <img src={mascotImg} alt={mascotName} className="w-full h-full object-cover" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-cyan-600 text-white rounded-br-xs'
                    : 'bg-stone-800 border border-stone-700 text-stone-200 shadow-xs rounded-tl-xs'
                }`}
              >
                <p>{m.text}</p>
                <span
                  className={`block text-[9px] mt-1 text-right ${
                    m.sender === 'user' ? 'text-cyan-200' : 'text-stone-500'
                  }`}
                >
                  {m.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-stone-400 text-xs pl-9">
              <span className="animate-pulse">{mascotName} is cooking up some reading wisdom...</span>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2 bg-stone-850 border-t border-stone-800 overflow-x-auto no-scrollbar flex items-center gap-1.5 shrink-0">
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="px-2.5 py-1 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-[11px] text-stone-300 whitespace-nowrap transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <div className="p-3 bg-stone-850 border-t border-stone-800 flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={`Ask ${mascotName.split(' ')[0]} for advice or focus tips...`}
            className="flex-1 bg-stone-800 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isTyping}
            className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-40 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
