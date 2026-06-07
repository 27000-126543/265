import { useState } from 'react';
import { AlertTriangle, Check, X, Clock, Filter, Settings, Gauge, Droplets, Zap } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Link } from 'react-router-dom';
import type { WarningLevel, WarningType, InjectionPlan } from '../../types';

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

export default function WarningCenter() {
  const { warnings, updateWarningStatus, adjustParameters, currentUser } = useSimulationStore();
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedWarning, setSelectedWarning] = useState<string | null>(null);

  const filteredWarnings = warnings.filter((w) => {
    const matchesLevel = filterLevel === 'all' || w.level === filterLevel;
    const matchesStatus = filterStatus === 'all' || w.status === filterStatus;
    return matchesLevel && matchesStatus;
  });

  const handleReview = (warningId: string, action: 'approve' | 'adjust') => {
    if (action === 'approve') {
      updateWarningStatus(warningId, 'reviewed', currentUser.name);
    } else {
      setSelectedWarning(warningId);
      setShowAdjustModal(true);
    }
  };

  const handleAdjust = (heatRate: number, pressureDrop: number, reason: string) => {
    if (!selectedWarning) return;
    const warning = warnings.find((w) => w.id === selectedWarning);
    if (!warning) return;

    adjustParameters(
      warning.taskId,
      warning.id,
      { heatRate, pressureDrop },
      currentUser.name,
      reason
    );
    updateWarningStatus(selectedWarning, 'resolved', currentUser.name);
    setShowAdjustModal(false);
    setSelectedWarning(null);
  };

  const getTypeIcon = (type: WarningType) => {
    switch (type) {
      case 'stress': return <Gauge className="w-4 h-4" />;
      case 'pressure': return <Droplets className="w-4 h-4" />;
      case 'stability': return <Zap className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: WarningType) => {
    switch (type) {
      case 'stress': return '应力异常';
      case 'pressure': return '压力异常';
      case 'stability': return '稳定性预警';
      default: return '未知预警';
    }
  };

  const getThresholdRatio = (warning: any) => {
    if (warning.thresholdData?.ratio !== undefined) {
      return warning.thresholdData.ratio;
    }
    return warning.thresholdData?.currentValue / warning.thresholdData?.thresholdValue;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">预警中心</h1>
          <p className="text-gray-400 mt-1">处理模拟过程中的异常预警</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '待处理', value: warnings.filter((w) => w.status === 'pending').length, color: 'accent-red' },
          { label: '处理中', value: warnings.filter((w) => w.status === 'reviewed').length, color: 'accent-orange' },
          { label: '已解决', value: warnings.filter((w) => w.status === 'resolved').length, color: 'accent-green' },
          { label: '预警总数', value: warnings.length, color: 'tech-500' },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-4">
            <p className="text-gray-400 text-sm">{stat.label}</p>
            <p className={`text-2xl font-bold text-${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-tech-500/50"
            >
              <option value="all">全部级别</option>
              <option value="level1">一级预警</option>
              <option value="level2">二级预警</option>
              <option value="level3">三级预警</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-tech-500/50"
            >
              <option value="all">全部状态</option>
              <option value="pending">待处理</option>
              <option value="reviewed">已复核</option>
              <option value="resolved">已解决</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredWarnings.map((warning) => {
          const ratio = getThresholdRatio(warning);
          return (
            <div
              key={warning.id}
              className={`glass-card p-6 border-l-4 ${
                warning.level === 'level1' ? 'border-accent-red' :
                warning.level === 'level2' ? 'border-accent-orange' :
                'border-accent-yellow'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${warningLevelColors[warning.level]}`}>
                      {warningLevelLabels[warning.level]}
                    </span>
                    <span className="flex items-center gap-1 text-sm text-gray-400">
                      {getTypeIcon(warning.type)}
                      {getTypeLabel(warning.type)}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      warning.status === 'pending' ? 'bg-accent-red/20 text-accent-red animate-pulse' :
                      warning.status === 'reviewed' ? 'bg-accent-orange/20 text-accent-orange' :
                      'bg-accent-green/20 text-accent-green'
                    }`}>
                      {warning.status === 'pending' ? '待处理' : warning.status === 'reviewed' ? '已复核' : '已解决'}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-2">{warning.message}</h3>

                  <div className="flex items-center gap-6 text-sm">
                    <Link to={`/tasks/${warning.taskId}`} className="text-tech-400 hover:underline">
                      {warning.wellName}
                    </Link>
                    <div className="flex items-center gap-2 text-gray-400">
                      <span>当前值:</span>
                      <span className="text-white font-medium">{warning.thresholdData.currentValue.toFixed(2)}</span>
                      <span>/ 阈值:</span>
                      <span className="text-accent-orange font-medium">{warning.thresholdData.thresholdValue}</span>
                      <span className={`ml-2 px-2 py-0.5 rounded text-xs ${
                        ratio >= 0.95 ? 'bg-accent-red/20 text-accent-red' :
                        ratio >= 0.85 ? 'bg-accent-orange/20 text-accent-orange' :
                        'bg-accent-yellow/20 text-accent-yellow'
                      }`}>
                        超过 {(ratio * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                    <span>触发时间: {new Date(warning.createdAt).toLocaleString()}</span>
                    {warning.reviewedBy && <span>处理人: {warning.reviewedBy}</span>}
                  </div>
                </div>

                {warning.status === 'pending' && (
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleReview(warning.id, 'approve')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-green/20 text-accent-green hover:bg-accent-green/30 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      确认通过
                    </button>
                    <button
                      onClick={() => handleReview(warning.id, 'adjust')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-tech-500/20 text-tech-400 hover:bg-tech-500/30 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      调整参数
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredWarnings.length === 0 && (
          <div className="glass-card p-16 text-center">
            <Check className="w-16 h-16 text-accent-green mx-auto mb-4 opacity-50" />
            <p className="text-gray-400">暂无预警信息</p>
          </div>
        )}
      </div>

      {showAdjustModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="glass-card p-8 w-full max-w-lg">
            <h3 className="text-xl font-semibold text-white mb-6">调整注入参数</h3>
            <AdjustmentForm onSubmit={handleAdjust} onCancel={() => setShowAdjustModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

function AdjustmentForm({ onSubmit, onCancel }: { onSubmit: (heatRate: number, pressureDrop: number, reason: string) => void; onCancel: () => void }) {
  const [heatRate, setHeatRate] = useState(150);
  const [pressureDrop, setPressureDrop] = useState(3.5);
  const [reason, setReason] = useState('');

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">调整后注热速率 (kW)</label>
        <input
          type="number"
          value={heatRate}
          onChange={(e) => setHeatRate(Number(e.target.value))}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">调整后降压幅度 (MPa)</label>
        <input
          type="number"
          step="0.1"
          value={pressureDrop}
          onChange={(e) => setPressureDrop(Number(e.target.value))}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">调整原因</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          placeholder="请说明调整原因..."
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-tech-500/50 resize-none"
        />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <button onClick={onCancel} className="tech-btn-outline">
          取消
        </button>
        <button
          onClick={() => onSubmit(heatRate, pressureDrop, reason)}
          className="tech-btn"
        >
          确认调整并重新计算
        </button>
      </div>
    </div>
  );
}
