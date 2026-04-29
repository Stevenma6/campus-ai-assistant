import { useEffect, useState, useCallback } from 'react';
import { UploadCloud, FileText, Loader2, CheckCircle, Lightbulb, GitBranch } from 'lucide-react';
import api from '../api/axios';

const courses = ['数据结构', '操作系统', '计算机网络', '数据库原理', '人工智能导论'];

export default function Upload({ user }) {
  const [file, setFile] = useState(null);
  const [course, setCourse] = useState('数据结构');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/upload/${user.studentId}`)
      .then(res => setMaterials(res.data))
      .finally(() => setLoading(false));
  }, [user.studentId]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    if (e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('studentId', user.studentId);
    formData.append('courseName', course);

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      setMaterials(prev => [res.data, ...prev]);
      setFile(null);
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">知识整理</h1>
      <p className="text-gray-500">上传课件，知识整理Agent将自动提取重点、生成思维导图结构</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Area */}
        <div className="space-y-4">
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary transition-colors bg-white"
          >
            <UploadCloud className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">拖拽文件到此处，或点击选择</p>
            <p className="text-xs text-gray-400 mt-1">支持 PDF、PPT、Word 格式</p>
            <input
              type="file"
              onChange={e => setFile(e.target.files[0])}
              className="hidden"
              id="file-input"
            />
            <label
              htmlFor="file-input"
              className="inline-block mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm cursor-pointer hover:bg-gray-200"
            >
              选择文件
            </label>
          </div>

          {file && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">所属课程</label>
                <select
                  value={course}
                  onChange={e => setCourse(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none"
                >
                  {courses.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full mt-4 bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                {uploading ? 'Agent分析中...' : '开始整理'}
              </button>
            </div>
          )}
        </div>

        {/* Analysis Result */}
        <div>
          {result ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <CheckCircle className="w-5 h-5" />
                <span className="font-bold">知识整理完成</span>
                <span className="text-xs bg-primary/10 px-2 py-1 rounded">{result.agent}</span>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">文档摘要</h3>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{result.summary}</p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <Lightbulb className="w-4 h-4" /> 核心考点
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.keyPoints.map((kp, idx) => (
                    <span key={idx} className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full">
                      {kp}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <GitBranch className="w-4 h-4" /> 思维导图结构
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-bold text-primary text-sm mb-2">{result.mindMap.root}</p>
                  <div className="space-y-2">
                    {result.mindMap.branches.map((b, idx) => (
                      <div key={idx} className="text-xs">
                        <p className="font-medium text-gray-800">├─ {b.content}</p>
                        <div className="ml-4 text-gray-500">
                          {b.children.map((c, cidx) => (
                            <p key={cidx}>│  ├─ {c.title}: {c.content}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
              <FileText className="w-12 h-12 mx-auto mb-3" />
              <p>上传课件后将在此处显示分析结果</p>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">已整理资料</h2>
        {loading ? (
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        ) : materials.length === 0 ? (
          <p className="text-gray-400 text-sm">暂无资料</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.map(m => (
              <div key={m.id} className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{m.originalName}</p>
                    <p className="text-xs text-gray-500">{m.courseName} · {new Date(m.uploadedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">{m.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
