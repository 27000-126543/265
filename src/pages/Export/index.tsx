import { useState } from 'react';
import { Download, Calendar, Filter, ChevronDown, LineChart, Map, Check } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import * as XLSX from 'xlsx';

export default function DataExport() {
  const { tasks, wells } = useSimulationStore();
  const [selectedWell, setSelectedWell] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [dataTypes, setDataTypes] = useState<string[]>(['saturation', 'stress', 'pressure']);
  const [exporting, setExporting] = useState(false);

  const toggleDataType = (type: string) => {
    setDataTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      const data = [
        ['时间步', '饱和度(%)', '应力(MPa)', '压力(MPa)', '深度(m)'],
        [1, 85, 15.2, 16.8, 200],
        [2, 82, 15.8, 17.2, 200],
        [3, 78, 16.5, 17.5, 200],
        [4, 73, 17.2, 17.8, 200],
        [5, 68, 18.1, 18.0, 200],
      ];
      
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '模拟数据');
      XLSX.writeFile(wb, '水合物模拟数据.xlsx');
      setExporting(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">数据导出</h1>
          <p className="text-gray-400 mt-1">导出全场模拟数据和分解前沿追踪</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">导出配置</h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">选择井号</label>
                <div className="relative">
                  <select
                    value={selectedWell}
                    onChange={(e) => setSelectedWell(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50 appearance-none"
                  >
                    <option value="all">全部井号</option>
                    {wells.map((well) => (
                      <option key={well.id} value={well.id}>
                        {well.name} - {well.location}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Calendar className="w-4 h-4 inline mr-2" />
                    开始时间
                  </label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Calendar className="w-4 h-4 inline mr-2" />
                    结束时间
                  </label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  <Filter className="w-4 h-4 inline mr-2" />
                  导出数据类型
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'saturation', label: '水合物饱和度', icon: Droplet },
                    { key: 'stress', label: '地层应力', icon: Gauge },
                    { key: 'pressure', label: '孔隙压力', icon: Thermometer },
                    { key: 'gas', label: '产气速率', icon: Flame },
                    { key: 'temperature', label: '温度场', icon: Sun },
                    { key: 'front', label: '分解前沿', icon: Map },
                  ].map((item) => {
                    const Icon = item.icon;
                    const selected = dataTypes.includes(item.key);
                    return (
                      <button
                        key={item.key}
                        onClick={() => toggleDataType(item.key)}
                        className={`p-4 rounded-lg border transition-all text-left ${
                          selected
                            ? 'border-tech-500/50 bg-tech-500/10'
                            : 'border-white/10 bg-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className={`w-4 h-4 ${selected ? 'text-tech-400' : 'text-gray-400'}`} />
                          <span className={`text-sm font-medium ${selected ? 'text-white' : 'text-gray-300'}`}>
                            {item.label}
                          </span>
                        </div>
                        {selected && <Check className="w-4 h-4 text-accent-green ml-auto" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">分解前沿追踪</h3>
            <div className="h-48 bg-gradient-to-br from-deep-950 to-deep-900 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <LineChart className="w-12 h-12 text-tech-400 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">分解前沿位置随时间变化曲线</p>
                <p className="text-xs text-gray-500 mt-1">支持按时间窗口导出追踪数据</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">导出预览</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">井号</span>
                <span className="text-white">{selectedWell === 'all' ? '全部' : wells.find(w => w.id === selectedWell)?.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">数据类型</span>
                <span className="text-white">{dataTypes.length} 项</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-gray-400">预计数据量</span>
                <span className="text-white">约 2.5 MB</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-400">格式</span>
                <span className="text-white">Excel (.xlsx)</span>
              </div>
            </div>

            <button
              onClick={handleExport}
              disabled={exporting}
              className="w-full tech-btn mt-6 flex items-center justify-center gap-2"
            >
              {exporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  导出中...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  导出数据
                </>
              )}
            </button>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">最近任务</h3>
            <div className="space-y-3">
              {tasks.slice(0, 3).map((task) => (
                <div key={task.id} className="p-3 bg-white/5 rounded-lg">
                  <p className="text-sm text-white font-medium truncate">{task.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{task.wellName}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Gauge(props: any) {
  return <div {...props} />;
}

function Thermometer(props: any) {
  return <div {...props} />;
}

function Flame(props: any) {
  return <div {...props} />;
}

function Sun(props: any) {
  return <div {...props} />;
}

function Droplet(props: any) {
  return <div {...props} />;
}
