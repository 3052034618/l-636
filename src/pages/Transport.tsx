import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Truck, AlertTriangle, Thermometer, Droplets, MapPin } from 'lucide-react';
import type { TransportTask, EnvironmentData } from '../../shared/types';

const statusLabels: Record<string, { label: string; cls: string }> = {
  preparing: { label: '准备中', cls: 'badge-low' },
  in_transit: { label: '运输中', cls: 'badge-normal' },
  delivered: { label: '已送达', cls: 'badge-normal' },
  abnormal: { label: '异常', cls: 'badge-critical' },
};

const severityColors: Record<string, string> = { warning: '#FF8C00', critical: '#FF3B3B' };

function TransportMap({ tasks, selectedId }: { tasks: TransportTask[]; selectedId: string | null }) {
  const allPoints = tasks.flatMap((t) => t.route);
  if (allPoints.length === 0) return null;

  const minLat = Math.min(...allPoints.map((p) => p.lat)) - 0.005;
  const maxLat = Math.max(...allPoints.map((p) => p.lat)) + 0.005;
  const minLng = Math.min(...allPoints.map((p) => p.lng)) - 0.005;
  const maxLng = Math.max(...allPoints.map((p) => p.lng)) + 0.005;

  const toSvg = (lat: number, lng: number) => ({
    x: ((lng - minLng) / (maxLng - minLng)) * 560 + 20,
    y: (1 - (lat - minLat) / (maxLat - minLat)) * 300 + 20,
  });

  return (
    <svg viewBox="0 0 600 340" className="w-full h-auto" style={{ maxHeight: 320 }}>
      <rect width="600" height="340" fill="#0F1923" rx="8" />
      {tasks.map((task) => {
        const isSelected = task.id === selectedId;
        const routeColor = task.status === 'abnormal' ? '#FF3B3B' : '#00D4FF';
        const pathData = task.route.map((p, i) => {
          const pos = toSvg(p.lat, p.lng);
          return `${i === 0 ? 'M' : 'L'} ${pos.x} ${pos.y}`;
        }).join(' ');

        const currentPos = toSvg(task.currentLat, task.currentLng);

        return (
          <g key={task.id} opacity={isSelected ? 1 : 0.5}>
            <path d={pathData} fill="none" stroke={routeColor} strokeWidth={isSelected ? 2 : 1} strokeDasharray={isSelected ? 'none' : '4 4'} />
            {task.route.map((p, i) => {
              const pos = toSvg(p.lat, p.lng);
              return <circle key={i} cx={pos.x} cy={pos.y} r={2} fill={routeColor} opacity={0.4} />;
            })}
            <circle cx={currentPos.x} cy={currentPos.y} r={isSelected ? 6 : 4} fill={routeColor}>
              {isSelected && (
                <animate attributeName="r" values="5;8;5" dur="2s" repeatCount="indefinite" />
              )}
            </circle>
            {isSelected && (
              <text x={currentPos.x + 10} y={currentPos.y - 5} fill={routeColor} fontSize="10">
                <Truck className="w-4 h-4" />
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function Transport() {
  const [tasks, setTasks] = useState<TransportTask[]>([]);
  const [selectedTask, setSelectedTask] = useState<TransportTask | null>(null);
  const [envData, setEnvData] = useState<EnvironmentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/transport')
      .then((r) => r.json())
      .then((j) => { if (j.success) setTasks(j.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedTask) return;
    fetch(`/api/transport/${selectedTask.id}/environment`)
      .then((r) => r.json())
      .then((j) => { if (j.success) setEnvData(j.data); })
      .catch(() => {});
  }, [selectedTask]);

  if (loading) return <div className="flex items-center justify-center h-64 text-text-muted">加载中...</div>;

  return (
    <div className="space-y-6">
      <div className="card-glow p-5">
        <h3 className="text-sm font-semibold text-text-secondary mb-4 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-accent" />运输路线监控
        </h3>
        <TransportMap tasks={tasks} selectedId={selectedTask?.id ?? null} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-glow overflow-hidden lg:col-span-1">
          <div className="px-4 py-3 border-b border-border-default">
            <h3 className="text-sm font-semibold text-text-secondary">运输任务</h3>
          </div>
          <div className="divide-y divide-border-default max-h-[400px] overflow-y-auto">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className={`px-4 py-3 cursor-pointer transition-colors ${
                  selectedTask?.id === task.id ? 'bg-accent/5 border-l-2 border-accent' : 'hover:bg-bg-card'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs text-accent">{task.id}</span>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusLabels[task.status].cls}`}>
                    {statusLabels[task.status].label}
                  </span>
                </div>
                <div className="text-xs text-text-muted">
                  {task.estimatedArrival && `预计到达: ${new Date(task.estimatedArrival).toLocaleTimeString()}`}
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedTask && (
          <div className="lg:col-span-2 space-y-4">
            {selectedTask.alerts.length > 0 && (
              <div className="card-glow p-4">
                <h4 className="text-sm font-semibold text-danger mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />告警信息
                </h4>
                <div className="space-y-2">
                  {selectedTask.alerts.map((alert) => (
                    <div key={alert.id} className="flex items-start gap-2 p-2 rounded" style={{ background: `${severityColors[alert.severity]}10`, borderLeft: `3px solid ${severityColors[alert.severity]}` }}>
                      <AlertTriangle className="w-4 h-4 mt-0.5" style={{ color: severityColors[alert.severity] }} />
                      <div>
                        <p className="text-sm text-text-primary">{alert.message}</p>
                        <p className="text-xs text-text-muted">{new Date(alert.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="card-glow p-4">
              <h4 className="text-sm font-semibold text-text-secondary mb-3 flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-warning" />温度监控
              </h4>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={envData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4D" />
                  <XAxis dataKey="recordedAt" stroke="#64748B" tick={{ fontSize: 9 }} tickFormatter={(v) => new Date(v).toLocaleTimeString().slice(0, 5)} />
                  <YAxis stroke="#64748B" tick={{ fontSize: 9 }} unit="°C" />
                  <Tooltip contentStyle={{ background: '#1A2733', border: '1px solid #2A3A4D', borderRadius: 8 }} />
                  <ReferenceLine y={25} stroke="#FF8C00" strokeDasharray="4 4" label={{ value: '预警', fill: '#FF8C00', fontSize: 10 }} />
                  <ReferenceLine y={30} stroke="#FF3B3B" strokeDasharray="4 4" label={{ value: '危险', fill: '#FF3B3B', fontSize: 10 }} />
                  <Line type="monotone" dataKey="temperature" stroke="#FF8C00" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="card-glow p-4">
              <h4 className="text-sm font-semibold text-text-secondary mb-3 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-accent" />湿度监控
              </h4>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={envData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4D" />
                  <XAxis dataKey="recordedAt" stroke="#64748B" tick={{ fontSize: 9 }} tickFormatter={(v) => new Date(v).toLocaleTimeString().slice(0, 5)} />
                  <YAxis stroke="#64748B" tick={{ fontSize: 9 }} unit="%" />
                  <Tooltip contentStyle={{ background: '#1A2733', border: '1px solid #2A3A4D', borderRadius: 8 }} />
                  <ReferenceLine y={70} stroke="#FF8C00" strokeDasharray="4 4" label={{ value: '预警', fill: '#FF8C00', fontSize: 10 }} />
                  <Line type="monotone" dataKey="humidity" stroke="#00D4FF" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {selectedTask.status === 'abnormal' && (
              <div className="card-glow p-4 border-warning/30">
                <h4 className="text-sm font-semibold text-warning mb-2">异常处理建议</h4>
                <ul className="text-sm text-text-secondary space-y-1 list-disc list-inside">
                  <li>建议启动备用运输方案</li>
                  <li>联系就近仓库准备替代物资</li>
                  <li>调整运输路线避开异常区域</li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
