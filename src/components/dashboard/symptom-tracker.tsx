"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const SYMPTOMS = [
  { id: "cough", label: "Cough" },
  { id: "fatigue", label: "Fatigue" },
  { id: "sore_throat", label: "Sore Throat" },
  { id: "headache", label: "Headache" },
  { id: "body_aches", label: "Body Aches" },
];

interface SymptomTrackerProps {
  selectedSymptoms: string[];
  onSymptomsChange: (symptoms: string[]) => void;
  disabled: boolean;
}

export function SymptomTracker({ selectedSymptoms, onSymptomsChange, disabled }: SymptomTrackerProps) {
  const handleCheckedChange = (symptomId: string, checked: boolean) => {
    if (checked) {
      onSymptomsChange([...selectedSymptoms, symptomId]);
    } else {
      onSymptomsChange(selectedSymptoms.filter((s) => s !== symptomId));
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-foreground">Track Symptoms</h3>
      <div className="grid grid-cols-2 gap-4">
        {SYMPTOMS.map((symptom) => (
          <div key={symptom.id} className="flex items-center space-x-2">
            <Checkbox
              id={symptom.id}
              checked={selectedSymptoms.includes(symptom.id)}
              onCheckedChange={(checked) => handleCheckedChange(symptom.id, checked as boolean)}
              disabled={disabled}
            />
            <Label htmlFor={symptom.id} className="text-sm font-normal text-muted-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              {symptom.label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}
