'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useInterviewStore } from '@/hooks/use-interview-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { InterviewSession } from '@/lib/types';
import { format } from 'date-fns';
import { History, FileText, ChevronRight } from 'lucide-react';

export default function HistoryPage() {
  const { getInterviewHistory } = useInterviewStore();
  const [history, setHistory] = useState<InterviewSession[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setHistory(getInterviewHistory());
  }, [getInterviewHistory]);

  if (!isClient) {
    return null; // or a loading skeleton
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4 text-center">
        <div className="p-6 bg-card rounded-full mb-6">
          <History className="h-16 w-16 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-semibold mb-2">No Interview History</h2>
        <p className="text-muted-foreground mb-6 max-w-md">
          You haven't completed any interviews yet. Start a new one to see your progress here.
        </p>
        <Button asChild>
          <Link href="/">Start a New Interview</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Interview History</h1>
        <p className="text-muted-foreground">Review your past mock interviews and feedback.</p>
      </div>
      <div className="space-y-4">
        {history.map((session) => (
          <Link href={`/history/${session.id}`} key={session.id} className="block hover:shadow-md transition-shadow cursor-pointer rounded-lg">
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">
                      Interview on {format(new Date(session.date), 'MMMM d, yyyy')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {session.questions.length} questions
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
