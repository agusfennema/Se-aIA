import { useEffect, useState } from "react";

const STORAGE_KEY = "senaia_mvp_progress_v1";

const DEFAULT_PROGRESS = {
  completedLetters: [],
  exerciseResults: {},
};

export function useProgress() {
  const [progress, setProgress] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw);
      return {
        completedLetters: Array.isArray(parsed.completedLetters)
          ? parsed.completedLetters
          : [],
        exerciseResults:
          parsed.exerciseResults && typeof parsed.exerciseResults === "object"
            ? parsed.exerciseResults
            : {},
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [progress]);

  const markLetterCompleted = (letter) => {
    setProgress((prev) => ({
      ...prev,
      completedLetters: prev.completedLetters.includes(letter)
        ? prev.completedLetters
        : [...prev.completedLetters, letter],
    }));
  };

  const saveExerciseResult = (exerciseId, result) => {
    setProgress((prev) => ({
      ...prev,
      exerciseResults: {
        ...prev.exerciseResults,
        [exerciseId]: result,
      },
    }));
  };

  const resetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignorar
    }
  };

  return {
    completedLetters: progress.completedLetters,
    exerciseResults: progress.exerciseResults,
    markLetterCompleted,
    saveExerciseResult,
    resetProgress,
  };
}