'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useInterviewStore } from '@/hooks/use-interview-store';
import type { InterviewSession } from '@/lib/types';
import { Loader2, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FeedbackCard } from '@/components/app/FeedbackCard';
import Link from 'next/link';
import { SuggestedAnswerCard } from '@/components/app/SuggestedAnswerCard';

export default function HistoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getInterview } = useInterviewStore();
  const [session, setSession] = useState<InterviewSession | null | undefined>(undefined);

  const interviewId = Array.isArray(params.id) ? params.id[0] : params.id;

  useEffect(() => {
    if (interviewId) {
      const foundSession = getInterview(interviewId);
      setSession(foundSession);
    }
  }, [interviewId, getInterview]);

  if (session === undefined) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (session === null) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <Card>
          <CardHeader>
            <CardTitle>Interview not found</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <p>The interview report you are looking for does not exist.</p>
            <Button onClick={() => router.push('/history')}>Back to History</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="mb-8 space-y-2">
        <Button variant="ghost" asChild className="mb-4 -ml-4">
          <Link href="/history">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to History
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Interview Report</h1>
        <p className="text-muted-foreground">
          Conducted on {format(new Date(session.date), 'PPPP')}
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full space-y-4" defaultValue="item-0">
        {session.answers.map((answer, index) => (
          <AccordionItem value={`item-${index}`} key={index} className="border rounded-lg bg-card">
            <AccordionTrigger className="p-4 text-left hover:no-underline">
              <span className="font-semibold">
                Question {index + 1}: {answer.question.text}
              </span>
            </AccordionTrigger>
            <AccordionContent className="p-4 pt-0">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Your Answer</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground italic">"{answer.transcript}"</p>
                  </CardContent>
                </Card>
                {answer.suggestedAnswer && <SuggestedAnswerCard answer={answer.suggestedAnswer} />}
                {answer.evaluation && <FeedbackCard evaluation={answer.evaluation} />}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
