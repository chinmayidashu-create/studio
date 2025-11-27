'use client';

import { useState, useEffect, useCallback } from 'react';

export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasSupport, setHasSupport] = useState(false);

  useEffect(() => {
    setHasSupport(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!hasSupport || isSpeaking) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = (event) => {
      console.error('SpeechSynthesis Error', event);
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  }, [hasSupport, isSpeaking]);

  const cancel = useCallback(() => {
    if (!hasSupport) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [hasSupport]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (hasSupport) {
        window.speechSynthesis.cancel();
      }
    };
  }, [hasSupport]);

  return { isSpeaking, speak, cancel, hasSupport };
}
