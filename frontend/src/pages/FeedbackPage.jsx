import React, { useState } from 'react';
import { ClipboardList, Plus, Trash2, GripVertical, ArrowLeft, BarChart3, Eye, Send, Star, Hash, AlignLeft, CheckSquare, List, ToggleLeft, Save, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const QUESTION_TYPES = [
  { id: 'rating', label: 'Star Rating', icon: Star },
  { id: 'scale', label: 'Number Scale (1-10)', icon: Hash },
  { id: 'text', label: 'Open Text', icon: AlignLeft },
  { id: 'multiple', label: 'Multiple Choice', icon: CheckSquare },
  { id: 'dropdown', label: 'Dropdown', icon: List },
  { id: 'boolean', label: 'Yes / No', icon: ToggleLeft },
];

const DEFAULT_SURVEYS = [
  {
    id: 's1', title: 'Post-Event Satisfaction Survey', eventTitle: 'TechNova Summit 2026', status: 'active', responses: 47,
    questions: [
      { id: 'q1', type: 'rating', text: 'How would you rate the overall event experience?', required: true },
      { id: 'q2', type: 'scale', text: 'How likely are you to recommend this event? (1-10)', required: true },
      { id: 'q3', type: 'multiple', text: 'Which sessions did you attend?', required: false, options: ['Keynote', 'Workshop A', 'Workshop B', 'Panel Discussion', 'Networking'] },
      { id: 'q4', type: 'text', text: 'What was your favorite part of the event?', required: false },
      { id: 'q5', type: 'boolean', text: 'Would you attend a future edition?', required: true },
    ],
  },
];

const MOCK_RESPONSES = {
  q1: { avg: 4.3, distribution: [2, 5, 12, 15, 13] },
  q2: { avg: 8.2 },
  q3: { distribution: { 'Keynote': 42, 'Workshop A': 31, 'Workshop B': 28, 'Panel Discussion': 35, 'Networking': 38 } },
  q5: { yes: 41, no: 6 },
};

const QuestionEditor = ({ question, onUpdate, onDelete, index }) => {
  const [expanded, setExpanded] = useState(false);
  const TypeIcon = QUESTION_TYPES.find(t => t.id === question.type)?.icon || AlignLeft;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="border border-white/10 rounded-xl bg-white/5 overflow-hidden"
    >
      <div className="flex items-center gap-3 p-4">
        <GripVertical className="w-4 h-4 text-gray-600 cursor-grab flex-shrink-0" />
        <span className="text-xs font-mono text-gray-600 w-6">#{index + 1}</span>
        <TypeIcon className="w-4 h-4 text-[#6C47FF] flex-shrink-0" />
        <input
          value={question.text}
          onChange={(e) => onUpdate({ ...question, text: e.target.value })}
          className="flex-1 bg-transparent text-sm text-white outline-none font-medium"
          placeholder="Enter your question..."
        />
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1.5 rounded hover:bg-white/10 text-gray-500"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/5 p-4 space-y-3"
          >
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-1">Type</label>
                <select
                  value={question.type}
                  onChange={(e) => onUpdate({ ...question, type: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white outline-none focus:border-[#6C47FF]"
                >
                  {QUESTION_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer mt-4">
                <input
                  type="checkbox"
                  checked={question.required}
                  onChange={(e) => onUpdate({ ...question, required: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-700"
                />
                <span className="text-xs text-gray-400">Required</span>
              </label>
            </div>

            {(question.type === 'multiple' || question.type === 'dropdown') && (
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-1">Options (one per line)</label>
                <textarea
                  value={(question.options || []).join('\n')}
                  onChange={(e) => onUpdate({ ...question, options: e.target.value.split('\n').filter(Boolean) })}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#6C47FF] font-mono"
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const FeedbackPage = () => {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState(DEFAULT_SURVEYS);
  const [activeSurvey, setActiveSurvey] = useState(surveys[0]);
  const [view, setView] = useState('builder');
  const [newTitle, setNewTitle] = useState('');

  const handleAddQuestion = (type = 'text') => {
    const newQ = {
      id: `q_${Date.now()}`,
      type,
      text: '',
      required: false,
      options: type === 'multiple' || type === 'dropdown' ? ['Option 1', 'Option 2'] : undefined,
    };
    const updated = { ...activeSurvey, questions: [...activeSurvey.questions, newQ] };
    setActiveSurvey(updated);
    setSurveys(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleUpdateQuestion = (idx, updatedQ) => {
    const questions = [...activeSurvey.questions];
    questions[idx] = updatedQ;
    const updated = { ...activeSurvey, questions };
    setActiveSurvey(updated);
    setSurveys(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleDeleteQuestion = (idx) => {
    const questions = activeSurvey.questions.filter((_, i) => i !== idx);
    const updated = { ...activeSurvey, questions };
    setActiveSurvey(updated);
    setSurveys(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleCreateSurvey = () => {
    if (!newTitle.trim()) return;
    const newSurvey = {
      id: `s_${Date.now()}`,
      title: newTitle,
      eventTitle: 'New Event',
      status: 'draft',
      responses: 0,
      questions: [],
    };
    setSurveys(prev => [newSurvey, ...prev]);
    setActiveSurvey(newSurvey);
    setNewTitle('');
  };

  const ratingDist = MOCK_RESPONSES.q1?.distribution || [];
  const maxRating = Math.max(...ratingDist);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="sticky top-0 z-10 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#EC4899]" /> Feedback & Surveys
              </h1>
              <p className="text-xs text-gray-500">Build and analyze post-event surveys</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5">
            {['builder', 'preview', 'analytics'].map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  view === v ? 'bg-[#6C47FF]/20 text-[#a78bfa]' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {v === 'builder' && <><ClipboardList className="w-3 h-3 inline mr-1" />Builder</>}
                {v === 'preview' && <><Eye className="w-3 h-3 inline mr-1" />Preview</>}
                {v === 'analytics' && <><BarChart3 className="w-3 h-3 inline mr-1" />Analytics</>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="New survey title..."
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#6C47FF]"
              />
              <button onClick={handleCreateSurvey} className="p-2 bg-[#6C47FF] rounded-lg hover:bg-[#5835e5] transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {surveys.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSurvey(s)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  activeSurvey.id === s.id ? 'bg-[#6C47FF]/10 border-[#6C47FF]/30' : 'bg-white/5 border-white/5 hover:border-white/20'
                }`}
              >
                <p className="font-medium text-sm truncate">{s.title}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    s.status === 'active' ? 'bg-[#00C896]/20 text-[#00C896]' : 'bg-gray-500/20 text-gray-400'
                  }`}>{s.status}</span>
                  <span className="text-[10px] text-gray-500">{s.responses} responses</span>
                </div>
              </button>
            ))}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Builder View */}
            {view === 'builder' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-lg">{activeSurvey.title}</h2>
                    <p className="text-xs text-gray-500">{activeSurvey.questions.length} questions • {activeSurvey.eventTitle}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="text-xs border-white/20 hover:bg-white/10 flex items-center gap-1">
                      <Copy className="w-3 h-3" /> Duplicate
                    </Button>
                    <Button className="text-xs bg-[#00C896] hover:bg-[#00b085] text-black font-bold flex items-center gap-1">
                      <Send className="w-3 h-3" /> Publish
                    </Button>
                  </div>
                </div>

                <AnimatePresence>
                  {activeSurvey.questions.map((q, idx) => (
                    <QuestionEditor
                      key={q.id}
                      question={q}
                      index={idx}
                      onUpdate={(updated) => handleUpdateQuestion(idx, updated)}
                      onDelete={() => handleDeleteQuestion(idx)}
                    />
                  ))}
                </AnimatePresence>

                {/* Add Question Buttons */}
                <Card className="p-4 bg-white/5 border-white/10 border-dashed">
                  <p className="text-xs text-gray-500 mb-3 font-bold">Add Question</p>
                  <div className="flex flex-wrap gap-2">
                    {QUESTION_TYPES.map(t => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          onClick={() => handleAddQuestion(t.id)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-400 hover:text-white hover:border-[#6C47FF]/30 transition-all"
                        >
                          <Icon className="w-3 h-3" /> {t.label}
                        </button>
                      );
                    })}
                  </div>
                </Card>
              </div>
            )}

            {/* Preview View */}
            {view === 'preview' && (
              <Card className="p-8 bg-white/5 border-white/10 space-y-6 max-w-2xl mx-auto">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold">{activeSurvey.title}</h2>
                  <p className="text-xs text-gray-500 mt-1">Help us improve! Your feedback matters.</p>
                </div>
                {activeSurvey.questions.map((q, idx) => (
                  <div key={q.id} className="space-y-2 p-4 rounded-xl bg-white/5 border border-white/5">
                    <label className="text-sm font-medium">
                      {idx + 1}. {q.text} {q.required && <span className="text-red-400">*</span>}
                    </label>
                    {q.type === 'rating' && (
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-6 h-6 text-gray-600 hover:text-yellow-400 cursor-pointer transition-colors" />)}
                      </div>
                    )}
                    {q.type === 'scale' && (
                      <div className="flex gap-1">
                        {[...Array(10)].map((_, i) => (
                          <button key={i} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-400 hover:bg-[#6C47FF]/20 hover:text-white transition-colors">
                            {i + 1}
                          </button>
                        ))}
                      </div>
                    )}
                    {q.type === 'text' && (
                      <textarea rows={2} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none" placeholder="Type your answer..." />
                    )}
                    {q.type === 'multiple' && q.options?.map((opt, i) => (
                      <label key={i} className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                        <input type="checkbox" className="w-4 h-4 rounded border-gray-600 bg-gray-700" /> {opt}
                      </label>
                    ))}
                    {q.type === 'dropdown' && (
                      <select className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none">
                        <option value="">Select...</option>
                        {q.options?.map((opt, i) => <option key={i}>{opt}</option>)}
                      </select>
                    )}
                    {q.type === 'boolean' && (
                      <div className="flex gap-3">
                        <button className="px-4 py-1.5 rounded-lg bg-[#00C896]/10 border border-[#00C896]/20 text-[#00C896] text-xs font-bold hover:bg-[#00C896]/20 transition-colors">Yes</button>
                        <button className="px-4 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-colors">No</button>
                      </div>
                    )}
                  </div>
                ))}
                <Button className="w-full bg-[#6C47FF] hover:bg-[#5835e5]">Submit Feedback</Button>
              </Card>
            )}

            {/* Analytics View */}
            {view === 'analytics' && (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Total Responses', value: activeSurvey.responses, color: '#6C47FF' },
                    { label: 'Avg Rating', value: MOCK_RESPONSES.q1?.avg || 'N/A', color: '#FFD700' },
                    { label: 'NPS Score', value: MOCK_RESPONSES.q2?.avg || 'N/A', color: '#00C896' },
                  ].map((s, i) => (
                    <Card key={i} className="p-4 bg-white/5 border-white/10 text-center">
                      <p className="text-2xl font-black">{s.value}</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-1">{s.label}</p>
                    </Card>
                  ))}
                </div>

                <Card className="p-5 bg-white/5 border-white/10">
                  <h3 className="font-bold text-sm mb-4">Rating Distribution</h3>
                  <div className="space-y-2">
                    {ratingDist.map((count, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-xs w-12 text-gray-400 flex items-center gap-1">{i + 1} <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" /></span>
                        <div className="flex-1 h-6 bg-black/40 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(count / maxRating) * 100}%` }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="h-full bg-gradient-to-r from-[#6C47FF] to-[#00C896] rounded-full"
                          />
                        </div>
                        <span className="text-xs font-mono text-gray-500 w-8 text-right">{count}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-5 bg-white/5 border-white/10">
                  <h3 className="font-bold text-sm mb-4">Session Attendance</h3>
                  <div className="space-y-2">
                    {Object.entries(MOCK_RESPONSES.q3?.distribution || {}).map(([session, count]) => (
                      <div key={session} className="flex items-center justify-between py-2 border-b border-white/5 last:border-none">
                        <span className="text-sm text-gray-300">{session}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-black/40 rounded-full overflow-hidden">
                            <div className="h-full bg-[#6C47FF] rounded-full" style={{ width: `${(count / 47) * 100}%` }} />
                          </div>
                          <span className="text-xs font-mono text-gray-500">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-5 bg-white/5 border-white/10">
                  <h3 className="font-bold text-sm mb-4">Would Attend Again?</h3>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 text-center p-4 bg-[#00C896]/5 rounded-xl border border-[#00C896]/10">
                      <p className="text-3xl font-black text-[#00C896]">{MOCK_RESPONSES.q5?.yes}</p>
                      <p className="text-xs text-gray-500 mt-1">Yes ({Math.round((MOCK_RESPONSES.q5?.yes / (MOCK_RESPONSES.q5?.yes + MOCK_RESPONSES.q5?.no)) * 100)}%)</p>
                    </div>
                    <div className="flex-1 text-center p-4 bg-red-500/5 rounded-xl border border-red-500/10">
                      <p className="text-3xl font-black text-red-400">{MOCK_RESPONSES.q5?.no}</p>
                      <p className="text-xs text-gray-500 mt-1">No ({Math.round((MOCK_RESPONSES.q5?.no / (MOCK_RESPONSES.q5?.yes + MOCK_RESPONSES.q5?.no)) * 100)}%)</p>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
