"use client";

import { useState } from 'react';
import { performFullAnalysis } from '@/app/actions';
import { HistoryChart } from '@/components/dashboard/history-chart';
import { RiskScoreDisplay } from '@/components/dashboard/risk-score-display';
import { SymptomTracker } from '@/components/dashboard/symptom-tracker';
import { VoiceRecorder } from '@/components/dashboard/voice-recorder';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { FullAnalysisResult, VoiceLogEntry } from '@/lib/types';
import { AlertCircle, FileText, LineChart, Thermometer, MicVocal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function VocalisDashboard() {
  const [voiceLog, setVoiceLog] = useState<VoiceLogEntry[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [latestResult, setLatestResult] = useState<FullAnalysisResult | null>(null);
  const { toast } = useToast();

  const handleRecordingComplete = async (audioDataUri: string) => {
    setIsAnalyzing(true);
    setLatestResult(null);
    try {
      const result = await performFullAnalysis(audioDataUri, selectedSymptoms, voiceLog);
      
      const newLogEntry: VoiceLogEntry = {
        id: new Date().toISOString(),
        timestamp: new Date().toISOString(),
        ...result.biomarkerScores,
        feverRiskScore: result.feverRisk.feverRiskScore,
        symptoms: [...selectedSymptoms],
        audioUrl: URL.createObjectURL(await (await fetch(audioDataUri)).blob()),
      };

      setVoiceLog(prevLog => [...prevLog, newLogEntry]);
      setLatestResult(result);

    } catch (error) {
      console.error("Analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "There was an error analyzing your voice. Please try again.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <header className="flex items-center gap-4">
        <MicVocal className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-3xl font-bold font-headline">Vocalis</h1>
          <p className="text-muted-foreground">AI-powered fever risk assessment through voice analysis.</p>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><MicVocal className="h-5 w-5" /> Voice Analysis</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-8">
              <VoiceRecorder onRecordingComplete={handleRecordingComplete} isAnalyzing={isAnalyzing} />
              <SymptomTracker selectedSymptoms={selectedSymptoms} onSymptomsChange={setSelectedSymptoms} disabled={isAnalyzing} />
            </CardContent>
          </Card>
          
          {latestResult?.notification?.shouldSendNotification && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Health Alert!</AlertTitle>
                <AlertDescription>
                    {latestResult.notification.notificationMessage}
                </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><LineChart className="h-5 w-5"/> Biomarker History</CardTitle>
            </CardHeader>
            <CardContent>
              <HistoryChart data={voiceLog} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Thermometer className="h-5 w-5" /> Current Status</CardTitle>
            </CardHeader>
            <CardContent>
              <RiskScoreDisplay 
                score={latestResult?.feverRisk.feverRiskScore ?? null}
                assessment={latestResult?.feverRisk.riskAssessment ?? null}
              />
            </CardContent>
            {latestResult && (
              <>
                <Separator className="my-4" />
                <CardContent>
                    <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2"><FileText className="h-4 w-4"/> AI Trend Analysis</h3>
                    <p className="text-sm text-muted-foreground italic">
                        "{latestResult?.trend.trendAnalysis ?? 'No trend analysis available.'}"
                    </p>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
