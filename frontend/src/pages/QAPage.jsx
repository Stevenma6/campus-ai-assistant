import { useEffect, useState, useRef } from 'react';
import { Send, Loader2, Brain, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import api from '../api/axios';

const courses = ['数据结构', '操作系统', '计算机网络', '数据库原理', '人工智能导论'];

export default function QAPage({ user }) {
  const [question, setQuestion] = useState('');
  const [course, setCourse] = useState('数据结构');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [showReasoning, setShowReasoning] = useState({});
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get(`/agents/qa-history/${user.studentId}`).then(res => {
      setHistory(res.data.map(h => ({
        id: h.id,
        question: h.question,
        answer: h.answer,
        agent: h.agentType,
        reasoningChain: [],
        confidence: 85
      })));
    });
  }, [user.studentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    const q = question.trim();
    setQuestion('');
    setLoading(true);

    try {
      const res = await api.post('/agents/qa', { studentId: user.studentId, question: q, course });
      setHistory(prev => [...prev, res.data]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">智能答疑</h1>
        <select
          value={course}
          onChange={e => setCourse(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary"
        >
          {courses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {history.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <MessageSquare className="w-12 h-12 mb-3" />
            <p>输入问题，Agent将基于课程知识库为你解答</p>
            <p className="text-sm mt-1">支持多轮推理与学长经验补充</p>
          </div>
        )}

        {history.map((item, idx) => (
          <div key={idx} className="space-y-3">
            <div className="flex justify-end">
              <div className="bg-primary text-white px-4 py-3 rounded-2xl rounded-tr-sm max-w-2xl">
                <p>{item.question}</p>
              </div>
            </div>
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-tl-sm max-w-2xl">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="w-4 h-4 text-primary" />
                  <span className="text-xs font-medium text-primary">{item.agent}</span>
                  {item.confidence && (
                    <span className="text-xs text-gray-400">置信度 {item.confidence}%</span>
                  )}
                </div>
                <p className="text-gray-800 whitespace-pre-wrap">{item.answer}</p>
                
                {item.reasoningChain && item.reasoningChain.length > 0 && (
                  <div className="mt-2">
                    <button
                      onClick={() => setShowReasoning(prev => ({ ...prev, [idx]: !prev[idx] }))}
                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary"
                    >
                      {showReasoning[idx] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      {showReasoning[idx] ? '隐藏推理过程' : '查看推理过程'}
                    </button>
                    {showReasoning[idx] && (
                      <div className="mt-2 bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-1">
                        {item.reasoningChain.map((step, sidx) => (
                          <p key={sidx}>{step}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Agent正在思考中...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3 pt-4 border-t border-gray-200">
        <input
          type="text"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="输入你的问题，例如：什么是死锁？"
          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-white px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
