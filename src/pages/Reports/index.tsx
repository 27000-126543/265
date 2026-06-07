import { FileText, Download, Eye, Calendar, Search } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export default function ReportCenter() {
  const { reports, tasks } = useSimulationStore();

  const generateReport = async (reportId: string) => {
    const report = reports.find((r) => r.id === reportId);
    if (!report) return;

    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('水合物分解模拟综合报告', 20, 30);
    
    doc.setFontSize(12);
    doc.text(`任务名称: ${report.taskName}`, 20, 50);
    doc.text(`生成时间: ${new Date(report.generatedAt).toLocaleString()}`, 20, 60);
    doc.text(`总产气量: ${report.summary.totalGas.toLocaleString()} m³`, 20, 80);
    doc.text(`稳定性评分: ${(report.summary.stabilityScore * 100).toFixed(1)}%`, 20, 90);
    doc.text(`预警次数: ${report.summary.warningsCount} 次`, 20, 100);
    doc.text(`模拟时长: ${report.summary.simulationDuration} 小时`, 20, 110);

    doc.save(`${report.taskName}_报告.pdf`);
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
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-tech-500/50"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="glass-card p-6 hover:scale-[1.02] transition-transform">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-tech-500/30 to-accent-orange/30 flex items-center justify-center">
                <FileText className="w-6 h-6 text-tech-400" />
              </div>
              <span className="text-xs text-gray-500">
                {new Date(report.generatedAt).toLocaleDateString()}
              </span>
            </div>

            <h3 className="text-lg font-semibold text-white mb-2">{report.taskName}</h3>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">总产气量</span>
                <span className="text-white font-medium">{report.summary.totalGas.toLocaleString()} m³</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">稳定性评分</span>
                <span className={`font-medium ${
                  report.summary.stabilityScore >= 0.8 ? 'text-accent-green' :
                  report.summary.stabilityScore >= 0.6 ? 'text-accent-yellow' :
                  'text-accent-red'
                }`}>
                  {(report.summary.stabilityScore * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">预警次数</span>
                <span className="text-white font-medium">{report.summary.warningsCount} 次</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => generateReport(report.id)}
                className="flex-1 tech-btn-outline text-sm flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                预览
              </button>
              <button
                onClick={() => generateReport(report.id)}
                className="flex-1 tech-btn text-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                下载
              </button>
            </div>
          </div>
        ))}

        {tasks.filter((t) => t.status === 'completed').slice(0, 2).map((task) => (
          <div key={task.id} className="glass-card p-6 border border-dashed border-white/20">
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-500 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white mb-1">{task.name}</h3>
              <p className="text-sm text-gray-400 mb-4">模拟已完成，待生成报告</p>
              <button className="tech-btn text-sm">
                生成报告
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
