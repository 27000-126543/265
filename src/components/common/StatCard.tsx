import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: number;
  trendLabel?: string;
  color?: 'blue' | 'green' | 'orange' | 'red' | 'yellow';
}

const colorClasses = {
  blue: 'from-tech-500/20 to-tech-500/5 text-tech-400',
  green: 'from-accent-green/20 to-accent-green/5 text-accent-green',
  orange: 'from-accent-orange/20 to-accent-orange/5 text-accent-orange',
  red: 'from-accent-red/20 to-accent-red/5 text-accent-red',
  yellow: 'from-accent-yellow/20 to-accent-yellow/5 text-accent-yellow',
};

export default function StatCard({ title, value, icon, trend, trendLabel, color = 'blue' }: StatCardProps) {
  return (
    <div className="glass-card p-6 hover:scale-[1.02] transition-transform duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <p className="text-3xl font-display font-bold text-white">{value}</p>
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {trend >= 0 ? (
                <TrendingUp className="w-4 h-4 text-accent-green" />
              ) : (
                <TrendingDown className="w-4 h-4 text-accent-red" />
              )}
              <span className={`text-sm ${trend >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {trend >= 0 ? '+' : ''}{trend}%
              </span>
              {trendLabel && <span className="text-sm text-gray-500 ml-1">{trendLabel}</span>}
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
