/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, RefreshCcw, ArrowRight, Trophy, AlertCircle } from 'lucide-react';
import { Problem, Step } from './types';

const generateProblem = (): Problem => {
  const num1 = Math.floor(Math.random() * 900) + 100; // 100-999
  const num2 = Math.floor(Math.random() * 8) + 2;   // 2-9
  
  const steps: Step[] = [];
  
  const d1 = Math.floor(num1 / 100);
  const d2 = Math.floor((num1 % 100) / 10);
  const d3 = num1 % 10;
  
  // Step 1: Units
  const prod1 = d3 * num2;
  const res1 = prod1 % 10;
  const carry1 = Math.floor(prod1 / 10);
  
  steps.push({ type: 'result', position: 0, correctValue: res1.toString(), label: `Умножаем единицы: ${d3} * ${num2} = ${prod1}` });
  if (carry1 > 0) {
    steps.push({ type: 'carry', position: 1, correctValue: carry1.toString(), label: `Записываем ${res1}, запоминаем ${carry1}` });
  }

  // Step 2: Tens
  const prod2 = d2 * num2 + carry1;
  const res2 = prod2 % 10;
  const carry2 = Math.floor(prod2 / 10);
  
  steps.push({ type: 'result', position: 1, correctValue: res2.toString(), label: `Умножаем десятки: ${d2} * ${num2} + ${carry1} = ${prod2}` });
  if (carry2 > 0) {
    steps.push({ type: 'carry', position: 2, correctValue: carry2.toString(), label: `Записываем ${res2}, запоминаем ${carry2}` });
  }

  // Step 3: Hundreds
  const prod3 = d1 * num2 + carry2;
  const res3 = prod3 % 10;
  const carry3 = Math.floor(prod3 / 10);
  
  steps.push({ type: 'result', position: 2, correctValue: res3.toString(), label: `Умножаем сотни: ${d1} * ${num2} + ${carry2} = ${prod3}` });
  if (carry3 > 0) {
    steps.push({ type: 'result', position: 3, correctValue: carry3.toString(), label: `Записываем ${res3}, а ${carry3} переносим в тысячи` });
  }

  return { num1, num2, steps };
};

