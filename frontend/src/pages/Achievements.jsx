import { useState, useEffect } from 'react';
import { getUserAchievements, getAllAchievements } from '../services/api';
import Navbar from '../components/Navbar';

export default function Achievements() {
  const [userAchievements, setUserAchievements] = useState([]);
  const [allAchievements, setAllAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [userRes, allRes] = await Promise.all([
          getUserAchievements(), getAllAchievements()
        ]);
        setUserAchievements(userRes.data);
        setAllAchievements(allRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const unlockedIds = new Set(userAchievements.map(ua => ua.achievementId));

  const defaultAchievements = [
    { id: 'a1', name: '7-Day Streak', description: 'Maintain a 7-day streak on any habit', icon: '🔥', requiredType: 'streak', requiredValue: 7 },
    { id: 'a2', name: '30-Day Streak', description: 'Maintain a 30-day streak on any habit', icon: '🌟', requiredType: 'streak', requiredValue: 30 },
    { id: 'a3', name: '100 Completions', description: 'Complete habits 100 times total', icon: '💯', requiredType: 'completions', requiredValue: 100 },
    { id: 'a4', name: 'First Step', description: 'Complete your first habit', icon: '👣', requiredType: 'completions', requiredValue: 1 },
    { id: 'a5', name: '10-Day Streak', description: 'Maintain a 10-day streak', icon: '⚡', requiredType: 'streak', requiredValue: 10 },
    { id: 'a6', name: '50 Completions', description: 'Complete habits 50 times total', icon: '🏅', requiredType: 'completions', requiredValue: 50 },
  ];

  const displayAchievements = allAchievements.length > 0 ? allAchievements : defaultAchievements;
  const unlockedCount = userAchievements.length;
  const totalCount = displayAchievements.length;

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <h1>Achievements</h1>
          <div className="achievement-count-badge">
            {unlockedCount} / {totalCount} Unlocked
          </div>
        </div>

        {/* Progress Bar */}
        <div className="achievement-progress glass">
          <div className="achievement-progress-bar">
            <div
              className="achievement-progress-fill"
              style={{ width: totalCount > 0 ? `${(unlockedCount / totalCount) * 100}%` : '0%' }}
            />
          </div>
          <span>{Math.round(totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0)}% Complete</span>
        </div>

        {loading ? (
          <div className="loading-screen"><div className="loading-spinner" /></div>
        ) : (
          <div className="achievements-grid">
            {displayAchievements.map(achievement => {
              const isUnlocked = unlockedIds.has(achievement.id) || 
                userAchievements.some(ua => ua.achievement?.name === achievement.name);
              const unlockedData = userAchievements.find(
                ua => ua.achievement?.name === achievement.name
              );

              return (
                <div
                  key={achievement.id}
                  className={`achievement-card glass ${isUnlocked ? 'unlocked' : 'locked'}`}
                >
                  <div className="achievement-icon">{achievement.icon || '🏆'}</div>
                  <div className="achievement-body">
                    <h3>{achievement.name}</h3>
                    <p>{achievement.description}</p>
                    {isUnlocked && unlockedData?.unlockedAt && (
                      <span className="unlocked-date">
                        ✓ Unlocked {new Date(unlockedData.unlockedAt).toLocaleDateString()}
                      </span>
                    )}
                    {!isUnlocked && (
                      <span className="locked-hint">
                        🔒 {achievement.requiredType === 'streak'
                          ? `Reach a ${achievement.requiredValue}-day streak`
                          : `Complete ${achievement.requiredValue} habits`}
                      </span>
                    )}
                  </div>
                  {isUnlocked && <div className="achievement-checkmark">✓</div>}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
