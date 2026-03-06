export interface Problem {
  num1: number; // 3-digit
  num2: number; // 1-digit
  steps: Step[];
}

export interface Step {
  type: 'result' | 'carry';
  position: number; // 0 for units, 1 for tens, 2 for hundreds, 3 for thousands
  correctValue: string;
  label: string;
}

export interface GameState {
  problems: Problem[];
  currentProblemIndex: number;
  currentStepIndex: number;
  attempts: number;
  score: number;
  isFinished: boolean;
  userInputs: Record<string, string>; // key: "stepIndex", value: user input
  showAnswer: boolean;
}
