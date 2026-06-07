import { Bell, Search, ChevronDown, Maximize2 } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Link } from 'react-router-dom';

export default function Header() {
  const pendingWarnings = useSimulationStore((state) => state.getPendingWarningsCount());
  const pendingApprovals = useSimulationStore((state) => state.getPendingApprovalsCount());

  return (
    <header className="h-16 bg-gradient-deep border-b border-tech-500/20 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索任务、井号、参数..."
            className="w-80 pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-tech-500/50 focus:ring-1 focus:ring-tech-500/30 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
          <Maximize2 className="w-5 h-5" />
        </button>

        <Link
          to="/warnings"
          className="relative p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
        >
          <Bell className="w-5 h-5" />
          {pendingWarnings > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-red text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
              {pendingWarnings}
            </span>
          )}
        </Link>

        <Link
          to="/approvals"
          className="relative p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
        >
          <ChevronDown className="w-5 h-5" />
          {pendingApprovals > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-orange text-white text-xs font-bold rounded-full flex items-center justify-center">
              {pendingApprovals}
            </span>
          )}
        </Link>

        <div className="h-8 w-px bg-white/10" />

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-white">张工程师</p>
            <p className="text-xs text-gray-400">储层工程室</p>
          </div>
        </div>
      </div>
    </header>
  );
}
