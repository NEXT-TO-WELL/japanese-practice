export type Rating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsResult {
  nextReview: number;
  interval: number;
  easeFactor: number;
  repetitions: number;
}

export function calcSrs(
  rating: Rating,
  interval: number,
  easeFactor: number,
  repetitions: number,
): SrsResult {
  const now = Date.now();
  let newInterval = interval;
  let newEase = easeFactor;
  let newReps = repetitions;

  if (rating === 'again') {
    newInterval = 1;
    newReps = 0;
    newEase = Math.max(1.3, easeFactor - 0.2);
  } else {
    newReps += 1;
    if (newReps === 1) {
      if (rating === 'easy') newInterval = 7;
      else if (rating === 'good') newInterval = 3;
      else if (rating === 'hard') newInterval = 2;
      else newInterval = 1;
    } else if (newReps === 2) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * easeFactor);
    }
    if (rating === 'hard') newEase = Math.max(1.3, easeFactor - 0.15);
    if (rating === 'easy') newEase = Math.min(2.5, easeFactor + 0.1);
  }

  return {
    nextReview: now + newInterval * 24 * 60 * 60 * 1000,
    interval: newInterval,
    easeFactor: newEase,
    repetitions: newReps,
  };
}

export function isDue(word: { nextReview: number }): boolean {
  return Date.now() >= word.nextReview;
}
