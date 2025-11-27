'use client';

import { useState, useEffect, useCallback } from 'react';
import type { InterviewSession, Question, Answer } from '@/lib/types';

const INTERVIEWS_KEY = 'interview-sessions';

const getLocalStorage = () => {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage;
};

export function useInterviewStore() {
  const [sessions, setSessions] = useState<Record<string, InterviewSession>>({});

  useEffect(() => {
    const storage = getLocalStorage();
    if (storage) {
      const storedSessions = storage.getItem(INTERVIEWS_KEY);
      if (storedSessions) {
        try {
          setSessions(JSON.parse(storedSessions));
        } catch (e) {
          console.error('Failed to parse interview sessions from localStorage', e);
          setSessions({});
        }
      }
    }
  }, []);

  const saveSessions = useCallback((newSessions: Record<string, InterviewSession>) => {
    const storage = getLocalStorage();
    if (storage) {
      storage.setItem(INTERVIEWS_KEY, JSON.stringify(newSessions));
    }
    setSessions(newSessions);
  }, []);

  const createInterview = (resumeText: string, questions: Question[]): string => {
    const id = crypto.randomUUID();
    const newInterview: InterviewSession = {
      id,
      date: Date.now(),
      resumeText,
      questions,
      answers: [],
      status: 'active',
    };
    const newSessions = { ...sessions, [id]: newInterview };
    saveSessions(newSessions);
    return id;
  };

  const getInterview = useCallback((id: string): InterviewSession | undefined => {
    return sessions[id];
  }, [sessions]);


  const updateInterview = (id: string, updatedData: Partial<InterviewSession>) => {
    const session = sessions[id];
    if (session) {
      const updatedSession = { ...session, ...updatedData };
      const newSessions = { ...sessions, [id]: updatedSession };
      saveSessions(newSessions);
    }
  };

  const addAnswer = (id: string, answer: Answer) => {
    const session = sessions[id];
    if (session) {
      const updatedAnswers = [...session.answers, answer];
      updateInterview(id, { answers: updatedAnswers });
    }
  };

  const getInterviewHistory = useCallback((): InterviewSession[] => {
    return Object.values(sessions)
      .filter(session => session.status === 'completed')
      .sort((a, b) => b.date - a.date);
  }, [sessions]);

  return {
    createInterview,
    getInterview,
    updateInterview,
    addAnswer,
    getInterviewHistory,
  };
}
