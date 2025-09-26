"use client";

import { Mic, Square, Waves } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

type RecordingState = 'idle' | 'recording' | 'stopped';

interface VoiceRecorderProps {
  onRecordingComplete: (audioDataUri: string) => void;
  isAnalyzing: boolean;
}

export function VoiceRecorder({ onRecordingComplete, isAnalyzing }: VoiceRecorderProps) {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (mediaRecorderRef.current?.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    mediaRecorderRef.current = null;
    audioContextRef.current = null;
  };

  useEffect(() => {
    return cleanup;
  }, []);

  const drawWaveform = () => {
    if (!analyserRef.current || !dataArrayRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    analyserRef.current.getByteTimeDomainData(dataArrayRef.current);

    canvasCtx.fillStyle = 'hsl(var(--muted))';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    canvasCtx.lineWidth = 2;
    canvasCtx.strokeStyle = 'hsl(var(--primary))';
    canvasCtx.beginPath();
    
    const sliceWidth = canvas.width * 1.0 / analyserRef.current.frequencyBinCount;
    let x = 0;

    for (let i = 0; i < analyserRef.current.frequencyBinCount; i++) {
      const v = dataArrayRef.current[i] / 128.0;
      const y = v * canvas.height / 2;
      if (i === 0) {
        canvasCtx.moveTo(x, y);
      } else {
        canvasCtx.lineTo(x, y);
      }
      x += sliceWidth;
    }
    
    canvasCtx.lineTo(canvas.width, canvas.height / 2);
    canvasCtx.stroke();
    
    animationFrameRef.current = requestAnimationFrame(drawWaveform);
  };
  
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 2048;
      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);
      
      drawWaveform();

      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          onRecordingComplete(base64data);
        };
        audioChunksRef.current = [];
        setRecordingState('stopped');
        cleanup();
      };
      mediaRecorderRef.current.start();
      setRecordingState('recording');
    } catch (err) {
      console.error("Error starting recording:", err);
      alert("Could not start recording. Please ensure you have given microphone permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recordingState === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleRecordButtonClick = () => {
    if (isAnalyzing) return;
    if (recordingState === 'idle' || recordingState === 'stopped') {
      startRecording();
    } else {
      stopRecording();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-full h-20 bg-muted/50 rounded-lg flex items-center justify-center relative overflow-hidden">
        {recordingState === 'recording' ? (
          <canvas ref={canvasRef} className="w-full h-full" />
        ) : (
          <Waves className="h-8 w-8 text-muted-foreground" />
        )}
      </div>
      <Button onClick={handleRecordButtonClick} disabled={isAnalyzing} size="lg" className="w-full">
        {isAnalyzing ? (
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground"></div>
            Analyzing...
          </div>
        ) : recordingState === 'recording' ? (
          <>
            <Square className="mr-2 h-5 w-5 animate-pulse" /> Stop Recording
          </>
        ) : (
          <>
            <Mic className="mr-2 h-5 w-5" /> Start Recording
          </>
        )}
      </Button>
      {(recordingState === 'idle' && !isAnalyzing) && <p className="text-sm text-muted-foreground">Press start and record a 5-10 second sample.</p>}
    </div>
  );
}
