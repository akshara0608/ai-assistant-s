import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, Product } from '../types';
import { SendIcon, BotIcon, UserIcon, ThumbsUpIcon, ThumbsDownIcon } from './Icons';
import Markdown from 'react-markdown';

interface ChatWidgetProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  onAddToCart: (product: Product, size: string) => void;
  onFeedback: (messageId: string, feedback: 'good' | 'bad') => void;
}

interface ProductSuggestionCardProps {
    product: Product;
    onAddToCart: (product: Product, size: string) => void;
}

const ProductSuggestionCard: React.FC<ProductSuggestionCardProps> = ({ product, onAddToCart }) => {
    return (
        <div className="flex items-center gap-3 w-full">
            <img src={product.imageUrl} alt={product.name} className="w-16 h-16 rounded-md object-cover flex-shrink-0" />
            <div className="flex-grow min-w-0">
                <p className="font-semibold text-sm text-gray-800 truncate">{product.name}</p>
                <p className="text-indigo-600 font-bold text-sm">₹{product.price.toLocaleString('en-IN')}</p>
            </div>
            <button
                onClick={() => onAddToCart(product, product.sizes[0])}
                className="bg-indigo-500 text-white text-xs font-semibold px-3 py-1 rounded-full hover:bg-indigo-600 transition-colors flex-shrink-0"
            >
                Add
            </button>
        </div>
    );
};

export const ChatWidget: React.FC<ChatWidgetProps> = ({ messages, isLoading, onSendMessage, onAddToCart, onFeedback }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);
  
  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border flex flex-col h-[65vh] max-h-[700px]">
        <header className="bg-indigo-600 text-white p-4 flex justify-between items-center rounded-t-lg">
        <h3 className="font-bold text-lg">AI Shopping Assistant</h3>
        </header>

        <div className="flex-grow p-4 overflow-y-auto bg-gray-50">
        <div className="space-y-4">
            {messages.map((msg) => (
            <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                {msg.sender === 'assistant' && <BotIcon className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />}
                <div className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-xs md:max-w-sm rounded-xl px-4 py-3 ${
                    msg.sender === 'user'
                        ? 'bg-indigo-500 text-white rounded-br-none'
                        : 'bg-gray-200 text-gray-800 rounded-bl-none'
                    }`}
                >
                    {msg.text && <div className={`prose prose-sm ${msg.suggestedProducts && msg.suggestedProducts.length > 0 ? 'mb-3' : ''}`}><Markdown>{msg.text}</Markdown></div>}
                    {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                    <div className="space-y-2 pt-3 border-t border-gray-400/50">
                        {msg.suggestedProducts.map(p => (
                            <ProductSuggestionCard key={p.id} product={p} onAddToCart={onAddToCart} />
                        ))}
                    </div>
                    )}
                </div>
                {msg.sender === 'assistant' && msg.id !== 'init' && (
                    <div className="mt-2 flex items-center gap-2">
                        <button
                            onClick={() => onFeedback(msg.id, 'good')}
                            disabled={!!msg.feedback}
                            className={`p-1 rounded-full transition-colors ${msg.feedback === 'good' ? 'bg-green-100 text-green-600' : 'text-gray-400 hover:bg-gray-100 disabled:text-gray-300'}`}
                            aria-label="Good response"
                        >
                            <ThumbsUpIcon className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => onFeedback(msg.id, 'bad')}
                            disabled={!!msg.feedback}
                            className={`p-1 rounded-full transition-colors ${msg.feedback === 'bad' ? 'bg-red-100 text-red-600' : 'text-gray-400 hover:bg-gray-100 disabled:text-gray-300'}`}
                            aria-label="Bad response"
                        >
                            <ThumbsDownIcon className="w-4 h-4" />
                        </button>
                    </div>
                )}
                </div>
                {msg.sender === 'user' && <UserIcon className="w-6 h-6 text-gray-400 flex-shrink-0 mt-1" />}
            </div>
            ))}
            {isLoading && (
            <div className="flex items-start gap-3">
                <BotIcon className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <div className="max-w-xs md:max-w-sm rounded-xl px-4 py-2 bg-gray-200 text-gray-800 rounded-bl-none">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></span>
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:0.2s]"></span>
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:0.4s]"></span>
                    </div>
                </div>
            </div>
            )}
            <div ref={messagesEndRef} />
        </div>
        </div>

        <div className="border-t p-4 bg-white rounded-b-lg">
        <div className="flex items-center gap-2">
            <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            className="w-full border-gray-300 rounded-full py-2 px-4 focus:ring-indigo-500 focus:border-indigo-500"
            disabled={isLoading}
            />
            <button
            onClick={handleSend}
            disabled={isLoading}
            className="bg-indigo-600 text-white rounded-full p-3 hover:bg-indigo-700 disabled:bg-indigo-300"
            >
            <SendIcon className="w-5 h-5" />
            </button>
        </div>
        </div>
    </div>
  );
};