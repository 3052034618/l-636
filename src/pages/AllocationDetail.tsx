import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Package, CheckCircle, XCircle, Circle } from 'lucide-react';
import type { Allocation, ApprovalRecord } from '../../shared/types';

const statusLabels: Record<string, { label: string; cls: string }> = {
  locked: { label: '已锁定', cls: 'badge-low' },
  pending_approval: { label: '待审批', cls: 'badge-warning' },
  approved: { label: '已审批', cls: 'badge-normal' },
  in_transit: { label: '运输中', cls: 'badge-normal' },
  delivered: { label: '已送达', cls: 'badge-normal' },
  completed: { label: '已完成', cls: 'badge-normal' },
};

const eventTypes: Record<string, string> = { earthquake: '地震', flood: '洪涝', typhoon: '台风', fire: '火灾', epidemic: '疫情' };

function ApprovalStep({ record, isCurrent }: { record: ApprovalRecord; isCurrent: boolean }) {
  const iconMap = {
    approved: <CheckCircle className="w-5 h-5 text-success" />,
    rejected: <XCircle className="w-5 h-5 text-danger" />,
    pending: <Circle className={`w-5 h-5 ${isCurrent ? 'text-accent animate-pulse-glow' : 'text-text-muted'}`} />,
  };

  return (
    <div className="flex items-start gap-3">
      <div className="flex flex-col items-center">
        {iconMap[record.action]}
        <div className="w-px h-8 bg-border-default mt-1" />
      </div>
      <div className="pb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-text-primary">Level {record.level} - {record.assignee}</span>
          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
            record.action === 'approved' ? 'badge-normal' : record.action === 'rejected' ? 'badge-critical' : 'badge-low'
          }`}>
            {record.action === 'approved' ? '已通过' : record.action === 'rejected' ? '已拒绝' : '待处理'}
          </span>
        </div>
        {record.comment && <p className="text-xs text-text-muted mt-0.5">"{record.comment}"</p>}
        {record.processedAt && <p className="text-xs text-text-muted mt-0.5">{new Date(record.processedAt).toLocaleString()}</p>}
        {record.action === 'pending' && record.deadline && (
          <p className="text-xs text-warning mt-0.5">截止: {new Date(record.deadline).toLocaleString()}</p>
        )}
      </div>
    </div>
  );
}

export default function AllocationDetail() {
  const { id } = useParams<{ id: string }>();
  const [allocation, setAllocation] = useState<Allocation | null>(null);
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState<string>('');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/allocations/${id}`).then((r) => r.json()),
      fetch(`/api/approvals?relatedType=allocation`).then((r) => r.json()),
    ])
      .then(([allocJson, apprJson]) => {
        if (allocJson.success) setAllocation(allocJson.data);
        if (apprJson.success) {
          setApprovals(apprJson.data.filter((a: ApprovalRecord) => a.relatedId === id));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!allocation?.lockExpiry) return;
    const interval = setInterval(() => {
      const remaining = new Date(allocation.lockExpiry!).getTime() - Date.now();
      if (remaining <= 0) {
        setCountdown('已过期');
        clearInterval(interval);
      } else {
        const min = Math.floor(remaining / 60000);
        const sec = Math.floor((remaining % 60000) / 1000);
        setCountdown(`${min}:${sec.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [allocation]);

  if (loading) return <div className="flex items-center justify-center h-64 text-text-muted">加载中...</div>;
  if (!allocation) return <div className="text-danger text-center py-12">调拨记录不存在</div>;

  return (
    <div className="space-y-6">
      <Link to="/allocations" className="inline-flex items-center gap-1 text-accent text-sm hover:underline">
        <ArrowLeft className="w-4 h-4" />返回调拨列表
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-glow p-5">
          <h2 className="text-lg font-bold text-text-primary mb-4">调拨信息</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">事件类型</span>
              <span className="text-sm text-text-primary">{eventTypes[allocation.eventType] || allocation.eventType}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">事件等级</span>
              <span className="font-mono text-sm text-warning">{allocation.eventLevel}级</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">受灾区域</span>
              <span className="text-sm text-text-primary">{allocation.affectedArea}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">影响人口</span>
              <span className="font-mono text-sm">{allocation.estimatedPopulation.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">状态</span>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusLabels[allocation.status].cls}`}>
                {statusLabels[allocation.status].label}
              </span>
            </div>
            {countdown && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-secondary">锁定倒计时</span>
                <span className="font-mono text-sm text-warning animate-alert-flash flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />{countdown}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="card-glow p-5">
          <h2 className="text-lg font-bold text-text-primary mb-4">方案详情</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">方案名称</span>
              <span className="text-sm text-accent">{allocation.plan.label}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">总距离</span>
              <span className="font-mono text-sm">{allocation.plan.totalDistance}km</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">预计时间</span>
              <span className="font-mono text-sm">{allocation.plan.estimatedTime}min</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">总费用</span>
              <span className="font-mono text-sm">¥{allocation.plan.totalCost.toLocaleString()}</span>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {allocation.plan.sources.map((s) => (
              <div key={s.warehouseId} className="p-3 rounded-lg bg-bg-card border border-border-default">
                <div className="flex items-center gap-1 text-sm text-text-primary mb-1">
                  <MapPin className="w-3.5 h-3.5 text-accent" />{s.warehouseName}
                  <span className="text-text-muted ml-1">({s.distance}km)</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {s.items.map((item, i) => (
                    <span key={i} className="text-xs text-text-secondary flex items-center gap-1">
                      <Package className="w-3 h-3" />{item.name}×{item.quantity}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-glow p-5">
        <h2 className="text-lg font-bold text-text-primary mb-4">审批流程</h2>
        <div className="max-w-md">
          {approvals.sort((a, b) => a.level - b.level).map((record) => (
            <ApprovalStep key={record.id} record={record} isCurrent={record.level === allocation.approvalLevel + 1 && record.action === 'pending'} />
          ))}
        </div>
      </div>

      <div className="card-glow p-5">
        <h2 className="text-lg font-bold text-text-primary mb-4">所需物资</h2>
        <table className="table-dark">
          <thead>
            <tr>
              <th>类别</th>
              <th>名称</th>
              <th>数量</th>
              <th>单位</th>
            </tr>
          </thead>
          <tbody>
            {allocation.requiredItems.map((item, i) => (
              <tr key={i}>
                <td className="text-text-secondary text-sm">{item.category}</td>
                <td>{item.name}</td>
                <td className="font-mono text-accent">{item.quantity}</td>
                <td className="text-text-muted text-sm">{item.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
