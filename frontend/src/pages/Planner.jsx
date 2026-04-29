import { useEffect, useState } from 'react';
import { ListTodo, Loader2, Clock, Calendar, Sparkles } from 'lucide-react';
import api from '../api/axios';

const courses = ['数据结构', '操作系统', '计算机网络', '数据库原理', '人工智能导论'];

export default function Planner({ user }) {
  const [selectedCourse, setSelectedCourse] = useState('');
  const [examDate, setExamDate] = useState('');
  const [generating, setGenerating] = useState(false);
  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/agents/plans/${user.studentId}`)
      .then(res => setPlans(res.data))
      .finally(() => setLoading(false));
  }, [user.studentId]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/agents/plan', {
        studentId: user.studentId,
        examInfo: selectedCourse ? { courseName: selectedCourse, examDate: examDate || new Date().toISOString() } : null
      });
      setCurrentPlan(res.data);
      setPlans(prev => [res.data, ...prev]);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">复习计划</h1>
      <p className="text-gray-500">规划Agent根据你的课程和考试时间，生成个性化复习计划</p>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          生成新计划
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">目标课程（可选）</label>
            <select
              value={selectedCourse}
              onChange={e => setSelectedCourse(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none"
            >
              <option value="">通用复习计划</option>
              {courses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">考试日期（可选）</label>
            <input
              type="date"
              value={examDate}
              onChange={e => setExamDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating && <Loader2 className="w-4 h-4 animate-spin" />}
              {generating ? '规划中...' : '生成计划'}
            </button>
          </div>
        </div>
      </div>

      {currentPlan && (
        <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl border border-primary/10 p-6">
          <div className="flex items-center gap-2 mb-4">
            <ListTodo className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-gray-900">{currentPlan.title}</h2>
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">{currentPlan.agent}</span>
          </div>
          <p className="text-sm text-gray-500 mb-4">预计总时长：{currentPlan.totalDuration}</p>
          <div className="space-y-3">
            {currentPlan.items.map((item, idx) => (
              <div key={idx} className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {item.day}
                    </span>
                    <span className="font-medium text-gray-900">{item.title}</span>
                  </div>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.duration}
                  </span>
                </div>
                <ul className="ml-8 space-y-1">
                  {item.tasks.map((t, tidx) => (
                    <li key={tidx} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full mt-1.5 shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">历史计划</h2>
        {loading ? (
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        ) : plans.length === 0 ? (
          <p className="text-gray-400 text-sm">暂无计划</p>
        ) : (
          <div className="space-y-3">
            {plans.map(p => (
              <div key={p.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">{p.title}</p>
                    <p className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleDateString()} · {p.items?.length || 0} 个阶段</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{p.totalDuration}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
