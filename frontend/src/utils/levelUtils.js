/**
 * Calculates level label and progress from total points.
 * Level increases every 100 XP.
 */
export const calculateLevel = (totalPoints = 0) => {
  const level = Math.floor(totalPoints / 100) + 1;
  const xpInCurrentLevel = totalPoints % 100;
  const xpToNextLevel = 100;
  const progressPercent = (xpInCurrentLevel / xpToNextLevel) * 100;

  return { level, xpInCurrentLevel, xpToNextLevel, progressPercent };
};

export const getLevelTitle = (level) => {
  if (level >= 20) return 'Grandmaster';
  if (level >= 15) return 'Legend';
  if (level >= 10) return 'Expert';
  if (level >= 7) return 'Adept';
  if (level >= 5) return 'Apprentice';
  if (level >= 3) return 'Novice';
  return 'Beginner';
};

export const getLevelColor = (level) => {
  if (level >= 20) return '#FFD700';
  if (level >= 15) return '#FF6B6B';
  if (level >= 10) return '#A855F7';
  if (level >= 7) return '#3B82F6';
  if (level >= 5) return '#10B981';
  if (level >= 3) return '#6366F1';
  return '#94A3B8';
};
