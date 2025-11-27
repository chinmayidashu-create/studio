'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useInterviewStore } from '@/hooks/use-interview-store';
import type { InterviewSession } from '@/lib/types';
import { InterviewWorkspace } from '@/components/app/InterviewWorkspace';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function InterviewPage() {
  const params = useParams();
  const router = useRouter();
  const { getInterview, updateInterview, addAnswer } = useInterviewStore();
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
            <p>The interview session you are looking for does not exist or has expired.</p>
            <Button onClick={() => router.push('/')}>Start a New Interview</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <InterviewWorkspace
      session={session}
      onUpdate={updateInterview}
      onAddAnswer={addAnswer}
    />
  );
}
