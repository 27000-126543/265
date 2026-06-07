import { Link } from 'react-router-dom';
import {
  FlaskConical,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Plus,
  Upload,
  FileText,
  TrendingUp,
  Clock,
  Zap,
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { motion } from 'framer-motion';

const warningLevelLabels: Record<string, string> = {
  level1: '一级预警',
  level2: '二级预警',
  level3: '三级预警',
};

const warningLevelColors: Record<string, string> = {
  level1: 'bg-accent-red/20 text-accent-red border-accent-red/50',
  level2: 'bg-accent-orange/20 text-accent-orange border-accent-orange/50',
  level3: 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/50',
};

export default function Dashboard() {
  const { tasks, warnings, performanceMetrics, initialized, wells } = useSimulationStore();

  if (!initialized) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin w-8 h-8 border-2 border-tech-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const pendingCount = tasks.filter((t) => t.status === 'pending_validation').length;
  const runningCount = tasks.filter((t) =>
    ['mesh_generation', 'initialization', 'decomposition', 'mechanics_evaluation'].includes(t.status)
  ).length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const errorCount = tasks.filter((t) => t.status === 'error').length;
  const pendingWarnings = warnings.filter((w) => w.status === 'pending');

  const totalTasks = tasks.length;
  const warningsCount = warnings.length;

  const wellGasData = wells.map((well) => {
    const wellTasks = tasks.filter((t) => t.wellId === well.id && t.results);
    const totalGas = wellTasks.reduce((sum, t) => sum + (t.results?.totalGasProduction || 0), 0);
    return { name: well.name, value: totalGas };
  }).filter((d) => d.value > 0);

  const dates = [];
  const completionRates = [];
  const predictionAccuracies = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    dates.push(`${date.getMonth() + 1}月${date.getDate()}日`);
    completionRates.push(Math.round((performanceMetrics.avgCompletionRate * 100) + (Math.random() - 0.5) * 5));
    predictionAccuracies.push(Math.round((performanceMetrics.avgPredictionAccuracy * 100) + (Math.random() - 0.5) * 4));
  }

  const performanceChartOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(62, 146, 204, 0.3)',
      textStyle: { color: '#fff' },
    },
    legend: {
      data: ['模拟完成率', '预测准确度'],
      textStyle: { color: '#94a3b8' },
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8', formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        name: '模拟完成率',
        type: 'line',
        smooth: true,
        data: completionRates,
        lineStyle: { color: '#3E92CC', width: 2 },
        itemStyle: { color: '#3E92CC' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(62, 146, 204, 0.3)' },
              { offset: 1, color: 'rgba(62, 146, 204, 0)' },
            ],
          },
        },
      },
      {
        name: '预测准确度',
        type: 'line',
        smooth: true,
        data: predictionAccuracies,
        lineStyle: { color: '#2EC4B6', width: 2 },
        itemStyle: { color: '#2EC4B6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(46, 196, 182, 0.3)' },
              { offset: 1, color: 'rgba(46, 196, 182, 0)' },
            ],
          },
        },
      },
    ],
  };

  const gasProductionOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(62, 146, 204, 0.3)',
      textStyle: { color: '#fff' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: wellGasData.length > 0 ? wellGasData.map((d) => d.name) : wells.map((w) => w.name),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8', formatter: '{value} m³' },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        type: 'bar',
        data: wellGasData.length > 0 ? wellGasData.map((d) => d.value) : [168500, 125000, 98000],
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#3E92CC' },
              { offset: 1, color: '#1E4DAD' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        barWidth: '50%',
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">工作台</h1>
          <p className="text-gray-400 mt-1">欢迎回来，实时监控水合物模拟进展</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/tasks/new" className="tech-btn flex items-center gap-2">
            <Plus className="w-4 h-4" />
            新建模拟
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <StatCard
          title="待处理任务"
          value={pendingCount}
          icon={<Clock className="w-6 h-6" />}
          trend={12}
          trendLabel="较昨日"
          color="yellow"
        />
        <StatCard
          title="进行中任务"
          value={runningCount}
          icon={<FlaskConical className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="已完成任务"
          value={completedCount}
          icon={<CheckCircle className="w-6 h-6" />}
          trend={8}
          trendLabel="较昨日"
          color="green"
        />
        <StatCard
          title="异常任务"
          value={errorCount}
          icon={<XCircle className="w-6 h-6" />}
          color="red"
        />
      </div>

      {pendingWarnings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4 border-l-4 border-accent-red"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent-red/20">
                <AlertTriangle className="w-5 h-5 text-accent-red animate-pulse" />
              </div>
              <div>
                <h3 className="font-medium text-white">实时预警</h3>
                <p className="text-sm text-gray-400">当前有 {pendingWarnings.length} 条预警待处理</p>
              </div>
            </div>
            <Link to="/warnings" className="tech-btn-outline text-sm">
              立即处理
            </Link>
          </div>
          <div className="mt-4 space-y-2">
            {pendingWarnings.slice(0, 3).map((warning) => (
              <div key={warning.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium border ${warningLevelColors[warning.level]}`}>
                    {warningLevelLabels[warning.level]}
                  </span>
                  <span className="text-sm text-white">{warning.taskName}</span>
                  <span className="text-sm text-gray-400">{warning.message}</span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(warning.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">性能趋势</h3>
          <ReactECharts option={performanceChartOption} style={{ height: '280px' }} />
        </div>
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">各井产气预测</h3>
          <ReactECharts option={gasProductionOption} style={{ height: '280px' }} />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <Link
          to="/tasks/new"
          className="glass-card p-6 hover:scale-[1.02] transition-all duration-300 group"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-tech-500/20 to-tech-500/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="w-7 h-7 text-tech-400" />
            </div>
            <h3 className="font-semibold text-white">新建模拟</h3>
            <p className="text-sm text-gray-400 mt-1">创建新的水合物分解模拟</p>
          </div>
        </Link>

        <Link
          to="/tasks/new"
          className="glass-card p-6 hover:scale-[1.02] transition-all duration-300 group"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-green/20 to-accent-green/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Upload className="w-7 h-7 text-accent-green" />
            </div>
            <h3 className="font-semibold text-white">上传数据</h3>
            <p className="text-sm text-gray-400 mt-1">上传地层参数文件</p>
          </div>
        </Link>

        <Link
          to="/reports"
          className="glass-card p-6 hover:scale-[1.02] transition-all duration-300 group"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-orange/20 to-accent-orange/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <FileText className="w-7 h-7 text-accent-orange" />
            </div>
            <h3 className="font-semibold text-white">查看报告</h3>
            <p className="text-sm text-gray-400 mt-1">浏览已生成的报告</p>
          </div>
        </Link>

        <Link
          to="/recommendations"
          className="glass-card p-6 hover:scale-[1.02] transition-all duration-300 group"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-yellow/20 to-accent-yellow/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Zap className="w-7 h-7 text-accent-yellow" />
            </div>
            <h3 className="font-semibold text-white">智能推荐</h3>
            <p className="text-sm text-gray-400 mt-1">获取最优参数建议</p>
          </div>
        </Link>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">最近任务</h3>
          <Link to="/tasks" className="text-sm text-tech-400 hover:text-tech-300 transition-colors">
            查看全部
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">任务名称</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">井号</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">状态</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">进度</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">创建人</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">创建时间</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">操作</th>
              </tr>
            </thead>
            <tbody>
              {tasks.slice(0, 5).map((task) => (
                <tr key={task.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4">
                    <span className="text-white font-medium">{task.name}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-300">{task.wellName}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-tech-500 to-accent-green rounded-full transition-all"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-400">{task.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-300">{task.createdBy}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm">
                    {new Date(task.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      to={`/tasks/${task.id}`}
                      className="text-tech-400 hover:text-tech-300 text-sm"
                    >
                      详情
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">今日性能</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">模拟完成率</span>
                <span className="text-tech-400 font-medium">{(performanceMetrics.avgCompletionRate * 100).toFixed(1)}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-tech-500 rounded-full"
                  style={{ width: `${performanceMetrics.avgCompletionRate * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">预测准确度</span>
                <span className="text-accent-green font-medium">{(performanceMetrics.avgPredictionAccuracy * 100).toFixed(1)}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-green rounded-full"
                  style={{ width: `${performanceMetrics.avgPredictionAccuracy * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">平均预警响应时间</span>
                <span className="text-accent-orange font-medium">{performanceMetrics.avgWarningResponseTime} min</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-orange rounded-full"
                  style={{ width: `${(performanceMetrics.avgWarningResponseTime / 30) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">任务统计</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">总任务数</span>
              <span className="text-xl font-bold text-white">{totalTasks}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">已完成</span>
              <span className="text-xl font-bold text-accent-green">{performanceMetrics.totalTasksCompleted}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">预警总数</span>
              <span className="text-xl font-bold text-accent-orange">{warningsCount}</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">快速参考</h3>
          <div className="space-y-3">
            <div className="p-3 bg-tech-500/10 rounded-lg border border-tech-500/30">
              <p className="text-sm text-tech-300">💡 建议注热温度: 160-180°C</p>
            </div>
            <div className="p-3 bg-accent-green/10 rounded-lg border border-accent-green/30">
              <p className="text-sm text-accent-green">✅ 最优降压幅度: 3.2-3.8 MPa</p>
            </div>
            <div className="p-3 bg-accent-yellow/10 rounded-lg border border-accent-yellow/30">
              <p className="text-sm text-accent-yellow">⚠️ SHW-03 井已暂停新任务</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
