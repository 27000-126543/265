import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Calendar, Eye, Play, Pause } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import StatusBadge from '../../components/common/StatusBadge';

const statusLabels: Record<string, string> = {
  pending_validation: '待校验',
  mesh_generation: '网格生成',
  initialization: '初始化',
  decomposition: '分解计算',
  mechanics_evaluation: '力学评估',
  completed: '已完成',
  error: '异常',
};

export default function TaskList() {
  const { tasks, startSimulation, pauseSimulation, runningSimulations } = useSimulationStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [wellFilter, setWellFilter] = useState<string>('all');

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.wellName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesWell = wellFilter === 'all' || task.wellId === wellFilter;
    return matchesSearch && matchesStatus && matchesWell;
  });

  const wells = [...new Set(tasks.map((t) => ({ id: t.wellId, name: t.wellName })))];
  const statuses = Object.entries(statusLabels);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">模拟任务</h1>
          <p className="text-gray-400 mt-1">管理所有水合物分解模拟任务</p>
        </div>
        <Link to="/tasks/new" className="tech-btn flex items-center gap-2">
          <Plus className="w-4 h-4" />
          新建模拟
        </Link>
      </div>

      <div className="glass-card p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索任务名称或井号..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-tech-500/50"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-tech-500/50"
            >
              <option value="all">全部状态</option>
              {statuses.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select
              value={wellFilter}
              onChange={(e) => setWellFilter(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-tech-500/50"
            >
              <option value="all">全部井号</option>
              {wells.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">任务名称</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">井号</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">状态</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">进度</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">创建人</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">创建时间</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTasks.map((task) => (
                <tr key={task.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-4 px-6">
                    <Link to={`/tasks/${task.id}`} className="text-white font-medium hover:text-tech-400 transition-colors">
                      {task.name}
                    </Link>
                  </td>
                  <td className="py-4 px-6 text-gray-300">{task.wellName}</td>
                  <td className="py-4 px-6">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-tech-500 to-accent-green rounded-full transition-all duration-500"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-400 w-12">{task.progress}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-300">{task.createdBy}</td>
                  <td className="py-4 px-6 text-gray-400 text-sm">
                    {new Date(task.createdAt).toLocaleString()}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/tasks/${task.id}`}
                        className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-tech-400 transition-colors"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {task.status === 'pending_validation' && (
                        <button
                          onClick={() => startSimulation(task.id)}
                          className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-accent-green transition-colors"
                          title="开始模拟"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                      )}
                      {runningSimulations.has(task.id) && (
                        <button
                          onClick={() => pauseSimulation(task.id)}
                          className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-accent-orange transition-colors"
                          title="暂停"
                        >
                          <Pause className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTasks.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-gray-400">没有找到匹配的任务</p>
          </div>
        )}
      </div>
    </div>
  );
}
