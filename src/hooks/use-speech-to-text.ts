'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// Polyfill for browsers that use webkit prefix
const SpeechRecognition =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

interface UseSpeechToTextOptions {
  onTranscriptChange?: (transcript: string) => void;
}

export function useSpeechToText(options?: UseSpeechToTextOptions) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(prev => prev + finalTranscript);
      if (optionsRef.current?.onTranscriptChange && finalTranscript) {
        optionsRef.current.onTranscriptChange(finalTranscript);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };
    
    recognition.onend = () => {
      // The onend event can be triggered by the user calling stopListening()
      // or by the browser itself. We only want to restart it if the user
      // hasn't explicitly stopped it. We check the ref here because the
      // isListening state might not be updated yet.
      if (recognitionRef.current && (recognitionRef.current as any).__isListening) {
        try {
            recognition.start();
        } catch(e) {
            // Already started
        }
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      (recognitionRef.current as any).__isListening = false;
      recognition.stop();
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      setError(null);
      try {
        (recognitionRef.current as any).__isListening = true;
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Error starting speech recognition:', err);
        setError('Could not start speech recognition.');
        (recognitionRef.current as any).__isListening = false;
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        (recognitionRef.current as any).__isListening = false;
        recognitionRef.current.stop();
        setIsListening(false);
      } catch (err) {
        console.error('Error stopping speech recognition:', err);
      }
    }
  };

  return { isListening, transcript, error, startListening, stopListening, hasSupport: !!SpeechRecognition };
}
