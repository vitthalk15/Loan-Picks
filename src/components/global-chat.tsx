"use client"

import { useState, useMemo, useRef, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatMessage } from '@/types';
import { Send, Loader2, MessageSquareText, Bot, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function GlobalChat() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const suggestions = useMemo(() => {
        if (messages.length === 0) return [];
        
        const lastAssistantMessage = messages.filter(m => m.role === 'assistant').pop();
        if (!lastAssistantMessage) return [];
        
        const aiResponse = lastAssistantMessage.content.toLowerCase();
        const allUserMessages = messages.filter(m => m.role === 'user').map(m => m.content.toLowerCase());
        
        const allQuestions = [
            "What are the best personal loans available?",
            "How do I check my credit score?",
            "What documents are needed for a loan?",
            "What is the difference between APR and interest rate?",
            "How can I improve my loan eligibility?",
            "What is the minimum income required for loans?",
            "Can I get a loan with a low credit score?",
            "What are prepayment charges?",
            "How long does loan approval take?",
            "What factors affect loan interest rates?",
            "Can I negotiate loan terms?",
            "What is the maximum loan amount I can get?",
        ];

        const availableQuestions = allQuestions.filter(q => 
            !allUserMessages.some(userMsg => userMsg.includes(q.toLowerCase().replace(/[?]/g, '').substring(0, 20)))
        );

        let relatedSuggestions: string[] = [];
        
        if (aiResponse.includes('rate') || aiResponse.includes('apr') || aiResponse.includes('interest')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('eligibility') || q.includes('credit score') || q.includes('documents')) &&
                !q.includes('rate') && !q.includes('apr')
            );
        } else if (aiResponse.includes('document') || aiResponse.includes('doc')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('eligibility') || q.includes('income') || q.includes('approval')) &&
                !q.includes('document')
            );
        } else if (aiResponse.includes('credit') || aiResponse.includes('score') || aiResponse.includes('cibil')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('eligibility') || q.includes('income') || q.includes('loan amount')) &&
                !q.includes('credit')
            );
        } else if (aiResponse.includes('loan') || aiResponse.includes('product')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('rate') || q.includes('documents') || q.includes('eligibility')) &&
                !q.includes('loan') && !q.includes('product')
            );
        } else if (aiResponse.includes('eligibility') || aiResponse.includes('qualify')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('rate') || q.includes('documents') || q.includes('approval')) &&
                !q.includes('eligibility')
            );
        } else {
            relatedSuggestions = availableQuestions;
        }

        const uniqueSuggestions = Array.from(new Set(relatedSuggestions));
        
        if (uniqueSuggestions.length < 2) {
            const remaining = availableQuestions.filter(q => !uniqueSuggestions.includes(q));
            uniqueSuggestions.push(...remaining);
        }

        const shuffled = [...uniqueSuggestions];
        const seed = messages.length;
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = (seed + i) % (i + 1);
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled.slice(0, 2);
    }, [messages]);

    const showSuggestions = !loading && messages.length > 0 && messages[messages.length - 1]?.role === 'assistant';

    useEffect(() => {
        if (!isOpen || !scrollAreaRef.current) return;
        
        const scrollToBottom = () => {
            const container = scrollAreaRef.current;
            if (container) {
                const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
                
                if (isNearBottom || messages.length <= 2) {
                    container.scrollTop = container.scrollHeight;
                }
            } else if (messagesEndRef.current) {
                messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }
        };
        
        const timeout1 = setTimeout(scrollToBottom, 50);
        const timeout2 = setTimeout(scrollToBottom, 200);
        const timeout3 = setTimeout(scrollToBottom, 500);
        
        return () => {
            clearTimeout(timeout1);
            clearTimeout(timeout2);
            clearTimeout(timeout3);
        };
    }, [messages, loading, isOpen]);

    useEffect(() => {
        if (isOpen && scrollAreaRef.current) {
            const scrollToBottom = () => {
                if (scrollAreaRef.current) {
                    scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
                }
            };
            setTimeout(scrollToBottom, 100);
            setTimeout(scrollToBottom, 300);
        }
    }, [isOpen]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const newMsg: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, newMsg]);
        setInput('');
        setLoading(true);

        setTimeout(() => {
            const responses = [
                "I can help you find the best loan for your needs.",
                "Check out our 'All Products' page to compare rates.",
                "Your credit score looks good for most personal loans.",
                "I'm here to assist you with any questions about our dashboard."
            ];
            const randomResponse = responses[messages.length % responses.length];

            setMessages(prev => [...prev, { role: 'assistant', content: randomResponse }]);
            setLoading(false);
        }, 1000);
    };

    return (
        <>
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                {!isOpen && (
                    <SheetTrigger asChild>
                        <Button
                            size="lg"
                            className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl z-[9999] border-2 border-primary/30 bg-primary hover:bg-primary/90 hover:border-primary transition-all hover:scale-110 shadow-md hover:shadow-lg group"
                            style={{ position: 'fixed', bottom: '24px', right: '24px' }}
                            title="Ask Chatbot"
                        >
                            <MessageSquareText className="h-7 w-7" />
                        <span className="sr-only">Open Chat</span>
                        <span className="absolute -top-11 right-0 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs font-medium px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-xl z-[10000] border border-gray-700 dark:border-gray-300">
                                Ask Chatbot
                                <span className="absolute bottom-0 right-3 w-2 h-2 bg-gray-900 dark:bg-gray-100 rotate-45 -mb-1 border-r border-b border-gray-700 dark:border-gray-300"></span>
                            </span>
                        </Button>
                    </SheetTrigger>
                )}
            <SheetContent side="right" className="flex flex-col h-full w-full sm:max-w-md p-0 gap-0 border-l-2 border-primary/20 shadow-2xl sm:rounded-l-2xl overflow-hidden" style={{ backgroundColor: 'hsl(var(--background))', opacity: 1 }}>
                <SheetHeader className="px-6 py-5 border-b-2" style={{ background: 'linear-gradient(to right, hsl(var(--primary) / 0.2), hsl(262 83% 58% / 0.15), hsl(330 81% 60% / 0.1))', opacity: 1 }}>
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg" style={{ background: 'hsl(var(--primary) / 0.2)', opacity: 1 }}>
                            <Bot className="h-6 w-6" style={{ color: 'hsl(var(--primary))', opacity: 1 }} />
                        </div>
                        <div className="text-left">
                            <SheetTitle className="text-lg" style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>Loan Assistant</SheetTitle>
                            <SheetDescription style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>Always here to help.</SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: 'hsl(var(--background))', opacity: 1 }} ref={scrollAreaRef}>
                    <div className="space-y-4 pb-4" style={{ opacity: 1 }}>
                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center text-center mt-20 space-y-4" style={{ opacity: 1 }}>
                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(to bottom right, hsl(var(--primary) / 0.2), hsl(262 83% 58% / 0.15))', opacity: 1 }}>
                                    <Bot className="h-8 w-8" style={{ color: 'hsl(var(--primary))', opacity: 1 }} />
                                </div>
                                <div className="space-y-2" style={{ opacity: 1 }}>
                                    <p className="text-base font-semibold" style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>Hi! I&apos;m your global assistant.</p>
                                    <p className="text-sm max-w-[200px]" style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>Ask me about loans, rates, or how to use this dashboard.</p>
                                </div>
                            </div>
                        )}

                        {messages.map((msg, i) => (
                            <div key={i}>
                                <div className={`flex gap-3 ${msg.role === 'user' ? 'place-self-end flex-row-reverse' : ''}`}>
                                    <Avatar className={`h-9 w-9 border-2 ${msg.role === 'user' ? 'border-primary/30 bg-primary/10' : 'border-primary/20 bg-gradient-to-br from-primary/10 to-purple-500/10'}`}>
                                        <AvatarFallback className={msg.role === 'user' ? 'text-primary font-bold' : 'text-primary font-semibold'}>
                                            {msg.role === 'user' ? 'U' : 'AI'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div 
                                        className={`rounded-2xl px-4 py-3 text-sm max-w-[80%] shadow-md ${msg.role === 'user'
                                            ? 'rounded-br-sm'
                                            : 'border border-border/50 rounded-bl-sm'
                                        }`} 
                                        style={{ 
                                            opacity: 1,
                                            background: msg.role === 'user' 
                                                ? 'linear-gradient(to right, hsl(var(--primary)), hsl(262 83% 58%))'
                                                : 'hsl(var(--muted))'
                                        }}
                                    >
                                        <p 
                                            className="font-medium leading-relaxed" 
                                            style={{ 
                                                opacity: 1,
                                                color: msg.role === 'user' ? 'white' : 'hsl(var(--foreground))'
                                            }}
                                        >
                                            {msg.content}
                                        </p>
                                    </div>
                                </div>
                                {showSuggestions && i === messages.length - 1 && msg.role === 'assistant' && (
                                    <div className="mt-4 space-y-2 max-w-[85%] ml-12">
                                        {suggestions.slice(0, 2).map((suggestion, idx) => (
                                            <Button
                                                key={idx}
                                                variant="outline"
                                                size="sm"
                                                className="w-full text-left justify-start h-auto py-2.5 px-4 text-xs border-2 hover:border-primary hover:bg-primary/10 transition-all"
                                                onClick={() => {
                                                    setInput(suggestion);
                                                }}
                                                style={{ opacity: 1 }}
                                            >
                                                {suggestion}
                                            </Button>
                                        ))}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full text-left justify-start h-auto py-2.5 px-4 text-xs border-2 border-red-500/30 hover:border-red-500 hover:bg-red-500/10 transition-all text-red-600 dark:text-red-400"
                                            onClick={() => setIsOpen(false)}
                                            style={{ opacity: 1 }}
                                        >
                                            <X className="h-3 w-3 mr-2 inline" />
                                            Exit Chat
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}

                        {loading && (
                            <div className="flex gap-3">
                                <Avatar className="h-9 w-9 border-2 border-primary/20">
                                    <AvatarFallback className="text-primary font-semibold">AI</AvatarFallback>
                                </Avatar>
                                <div className="bg-muted border border-border/50 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center" style={{ opacity: 1 }}>
                                    <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'hsl(var(--foreground))', opacity: 1 }} />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                <div className="p-4 border-t-2 mt-auto" style={{ backgroundColor: 'hsl(var(--background))', opacity: 1 }}>
                    <form
                        className="flex gap-2"
                        onSubmit={(e) => { 
                            e.preventDefault();
                            e.stopPropagation();
                            const trimmedInput = input.trim();
                            if (trimmedInput && !loading) {
                                handleSend(); 
                            }
                        }}
                    >
                        <Input
                            type="text"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 h-11 border-2 focus:border-primary transition-colors rounded-full px-4"
                            style={{ opacity: 1, backgroundColor: 'hsl(var(--background))' }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && e.shiftKey) {
                                }
                            }}
                        />
                        <Button 
                            type="submit" 
                            size="icon" 
                            className="h-11 w-11 rounded-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg hover:shadow-xl transition-all" 
                            disabled={loading || !input.trim()}
                        >
                            <Send className="h-4 w-4" />
                        </Button>
                    </form>
                </div>
            </SheetContent>
        </Sheet>
        </>
    );
}
