'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Mic, Pause, Play, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useSpeechToText } from '@/hooks/use-speech-to-text';
import { useTextToSpeech } from '@/hooks/use-text-to-speech';
import type { Answer, Evaluation, InterviewSession } from '@/lib/types';
import { getFeedbackAction, getSuggestedAnswerAction } from '@/lib/actions';
import { FeedbackCard } from './FeedbackCard';
import { MicWaveform } from '../icons';
import { SuggestedAnswerCard } from './SuggestedAnswerCard';

interface InterviewWorkspaceProps {
  session: InterviewSession;
  onUpdate: (id: string, data: Partial<InterviewSession>) => void;
  onAddAnswer: (id:string, answer: Answer) => void;
}

export function InterviewWorkspace({ session, onUpdate, onAddAnswer }: InterviewWorkspaceProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<Evaluation | null>(null);
  const [suggestedAnswer, setSuggestedAnswer] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  const handleTranscriptChange = useCallback((newTranscript: string) => {
    setUserAnswer(prev => (prev + ' ' + newTranscript).trim());
  }, []);

  const { isListening, startListening, stopListening, error: sttError, setTranscript: setSttTranscript } = useSpeechToText({
    onTranscriptChange: handleTranscriptChange
  });
  const { speak, isSpeaking, cancel: cancelSpeech } = useTextToSpeech();

  const currentQuestion = session.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === session.questions.length - 1;

  useEffect(() => {
    if (sttError) {
      toast({ title: 'Voice Error', description: sttError, variant: 'destructive' });
    }
  }, [sttError, toast]);
  
  useEffect(() => {
    // Automatically read the question when the component loads or the question changes
    if (currentQuestion) {
      speak(`Question ${currentQuestionIndex + 1}. ${currentQuestion.text}`);
    }
    return () => cancelSpeech();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, currentQuestion]);

  const handleGetFeedback = async () => {
    if (userAnswer.trim().length < 10) {
      toast({ title: 'Answer too short', description: 'Please provide a more detailed answer.' });
      return;
    }
    setIsEvaluating(true);
    setFeedback(null);
    setSuggestedAnswer(null);

    try {
      const [feedbackResult, suggestedAnswerResult] = await Promise.all([
        getFeedbackAction({
          resume: session.resumeText,
          question: currentQuestion.text,
          response: userAnswer,
        }),
        getSuggestedAnswerAction({
          resume: session.resumeText,
          question: currentQuestion.text,
        }),
      ]);

      if (feedbackResult) {
        setFeedback(feedbackResult.evaluation);
      } else {
        throw new Error('Failed to get feedback from AI.');
      }
      
      if (suggestedAnswerResult) {
        setSuggestedAnswer(suggestedAnswerResult.suggestedAnswer);
      }

      if (feedbackResult && suggestedAnswerResult) {
         onAddAnswer(session.id, { 
          question: currentQuestion, 
          transcript: userAnswer, 
          evaluation: feedbackResult.evaluation,
          suggestedAnswer: suggestedAnswerResult.suggestedAnswer,
        });
      }

    } catch (error) {
      toast({ title: 'Evaluation Error', description: 'Could not get feedback. Please try again.', variant: 'destructive' });
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      handleEndInterview();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setUserAnswer('');
      setSttTranscript('');
      setFeedback(null);
      setSuggestedAnswer(null);
    }
  };
  
  const handleEndInterview = () => {
    onUpdate(session.id, { status: 'completed' });
    toast({ title: 'Interview Complete!', description: 'You can review your results in the history.' });
    router.push(`/history/${session.id}`);
  };
  
  const progress = ((currentQuestionIndex + 1) / session.questions.length) * 100;

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="space-y-8">
        <div>
          <Progress value={progress} className="w-full" />
          <p className="text-center text-sm text-muted-foreground mt-2">
            Question {currentQuestionIndex + 1} of {session.questions.length}
          </p>
        </div>
        
        <Card className="shadow-lg">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                AI
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-primary">Interviewer</p>
                <div className="mt-2 text-xl font-semibold text-foreground">
                  <p>{currentQuestion?.text}</p>
                </div>
                 <Button variant="ghost" size="sm" onClick={() => speak(currentQuestion.text)} disabled={isSpeaking} className="mt-2">
                   <Play className="mr-2 h-4 w-4" />
                   {isSpeaking ? 'Playing...' : 'Play Question'}
                 </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                 <Button
                  onClick={isListening ? stopListening : startListening}
                  size="icon"
                  className="rounded-full h-16 w-16 bg-accent hover:bg-accent/90"
                  aria-label={isListening ? 'Stop recording' : 'Start recording'}
                  disabled={isSpeaking}
                >
                  {isListening ? <Pause className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
                </Button>
                <div className="flex items-center gap-2">
                  <MicWaveform isAnimating={isListening} />
                  <span className="text-sm text-muted-foreground">{isListening ? 'Recording...' : 'Press to answer'}</span>
                </div>
              </div>
             
              <Card className="bg-background min-h-[120px]">
                <CardContent className="p-4">
                  <p className="text-muted-foreground">{userAnswer || 'Your transcribed answer will appear here.'}</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <Button onClick={handleGetFeedback} disabled={isEvaluating || !userAnswer || isListening} className="w-full sm:w-auto">
              {isEvaluating ? <Loader2 className="animate-spin mr-2" /> : <Send className="mr-2"/>}
              Submit & Get Feedback
            </Button>
           {(feedback || suggestedAnswer) && (
             <Button onClick={handleNextQuestion} variant="secondary" className="w-full sm:w-auto">
               {isLastQuestion ? 'Finish Interview' : 'Next Question'}
             </Button>
           )}
        </div>

        {isEvaluating && (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="mt-2 text-muted-foreground">Evaluating your response...</p>
          </div>
        )}
        
        {suggestedAnswer && <SuggestedAnswerCard answer={suggestedAnswer} />}
        {feedback && <FeedbackCard evaluation={feedback} />}
      </div>
    </div>
  );
}
