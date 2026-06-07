import type { SimulationStatus } from '../../types';

const statusLabels: Record<SimulationStatus, string> = {
  pending_validation: '待校验',
  mesh_generation: '网格生成',
  initialization: '初始化',
  decomposition: '分解计算',
  mechanics_evaluation: '力学评估',
  completed: '已完成',
  error: '异常',
  paused: '已暂停',
};

const statusColors: Record<SimulationStatus, string> = {
  pending_validation: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  mesh_generation: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  initialization: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  decomposition: 'bg-tech-500/10 text-tech-400 border border-tech-500/20',
  mechanics_evaluation: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  completed: 'bg-accent-green/10 text-accent-green border border-accent-green/20',
  error: 'bg-accent-red/10 text-accent-red border border-accent-red/20',
  paused: 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
};

interface StatusBadgeProps {
  status: SimulationStatus;
  showLabel?: boolean;
}

export default function StatusBadge({ status, showLabel = true }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}
    >
      <span className={`w-2 h-2 rounded-full ${
        status === 'completed' ? 'bg-accent-green status-pulse' :
        status === 'error' ? 'bg-accent-red animate-pulse' :
        status === 'decomposition' ? 'bg-accent-green status-pulse' :
        'bg-current'
      }`} />
      {showLabel && statusLabels[status]}
    </span>
  );
}
