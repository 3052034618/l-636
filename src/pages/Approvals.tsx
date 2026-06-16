import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Clock, MessageSquare, ArrowRightLeft, RefreshCw } from 'lucide-react';
import type { ApprovalRecord } from '../../shared/types';

const typeLabels: Record<string, string> = { allocation: '调拨审批', replenishment: '补货审批' };
const actionLabels: Record<string, { label: string; cls: string }> = {
  pending: { label: '待处理', cls: 'badge-low' },
  approved: { label: '已通过', cls: 'badge-normal' },
  rejected: { label: '已拒绝', cls: 'badge-critical' },
};

export default function Approvals() {
  const [activeTab, setActiveTab] = useState<'allocation' | 'replenishment'>('allocation');
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setLoading(true);
    fetch(`/api/approvals?relatedType=${activeTab}`)
      .then((r) => r.json())
      .then((j) => { if (j.success) setApprovals(j.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeTab]);

  const handleAction = async (id: string, action: 'approved' | 'rejected') => {
    const comment = commentMap[id] || '';
    try {
      const res = await fetch(`/api/approvals/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, comment }),
      });
      const json = await res.json();
      if (json.success) {
        setApprovals((prev) => prev.map((a) => a.id === id ? { ...a, action, comment, processedAt: new Date().toISOString() } : a));
        setCommentMap((prev) => { const next = { ...prev }; delete next[id]; return next; });
      }
    } catch {
    }
  };

  const pendingApprovals = approvals.filter((a) => a.action === 'pending');
  const historyApprovals = approvals.filter((a) => a.action !== 'pending');

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('allocation')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'allocation' ? 'bg-accent/10 text-accent border border-accent/30' : 'text-text-secondary hover:text-text-primary bg-bg-surface border border-border-default'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />调拨审批
        </button>
        <button
          onClick={() => setActiveTab('replenishment')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'replenishment' ? 'bg-accent/10 text-accent border border-accent/30' : 'text-text-secondary hover:text-text-primary bg-bg-surface border border-border-default'
          }`}
        >
          <RefreshCw className="w-4 h-4" />补货审批
        </button>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-text-secondary mb-4">待处理 ({pendingApprovals.length})</h3>
        {loading ? (
          <div className="text-text-muted text-center py-8">加载中...</div>
        ) : pendingApprovals.length === 0 ? (
          <div className="card-glow p-8 text-center text-text-muted">暂无待处理审批</div>
        ) : (
          <div className="space-y-4">
            {pendingApprovals.map((approval) => {
              const deadline = new Date(approval.deadline);
              const remaining = deadline.getTime() - Date.now();
              const isUrgent = remaining < 30 * 60 * 1000;

              return (
                <div key={approval.id} className="card-glow p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-accent">{approval.relatedId}</span>
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium badge-low">
                          Level {approval.level}
                        </span>
                        <span className="text-xs text-text-muted">{typeLabels[approval.relatedType]}</span>
                      </div>
                      <div className="text-sm text-text-secondary">
                        审批人: <span className="text-text-primary">{approval.assignee}</span>
                      </div>
                    </div>
                    <div className={`flex items-center gap-1 text-xs ${isUrgent ? 'text-danger animate-alert-flash' : 'text-warning'}`}>
                      <Clock className="w-3.5 h-3.5" />
                      {remaining > 0 ? `剩余 ${Math.floor(remaining / 60000)}分钟` : '已过期'}
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex items-center">
                        {Array.from({ length: 3 }, (_, i) => (
                          <div key={i} className={`w-6 h-1.5 rounded-full ${i < approval.level ? 'bg-accent' : 'bg-bg-card'}`} />
                        ))}
                      </div>
                      <span className="text-xs text-text-muted">审批级别 {approval.level}/{3}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 mb-3">
                    <MessageSquare className="w-4 h-4 text-text-muted mt-1 flex-shrink-0" />
                    <input
                      value={commentMap[approval.id] || ''}
                      onChange={(e) => setCommentMap((prev) => ({ ...prev, [approval.id]: e.target.value }))}
                      placeholder="审批意见 (可选)"
                      className="input-dark flex-1 text-sm"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => handleAction(approval.id, 'approved')} className="btn-success flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />通过
                    </button>
                    <button onClick={() => handleAction(approval.id, 'rejected')} className="btn-danger flex items-center gap-2">
                      <XCircle className="w-4 h-4" />拒绝
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-text-secondary mb-4">审批历史</h3>
        {historyApprovals.length === 0 ? (
          <div className="card-glow p-8 text-center text-text-muted">暂无审批历史</div>
        ) : (
          <div className="card-glow overflow-hidden">
            <table className="table-dark">
              <thead>
                <tr>
                  <th>关联单号</th>
                  <th>类型</th>
                  <th>审批级别</th>
                  <th>审批人</th>
                  <th>结果</th>
                  <th>意见</th>
                  <th>处理时间</th>
                </tr>
              </thead>
              <tbody>
                {historyApprovals.map((approval) => (
                  <tr key={approval.id}>
                    <td className="font-mono text-xs text-accent">{approval.relatedId}</td>
                    <td className="text-sm text-text-secondary">{typeLabels[approval.relatedType]}</td>
                    <td className="font-mono text-sm">L{approval.level}</td>
                    <td className="text-sm">{approval.assignee}</td>
                    <td>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${actionLabels[approval.action].cls}`}>
                        {actionLabels[approval.action].label}
                      </span>
                    </td>
                    <td className="text-sm text-text-muted max-w-[200px] truncate">{approval.comment || '-'}</td>
                    <td className="text-xs text-text-muted">{approval.processedAt ? new Date(approval.processedAt).toLocaleString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
