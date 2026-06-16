import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Package } from 'lucide-react';
import type { Warehouse, InventoryItem } from '../../shared/types';

const statusBadge: Record<string, { label: string; cls: string }> = {
  normal: { label: '充足', cls: 'badge-normal' },
  low: { label: '偏低', cls: 'badge-low' },
  critical: { label: '紧缺', cls: 'badge-critical' },
};

export default function WarehouseDetail() {
  const { id } = useParams<{ id: string }>();
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/warehouses/${id}`).then((r) => r.json()),
      fetch(`/api/warehouses/${id}/inventory`).then((r) => r.json()),
    ])
      .then(([whJson, invJson]) => {
        if (whJson.success) setWarehouse(whJson.data);
        if (invJson.success) setInventory(invJson.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64 text-text-muted">加载中...</div>;
  if (!warehouse) return <div className="text-danger text-center py-12">仓库不存在</div>;

  const pct = Math.round((warehouse.usedCapacity / warehouse.capacity) * 100);
  const barColor = pct >= 90 ? '#FF3B3B' : pct >= 80 ? '#FF8C00' : '#00C853';

  return (
    <div className="space-y-6">
      <Link to="/warehouses" className="inline-flex items-center gap-1 text-accent text-sm hover:underline">
        <ArrowLeft className="w-4 h-4" />返回储备库列表
      </Link>

      <div className="card-glow p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-accent/10 border border-accent/30">
            <Package className="w-6 h-6 text-accent" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-text-primary mb-2">{warehouse.name}</h2>
            <div className="flex items-center gap-4 text-sm text-text-secondary mb-4">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{warehouse.address}</span>
              <span className="font-mono text-text-muted">{warehouse.latitude.toFixed(4)}, {warehouse.longitude.toFixed(4)}</span>
            </div>
            <div className="max-w-md">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-text-secondary">容量使用率</span>
                <span className="font-mono text-sm" style={{ color: barColor }}>{pct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
              </div>
              <div className="flex justify-between text-xs text-text-muted mt-1">
                <span>{warehouse.usedCapacity.toLocaleString()}</span>
                <span>{warehouse.capacity.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card-glow overflow-hidden">
        <div className="px-5 py-3 border-b border-border-default">
          <h3 className="text-sm font-semibold text-text-secondary">库存物资</h3>
        </div>
        <table className="table-dark">
          <thead>
            <tr>
              <th>物资名称</th>
              <th>类别</th>
              <th>数量</th>
              <th>预警阈值</th>
              <th>库存比</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => {
              const ratio = item.threshold > 0 ? (item.quantity / item.threshold * 100).toFixed(0) : '—';
              const ratioNum = item.threshold > 0 ? item.quantity / item.threshold : 1;
              const rColor = ratioNum >= 1 ? '#00C853' : ratioNum >= 0.5 ? '#FF8C00' : '#FF3B3B';
              return (
                <tr key={item.id}>
                  <td className="font-medium">{item.name}</td>
                  <td className="text-text-secondary text-sm">{item.category}</td>
                  <td className="font-mono text-sm">{item.quantity} {item.unit}</td>
                  <td className="font-mono text-sm text-text-muted">{item.threshold} {item.unit}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="progress-bar w-20">
                        <div className="progress-bar-fill" style={{ width: `${Math.min(Number(ratio), 100)}%`, background: rColor }} />
                      </div>
                      <span className="font-mono text-xs" style={{ color: rColor }}>{ratio}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge[item.status].cls}`}>
                      {statusBadge[item.status].label}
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
