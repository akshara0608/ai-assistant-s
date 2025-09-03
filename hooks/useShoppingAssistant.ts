import React, { useState, useCallback } from 'react';
import { getAssistantResponse } from '../services/geminiService';
import { products } from '../data/products';
import type { Product, CartItem, ChatMessage, MessageSender, GeminiAction } from '../types';

const INITIAL_MESSAGE: ChatMessage = {
    id: 'init',
    sender: 'assistant',
    text: "Hello! I'm your AI shopping assistant. How can I help you find the perfect item today? You can ask for recommendations, like 'find me running shoes under ₹3000'.",
    feedback: null,
};

// Dummy analytics function
const logFeedbackToAnalytics = (messageId: string, feedback: 'good' | 'bad', messageText: string | undefined) => {
    console.log('--- Feedback Logged ---');
    console.log(`Message ID: ${messageId}`);
    console.log(`Feedback: ${feedback}`);
    console.log(`Message: "${messageText}"`);
    console.log('-----------------------');
};


export const useShoppingAssistant = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const handleAddToCart = useCallback((product: Product, size: string = 'M', quantity: number = 1) => {
        setCart(prevCart => {
            const existingItemIndex = prevCart.findIndex(item => item.product.id === product.id && item.size === size);
            if (existingItemIndex > -1) {
                const updatedCart = [...prevCart];
                updatedCart[existingItemIndex].quantity += quantity;
                return updatedCart;
            }
            return [...prevCart, { product, size, quantity }];
        });
    }, []);

    const handleRemoveFromCart = useCallback((productId: string, size: string) => {
        setCart(prevCart => prevCart.filter(item => !(item.product.id === productId && item.size === size)));
    }, []);

    const handleUpdateQuantity = useCallback((productId: string, size: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            handleRemoveFromCart(productId, size);
        } else {
            setCart(prevCart => prevCart.map(item =>
                (item.product.id === productId && item.size === size) ? { ...item, quantity: newQuantity } : item
            ));
        }
    }, [handleRemoveFromCart]);

    const processAiAction = useCallback((action: GeminiAction) => {
        if (action.type === 'ADD_TO_CART' && action.productId) {
            const productToAdd = products.find(p => p.id === action.productId);
            if (productToAdd) {
                const size = action.size || productToAdd.sizes[0] || 'M';
                const quantity = action.quantity || 1;
                handleAddToCart(productToAdd, size, quantity);
            }
        }
        if(action.type === 'SUMMARIZE_CART') {
            const cartSummary = cart.length > 0 ? 
                `Your cart has ${cart.length} item(s). The total is ₹${cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0).toFixed(2)}.`
                : "Your cart is currently empty.";
            const assistantMessage: ChatMessage = {
                id: `msg-${Date.now()}`,
                sender: 'assistant',
                text: cartSummary,
            };
            setMessages(prev => [...prev, assistantMessage]);
        }
    }, [cart, handleAddToCart]);

    const handleFeedback = useCallback((messageId: string, feedback: 'good' | 'bad') => {
        setMessages(prevMessages =>
            prevMessages.map(msg => {
                if (msg.id === messageId) {
                    logFeedbackToAnalytics(messageId, feedback, msg.text);
                    return { ...msg, feedback };
                }
                return msg;
            })
        );
    }, []);


    const handleSendMessage = useCallback(async (text: string) => {
        if (!text.trim()) return;

        const userMessage: ChatMessage = {
            id: `msg-${Date.now()}`,
            sender: 'user',
            text,
        };

        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const { response, suggestedProducts, action } = await getAssistantResponse(newMessages);

            const assistantMessage: ChatMessage = {
                id: `msg-${Date.now() + 1}`,
                sender: 'assistant',
                text: response,
                feedback: null,
            };

            if (suggestedProducts && suggestedProducts.length > 0) {
                const matchedProducts = suggestedProducts
                    .map(id => products.find(p => p.id === id))
                    .filter((p): p is Product => p !== undefined);
                
                if(matchedProducts.length > 0) {
                     assistantMessage.suggestedProducts = matchedProducts;
                }
            }
            
            setMessages(prev => [...prev, assistantMessage]);

            if (action && action.type !== 'NONE') {
                processAiAction(action);
            }

        } catch (error) {
            console.error("Failed to get assistant response:", error);
            const errorMessage: ChatMessage = {
                id: `msg-${Date.now() + 1}`,
                sender: 'assistant',
                text: "I'm sorry, I encountered an error. Please try again.",
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [messages, processAiAction]);

    return {
        messages,
        cart,
        isLoading,
        handleSendMessage,
        handleAddToCart,
        handleRemoveFromCart,
        handleUpdateQuantity,
        handleFeedback,
    };
};