export default function App() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [currentProblemIdx, setCurrentProblemIdx] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [userInputs, setUserInputs] = useState<Record<number, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info', message: string } | null>(null);

  useEffect(() => {
    const newProblems = Array.from({ length: 10 }, generateProblem);
    setProblems(newProblems);
  }, []);

  const currentProblem = problems[currentProblemIdx];
  const currentStep = currentProblem?.steps[currentStepIdx];

  const handleInput = (val: string) => {
    if (feedback?.type === 'success' || feedback?.type === 'info') return;
    
    const input = val.trim();
    if (input === '') return;

    if (input === currentStep.correctValue) {
      setFeedback({ type: 'success', message: 'Правильно!' });
      setUserInputs(prev => ({ ...prev, [currentStepIdx]: input }));
      setScore(prev => prev + (attempts === 0 ? 1 : 0.5));
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 2) {
        setFeedback({ type: 'info', message: `Неверно. Правильный ответ: ${currentStep.correctValue}` });
        setUserInputs(prev => ({ ...prev, [currentStepIdx]: currentStep.correctValue }));
      } else {
        setFeedback({ type: 'error', message: 'Попробуй еще раз!' });
      }
    }
  };

  const nextStep = () => {
    setFeedback(null);
    setAttempts(0);
    if (currentStepIdx < currentProblem.steps.length - 1) {
      setCurrentStepIdx(prev => prev + 1);
    } else {
      if (currentProblemIdx < problems.length - 1) {
        setCurrentProblemIdx(prev => prev + 1);
        setCurrentStepIdx(0);
        setUserInputs({});
      } else {
        setIsFinished(true);
      }
    }
  };

  const restart = () => {
    const newProblems = Array.from({ length: 10 }, generateProblem);
    setProblems(newProblems);
    setCurrentProblemIdx(0);
    setCurrentStepIdx(0);
    setAttempts(0);
    setUserInputs({});
    setIsFinished(false);
    setScore(0);
    setFeedback(null);
  };

  if (problems.length === 0) return null;

  if (isFinished) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-black/5"
        >
          <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Тренировка окончена!</h1>
          <p className="text-gray-500 mb-6 text-lg">Твой результат: <span className="font-bold text-black">{Math.round(score)}</span> из {problems.length}</p>
          <button 
            onClick={restart}
            className="w-full bg-black text-white py-4 rounded-2xl font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-5 h-5" /> Попробовать снова
          </button>
        </motion.div>
      </div>
    );
  }

  const num1Str = currentProblem.num1.toString().padStart(3, ' ');
  const num2Str = currentProblem.num2.toString();

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-gray-900 font-sans p-4 md:p-8 flex flex-col items-center">
      <header className="w-full max-w-2xl mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Умножение в столбик</h1>
          <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold">Пример {currentProblemIdx + 1} из {problems.length}</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-full shadow-sm border border-black/5 font-mono text-sm">
          Счет: {Math.round(score)}
        </div>
      </header>

      <main className="w-full max-w-2xl bg-white rounded-3xl shadow-xl p-8 md:p-12 border border-black/5 relative overflow-hidden">
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

        <div className="relative z-10 flex flex-col items-center">
          {/* Multiplication Area */}
          <div className="font-mono text-4xl md:text-6xl flex flex-col items-end gap-2 mb-12 select-none">
            {/* Carry Row */}
            <div className="flex gap-4 h-12 items-end">
              {[2, 1].map(pos => {
                const stepIdx = currentProblem.steps.findIndex(s => s.type === 'carry' && s.position === pos);
                const isCurrent = currentStepIdx === stepIdx;
                const value = stepIdx !== -1 && (userInputs[stepIdx] || (isCurrent && feedback ? '' : ''));
                const isVisible = stepIdx !== -1 && (stepIdx <= currentStepIdx);
                
                return (
                  <div key={pos} className="w-10 md:w-14 flex justify-center">
                    {isVisible && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-xl md:text-2xl font-bold ${isCurrent ? 'text-blue-500 animate-pulse' : 'text-gray-400'}`}
                      >
                        {userInputs[stepIdx] || '?'}
                      </motion.div>
                    )}
                  </div>
                );
              })}
              <div className="w-10 md:w-14" /> {/* Spacer for units */}
            </div>

            {/* Numbers Row */}
            <div className="flex gap-4 border-b-4 border-black pb-2 relative">
              <span className="absolute left-[-1.5em] top-1/2 -translate-y-1/2 text-3xl">×</span>
              {num1Str.split('').map((d, i) => (
                <div key={i} className="w-10 md:w-14 text-center">{d}</div>
              ))}
            </div>
            <div className="flex gap-4">
              <div className="w-10 md:w-14 text-center">{num2Str}</div>
            </div>

            {/* Result Row */}
            <div className="flex gap-4 pt-2">
              {[3, 2, 1, 0].map(pos => {
                const stepIdx = currentProblem.steps.findIndex(s => s.type === 'result' && s.position === pos);
                const isCurrent = currentStepIdx === stepIdx;
                const isVisible = stepIdx !== -1 && (stepIdx <= currentStepIdx);
                
                return (
                  <div key={pos} className="w-10 md:w-14 h-14 md:h-20 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl relative">
                    {isVisible && (
                      <motion.div 
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`text-4xl md:text-6xl font-bold ${isCurrent ? 'text-blue-600' : 'text-black'}`}
                      >
                        {userInputs[stepIdx] || ''}
                        {isCurrent && !userInputs[stepIdx] && (
                          <span className="animate-bounce">?</span>
                        )}
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Instruction & Input Area */}
          <div className="w-full bg-gray-50 rounded-2xl p-6 border border-black/5">
            <div className="flex items-start gap-4 mb-6">
              <div className="bg-black text-white w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                {currentStepIdx + 1}
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Текущий шаг</h3>
                <p className="text-gray-600">{currentStep.label}</p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!feedback ? (
                <motion.div 
                  key="input"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-wrap gap-3 justify-center"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                    <button
                      key={num}
                      onClick={() => handleInput(num.toString())}
                      className="w-12 h-12 md:w-14 md:h-14 bg-white border border-black/10 rounded-xl text-xl font-bold hover:bg-black hover:text-white transition-all shadow-sm active:scale-95"
                    >
                      {num}
                    </button>
                  ))}
                </motion.div>
              ) : (
                <motion.div 
                  key="feedback"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-4 rounded-xl flex items-center justify-between ${
                    feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
                    feedback.type === 'error' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 
                    'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {feedback.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : 
                     feedback.type === 'error' ? <XCircle className="w-6 h-6" /> : 
                     <AlertCircle className="w-6 h-6" />}
                    <span className="font-semibold">{feedback.message}</span>
                  </div>
                  {(feedback.type === 'success' || feedback.type === 'info') ? (
                    <button 
                      onClick={nextStep}
                      className="bg-white px-4 py-2 rounded-lg shadow-sm text-sm font-bold flex items-center gap-2 hover:bg-gray-50 transition-colors"
                    >
                      Далее <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : feedback.type === 'error' ? (
                    <button 
                      onClick={() => setFeedback(null)}
                      className="bg-white px-4 py-2 rounded-lg shadow-sm text-sm font-bold flex items-center gap-2 hover:bg-gray-50 transition-colors"
                    >
                      Еще раз <RefreshCcw className="w-4 h-4" />
                    </button>
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="mt-8 text-gray-400 text-sm">
        Умножай по шагам. У тебя есть 2 попытки на каждый шаг.
      </footer>
    </div>
  );
}
