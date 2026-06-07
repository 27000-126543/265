import { useState, useEffect } from 'react';
import { Lightbulb, TrendingUp, Shield, Target, ChevronRight, Zap, RefreshCw } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Link } from 'react-router-dom';

export default function Recommendations() {
  const { recommendations, wells, generateRecommendations } = useSimulationStore();
  const [selectedWellId, setSelectedWellId] = useState<string>(wells[0]?.id || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (wells.length > 0 && !selectedWellId) {
      setSelectedWellId(wells[0].id);
    }
  }, [wells]);

  const handleGenerate = async () => {
    if (!selectedWellId) return;
    setLoading(true);
    try {
      await generateRecommendations(selectedWellId);
    } finally {
      setLoading(false);
    }
  };

  const wellRecommendations = recommendations.filter((r) => r.wellId === selectedWellId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">智能推荐</h1>
          <p className="text-gray-400 mt-1">基于历史数据的最优参数推荐</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedWellId}
            onChange={(e) => setSelectedWellId(e.target.value)}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-tech-500/50"
          >
            {wells.map((well) => (
              <option key={well.id} value={well.id}>
                {well.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleGenerate}
            disabled={loading || !selectedWellId}
            className="tech-btn flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? '生成中...' : '生成推荐'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-tech-500/20">
              <Lightbulb className="w-5 h-5 text-tech-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{wellRecommendations.length}</p>
              <p className="text-sm text-gray-400">可用方案</p>
            </div>
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-green/20">
              <TrendingUp className="w-5 h-5 text-accent-green" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">+12.5%</p>
              <p className="text-sm text-gray-400">平均增产</p>
            </div>
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-orange/20">
              <Shield className="w-5 h-5 text-accent-orange" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">+8.3%</p>
              <p className="text-sm text-gray-400">稳定性提升</p>
            </div>
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-yellow/20">
              <Target className="w-5 h-5 text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {wellRecommendations.length > 0
                  ? (Math.max(...wellRecommendations.map((r) => r.matchScore)) * 100).toFixed(0) + '%'
                  : '--'}
              </p>
              <p className="text-sm text-gray-400">最高匹配度</p>
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="glass-card p-16 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-tech-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">正在分析历史数据，生成最优方案...</p>
        </div>
      )}

      {!loading && (
        <div className="space-y-4">
          {wellRecommendations.map((rec, index) => (
            <div key={rec.id} className="glass-card p-6 hover:scale-[1.01] transition-transform">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-yellow/30 to-accent-orange/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-xl font-bold text-accent-yellow">#{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-white">{rec.wellName} 优化方案</h3>
                      <span className="px-2 py-1 rounded text-xs bg-accent-green/20 text-accent-green">
                        匹配度 {(rec.matchScore * 100).toFixed(0)}%
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-6 mt-4">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">推荐注热速率</p>
                        <p className="text-xl font-bold text-tech-400">{rec.heatRate} kW</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">推荐降压幅度</p>
                        <p className="text-xl font-bold text-accent-green">{rec.pressureDrop} MPa</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">预期产气量</p>
                        <p className="text-xl font-bold text-accent-yellow">{rec.expectedGas.toLocaleString()} m³</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">稳定性评分</p>
                        <p className={`text-xl font-bold ${
                          rec.stabilityScore >= 0.8 ? 'text-accent-green' :
                          rec.stabilityScore >= 0.6 ? 'text-accent-yellow' :
                          'text-accent-red'
                        }`}>
                          {(rec.stabilityScore * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-white/5 rounded-lg">
                      <p className="text-sm text-gray-400 mb-2">相似历史案例:</p>
                      <div className="flex gap-2">
                        {rec.similarCases.map((caseId) => (
                          <span key={caseId} className="px-3 py-1 text-xs bg-tech-500/20 text-tech-400 rounded-full">
                            {caseId}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  to="/tasks/new"
                  className="tech-btn flex items-center gap-2 ml-4"
                >
                  应用方案
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}

          {wellRecommendations.length === 0 && (
            <div className="glass-card p-16 text-center">
              <Lightbulb className="w-16 h-16 text-tech-400 mx-auto mb-4 opacity-50" />
              <p className="text-gray-400 mb-4">暂无推荐方案</p>
              <button onClick={handleGenerate} disabled={loading} className="tech-btn">
                生成推荐方案
              </button>
            </div>
          )}
        </div>
      )}

      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-accent-yellow" />
          智能推荐说明
        </h3>
        <div className="grid grid-cols-3 gap-6 text-sm">
          <div className="p-4 bg-white/5 rounded-lg">
            <h4 className="font-medium text-white mb-2">产气量优化 (权重60%)</h4>
            <p className="text-gray-400">基于热力学模型，最大化水合物分解效率，提高单位时间产气量</p>
          </div>
          <div className="p-4 bg-white/5 rounded-lg">
            <h4 className="font-medium text-white mb-2">稳定性保障 (权重40%)</h4>
            <p className="text-gray-400">通过地质力学分析，确保储层应力在安全范围内，避免地层失稳</p>
          </div>
          <div className="p-4 bg-white/5 rounded-lg">
            <h4 className="font-medium text-white mb-2">历史数据匹配</h4>
            <p className="text-gray-400">基于相似井位的历史模拟结果，提供经过验证的参数组合</p>
          </div>
        </div>
      </div>
    </div>
  );
}
