import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, RotateCcw, Download, AlertTriangle, Check, Clock, Thermometer, Droplets, Gauge } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import StatusBadge from '../../components/common/StatusBadge';
import { statusLabels, warningLevelColors, warningLevelLabels } from '../../mock/data';
import type { SimulationLog } from '../../types';

const statusOrder = [
  { key: 'pending_validation', label: '待校验', icon: Check },
  { key: 'mesh_generation', label: '网格生成', icon: Gauge },
  { key: 'initialization', label: '初始化', icon: Clock },
  { key: 'decomposition', label: '分解计算', icon: Play },
  { key: 'mechanics_evaluation', label: '力学评估', icon: Thermometer },
  { key: 'completed', label: '完成', icon: Check },
];

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTaskById, simulationLogs, warnings, updateTaskStatus, addSimulationLog } = useSimulationStore();
  const [activeTab, setActiveTab] = useState('monitor');
  const [isSimulating, setIsSimulating] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const task = getTaskById(id || '');
  const logs = simulationLogs[id || ''] || [];
  const taskWarnings = warnings.filter((w) => w.taskId === id);

  useEffect(() => {
    if (task && task.status === 'decomposition') {
      setIsSimulating(true);
      startSimulation();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [task?.id]);

  const startSimulation = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      if (!task) return;
      
      const newLog: SimulationLog = {
        id: `log-${task.id}-${Date.now()}`,
        taskId: task.id,
        timeStep: logs.length,
        saturationData: Array.from({ length: 10 }, (_, i) => Math.max(0, 0.8 - (logs.length * 0.01) - Math.random() * 0.05)),
        stressData: Array.from({ length: 10 }, () => 15 + Math.random() * 10 + logs.length * 0.1),
        pressureData: Array.from({ length: 10 }, () => 14 + Math.random() * 5 + logs.length * 0.05),
        timestamp: new Date(),
      };
      addSimulationLog(task.id, newLog);

      const newProgress = Math.min(100, task.progress + 1);
      if (newProgress >= 100) {
        updateTaskStatus(task.id, 'mechanics_evaluation', 95);
        setIsSimulating(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
      } else {
        updateTaskStatus(task.id, task.status, newProgress);
      }
    }, 2000);
  };

  const toggleSimulation = () => {
    if (!task) return;
    if (isSimulating) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsSimulating(false);
    } else {
      if (task.status === 'pending_validation' || task.status === 'mesh_generation') {
        updateTaskStatus(task.id, 'decomposition', task.progress || 30);
      }
      setIsSimulating(true);
      startSimulation();
    }
  };

  if (!task) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400">任务不存在</p>
        <button onClick={() => navigate('/tasks')} className="tech-btn mt-4">
          返回任务列表
        </button>
      </div>
    );
  }

  const currentStatusIndex = statusOrder.findIndex((s) => s.key === task.status);

  const saturationChartOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: logs.slice(-50).map((_, i) => `t${i + 1}`),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      max: 1,
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        name: '平均饱和度',
        type: 'line',
        smooth: true,
        data: logs.slice(-50).map((l) => l.saturationData.reduce((a, b) => a + b, 0) / l.saturationData.length),
        lineStyle: { color: '#3E92CC', width: 2 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: 'rgba(62, 146, 204, 0.4)' }, { offset: 1, color: 'rgba(62, 146, 204, 0)' }],
          },
        },
      },
      {
        name: '阈值',
        type: 'line',
        data: logs.slice(-50).map(() => 0.2),
        lineStyle: { color: '#E71D36', type: 'dashed', width: 1 },
        symbol: 'none',
      },
    ],
  };

  const stressChartOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['最大应力', '平均应力', '破坏阈值'], textStyle: { color: '#94a3b8' }, top: 0 },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: logs.slice(-50).map((_, i) => `t${i + 1}`),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        name: '最大应力',
        type: 'line',
        smooth: true,
        data: logs.slice(-50).map((l) => Math.max(...l.stressData)),
        lineStyle: { color: '#FF6B35', width: 2 },
      },
      {
        name: '平均应力',
        type: 'line',
        smooth: true,
        data: logs.slice(-50).map((l) => l.stressData.reduce((a, b) => a + b, 0) / l.stressData.length),
        lineStyle: { color: '#2EC4B6', width: 2 },
      },
      {
        name: '破坏阈值',
        type: 'line',
        data: logs.slice(-50).map(() => 25),
        lineStyle: { color: '#E71D36', type: 'dashed', width: 1 },
        symbol: 'none',
      },
    ],
  };

  const pressureChartOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: logs.slice(-50).map((_, i) => `t${i + 1}`),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        name: '孔隙压力',
        type: 'line',
        smooth: true,
        data: logs.slice(-50).map((l) => l.pressureData.reduce((a, b) => a + b, 0) / l.pressureData.length),
        lineStyle: { color: '#FFE66D', width: 2 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: 'rgba(255, 230, 109, 0.3)' }, { offset: 1, color: 'rgba(255, 230, 109, 0)' }],
          },
        },
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/tasks')}
            className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-white">{task.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-gray-400">{task.wellName}</span>
              <StatusBadge status={task.status} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {task.status !== 'completed' && task.status !== 'error' && (
            <button
              onClick={toggleSimulation}
              className={`tech-btn flex items-center gap-2 ${isSimulating ? 'bg-accent-orange/80' : ''}`}
            >
              {isSimulating ? (
                <><Pause className="w-4 h-4" /> 暂停</>
              ) : (
                <><Play className="w-4 h-4" /> 开始模拟</>
              )}
            </button>
          )}
          <button className="tech-btn-outline flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
          <button className="tech-btn-outline flex items-center gap-2">
            <Download className="w-4 h-4" />
            导出
          </button>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-6">任务状态</h3>
        <div className="flex items-center justify-between relative">
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-white/10" />
          {statusOrder.map((status, index) => {
            const isCompleted = index < currentStatusIndex;
            const isCurrent = index === currentStatusIndex;
            const Icon = status.icon;
            return (
              <div key={status.key} className="flex flex-col items-center relative z-10">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isCompleted
                      ? 'bg-accent-green text-white'
                      : isCurrent
                      ? 'bg-tech-500 text-white animate-pulse'
                      : 'bg-white/10 text-gray-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`mt-2 text-sm font-medium ${
                    isCurrent ? 'text-tech-400' : isCompleted ? 'text-white' : 'text-gray-500'
                  }`}
                >
                  {status.label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">整体进度</span>
            <span className="text-tech-400 font-medium">{task.progress}%</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-tech-500 to-accent-green rounded-full transition-all duration-1000"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      </div>

      {taskWarnings.length > 0 && (
        <div className="glass-card p-4 border-l-4 border-accent-orange">
          <div className="flex items-center gap-3 mb-3">
            <AlertTriangle className="w-5 h-5 text-accent-orange" />
            <span className="font-medium text-white">任务预警 ({taskWarnings.length})</span>
          </div>
          <div className="space-y-2">
            {taskWarnings.map((warning) => (
              <div key={warning.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium border ${warningLevelColors[warning.level]}`}>
                    {warningLevelLabels[warning.level]}
                  </span>
                  <span className="text-sm text-white">{warning.message}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${
                  warning.status === 'pending' ? 'bg-accent-yellow/20 text-accent-yellow' :
                  'bg-accent-green/20 text-accent-green'
                }`}>
                  {warning.status === 'pending' ? '待处理' : '已复核'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2 border-b border-white/10">
        {[
          { key: 'monitor', label: '实时监控' },
          { key: 'params', label: '参数配置' },
          { key: '3d', label: '三维视图' },
          { key: 'logs', label: '调整日志' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-tech-500 text-tech-400'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'monitor' && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-6">
            <div className="glass-card p-4">
              <div className="flex items-center gap-3 mb-2">
                <Droplets className="w-5 h-5 text-tech-400" />
                <span className="text-gray-400">水合物饱和度</span>
              </div>
              <p className="text-3xl font-bold text-white">
                {logs.length > 0
                  ? (
                      (logs[logs.length - 1].saturationData.reduce((a, b) => a + b, 0) /
                        logs[logs.length - 1].saturationData.length) * 100
                    ).toFixed(1)
                  : '0'}
                %
              </p>
            </div>
            <div className="glass-card p-4">
              <div className="flex items-center gap-3 mb-2">
                <Gauge className="w-5 h-5 text-accent-orange" />
                <span className="text-gray-400">最大有效应力</span>
              </div>
              <p className="text-3xl font-bold text-white">
                {logs.length > 0 ? Math.max(...logs[logs.length - 1].stressData).toFixed(1) : '0'} MPa
              </p>
            </div>
            <div className="glass-card p-4">
              <div className="flex items-center gap-3 mb-2">
                <Thermometer className="w-5 h-5 text-accent-yellow" />
                <span className="text-gray-400">平均孔隙压力</span>
              </div>
              <p className="text-3xl font-bold text-white">
                {logs.length > 0
                  ? (
                      logs[logs.length - 1].pressureData.reduce((a, b) => a + b, 0) /
                      logs[logs.length - 1].pressureData.length
                    ).toFixed(1)
                  : '0'} MPa
              </p>
            </div>
          </div>

          <div className="glass-card p-6">
            <h4 className="text-lg font-semibold text-white mb-4">水合物饱和度变化</h4>
            <ReactECharts option={saturationChartOption} style={{ height: '250px' }} />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h4 className="text-lg font-semibold text-white mb-4">地层应力监测</h4>
              <ReactECharts option={stressChartOption} style={{ height: '250px' }} />
            </div>
            <div className="glass-card p-6">
              <h4 className="text-lg font-semibold text-white mb-4">孔隙压力变化</h4>
              <ReactECharts option={pressureChartOption} style={{ height: '250px' }} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'params' && (
        <div className="grid grid-cols-3 gap-6">
          <div className="glass-card p-6">
            <h4 className="text-lg font-semibold text-white mb-4">地层温压剖面</h4>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">井深范围</span>
                <span className="text-white">0 - {task.parameters.wellProfile.depth.slice(-1)[0] || 1200} m</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">地温梯度</span>
                <span className="text-white">3.2 °C/100m</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">地层压力系数</span>
                <span className="text-white">1.05</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h4 className="text-lg font-semibold text-white mb-4">注入方案</h4>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">注热速率</span>
                <span className="text-white">{task.parameters.injectionPlan.heatRate} kW</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">降压幅度</span>
                <span className="text-white">{task.parameters.injectionPlan.pressureDrop} MPa</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">模拟时长</span>
                <span className="text-white">{task.parameters.injectionPlan.duration} h</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h4 className="text-lg font-semibold text-white mb-4">地质力学参数</h4>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">杨氏模量</span>
                <span className="text-white">{task.parameters.geomechanics.youngsModulus} GPa</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">泊松比</span>
                <span className="text-white">{task.parameters.geomechanics.poissonRatio}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">内聚力</span>
                <span className="text-white">{task.parameters.geomechanics.cohesion} MPa</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">内摩擦角</span>
                <span className="text-white">{task.parameters.geomechanics.frictionAngle}°</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === '3d' && (
        <div className="glass-card p-6">
          <h4 className="text-lg font-semibold text-white mb-4">饱和度分布三维视图</h4>
          <div className="h-96 bg-gradient-to-br from-deep-950 to-deep-900 rounded-lg flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-30">
              <div className="absolute inset-0 bg-gradient-to-t from-tech-500/20 to-transparent" />
            </div>
            <div className="text-center z-10">
              <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-tech-500/30 to-accent-green/30 flex items-center justify-center animate-float">
                <Gauge className="w-12 h-12 text-tech-400" />
              </div>
              <p className="text-gray-400">三维地质模型可视化</p>
              <p className="text-sm text-gray-500 mt-1">支持旋转、缩放、切片查看</p>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-32 h-3 rounded bg-gradient-to-r from-blue-500 via-green-500 via-yellow-500 to-red-500" />
                <span className="text-xs text-gray-400">低 → 高饱和度</span>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-xs bg-white/10 rounded hover:bg-white/20 text-white transition-colors">
                  X轴切片
                </button>
                <button className="px-3 py-1 text-xs bg-white/10 rounded hover:bg-white/20 text-white transition-colors">
                  Y轴切片
                </button>
                <button className="px-3 py-1 text-xs bg-white/10 rounded hover:bg-white/20 text-white transition-colors">
                  Z轴切片
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="glass-card p-6">
          <h4 className="text-lg font-semibold text-white mb-4">参数调整日志</h4>
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-lg border-l-4 border-tech-500">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">自动调整 - 注热速率降低</span>
                <span className="text-sm text-gray-400">2024-01-15 13:00:00</span>
              </div>
              <p className="text-sm text-gray-300 mb-2">原因：应力接近阈值，降低注热速率和降压幅度</p>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-400">
                  注热速率: <span className="text-accent-red">180 kW</span> → <span className="text-accent-green">150 kW</span>
                </span>
                <span className="text-gray-400">
                  降压幅度: <span className="text-accent-red">4.0 MPa</span> → <span className="text-accent-green">3.5 MPa</span>
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-2">操作人：张工程师</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
