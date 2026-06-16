import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Package, AlertTriangle } from 'lucide-react';
import type { Warehouse } from '../../shared/types';

const statusMap: Record<string, { label: string; cls: string }> = {
  normal: { label: '正常', cls: 'badge-normal' },
  warning: { label: '预警', cls: 'badge-warning' },
  alert: { label: '告警', cls: 'badge-alert' },
};

function WarehouseMap({ warehouses, onSelect }: { warehouses: Warehouse[]; onSelect: (id: string) => void }) {
  const minLat = Math.min(...warehouses.map((w) => w.latitude));
  const maxLat = Math.max(...warehouses.map((w) => w.latitude));
  const minLng = Math.min(...warehouses.map((w) => w.longitude));
  const maxLng = Math.max(...warehouses.map((w) => w.longitude));
  const padLat = (maxLat - minLat) * 0.2 || 0.01;
  const padLng = (maxLng - minLng) * 0.2 || 0.01;

  const toSvg = (lat: number, lng: number) => ({
    x: ((lng - minLng + padLng) / (maxLng - minLng + padLng * 2)) * 500,
    y: (1 - (lat - minLat + padLat) / (maxLat - minLat + padLat * 2)) * 350,
  });

  const dotColor: Record<string, string> = { normal: '#00C853', warning: '#FF8C00', alert: '#FF3B3B' };

  return (
    <svg viewBox="0 0 500 350" className="w-full h-auto" style={{ maxHeight: 300 }}>
      <rect width="500" height="350" fill="#0F1923" rx="8" />
      {warehouses.map((wh) => {
        const pos = toSvg(wh.latitude, wh.longitude);
        return (
          <g key={wh.id} onClick={() => onSelect(wh.id)} style={{ cursor: 'pointer' }}>
            {(wh.status === 'warning' || wh.status === 'alert') && (
              <circle cx={pos.x} cy={pos.y} r={12} fill={dotColor[wh.status]} opacity={0.2} className="animate-dot-pulse" />
            )}
            <circle cx={pos.x} cy={pos.y} r={5} fill={dotColor[wh.status]} stroke={dotColor[wh.status]} strokeWidth={1} opacity={0.8} />
            <text x={pos.x} y={pos.y - 10} fill="#94A3B8" fontSize="9" textAnchor="middle">{wh.name.slice(0, 4)}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/warehouses')
      .then((res) => res.json())
      .then((json) => { if (json.success) setWarehouses(json.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-text-muted">加载中...</div>;

  return (
    <div className="space-y-6">
      <div className="card-glow p-5">
        <h3 className="text-sm font-semibold text-text-secondary mb-4 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-accent" />储备库分布
        </h3>
        <WarehouseMap warehouses={warehouses} onSelect={(id) => navigate(`/warehouses/${id}`)} />
      </div>

      <div className="card-glow overflow-hidden">
        <table className="table-dark">
          <thead>
            <tr>
              <th>仓库名称</th>
              <th>地址</th>
              <th>坐标</th>
              <th>容量使用</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {warehouses.map((wh) => {
              const pct = Math.round((wh.usedCapacity / wh.capacity) * 100);
              const barColor = pct >= 90 ? '#FF3B3B' : pct >= 80 ? '#FF8C00' : '#00C853';
              return (
                <tr key={wh.id} onClick={() => navigate(`/warehouses/${wh.id}`)} style={{ cursor: 'pointer' }}>
                  <td className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-accent" />
                    {wh.name}
                  </td>
                  <td className="text-text-secondary text-sm">{wh.address}</td>
                  <td className="font-mono text-xs text-text-muted">{wh.latitude.toFixed(4)}, {wh.longitude.toFixed(4)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="progress-bar flex-1">
                        <div className="progress-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
                      </div>
                      <span className="font-mono text-xs text-text-muted">{pct}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusMap[wh.status].cls}`}>
                      {wh.status !== 'normal' && <AlertTriangle className="w-3 h-3" />}
                      {statusMap[wh.status].label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
