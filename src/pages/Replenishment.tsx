import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Plus, CheckCircle, XCircle, Circle } from 'lucide-react';
import type { InventoryItem, ReplenishmentOrder } from '../../shared/types';

const orderStatusLabels: Record<string, { label: string; cls: string }> = {
  pending: { label: '待审批', cls: 'badge-low' },
  level1_approved: { label: '一级审批通过', cls: 'badge-normal' },
  level2_approved: { label: '二级审批通过', cls: 'badge-normal' },
  approved: { label: '已审批', cls: 'badge-normal' },
  rejected: { label: '已拒绝', cls: 'badge-critical' },
  completed: { label: '已完成', cls: 'badge-normal' },
};

function ApprovalLevelIndicator({ current, max }: { current: number; max: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max + 1 }, (_, i) => (
        <div key={i} className="flex items-center gap-1">
          {i <= current ? (
            <CheckCircle className="w-4 h-4 text-success" />
          ) : (
            <Circle className="w-4 h-4 text-text-muted" />
          )}
          <span className="text-xs text-text-muted">L{i}</span>
          {i < max && <div className="w-4 h-px bg-border-default" />}
        </div>
      ))}
    </div>
  );
}

export default function Replenishment() {
  const [alerts, setAlerts] = useState<InventoryItem[]>([]);
  const [orders, setOrders] = useState<ReplenishmentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState({ warehouseId: '', warehouseName: '', supplier: '', items: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/replenishment/alerts').then((r) => r.json()),
      fetch('/api/replenishment').then((r) => r.json()),
    ])
      .then(([alertJson, orderJson]) => {
        if (alertJson.success) setAlerts(alertJson.data);
        if (orderJson.success) setOrders(orderJson.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreateOrder = (item: InventoryItem) => {
    setSelectedAlert(item);
    const whNames: Record<string, string> = {
      'wh-001': '城东应急物资储备中心',
      'wh-002': '城西应急物资储备库',
      'wh-003': '城南应急物资仓库',
      'wh-004': '城北综合储备中心',
      'wh-005': '高新区物资储备站',
      'wh-006': '开发区应急仓库',
    };
    setFormData({
      warehouseId: item.warehouseId,
      warehouseName: whNames[item.warehouseId] || item.warehouseId,
      supplier: '',
      items: JSON.stringify([{ itemId: item.id, name: item.name, quantity: item.threshold * 2, unit: item.unit }]),
    });
    setShowForm(true);
  };

  const handleSubmitOrder = async () => {
    if (!formData.supplier) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/replenishment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          warehouseId: formData.warehouseId,
          warehouseName: formData.warehouseName,
          items: JSON.parse(formData.items),
          supplier: formData.supplier,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setOrders((prev) => [json.data, ...prev]);
        setShowForm(false);
        setSelectedAlert(null);
      }
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-text-muted">加载中...</div>;

  return (
    <div className="space-y-6">
      <div className="card-glow p-5">
        <h3 className="text-sm font-semibold text-text-secondary mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-warning" />低库存预警
        </h3>
        {alerts.length === 0 ? (
          <p className="text-sm text-text-muted">暂无低库存预警</p>
        ) : (
          <div className="space-y-3">
            {alerts.map((item) => {
              const ratio = item.threshold > 0 ? item.quantity / item.threshold : 0;
              const ratioColor = ratio >= 0.5 ? '#FF8C00' : '#FF3B3B';
              return (
                <div key={item.id} className="flex items-center gap-4 p-3 rounded-lg bg-bg-card border border-border-default">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-text-primary">{item.name}</span>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${item.status === 'critical' ? 'badge-critical' : 'badge-low'}`}>
                        {item.status === 'critical' ? '紧缺' : '偏低'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="progress-bar flex-1 max-w-xs">
                        <div className="progress-bar-fill" style={{ width: `${Math.min(ratio * 100, 100)}%`, background: ratioColor }} />
                      </div>
                      <span className="font-mono text-xs" style={{ color: ratioColor }}>
                        {item.quantity}/{item.threshold} {item.unit}
                      </span>
                    </div>
                  </div>
                  <button onClick={() => handleCreateOrder(item)} className="btn-primary text-xs flex items-center gap-1">
                    <Plus className="w-3 h-3" />补货
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div className="card-glow-accent p-5">
          <h3 className="text-sm font-semibold text-accent mb-4 flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />创建补货订单
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-text-muted mb-1 block">目标仓库</label>
              <input value={formData.warehouseName} readOnly className="input-dark opacity-60" />
            </div>
            <div>
              <label className="text-xs text-text-muted mb-1 block">供应商</label>
              <input value={formData.supplier} onChange={(e) => setFormData((p) => ({ ...p, supplier: e.target.value }))} placeholder="供应商名称" className="input-dark" />
            </div>
          </div>
          {selectedAlert && (
            <div className="p-3 rounded-lg bg-bg-card border border-border-default mb-4">
              <div className="flex items-center gap-2 text-sm text-text-primary">
                <span>{selectedAlert.name}</span>
                <span className="font-mono text-accent">×{selectedAlert.threshold * 2}</span>
                <span className="text-text-muted">{selectedAlert.unit}</span>
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <button onClick={handleSubmitOrder} disabled={!formData.supplier || submitting} className="btn-success flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />{submitting ? '提交中...' : '提交订单'}
            </button>
            <button onClick={() => { setShowForm(false); setSelectedAlert(null); }} className="btn-danger text-xs">取消</button>
          </div>
        </div>
      )}

      <div className="card-glow overflow-hidden">
        <div className="px-5 py-3 border-b border-border-default">
          <h3 className="text-sm font-semibold text-text-secondary">补货订单</h3>
        </div>
        <table className="table-dark">
          <thead>
            <tr>
              <th>编号</th>
              <th>仓库</th>
              <th>物资</th>
              <th>供应商</th>
              <th>审批进度</th>
              <th>状态</th>
              <th>创建时间</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="font-mono text-xs text-accent">{order.id}</td>
                <td className="text-sm">{order.warehouseName}</td>
                <td>
                  <div className="space-y-0.5">
                    {order.items.map((item, i) => (
                      <div key={i} className="text-xs text-text-secondary">
                        {item.name} <span className="font-mono text-accent">×{item.quantity}</span> {item.unit}
                      </div>
                    ))}
                  </div>
                </td>
                <td className="text-sm text-text-secondary">{order.supplier}</td>
                <td><ApprovalLevelIndicator current={order.approvalLevel} max={order.maxApprovalLevel} /></td>
                <td><span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${orderStatusLabels[order.status].cls}`}>{orderStatusLabels[order.status].label}</span></td>
                <td className="text-xs text-text-muted">{new Date(order.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
