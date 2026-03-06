import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getHabits, completeHabit, getStreaks, getPoints,
  getUserAchievements, getWeeklyLogs
} from '../services/api';
import { calculateLevel, getLevelTitle, getLevelColor } from '../utils/levelUtils';
import ProgressChart from '../components/ProgressChart';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [habits, setHabits] = useState([]);
  const [streaks, setStreaks] = useState([]);
  const [points, setPoints] = useState({ totalPoints: 0, level: 1 });
  const [achievements, setAchievements] = useState([]);
  const [weeklyLogs, setWeeklyLogs] = useState([]);
  const [completedToday, setCompletedToday] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [habitsRes, streaksRes, pointsRes, achievementsRes, logsRes] = await Promise.all([
        getHabits(), getStreaks(), getPoints(), getUserAchievements(), getWeeklyLogs()
      ]);
      setHabits(habitsRes.data);
      setStreaks(streaksRes.data);
      setPoints(pointsRes.data);
      setAchievements(achievementsRes.data);
      setWeeklyLogs(logsRes.data);

      // Determine which habits are already completed today
      const today = new Date().toISOString().split('T')[0];
      const todayCompleted = new Set(
        logsRes.data
          .filter(log => log.completedDate === today)
          .map(log => log.habitId)
      );
      setCompletedToday(todayCompleted);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleComplete = async (habitId) => {
    try {
      const res = await completeHabit(habitId);
      const data = res.data;

      if (data.alreadyCompleted) {
        toast('Already completed today! ✓', { icon: '⚡' });
        return;
      }

      setCompletedToday(prev => new Set([...prev, habitId]));
      setPoints(data.points);
      setStreaks(prev => {
        const idx = prev.findIndex(s => s.habitId === habitId);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = data.streak;
          return updated;
        }
        return [...prev, data.streak];
      });

      if (data.newAchievements?.length > 0) {
        data.newAchievements.forEach(ua => {
          toast.success(`🏆 Achievement unlocked: ${ua.achievement?.name || 'New achievement'}!`);
        });
        setAchievements(prev => [...prev, ...data.newAchievements]);
      }

      toast.success(`+10 XP earned! 🔥`);
    } catch (err) {
      toast.error('Failed to mark habit complete');
    }
  };

  const getStreakForHabit = (habitId) => {
    return streaks.find(s => s.habitId === habitId);
  };

  const levelInfo = calculateLevel(points?.totalPoints || 0);
  const levelTitle = getLevelTitle(levelInfo.level);
  const levelColor = getLevelColor(levelInfo.level);

  const completedCount = completedToday.size;
  const totalCount = habits.length;

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Loading your habits...</p>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        {/* Stats Row */}
        <div className="stats-grid">
          <div className="stat-card glass">
            <div className="stat-emoji">📋</div>
            <div>
              <h3>{completedCount}/{totalCount}</h3>
              <p>Done Today</p>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-emoji">🔥</div>
            <div>
              <h3>{Math.max(...(streaks.map(s => s.currentStreak || 0)), 0)}</h3>
              <p>Best Streak</p>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-emoji">⭐</div>
            <div>
              <h3>{points?.totalPoints || 0} XP</h3>
              <p>Total Points</p>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-emoji">🏆</div>
            <div>
              <h3>{achievements.length}</h3>
              <p>Achievements</p>
            </div>
          </div>
        </div>

        {/* Level Card */}
        <div className="level-card glass">
          <div className="level-header">
            <span className="level-badge" style={{ color: levelColor }}>
              ⚡ Level {levelInfo.level}
            </span>
            <span className="level-title" style={{ color: levelColor }}>{levelTitle}</span>
          </div>
          <div className="xp-bar-bg">
            <div
              className="xp-bar-fill"
              style={{ width: `${levelInfo.progressPercent}%`, background: levelColor }}
            />
          </div>
          <div className="xp-label">
            {levelInfo.xpInCurrentLevel} / {levelInfo.xpToNextLevel} XP to Level {levelInfo.level + 1}
          </div>
        </div>

        <div className="dashboard-columns">
          {/* Habit List */}
          <section className="habits-section">
            <div className="section-header">
              <h2>Today's Habits</h2>
              <button className="btn-secondary" onClick={() => navigate('/habits')}>
                Manage
              </button>
            </div>

            {habits.length === 0 ? (
              <div className="empty-state">
                <p>No habits yet! Create your first habit 🌱</p>
                <button className="btn-primary" onClick={() => navigate('/habits')}>
                  Add Habit
                </button>
              </div>
            ) : (
              <div className="habit-list">
                {habits.map(habit => {
                  const streak = getStreakForHabit(habit.id);
                  const done = completedToday.has(habit.id);
                  return (
                    <div key={habit.id} className={`habit-card glass ${done ? 'habit-done' : ''}`}>
                      <div className="habit-info">
                        <div className="habit-title">{habit.title}</div>
                        <div className="habit-meta">
                          {habit.frequency && <span className="tag">{habit.frequency}</span>}
                          {streak && streak.currentStreak > 0 && (
                            <span className="streak-badge">🔥 {streak.currentStreak} day streak</span>
                          )}
                        </div>
                        {habit.description && (
                          <div className="habit-desc">{habit.description}</div>
                        )}
                      </div>
                      <button
                        className={`complete-btn ${done ? 'done' : ''}`}
                        onClick={() => !done && handleComplete(habit.id)}
                        disabled={done}
                        title={done ? 'Completed today!' : 'Mark complete'}
                      >
                        {done ? '✓' : '○'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right Column */}
          <aside className="dashboard-aside">
            {/* Weekly Chart */}
            <div className="chart-card glass">
              <h3>Weekly Progress</h3>
              <ProgressChart logs={weeklyLogs} habits={habits} />
            </div>

            {/* Recent Achievements */}
            <div className="achievements-preview glass">
              <div className="section-header">
                <h3>Achievements</h3>
                <button className="btn-text" onClick={() => navigate('/achievements')}>View all</button>
              </div>
              {achievements.length === 0 ? (
                <p className="muted">Complete habits to earn achievements!</p>
              ) : (
                <div className="achievement-badges">
                  {achievements.slice(0, 6).map((ua) => (
                    <div key={ua.id} className="achievement-badge" title={ua.achievement?.name}>
                      {ua.achievement?.icon || '🏅'}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
