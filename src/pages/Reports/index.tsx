import { useState } from 'react';
import { FileText, Download, Eye, Calendar, Search, Plus } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Link } from 'react-router-dom';

export default function ReportCenter() {
  const { reports, tasks, generateReport, currentUser } = useSimulationStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);

  const filteredReports = reports.filter((r) =>
    r.taskName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const tasksWithoutReports = completedTasks.filter(
    (t) => !reports.some((r) => r.taskId === t.id)
  );

  const handleGenerateReport = async (taskId: string) => {
    setGeneratingReport(taskId);
    try {
      await generateReport(taskId);
    } catch (error) {
      alert('报告生成失败，请重试。');
    } finally {
      setGeneratingReport(null);
    }
  };

  const handleDownload = (report: any) => {
    alert(`报告文件: ${report.fileName}\n该功能需要后端服务支持文件下载。`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">报告中心</h1>
          <p className="text-gray-400 mt-1">查看和下载模拟报告</p>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索报告..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-tech-500/50"
          />
        </div>
      </div>

      {tasksWithoutReports.length > 0 && (
        <div className="glass-card p-6 border-l-4 border-tech-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-tech-400" />
              待生成报告 ({tasksWithoutReports.length})
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {tasksWithoutReports.slice(0, 3).map((task) => (
              <div key={task.id} className="p-4 bg-white/5 rounded-lg border border-dashed border-white/20">
                <h4 className="font-medium text-white mb-2">{task.name}</h4>
                <p className="text-sm text-gray-400 mb-3">
                  创建人: {task.createdBy}
                </p>
                <button
                  onClick={() => handleGenerateReport(task.id)}
                  disabled={generatingReport === task.id}
                  className="w-full tech-btn-outline text-sm flex items-center justify-center gap-2"
                >
                  {generatingReport === task.id ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-tech-400 border-t-transparent rounded-full" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      生成报告
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {filteredReports.map((report) => (
          <div key={report.id} className="glass-card p-6 hover:scale-[1.02] transition-transform">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-tech-500/30 to-accent-orange/30 flex items-center justify-center">
                <FileText className="w-6 h-6 text-tech-400" />
              </div>
              <span className="text-xs text-gray-500">
                {new Date(report.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h3 className="text-lg font-semibold text-white mb-2">{report.taskName}</h3>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">生成人</span>
                <span className="text-white font-medium">{report.generatedBy}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">文件名</span>
                <span className="text-white font-medium text-xs truncate max-w-[150px]" title={report.fileName}>
                  {report.fileName}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleDownload(report)}
                className="flex-1 tech-btn-outline text-sm flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                预览
              </button>
              <button
                onClick={() => handleDownload(report)}
                className="flex-1 tech-btn text-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                下载
              </button>
            </div>
          </div>
        ))}

        {filteredReports.length === 0 && (
          <div className="col-span-3 glass-card p-16 text-center">
            <FileText className="w-16 h-16 text-tech-400 mx-auto mb-4 opacity-50" />
            <p className="text-gray-400 mb-4">暂无报告</p>
            {completedTasks.length > 0 ? (
              <p className="text-sm text-gray-500">选择上方已完成的任务生成报告</p>
            ) : (
              <Link to="/tasks/new" className="tech-btn inline-flex items-center gap-2">
                <Plus className="w-4 h-4" />
                创建模拟任务
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
