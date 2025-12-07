
"use client"

import { useState, useMemo, useRef, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Product, ChatMessage } from '@/types';
import { Send, Loader2, MessageSquare, Bot, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function ChatSheet({ product }: { product: Product }) {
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
            `What is the interest rate for ${product.name}?`,
            `What documents do I need for ${product.name}?`,
            `What is the minimum income required for ${product.name}?`,
            `Can I prepay ${product.name} early?`,
            `What is the processing fee for ${product.name}?`,
            `How long does it take to disburse ${product.name}?`,
            `What is the maximum loan amount for ${product.name}?`,
            `What is the tenure range for ${product.name}?`,
            `What is the minimum credit score for ${product.name}?`,
            `What are the eligibility criteria for ${product.name}?`,
            `Are there any hidden charges for ${product.name}?`,
            `What is the loan-to-value ratio for ${product.name}?`,
        ];

        const availableQuestions = allQuestions.filter(q => 
            !allUserMessages.some(userMsg => userMsg.includes(q.toLowerCase().replace(/[?]/g, '').substring(0, 20)))
        );

        let relatedSuggestions: string[] = [];
        
        if (aiResponse.includes('apr') || aiResponse.includes('rate') || aiResponse.includes('interest')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('processing fee') || q.includes('credit score') || q.includes('eligibility')) &&
                !q.includes('rate') && !q.includes('apr')
            );
        } else if (aiResponse.includes('document') || aiResponse.includes('doc')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('disburse') || q.includes('income') || q.includes('eligibility')) &&
                !q.includes('document')
            );
        } else if (aiResponse.includes('income') || aiResponse.includes('salary')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('credit score') || q.includes('loan amount') || q.includes('eligibility')) &&
                !q.includes('income')
            );
        } else if (aiResponse.includes('prepay') || aiResponse.includes('close') || aiResponse.includes('early')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('tenure') || q.includes('charges') || q.includes('eligibility')) &&
                !q.includes('prepay') && !q.includes('close')
            );
        } else if (aiResponse.includes('credit') || aiResponse.includes('score') || aiResponse.includes('cibil')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('eligibility') || q.includes('income') || q.includes('loan amount')) &&
                !q.includes('credit')
            );
        } else if (aiResponse.includes('fee') || aiResponse.includes('charge')) {
            relatedSuggestions = availableQuestions.filter(q => 
                (q.includes('rate') || q.includes('tenure') || q.includes('eligibility')) &&
                !q.includes('fee') && !q.includes('charge')
            );
        } else {
            relatedSuggestions = availableQuestions;
        }

        const uniqueSuggestions = Array.from(new Set(relatedSuggestions));
        
        if (uniqueSuggestions.length < 2) {
            const remaining = availableQuestions.filter(q => !uniqueSuggestions.includes(q));
            uniqueSuggestions.push(...remaining);
        }

        const shuffled = [...uniqueSuggestions].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 2);
    }, [messages, product.name]);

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
        const trimmedInput = input.trim();
        if (!trimmedInput || loading) return;

        const newMsg: ChatMessage = { role: 'user', content: trimmedInput };
        setMessages(prev => [...prev, newMsg]);
        setInput('');
        setLoading(true);

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

            const res = await fetch('/api/ai/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId: product.id,
                    message: newMsg.content,
                    history: messages.slice(-10)
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.error || 'Failed to get response');
            }

            const data = await res.json();
            const reply: ChatMessage = { 
                role: 'assistant', 
                content: data.answer || "I couldn't generate a response. Please try again." 
            };
            setMessages(prev => [...prev, reply]);
        } catch (err) {
            const errorMessage = err instanceof Error && err.name === 'AbortError' 
                ? "Request timed out. Please try again." 
                : "Network error. Please check your connection and try again.";
            setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full gap-2 h-11 font-semibold border-2 hover:border-primary hover:bg-primary/10 transition-all shadow-md hover:shadow-lg"
                >
                    <MessageSquare className="h-4 w-4" />
                    Ask Assistant
                </Button>
            </SheetTrigger>
            <SheetContent className="flex flex-col h-full w-full sm:max-w-md p-0 gap-0 border-l-2 border-primary/20" style={{ backgroundColor: 'hsl(var(--background))', opacity: 1 }}>
                <SheetHeader className="px-6 py-5 border-b-2" style={{ background: 'linear-gradient(to right, hsl(var(--primary) / 0.2), hsl(262 83% 58% / 0.15), hsl(330 81% 60% / 0.1))', opacity: 1 }}>
                    <SheetTitle style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>{product.name}</SheetTitle>
                    <SheetDescription className="flex items-center gap-2" style={{ opacity: 1 }}>
                        <Badge variant="secondary" style={{ opacity: 1 }}>{product.rate_apr}% APR</Badge>
                        <span className="text-xs" style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>{product.bank}</span>
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: 'hsl(var(--background))', opacity: 1 }} ref={scrollAreaRef}>
                    <div className="space-y-4 opacity-100 pb-4">
                        {messages.length === 0 && (
                            <div className="text-center text-sm mt-10 space-y-5" style={{ opacity: 1 }}>
                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg" style={{ background: 'linear-gradient(to bottom right, hsl(var(--primary) / 0.2), hsl(262 83% 58% / 0.15))', opacity: 1 }}>
                                    <Bot className="h-8 w-8" style={{ color: 'hsl(var(--primary))', opacity: 1 }} />
                                </div>
                                <div className="space-y-2" style={{ opacity: 1 }}>
                                    <p className="text-base font-semibold" style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>Hi! I&apos;m your AI loan assistant.</p>
                                    <p className="text-sm" style={{ opacity: 1, color: 'hsl(var(--foreground))' }}>Ask me anything about</p>
                                    <p className="text-lg font-bold bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent" style={{ opacity: 1 }}>{product.name}</p>
                                </div>
                                <div className="grid gap-2 max-w-[220px] mx-auto pt-4">
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="h-auto py-2.5 text-xs border-2 hover:border-primary hover:bg-primary/10 transition-all" 
                                        onClick={() => setInput("What are the documents required?")}
                                    >
                                        Documents Required?
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="h-auto py-2.5 text-xs border-2 hover:border-primary hover:bg-primary/10 transition-all" 
                                        onClick={() => setInput("Can I close this loan early?")}
                                    >
                                        Prepayment Charges?
                                    </Button>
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
                                <Avatar className="h-8 w-8 border">
                                    <AvatarFallback>AI</AvatarFallback>
                                </Avatar>
                                <div className="bg-muted rounded-xl px-4 py-2 flex items-center">
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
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
                            onClick={(e) => {
                                e.preventDefault();
                                if (input.trim() && !loading) {
                                    handleSend();
                                }
                            }}
                            disabled={loading || !input.trim()}
                            className="h-11 w-11 rounded-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-lg hover:shadow-xl transition-all"
                        >
                            <Send className="h-4 w-4" />
                        </Button>
                    </form>
                </div>
            </SheetContent>
        </Sheet>
    );
}
