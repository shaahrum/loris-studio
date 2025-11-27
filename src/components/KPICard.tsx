import { TrendingUp, TrendingDown } from 'lucide-react';
import * as Icons from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: string;
  trend?: 'up' | 'down';
}

export function KPICard({ title, value, change, icon, trend }: KPICardProps) {
  // @ts-ignore
  const Icon = Icons[icon] || Icons.TrendingUp;
  
  return (
    <div className="card-elevated p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-gradient-to-br from-blue-500/20 to-teal-500/20 rounded-2xl border border-blue-500/30">
          <Icon className="w-6 h-6 text-[hsl(var(--color-accent))]" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-sm px-2 py-1 rounded-lg ${trend === 'up' ? 'text-green-400 bg-green-500/20' : 'text-red-400 bg-red-500/20'}`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span>{Math.abs(change)}%</span>
          </div>
        )}
      </div>
      <h3 className="text-3xl mb-2 font-semibold">{value}</h3>
      <p className="text-[hsl(var(--color-text-secondary))] text-sm">{title}</p>
    </div>
  );
}