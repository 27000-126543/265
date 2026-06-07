import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FlaskConical,
  AlertTriangle,
  FileText,
  Lightbulb,
  CheckSquare,
  Download,
  Settings,
  Waves,
} from 'lucide-react';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: '工作台' },
  { path: '/tasks', icon: FlaskConical, label: '模拟任务' },
  { path: '/warnings', icon: AlertTriangle, label: '预警中心' },
  { path: '/reports', icon: FileText, label: '报告中心' },
  { path: '/recommendations', icon: Lightbulb, label: '智能推荐' },
  { path: '/approvals', icon: CheckSquare, label: '审批中心' },
  { path: '/export', icon: Download, label: '数据导出' },
  { path: '/settings', icon: Settings, label: '系统设置' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-gradient-deep border-r border-tech-500/20 flex flex-col">
      <div className="p-6 border-b border-tech-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-tech-500 to-deep-700 flex items-center justify-center animate-glow">
            <Waves className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-white">GHydrate</h1>
            <p className="text-xs text-gray-400">水合物模拟平台</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group ${
                isActive
                  ? 'bg-tech-500/20 text-tech-400 shadow-lg shadow-tech-500/10'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-tech-500/20">
        <div className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-green to-tech-500 flex items-center justify-center">
              <span className="text-white font-bold">张</span>
            </div>
            <div>
              <p className="text-sm font-medium text-white">张工程师</p>
              <p className="text-xs text-gray-400">储层工程师</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
