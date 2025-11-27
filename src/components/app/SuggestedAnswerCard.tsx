'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';

interface SuggestedAnswerCardProps {
  answer: string;
}

export function SuggestedAnswerCard({ answer }: SuggestedAnswerCardProps) {
  if (!answer) return null;

  return (
    <Card className="w-full bg-blue-500/5 border-blue-500/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-400">
          <Lightbulb className="h-6 w-6" />
          Suggested Answer
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-blue-200/80">{answer}</p>
      </CardContent>
    </Card>
  );
}
