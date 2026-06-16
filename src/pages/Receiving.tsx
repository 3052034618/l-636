import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ClipboardCheck, ScanLine, Package } from 'lucide-react';
import type { ReceivingRecord, Allocation } from '../../shared/types';

export default function Receiving() {
  const [records, setRecords] = useState<ReceivingRecord[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAllocation, setSelectedAllocation] = useState('');
  const [receivedBy, setReceivedBy] = useState('');
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>({});
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/receiving').then((r) => r.json()),
      fetch('/api/allocations?status=in_transit').then((r) => r.json()),
    ])
      .then(([recvJson, allocJson]) => {
        if (recvJson.success) setRecords(recvJson.data);
        if (allocJson.success) setAllocations(allocJson.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const selectedAlloc = allocations.find((a) => a.id === selectedAllocation);

  const handleScan = () => {
    if (allocations.length > 0) {
      const alloc = allocations[0];
      setSelectedAllocation(alloc.id);
      setScanResult(alloc.id);
      const quantities: Record<string, number> = {};
      alloc.plan.sources.forEach((s) => {
        s.items.forEach((item) => {
          quantities[item.name] = item.quantity;
        });
      });
      setItemQuantities(quantities);
    }
  };

  const handleSubmit = async () => {
    if (!selectedAllocation || !receivedBy) return;
    setSubmitting(true);
    try {
      const alloc = allocations.find((a) => a.id === selectedAllocation);
      if (!alloc) return;
      const items = Object.entries(itemQuantities).map(([name, qty]) => {
        const reqItem = alloc.requiredItems.find((r) => r.name === name);
        return { name, expectedQuantity: reqItem?.quantity || qty, receivedQuantity: qty };
      });

      const warehouseId = alloc.plan.sources[0]?.warehouseId || '';
      const res = await fetch('/api/receiving/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ allocationId: selectedAllocation, warehouseId, receivedBy, items }),
      });
      const json = await res.json();
      if (json.success) {
        setRecords((prev) => [json.data, ...prev]);
        setSelectedAllocation('');
        setReceivedBy('');
        setItemQuantities({});
        setScanResult(null);
      }
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-text-muted">加载中...</div>;

  const qrData = selectedAllocation ? JSON.stringify({ allocationId: selectedAllocation, type: 'receiving' }) : '{}';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-glow p-5">
          <h3 className="text-sm font-semibold text-text-secondary mb-4 flex items-center gap-2">
            <ScanLine className="w-4 h-4 text-accent" />扫码签收
          </h3>
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-white rounded-lg">
              <QRCodeSVG value={qrData} size={160} />
            </div>
            <button onClick={handleScan} className="btn-primary flex items-center gap-2">
              <ScanLine className="w-4 h-4" />模拟扫码
            </button>
            {scanResult && (
              <p className="text-xs text-success">已识别调拨单: <span className="font-mono text-accent">{scanResult}</span></p>
            )}
          </div>
        </div>

        <div className="card-glow p-5">
          <h3 className="text-sm font-semibold text-text-secondary mb-4 flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-accent" />签收登记
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-text-muted mb-1 block">调拨单号</label>
              <select value={selectedAllocation} onChange={(e) => setSelectedAllocation(e.target.value)} className="select-dark">
                <option value="">请选择调拨单</option>
                {allocations.map((a) => <option key={a.id} value={a.id}>{a.id} - {a.affectedArea}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-text-muted mb-1 block">签收人</label>
              <input value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} placeholder="签收人姓名" className="input-dark" />
            </div>

            {selectedAlloc && (
              <div>
                <label className="text-xs text-text-muted mb-2 block">物资数量确认</label>
                <div className="space-y-2">
                  {Object.entries(itemQuantities).map(([name, qty]) => (
                    <div key={name} className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-accent flex-shrink-0" />
                      <span className="text-sm text-text-primary flex-1">{name}</span>
                      <input
                        type="number"
                        value={qty}
                        onChange={(e) => setItemQuantities((prev) => ({ ...prev, [name]: Number(e.target.value) }))}
                        className="input-dark w-24 text-center font-mono text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={handleSubmit} disabled={!selectedAllocation || !receivedBy || submitting} className="btn-success w-full flex items-center justify-center gap-2">
              <ClipboardCheck className="w-4 h-4" />{submitting ? '提交中...' : '确认签收'}
            </button>
          </div>
        </div>
      </div>

      <div className="card-glow overflow-hidden">
        <div className="px-5 py-3 border-b border-border-default">
          <h3 className="text-sm font-semibold text-text-secondary">签收记录</h3>
        </div>
        <table className="table-dark">
          <thead>
            <tr>
              <th>编号</th>
              <th>调拨单号</th>
              <th>仓库</th>
              <th>签收人</th>
              <th>物资明细</th>
              <th>签收时间</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs text-accent">{r.id}</td>
                <td className="font-mono text-xs">{r.allocationId}</td>
                <td className="text-text-secondary text-sm">{r.warehouseId}</td>
                <td>{r.receivedBy}</td>
                <td>
                  <div className="space-y-0.5">
                    {r.items.map((item, i) => (
                      <div key={i} className="text-xs">
                        <span className="text-text-primary">{item.name}</span>
                        <span className="text-text-muted ml-1">{item.receivedQuantity}/{item.expectedQuantity}</span>
                        {item.receivedQuantity < item.expectedQuantity && (
                          <span className="text-warning ml-1">短缺{item.expectedQuantity - item.receivedQuantity}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </td>
                <td className="text-xs text-text-muted">{new Date(r.receivedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
