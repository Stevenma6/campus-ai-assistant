import { useEffect, useState } from 'react';
import { Bell, BookOpen, FileText, CalendarDays, Loader2 } from 'lucide-react';
import api from '../api/axios';

export default function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [todayCourses, setTodayCourses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dash, today, notices] = await Promise.all([
          api.get(`/agents/dashboard/${user.studentId}`),
          api.get(`/agents/today/${user.studentId}`),
          api.get(`/notifications/${user.studentId}`)
        ]);
        setStats(dash.data);
        setTodayCourses(today.data.courses);
        setNotifications(notices.data.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.studentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const todayName = dayNames[new Date().getDay()];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">欢迎回来，{user.name}</h1>
        <p className="text-gray-500 mt-1">今天是 {new Date().toLocaleDateString('zh-CN')} {todayName}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={Bell} label="未读通知" value={stats?.unreadNotifications || 0} color="bg-orange-500" />
        <StatCard icon={BookOpen} label="本学期课程" value={stats?.totalCourses || 0} color="bg-primary" />
        <StatCard icon={FileText} label="已整理资料" value={stats?.totalMaterials || 0} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-gray-900">今日课表</h2>
          </div>
          {todayCourses.length === 0 ? (
            <p className="text-gray-400 text-sm">今天没有课程，好好休息吧！</p>
          ) : (
            <div className="space-y-3">
              {todayCourses.map(course => (
                <div key={course.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded">
                    {course.startTime}-{course.endTime}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{course.courseName}</p>
                    <p className="text-xs text-gray-500">{course.teacher} · {course.classroom}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-bold text-gray-900">最新通知</h2>
          </div>
          <div className="space-y-3">
            {notifications.map(n => (
              <div key={n.id} className={`p-3 rounded-lg border ${n.isRead ? 'bg-white border-gray-100' : 'bg-orange-50 border-orange-100'}`}>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    n.type === '考试' ? 'bg-red-100 text-red-700' :
                    n.type === '作业' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}>{n.type}</span>
                  <span className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="font-medium text-gray-900 mt-1">{n.title}</p>
                <p className="text-sm text-gray-500">{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Agent Status */}
      <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl border border-primary/10 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Agent 系统状态</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['信息聚合Agent', '知识整理Agent', '答疑Agent', '规划Agent'].map((agent, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-gray-700">{agent}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}
