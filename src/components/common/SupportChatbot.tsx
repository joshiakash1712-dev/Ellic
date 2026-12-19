import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bot,
  MessageSquare,
  X,
  Send,
  RotateCcw,
  Sparkles,
  Phone,
  Mail,
  ExternalLink,
  Copy,
  Check,
  ChevronDown,
  LifeBuoy,
  MessageCircle,
  Minimize2,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { EllixConnectLogo } from '../branding/EllixConnectLogo';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

const STARTER_QUESTIONS = [
  'How to connect thermal printer?',
  'How does Customer Khata work?',
  'How to export GSTR tax reports?',
  'How to setup barcode scanner?',
  'Does billing work offline?',
  'How to set cashier 4-digit PINs?',
  'Talk to human agent'
];

export const SupportChatbot: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeStore } = useStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const initialWelcomeText = `Hello${
    currentUser?.displayName ? ` ${currentUser.displayName}` : ''
  }! I am **Ellic Assistant**, your retail & POS specialist.

How can I help you today? You can ask me about:
- **POS & Billing:** Barcode scanning, receipt printing (58mm/80mm), split payments.
- **Inventory & Batches:** Stock alerts, expiry tracking, wholesaler reorders.
- **Khata & Credit:** Customer ledgers, WhatsApp payment reminders with UPI links.
- **GST & Reports:** GSTR-1 & GSTR-3B filings, E-Way bills, daily Z-reports.
- **Hardware & Shift:** Thermal printer jams, cashier handover PINs.`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      text: initialWelcomeText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized, isLoading]);

  // Listen to global open-support-chat event from Header, Footer, Sidebar, etc.
  useEffect(() => {
    const handleOpenChat = (event: Event) => {
      const customEvent = event as CustomEvent<{ initialPrompt?: string; toggle?: boolean }>;
      if (customEvent.detail?.toggle) {
        setIsOpen(prev => !prev);
      } else {
        setIsOpen(true);
      }
      setIsMinimized(false);
      if (customEvent.detail?.initialPrompt) {
        handleSendMessage(customEvent.detail.initialPrompt);
      }
    };

    window.addEventListener('open-support-chat', handleOpenChat);
    return () => window.removeEventListener('open-support-chat', handleOpenChat);
  }, []);

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = (queryText || inputMessage).trim();
    if (!textToSend || isLoading) return;

    const userMessageId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMessageId,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) {
      setInputMessage('');
    }
    setIsLoading(true);

    try {
      // Build history payload for contextual assistance
      const historyPayload = messages.slice(-5).map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/support/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          context: {
            storeName: activeStore?.name || 'Primary Store',
            userName: currentUser?.displayName || currentUser?.email || 'Merchant'
          }
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data = await res.json();
      const botMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'I am ready to help you with Ellic. Could you clarify what you need assistance with?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.warn('Chat request failed, providing direct support escalation:', err);
      const fallbackMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: `### Reach Our Support Team
I am momentarily experiencing a connection glitch, but our team is here to help!

- **WhatsApp Helpline:** [+91 98765 43210](https://wa.me/919876543210) *(Fastest response)*
- **Toll-Free Phone:** +91 98765 43210
- **Email:** support@ellic.com`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `msg-welcome-${Date.now()}`,
        role: 'assistant',
        text: initialWelcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Safe markdown-like renderer. Text is rendered as React nodes (auto-escaped),
    // and links are restricted to http(s), mailto, fragment and root-relative URLs.
    const renderInlineMarkdown = (raw: string): React.ReactNode => {
      const nodes: React.ReactNode[] = [];
      const pattern = /(\*\*[\s\S]+?\*\*|`[^`]+`|\[([^\]]*)\]\(([^)\s]+)\))/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;
      let key = 0;

      while ((match = pattern.exec(raw)) !== null) {
        if (match.index > lastIndex) nodes.push(raw.slice(lastIndex, match.index));

        const token = match[0];
        if (token.startsWith('**')) {
          nodes.push(
            <strong key={key++} className="text-slate-950 dark:text-white font-semibold">
              {token.slice(2, -2)}
            </strong>
          );
        } else if (token.startsWith('`')) {
          nodes.push(
            <code key={key++} className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-blue-700 dark:text-sky-300 font-mono text-[11px]">
              {token.slice(1, -1)}
            </code>
          );
        } else {
          const text = match[2] || '';
          const url = match[3] || '';
          const safeUrl = /^(https?:\/\/|mailto:|#|\/)/i.test(url) ? url : null;
          if (safeUrl) {
            nodes.push(
              <a
                key={key++}
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-sky-400 underline font-semibold hover:text-blue-700 dark:hover:text-sky-300"
              >
                {text}
              </a>
            );
          } else {
            nodes.push(text);
          }
        }

        lastIndex = match.index + token.length;
      }

      if (lastIndex < raw.length) nodes.push(raw.slice(lastIndex));
      return nodes;
    };

    // Helper function to render markdown-like text safely
    const formatChatText = (text: string): React.ReactNode => {
      const lines = text.split('\n');
      return lines.map((line, idx) => {
        // Header check ###
        if (line.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-bold text-slate-900 dark:text-slate-100 text-sm mt-2 mb-1">
              {line.slice(4)}
            </h4>
          );
        }
        // Bullet items
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-1.5 ml-1 my-0.5 text-xs">
              <span className="text-blue-600 dark:text-sky-400 font-bold">•</span>
              <span>{renderInlineMarkdown(line.slice(2))}</span>
            </div>
          );
        }
        // Numbered items
        if (/^\d+\.\s/.test(line)) {
          return (
            <div key={idx} className="ml-1 my-0.5 text-xs">
              {renderInlineMarkdown(line)}
            </div>
          );
        }
        // Empty lines
        if (!line.trim()) {
          return <div key={idx} className="h-1.5" />;
        }
        // Standard line
        return (
          <p key={idx} className="text-xs leading-relaxed my-0.5">
            {renderInlineMarkdown(line)}
          </p>
        );
      });
    };

  return (
    <div
      id="customer-support-chatbot-container"
      className="fixed bottom-4 sm:bottom-6 right-3.5 sm:right-6 z-50 flex flex-col items-end pointer-events-none max-w-[calc(100vw-1.75rem)] box-border"
    >
      {/* Main Chatbot Window Drawer / Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="support-chatbot-window"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`w-[calc(100vw-1.75rem)] sm:w-[400px] max-w-md bg-white/98 dark:bg-slate-950/98 backdrop-blur-xl border border-slate-200 dark:border-slate-800/90 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto transition-all ${
              isMinimized
                ? 'h-auto'
                : 'h-[calc(100dvh-5.5rem)] max-h-[520px] sm:h-[540px] sm:max-h-[calc(100dvh-6.5rem)]'
            }`}
          >
            {/* Header */}
            <div className="p-3.5 sm:p-4 bg-slate-50/95 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-9 h-9 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-blue-500/30 dark:border-sky-500/40 flex items-center justify-center p-1 shadow-xs">
                    <EllixConnectLogo variant="symbol" size={26} alt="Ellic" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-sky-400 border-2 border-white dark:border-slate-900" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-950 dark:text-white text-sm">Ellic Support</h3>
                    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 dark:bg-sky-500/20 text-blue-700 dark:text-sky-400 border border-blue-200 dark:border-sky-500/30">
                      Help Assistant
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Retail &amp; POS Technical Assistant</p>
                </div>
              </div>

              {/* Header Actions */}
              <div className="flex items-center gap-1">
                <button
                  id="btn-chat-reset"
                  type="button"
                  onClick={handleResetChat}
                  className="min-w-[36px] min-h-[36px] p-1.5 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  title="Clear conversation"
                  aria-label="Clear conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  id="btn-chat-minimize"
                  type="button"
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="min-w-[36px] min-h-[36px] p-1.5 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  title={isMinimized ? 'Expand' : 'Minimize'}
                  aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
                >
                  {isMinimized ? <ChevronDown className="w-4 h-4 rotate-180" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button
                  id="btn-chat-close"
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="min-w-[36px] min-h-[36px] p-1.5 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  title="Close support chat"
                  aria-label="Close support chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Body (Hidden when minimized) */}
            {!isMinimized && (
              <>
                {/* Direct Human Hotline Strip */}
                <div className="px-3.5 py-2 bg-blue-50/80 dark:bg-blue-950/40 border-b border-blue-200/70 dark:border-sky-500/20 flex items-center justify-between text-[11px] text-blue-800 dark:text-sky-300">
                  <div className="flex items-center gap-1.5">
                    <LifeBuoy className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />
                    <span>Hardware Helpline:</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold">
                    <a
                      href="https://wa.me/919876543210"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline flex items-center gap-0.5 text-blue-700 dark:text-sky-300 hover:text-blue-900 dark:hover:text-sky-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <a
                      href="tel:+919876543210"
                      className="hover:underline flex items-center gap-0.5 text-blue-700 dark:text-sky-300 hover:text-blue-900 dark:hover:text-sky-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                  </div>
                </div>

                {/* Messages Scroll Area */}
                <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs bg-white dark:bg-transparent scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
                  {messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-start gap-2 max-w-[90%]">
                        {msg.role === 'assistant' && (
                          <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-blue-500/30 dark:border-sky-500/40 flex items-center justify-center shrink-0 mt-0.5 p-0.5 shadow-xs">
                            <EllixConnectLogo variant="symbol" size={18} alt="Ellic Assistant" />
                          </div>
                        )}

                        <div
                          className={`p-3 rounded-2xl relative group ${
                            msg.role === 'user'
                              ? 'bg-blue-600 text-white rounded-tr-xs shadow-sm shadow-blue-600/20'
                              : 'bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/90 text-slate-700 dark:text-slate-300 rounded-tl-xs shadow-xs'
                          }`}
                        >
                          {msg.role === 'assistant' ? (
                            formatChatText(msg.text)
                          ) : (
                            <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          )}

                          {/* Message Footer / Copy */}
                          <div
                            className={`flex items-center justify-between gap-3 mt-1.5 pt-1 border-t text-[10px] ${
                              msg.role === 'user'
                                ? 'border-white/20 text-blue-100'
                                : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <span className="tabular-nums">{msg.timestamp}</span>
                            {msg.role === 'assistant' && (
                              <button
                                type="button"
                                onClick={() => handleCopyText(msg.text, msg.id)}
                                className="opacity-80 hover:opacity-100 flex items-center gap-1 transition-opacity text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200 cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                title="Copy answer"
                              >
                                {copiedMessageId === msg.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-blue-600 dark:text-sky-400" />
                                    <span className="text-blue-600 dark:text-sky-400">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Loading Typing Indicator */}
                  {isLoading && (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-blue-500/30 dark:border-sky-500/40 flex items-center justify-center shrink-0 p-0.5 shadow-xs">
                        <EllixConnectLogo variant="symbol" size={18} alt="Thinking" />
                      </div>
                      <div className="p-3 rounded-2xl rounded-tl-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 animate-spin shrink-0" />
                        <span className="text-[11px]">Consulting knowledge base...</span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Topic Suggestion Chips */}
                <div className="p-2.5 bg-slate-50/90 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800/60 overflow-x-auto scrollbar-none flex items-center gap-1.5 shrink-0">
                  {STARTER_QUESTIONS.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(q)}
                      disabled={isLoading}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-600/30 text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-300 border border-slate-200 dark:border-slate-700/60 text-[11px] font-medium whitespace-nowrap transition-all active:scale-95 disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="p-3 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800/80 flex items-center gap-2 shrink-0"
                >
                  <label htmlFor="support-chat-input" className="sr-only">
                    Ask a support question
                  </label>
                  <input
                    ref={inputRef}
                    id="support-chat-input"
                    type="text"
                    value={inputMessage}
                    onChange={e => setInputMessage(e.target.value)}
                    placeholder="Ask about POS, billing, thermal printer, GST..."
                    disabled={isLoading}
                    className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-slate-950 dark:text-white text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 dark:focus:border-sky-500 focus:ring-2 focus:ring-blue-500/20 transition-colors disabled:opacity-50"
                  />
                  <button
                    id="btn-send-support-message"
                    type="submit"
                    disabled={!inputMessage.trim() || isLoading}
                    className="min-w-[42px] min-h-[42px] p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 disabled:hover:bg-blue-600 transition-all active:scale-95 flex items-center justify-center shrink-0 shadow-sm cursor-pointer disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    title="Send message"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
