import { useState } from 'react';
import { Users, Settings, AlertTriangle, Shield, Bell, Database, User, Check, X, Unlock } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

export default function SystemSettings() {
  const { wells } = useSimulationStore();
  const [activeTab, setActiveTab] = useState('users');

  const users = [
    { id: '1', name: '张工程师', role: '储层工程师', department: '储层工程室', status: 'active' },
    { id: '2', name: '陈地质师', role: '地质师', department: '地质研究室', status: 'active' },
    { id: '3', name: '刘首席工程师', role: '首席科学家', department: '技术委员会', status: 'active' },
    { id: '4', name: '王工程师', role: '储层工程师', department: '储层工程室', status: 'active' },
    { id: '5', name: '李工程师', role: '现场作业组', department: '现场作业部', status: 'inactive' },
  ];

  const suspendedWells = wells.filter((w) => w.isSuspended);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">系统设置</h1>
          <p className="text-gray-400 mt-1">管理用户权限和系统配置</p>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex gap-2">
          {[
            { key: 'users', label: '用户管理', icon: Users },
            { key: 'warnings', label: '预警配置', icon: Bell },
            { key: 'stability', label: '失稳管理', icon: AlertTriangle },
            { key: 'system', label: '系统配置', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === tab.key
                    ? 'bg-tech-500/20 text-tech-400'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'users' && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">用户列表</h3>
            <button className="tech-btn text-sm">添加用户</button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">用户</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">角色</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">部门</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">状态</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-tech-500 to-deep-700 flex items-center justify-center">
                          <span className="text-white font-medium">{user.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">{user.name}</p>
                          <p className="text-xs text-gray-500">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-1 text-xs bg-tech-500/20 text-tech-400 rounded">
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-300">{user.department}</td>
                    <td className="py-4 px-4">
                      <span className={`flex items-center gap-2 text-sm ${
                        user.status === 'active' ? 'text-accent-green' : 'text-gray-500'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          user.status === 'active' ? 'bg-accent-green' : 'bg-gray-500'
                        }`} />
                        {user.status === 'active' ? '正常' : '停用'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button className="p-2 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                          <Settings className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                          <Shield className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'stability' && (
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-accent-orange" />
              失稳井位管理
            </h3>
            
            {suspendedWells.length > 0 ? (
              <div className="space-y-4">
                {suspendedWells.map((well) => (
                  <div key={well.id} className="p-4 bg-accent-red/10 border border-accent-red/30 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-white">{well.name}</h4>
                        <p className="text-sm text-gray-400 mt-1">{well.location}</p>
                        <p className="text-sm text-accent-red mt-2">
                          连续 {well.instabilityCount} 次模拟出现地层失稳，已自动暂停新任务
                        </p>
                      </div>
                      <button className="tech-btn-outline flex items-center gap-2">
                        <Unlock className="w-4 h-4" />
                        申请恢复
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Check className="w-12 h-12 text-accent-green mx-auto mb-3 opacity-50" />
                <p className="text-gray-400">暂无暂停的井位</p>
              </div>
            )}
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">失稳判定规则</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <p className="text-white font-medium">连续失稳次数阈值</p>
                  <p className="text-sm text-gray-400">同一井位连续模拟失稳达到此次数则自动暂停</p>
                </div>
                <span className="text-xl font-bold text-accent-orange">3 次</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <p className="text-white font-medium">应力安全系数</p>
                  <p className="text-sm text-gray-400">有效应力与破坏强度的比值阈值</p>
                </div>
                <span className="text-xl font-bold text-tech-400">0.85</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <p className="text-white font-medium">稳定性指数阈值</p>
                  <p className="text-sm text-gray-400">低于此值判定为地层失稳</p>
                </div>
                <span className="text-xl font-bold text-accent-yellow">0.60</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'warnings' && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-6">预警级别配置</h3>
          <div className="space-y-4">
            <div className="p-4 bg-accent-red/10 border border-accent-red/30 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-accent-red">一级预警 (最高)</h4>
                <span className="text-sm text-gray-400">立即响应</span>
              </div>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• 有效应力 ≥ 破坏阈值的 95%</li>
                <li>• 孔隙压力异常上升速率 &gt; 0.5 MPa/h</li>
                <li>• 稳定性指数 &lt; 0.65</li>
              </ul>
            </div>
            <div className="p-4 bg-accent-orange/10 border border-accent-orange/30 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-accent-orange">二级预警</h4>
                <span className="text-sm text-gray-400">15分钟内响应</span>
              </div>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• 有效应力 ≥ 破坏阈值的 85%</li>
                <li>• 孔隙压力异常上升速率 &gt; 0.3 MPa/h</li>
                <li>• 稳定性指数 &lt; 0.75</li>
              </ul>
            </div>
            <div className="p-4 bg-accent-yellow/10 border border-accent-yellow/30 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-accent-yellow">三级预警</h4>
                <span className="text-sm text-gray-400">30分钟内响应</span>
              </div>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• 有效应力 ≥ 破坏阈值的 75%</li>
                <li>• 孔隙压力异常上升速率 &gt; 0.2 MPa/h</li>
                <li>• 稳定性指数 &lt; 0.85</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'system' && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-6">系统配置</h3>
          <div className="grid grid-cols-2 gap-6">
            <div className="p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Database className="w-5 h-5 text-tech-400" />
                <h4 className="font-medium text-white">模拟计算引擎</h4>
              </div>
              <p className="text-sm text-gray-400">多相流-热-力学耦合求解器 v2.5</p>
            </div>
            <div className="p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Bell className="w-5 h-5 text-accent-orange" />
                <h4 className="font-medium text-white">通知方式</h4>
              </div>
              <p className="text-sm text-gray-400">站内通知 + 邮件 + 短信</p>
            </div>
            <div className="p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Shield className="w-5 h-5 text-accent-green" />
                <h4 className="font-medium text-white">数据加密</h4>
              </div>
              <p className="text-sm text-gray-400">AES-256 存储加密 + TLS 传输加密</p>
            </div>
            <div className="p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Settings className="w-5 h-5 text-accent-yellow" />
                <h4 className="font-medium text-white">版本信息</h4>
              </div>
              <p className="text-sm text-gray-400">GHydrate Simulation Platform v1.0.0</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
