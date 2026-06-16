import { useEffect, useState, useCallback } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, TrendingUp, Clock, AlertTriangle, Download, RefreshCw } from 'lucide-react';
import useStore from '@/store/useStore';
import type { DashboardSummary } from '../../shared/types';

interface DashboardData {
  summary: DashboardSummary;
  inventoryTurnover: { date: string; rate: number }[];
  allocationProgress: { status: string; count: number }[];
  responseTime: { date: string; avgMinutes: number }[];
}

const statusLabels: Record<string, string> = {
  locked: '已锁定',
  pending_approval: '待审批',
  approved: '已审批',
  in_transit: '运输中',
  delivered: '已送达',
  completed: '已完成',
};

const statusColors: Record<string, string> = {
  locked: '#00D4FF',
  pending_approval: '#FF8C00',
  approved: '#00C853',
  in_transit: '#00D4FF',
  delivered: '#94A3B8',
  completed: '#00C853',
};

function SummaryCard({ title, value, unit, icon: Icon, color, trend }: {
  title: string; value: string | number; unit: string; icon: React.ElementType; color: string; trend?: string;
}) {
  return (
    <div className="card-glow p-5 animate-shimmer">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-text-muted uppercase tracking-wider mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold font-mono" style={{ color }}>{value}</span>
            <span className="text-sm text-text-muted">{unit}</span>
          </div>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-3 h-3 text-success" />
              <span className="text-xs text-success">{trend}</span>
            </div>
          )}
        </div>
        <div className="p-2.5 rounded-lg" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { currentWarehouse, currentCategory } = useStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (currentWarehouse) params.set('warehouseId', currentWarehouse);
      if (currentCategory) params.set('category', currentCategory);
      const res = await fetch(`/api/reports/dashboard?${params}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        setLastRefresh(new Date());
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [currentWarehouse, currentCategory]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleExport = async () => {
    const month = new Date().toISOString().slice(0, 7);
    try {
      const res = await fetch(`/api/reports/monthly?month=${month}`);
      const json = await res.json();
      if (json.success) {
        const blob = new Blob([JSON.stringify(json.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `月度报告_${month}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch {
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-6 h-6 text-accent animate-spin" />
      </div>
    );
  }

  const totalAllocations = data.allocationProgress.reduce((s, a) => s + a.count, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <Activity className="w-3 h-3 text-success" />
          <span>实时监控</span>
          <span>·</span>
          <span>最后刷新: {lastRefresh.toLocaleTimeString()}</span>
        </div>
        <button onClick={handleExport} className="btn-primary flex items-center gap-2">
          <Download className="w-4 h-4" />
          导出月报
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="库存周转率"
          value={data.summary.inventoryTurnoverRate.toFixed(1)}
          unit="次/月"
          icon={TrendingUp}
          color="#00D4FF"
          trend="↑ 0.3"
        />
        <SummaryCard
          title="调拨完成率"
          value={data.summary.allocationCompletionRate.toFixed(1)}
          unit="%"
          icon={Activity}
          color="#00C853"
          trend="↑ 5.2%"
        />
        <SummaryCard
          title="平均响应时效"
          value={data.summary.avgResponseTime}
          unit="分钟"
          icon={Clock}
          color="#FF8C00"
          trend="↓ 3min"
        />
        <SummaryCard
          title="告警数量"
          value={data.summary.alertCount}
          unit="条"
          icon={AlertTriangle}
          color="#FF3B3B"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-glow p-5">
          <h3 className="text-sm font-semibold text-text-secondary mb-4">库存周转趋势 (近30天)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.inventoryTurnover}>
              <defs>
                <linearGradient id="turnoverGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4D" />
              <XAxis dataKey="date" stroke="#64748B" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis stroke="#64748B" tick={{ fontSize: 10 }} domain={[1, 4]} />
              <Tooltip
                contentStyle={{ background: '#1A2733', border: '1px solid #2A3A4D', borderRadius: 8 }}
                labelStyle={{ color: '#94A3B8' }}
                itemStyle={{ color: '#00D4FF' }}
              />
              <Area type="monotone" dataKey="rate" stroke="#00D4FF" fill="url(#turnoverGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card-glow p-5">
          <h3 className="text-sm font-semibold text-text-secondary mb-4">调拨进度</h3>
          <div className="space-y-4">
            {data.allocationProgress.map((item) => (
              <div key={item.status}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-text-primary">{statusLabels[item.status] || item.status}</span>
                  <span className="text-sm font-mono" style={{ color: statusColors[item.status] }}>{item.count}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: totalAllocations > 0 ? `${(item.count / totalAllocations) * 100}%` : '0%',
                      background: statusColors[item.status],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-glow p-5">
        <h3 className="text-sm font-semibold text-text-secondary mb-4">响应时效分析 (近7天)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.responseTime}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4D" />
            <XAxis dataKey="date" stroke="#64748B" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
            <YAxis stroke="#64748B" tick={{ fontSize: 10 }} unit="min" />
            <Tooltip
              contentStyle={{ background: '#1A2733', border: '1px solid #2A3A4D', borderRadius: 8 }}
              labelStyle={{ color: '#94A3B8' }}
              itemStyle={{ color: '#00D4FF' }}
            />
            <Bar dataKey="avgMinutes" fill="#00D4FF" radius={[4, 4, 0, 0]} fillOpacity={0.7} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
