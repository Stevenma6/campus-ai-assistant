import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import api from '../api/axios';

const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const timeSlots = [
  '08:00', '09:40', '10:00', '11:40',
  '14:00', '15:40', '16:00', '17:40',
  '19:00', '20:40'
];

export default function Schedule({ user }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/schedule/${user.studentId}`)
      .then(res => setCourses(res.data))
      .finally(() => setLoading(false));
  }, [user.studentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">我的课表</h1>
      
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">时间</th>
                {dayNames.map(d => (
                  <th key={d} className="px-4 py-3 text-center text-sm font-medium text-gray-500">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((slot, idx) => (
                <tr key={slot} className="border-b border-gray-100">
                  <td className="px-4 py-3 text-sm text-gray-500">{slot}</td>
                  {dayNames.map((_, dayIdx) => {
                    const course = courses.find(c => c.dayOfWeek === dayIdx + 1 && c.startTime === slot);
                    return (
                      <td key={dayIdx} className="px-2 py-2">
                        {course && (
                          <div className="bg-primary/10 text-primary rounded-lg p-2 text-xs">
                            <p className="font-bold">{course.courseName}</p>
                            <p className="text-primary/70">{course.classroom}</p>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map(c => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-bold text-gray-900">{c.courseName}</h3>
            <div className="mt-2 space-y-1 text-sm text-gray-500">
              <p>教师：{c.teacher}</p>
              <p>教室：{c.classroom}</p>
              <p>时间：{dayNames[c.dayOfWeek - 1]} {c.startTime}-{c.endTime}</p>
              <p>周次：{c.weekRange}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
