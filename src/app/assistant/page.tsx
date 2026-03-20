"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { aiTaxClarificationAssistant } from '@/ai/flows/ai-tax-clarification-assistant';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Bot, 
  Send, 
  User, 
  Sparkles, 
  RefreshCcw,
  BookOpen,
  Info,
  Settings2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AssistantPage() {
  const { profile, settings, isLoaded } = useStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await aiTaxClarificationAssistant({
        question: input,
        aiConfig: settings.ai,
        businessProfile: {
          legalEntityType: profile.legalEntityType as any,
          inn: profile.inn,
          region: profile.region,
          usnType: profile.usnType as any,
          usnRate: profile.usnRate,
          hasEmployees: profile.hasEmployees,
          employeeCount: profile.employeeCount,
          isSmallBusiness: profile.isSmallBusiness,
          itCompany: profile.itCompany,
          reducedRates: profile.reducedRates,
        }
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response.explanation }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Ошибка: ${settings.ai.provider === 'ollama' ? 'Не удалось подключиться к Ollama. Проверьте запущен ли сервер на ' + settings.ai.ollamaBaseUrl : 'Произошла ошибка при обращении к облачной модели.'}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-12rem)]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Помощник</h1>
          <p className="text-muted-foreground">Задавайте вопросы о налогах. Используется: <Badge variant="outline" className="ml-1 text-primary">{settings.ai.provider === 'ollama' ? `Ollama (${settings.ai.model})` : settings.ai.model}</Badge></p>
        </div>
        <Button variant="ghost" size="sm" asChild className="rounded-xl border-slate-200 border">
          <Link href="/settings?tab=ai">
            <Settings2 className="h-4 w-4 mr-2" /> Настроить AI
          </Link>
        </Button>
      </div>

      <Card className="flex-1 flex flex-col shadow-2xl border-none overflow-hidden rounded-3xl">
        <CardHeader className="border-b bg-primary/5 py-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-base">Интеллектуальный ассистент</CardTitle>
              <div className="flex gap-2 mt-1">
                 <Badge variant="outline" className="text-[10px] py-0 border-primary/20 text-primary">База знаний РФ 2025</Badge>
                 <Badge variant="outline" className="text-[10px] py-0 border-accent/20 text-accent">Контекстный анализ</Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-6">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-6 pt-12">
                <div className="bg-accent/10 p-6 rounded-full">
                  <Sparkles className="h-12 w-12 text-accent animate-pulse" />
                </div>
                <div className="max-w-sm">
                  <h3 className="text-xl font-bold mb-2">Чем я могу вам помочь?</h3>
                  <p className="text-sm text-muted-foreground">Я знаю все тонкости НК РФ и помогу разобраться с вашими налогами на основе вашего профиля {profile.legalEntityType}.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
                  {[
                    "Как уменьшить налог на взносы?",
                    "Льготы для IT-компаний в 2025",
                    "Что такое вычет по НДС?",
                    "Сроки сдачи отчетности за год"
                  ].map((suggestion, i) => (
                    <Button 
                      key={i} 
                      variant="outline" 
                      className="rounded-xl text-xs h-auto py-3 px-4 justify-start hover:bg-primary/5"
                      onClick={() => setInput(suggestion)}
                    >
                      <BookOpen className="h-3 w-3 mr-2 text-primary" /> {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="space-y-6">
              {messages.map((m, i) => (
                <div key={i} className={cn(
                  "flex gap-4",
                  m.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}>
                  <div className={cn(
                    "p-2 rounded-xl h-10 w-10 flex items-center justify-center shrink-0",
                    m.role === 'user' ? "bg-primary text-primary-foreground" : "bg-accent/20 text-accent"
                  )}>
                    {m.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                  </div>
                  <div className={cn(
                    "max-w-[80%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed",
                    m.role === 'user' ? "bg-primary/10 text-foreground border border-primary/20" : "bg-card border border-border"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <div className="bg-accent/20 p-2 rounded-xl h-10 w-10 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-accent animate-bounce" />
                  </div>
                  <div className="bg-card border border-border p-4 rounded-2xl flex items-center gap-2">
                    <RefreshCcw className="h-4 w-4 animate-spin text-accent" />
                    <span className="text-sm text-muted-foreground italic">Анализирую законодательство...</span>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-4 border-t bg-card">
          <div className="flex w-full gap-3 relative items-end">
            <Textarea 
              placeholder="Спросите ассистента о налогах..." 
              className="flex-1 rounded-2xl min-h-[60px] max-h-[150px] pr-12 focus-visible:ring-accent border-border/60 shadow-inner"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <Button 
              size="icon" 
              className="rounded-xl h-12 w-12 shrink-0 bg-accent hover:bg-accent/90"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </CardFooter>
      </Card>
      <p className="text-[10px] text-center text-muted-foreground mt-4 flex items-center justify-center gap-1 uppercase tracking-widest font-bold">
        <Info className="h-3 w-3" /> Ответы носят справочный характер. Консультируйтесь с бухгалтером.
      </p>
    </div>
  );
}
