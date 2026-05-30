import React, { useState, useEffect } from 'react';
import { useGamificationStore } from '../../stores/useGamificationStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { Trophy, Star, Flame, Medal, Crown, ChevronUp, Lock, Sparkles, Users, TrendingUp, Gift, ArrowLeft } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const TIER_ICONS = { bronze: Medal, silver: Star, gold: Trophy, platinum: Crown };
const TIER_GRADIENTS = {
  bronze: 'from-amber-700 to-orange-500',
  silver: 'from-gray-400 to-gray-200',
  gold: 'from-yellow-500 to-amber-300',
  platinum: 'from-purple-400 to-indigo-200',
};

export const GamificationPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    xp, level, loginStreak, achievements, unlockedAchievements,
    getCurrentTier, getNextTier, getProgressToNextTier, unlockAchievement,
    tierConfig, leaderboard, checkLoginStreak,
  } = useGamificationStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [celebrateId, setCelebrateId] = useState(null);

  useEffect(() => { checkLoginStreak(); }, []);

  const currentTier = getCurrentTier();
  const nextTier = getNextTier();
  const progress = getProgressToNextTier();
  const TierIcon = TIER_ICONS[currentTier.key] || Medal;

  const handleClaimAchievement = (id) => {
    const result = unlockAchievement(id);
    if (result) {
      setCelebrateId(id);
      setTimeout(() => setCelebrateId(null), 2000);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'leaderboard', label: 'Leaderboard', icon: Users },
    { id: 'rewards', label: 'Rewards', icon: Gift },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" /> Rewards & Achievements
              </h1>
              <p className="text-xs text-gray-500">Level up and unlock exclusive perks</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-full">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span className="text-xs font-bold text-orange-400">{loginStreak}-day streak</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* XP & Tier Banner */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className={`relative overflow-hidden p-8 border-white/10 bg-gradient-to-br ${TIER_GRADIENTS[currentTier.key]} bg-opacity-10`}>
            <div className="absolute inset-0 bg-black/70" />
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
              <div className="w-24 h-24 rounded-2xl bg-black/40 border border-white/20 flex items-center justify-center">
                <TierIcon className="w-12 h-12" style={{ color: currentTier.color }} />
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <span className="text-2xl font-black">{user?.name || 'Player'}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black tracking-wider border" style={{ borderColor: currentTier.color + '50', color: currentTier.color, background: currentTier.color + '15' }}>
                    {currentTier.name.toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mt-1">Level {level} • {xp} XP Total</p>
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                    <span>{currentTier.name}</span>
                    <span>{nextTier ? `${nextTier.name} (${nextTier.minXP} XP)` : 'MAX TIER'}</span>
                  </div>
                  <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden border border-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(to right, ${currentTier.color}, ${nextTier?.color || currentTier.color})` }}
                    />
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">{nextTier ? `${nextTier.minXP - xp} XP until ${nextTier.name}` : 'Maximum tier reached! 🎉'}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">{xp}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mt-1">Total XP</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id ? 'bg-[#6C47FF]/20 text-[#a78bfa] border border-[#6C47FF]/20' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Level', value: level, icon: ChevronUp, color: '#6C47FF' },
                { label: 'Achievements', value: `${unlockedAchievements.length}/${achievements.length}`, icon: Trophy, color: '#FFD700' },
                { label: 'Login Streak', value: `${loginStreak}d`, icon: Flame, color: '#F97316' },
                { label: 'XP This Week', value: '+75', icon: Sparkles, color: '#00C896' },
              ].map((stat, i) => (
                <Card key={i} className="p-4 bg-white/5 border-white/10 text-center">
                  <stat.icon className="w-6 h-6 mx-auto mb-2" style={{ color: stat.color }} />
                  <p className="text-2xl font-black text-white">{stat.value}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-1">{stat.label}</p>
                </Card>
              ))}
            </div>
            <Card className="p-6 bg-white/5 border-white/10">
              <h3 className="font-bold mb-4 flex items-center gap-2"><Gift className="w-4 h-4 text-[#00C896]" /> Current Tier Perks</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentTier.perks.map((perk, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-300 p-2 bg-white/5 rounded-lg">
                    <span className="w-5 h-5 rounded-full bg-[#00C896]/20 flex items-center justify-center text-[10px]">✓</span>
                    {perk}
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievements.map((a, i) => {
              const unlocked = unlockedAchievements.includes(a.id);
              const celebrating = celebrateId === a.id;
              return (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className={`p-5 border-white/10 transition-all ${unlocked ? 'bg-white/5' : 'bg-black/30 opacity-60'} ${celebrating ? 'ring-2 ring-yellow-500/50 animate-pulse' : ''}`}>
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${unlocked ? 'bg-white/10' : 'bg-white/5'}`}>
                        {unlocked ? a.icon : <Lock className="w-5 h-5 text-gray-600" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm">{a.title}</h4>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/10" style={{ color: TIER_GRADIENTS[a.tier] ? '#a78bfa' : '#666' }}>
                            +{a.xp} XP
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{a.desc}</p>
                        {unlocked && (
                          <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold text-[#00C896]">
                            <span className="w-3 h-3 rounded-full bg-[#00C896]/20 flex items-center justify-center text-[8px]">✓</span>
                            Unlocked
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card className="overflow-hidden bg-white/5 border-white/10">
              <div className="p-4 border-b border-white/5">
                <h3 className="font-bold flex items-center gap-2"><Users className="w-4 h-4 text-[#6C47FF]" /> Global Leaderboard</h3>
              </div>
              {leaderboard.map((entry, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-4 px-6 py-4 border-b border-white/5 last:border-none transition-colors ${
                    entry.isUser ? 'bg-[#6C47FF]/10' : 'hover:bg-white/5'
                  }`}
                >
                  <span className={`w-8 text-center font-black text-lg ${
                    entry.rank === 1 ? 'text-yellow-500' : entry.rank === 2 ? 'text-gray-400' : entry.rank === 3 ? 'text-orange-400' : 'text-gray-600'
                  }`}>
                    {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : `#${entry.rank}`}
                  </span>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6C47FF]/30 to-[#00C896]/30 border border-white/10 flex items-center justify-center text-xs font-bold">
                    {entry.avatar}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium text-sm ${entry.isUser ? 'text-[#a78bfa]' : 'text-white'}`}>{entry.name} {entry.isUser && '(You)'}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">{entry.tier}</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-gray-300">{entry.xp.toLocaleString()} XP</span>
                </div>
              ))}
            </Card>
          </motion.div>
        )}

        {/* Rewards Tab */}
        {activeTab === 'rewards' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h3 className="text-lg font-bold">Tier Rewards & Benefits</h3>
            {Object.entries(tierConfig).map(([key, config]) => {
              const Icon = TIER_ICONS[key] || Medal;
              const isCurrentOrBelow = xp >= config.minXP;
              return (
                <Card key={key} className={`p-5 border-white/10 ${isCurrentOrBelow ? 'bg-white/5' : 'bg-black/30 opacity-50'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center">
                      <Icon className="w-7 h-7" style={{ color: config.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold" style={{ color: config.color }}>{config.name} Tier</h4>
                        <span className="text-[10px] text-gray-500 font-mono">{config.minXP}+ XP</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {config.perks.map((perk, i) => (
                          <span key={i} className="text-[10px] px-2 py-1 bg-white/5 border border-white/10 rounded-full text-gray-400">
                            {perk}
                          </span>
                        ))}
                      </div>
                    </div>
                    {isCurrentOrBelow ? (
                      <span className="text-xs font-bold text-[#00C896]">✓ Unlocked</span>
                    ) : (
                      <span className="text-xs text-gray-600 font-mono">{config.minXP - xp} XP left</span>
                    )}
                  </div>
                </Card>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
};
