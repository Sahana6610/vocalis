"use client";

interface RiskScoreDisplayProps {
  score: number | null;
  assessment: string | null;
}

export function RiskScoreDisplay({ score, assessment }: RiskScoreDisplayProps) {
  const getRiskColor = (s: number | null) => {
    if (s === null) return 'hsl(var(--muted))';
    if (s < 31) return 'hsl(var(--chart-2))';
    if (s < 71) return 'hsl(var(--chart-4))';
    return 'hsl(var(--destructive))';
  };
  
  const circumference = 2 * Math.PI * 45;
  const offset = score !== null ? circumference - (score / 100) * circumference : circumference;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative w-48 h-48">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                    className="text-muted"
                    strokeWidth="8"
                    stroke="currentColor"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                />
                <circle
                    className="transform -rotate-90 origin-center transition-all duration-1000 ease-out"
                    style={{ stroke: getRiskColor(score) }}
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                {score !== null ? (
                    <>
                        <span 
                          className="text-5xl font-bold font-headline" 
                          style={{ color: getRiskColor(score) }}
                        >
                          {Math.round(score)}
                        </span>
                        <span className="text-sm text-muted-foreground">/ 100</span>
                    </>
                ) : (
                    <span className="text-4xl font-bold font-headline text-muted-foreground">--</span>
                )}
            </div>
        </div>
        <div className="mt-2">
            <h3 className="text-lg font-semibold text-foreground">Fever Risk Score</h3>
            <p 
              className="text-lg font-medium capitalize"
              style={{ color: getRiskColor(score) }}
            >
              {assessment || 'No data yet'}
            </p>
        </div>
    </div>
  );
}
