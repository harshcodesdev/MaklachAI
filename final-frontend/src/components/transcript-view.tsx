'use client';

import React, { useEffect, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, User } from 'lucide-react';
import { getTranscript } from '@/actions/transcript/getTranscript.action';

interface Message {
  role: 'assistant' | 'user';
  text: string;
  timestamp: number;
}

interface TranscriptViewProps {
  callId: string;
}

export function TranscriptView({ callId }: TranscriptViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTranscript = async () => {
      try {
        const result = await getTranscript(callId);
        if (result.success && result.data) {
          const parsedMessages = Array.isArray(result.data) 
            ? result.data 
            : JSON.parse(result.data as unknown as string);
          setMessages(parsedMessages);
        } else {
          setError(result.error || 'Failed to fetch transcript');
        }
      } catch (error) {
        console.error('Transcript fetch error:', error);
        setError('Failed to fetch transcript');
      } finally {
        setIsLoading(false);
      }
    };

    if (callId) {
      fetchTranscript();
    }
  }, [callId]);

  const formatTimestamp = (timestamp: number): string => {
    if (typeof timestamp !== 'number') return '0:00';
    const minutes = Math.floor(timestamp / 60);
    const seconds = Math.floor(timestamp % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-96 text-red-500">
        {error}
      </div>
    );
  }

  if (!messages.length) {
    return (
      <div className="flex justify-center items-center h-96 text-muted-foreground">
        No messages found for this call
      </div>
    );
  }

  return (
    <ScrollArea className="h-96 pr-4">
      <div className="space-y-4">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}-${message.timestamp}`}
            className={`flex gap-4 ${
              message.role === 'assistant' ? 'flex-row' : 'flex-row-reverse'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              {message.role === 'assistant' ? (
                <MessageSquare className="h-5 w-5" />
              ) : (
                <User className="h-5 w-5" />
              )}
            </div>
            <div 
              className={`flex-1 rounded-lg p-4 ${
                message.role === 'assistant' ? 'bg-muted' : 'bg-primary/10'
              }`}
            >
              <div className="flex justify-between mb-2">
                <span className="font-medium">
                  {message.role === 'assistant' ? 'Assistant' : 'Customer'}
                </span>
                <span className="text-sm text-muted-foreground">
                  {formatTimestamp(message.timestamp)}
                </span>
              </div>
              <p className="whitespace-pre-wrap break-words">{message.text}</p>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}