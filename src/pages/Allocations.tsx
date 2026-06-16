import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, Lock, MapPin, Package, Clock, DollarSign, ArrowRightLeft } from 'lucide-react';
import type { Allocation, AllocationPlan, RequiredItem } from '../../shared/types';

const statusLabels: Record<string, { label: string; cls: string }> = {
  locked: { label: '已锁定', cls: 'badge-low' },
  pending_approval: { label: '待审批', cls: 'badge-warning' },
  approved: { label: '已审批', cls: 'badge-normal' },
  in_transit: { label: '运输中', cls: 'badge-normal' },
  delivered: { label: '已送达', cls: 'badge-normal' },
  completed: { label: '已完成', cls: 'badge-normal' },
};

const eventTypes = [
  { value: 'earthquake', label: '地震' },
  { value: 'flood', label: '洪涝' },
  { value: 'typhoon', label: '台风' },
  { value: 'fire', label: '火灾' },
  { value: 'epidemic', label: '疫情' },
];

const eventLevels = [
  { value: 'I', label: 'I级 (特别重大)' },
  { value: 'II', label: 'II级 (重大)' },
  { value: 'III', label: 'III级 (较大)' },
  { value: 'IV', label: 'IV级 (一般)' },
];

const priorityIcons: Record<string, React.ReactNode> = {
  distance: <MapPin className="w-4 h-4" />,
  stock: <Package className="w-4 h-4" />,
  cost: <DollarSign className="w-4 h-4" />,
};

const priorityLabels: Record<string, string> = { distance: '就近优先', stock: '库存优先', cost: '成本优先' };

function PlanCard({ plan, selected, onSelect }: { plan: AllocationPlan; selected: boolean; onSelect: () => void }) {
  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-lg cursor-pointer transition-all border ${
        selected ? 'border-accent bg-accent/5 shadow-[0_0_15px_rgba(0,212,255,0.15)]' : 'border-border-default bg-bg-card hover:border-accent/40'
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-accent">{priorityIcons[plan.priority]}</span>
        <span className="text-sm font-semibold text-text-primary">{plan.label}</span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        <div>
          <p className="text-xs text-text-muted">总距离</p>
          <p className="font-mono text-sm text-accent">{plan.totalDistance}km</p>
        </div>
        <div>
          <p className="text-xs text-text-muted">预计时间</p>
          <p className="font-mono text-sm text-warning">{plan.estimatedTime}min</p>
        </div>
        <div>
          <p className="text-xs text-text-muted">总费用</p>
          <p className="font-mono text-sm text-success">¥{plan.totalCost.toLocaleString()}</p>
        </div>
      </div>
      <div className="space-y-1">
        {plan.sources.map((s) => (
          <div key={s.warehouseId} className="text-xs text-text-secondary flex items-center gap-1">
            <MapPin className="w-3 h-3" />{s.warehouseName} ({s.distance}km)
            <span className="text-text-muted">— {s.items.map((i) => `${i.name}×${i.quantity}`).join(', ')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Allocations() {
  const navigate = useNavigate();
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventType, setEventType] = useState('earthquake');
  const [eventLevel, setEventLevel] = useState<'I' | 'II' | 'III' | 'IV'>('III');
  const [affectedArea, setAffectedArea] = useState('');
  const [population, setPopulation] = useState('');
  const [requiredItems, setRequiredItems] = useState<RequiredItem[] | null>(null);
  const [plans, setPlans] = useState<AllocationPlan[] | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<number>(0);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState<string | null>(null);
  const [lockedId, setLockedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/allocations')
      .then((r) => r.json())
      .then((j) => { if (j.success) setAllocations(j.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!lockedId) return;
    const interval = setInterval(() => {
      fetch(`/api/allocations/${lockedId}`)
        .then((r) => r.json())
        .then((j) => {
          if (j.success && j.data.lockExpiry) {
            const remaining = new Date(j.data.lockExpiry).getTime() - Date.now();
            if (remaining <= 0) {
              setCountdown('已过期');
              clearInterval(interval);
            } else {
              const min = Math.floor(remaining / 60000);
              const sec = Math.floor((remaining % 60000) / 1000);
              setCountdown(`${min}:${sec.toString().padStart(2, '0')}`);
            }
          }
        })
        .catch(() => {});
    }, 1000);
    return () => clearInterval(interval);
  }, [lockedId]);

  const handleCalculate = async () => {
    setCalculating(true);
    try {
      const res = await fetch('/api/allocations/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType, eventLevel, population: Number(population) }),
      });
      const json = await res.json();
      if (json.success) {
        setRequiredItems(json.data.requiredItems);
        setPlans(json.data.plans);
        setSelectedPlan(0);
      }
    } catch {
    } finally {
      setCalculating(false);
    }
  };

  const handleConfirm = async () => {
    if (!plans || !requiredItems) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/allocations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType, eventLevel, affectedArea,
          estimatedPopulation: Number(population),
          plan: plans[selectedPlan],
          requiredItems,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setLockedId(json.data.id);
        const updated = await fetch('/api/allocations');
        const uj = await updated.json();
        if (uj.success) setAllocations(uj.data);
      }
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-glow p-5">
        <h3 className="text-sm font-semibold text-text-secondary mb-4 flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-accent" />创建应急调拨
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <select value={eventType} onChange={(e) => setEventType(e.target.value)} className="select-dark">
            {eventTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select value={eventLevel} onChange={(e) => setEventLevel(e.target.value as 'I' | 'II' | 'III' | 'IV')} className="select-dark">
            {eventLevels.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
          <input value={affectedArea} onChange={(e) => setAffectedArea(e.target.value)} placeholder="受灾区域" className="input-dark" />
          <input value={population} onChange={(e) => setPopulation(e.target.value)} placeholder="影响人口" type="number" className="input-dark" />
          <button onClick={handleCalculate} disabled={calculating || !population} className="btn-primary flex items-center justify-center gap-2">
            <Calculator className="w-4 h-4" />{calculating ? '计算中...' : '计算需求'}
          </button>
        </div>

        {requiredItems && (
          <div className="mb-4">
            <h4 className="text-xs text-text-muted mb-2 uppercase">所需物资</h4>
            <div className="flex flex-wrap gap-2">
              {requiredItems.map((item, i) => (
                <span key={i} className="px-3 py-1 rounded-full text-xs bg-bg-card border border-border-default text-text-primary">
                  {item.name}: <span className="font-mono text-accent">{item.quantity}</span> {item.unit}
                </span>
              ))}
            </div>
          </div>
        )}

        {plans && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {plans.map((plan, i) => (
                <PlanCard key={plan.id} plan={plan} selected={selectedPlan === i} onSelect={() => setSelectedPlan(i)} />
              ))}
            </div>
            <div className="flex items-center gap-4">
              <button onClick={handleConfirm} disabled={submitting} className="btn-primary flex items-center gap-2">
                <Lock className="w-4 h-4" />{submitting ? '提交中...' : '确认锁定方案'}
              </button>
              {countdown && (
                <div className="flex items-center gap-2 text-warning animate-alert-flash">
                  <Clock className="w-4 h-4" />
                  <span className="font-mono text-sm">锁定倒计时: {countdown}</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="card-glow overflow-hidden">
        <div className="px-5 py-3 border-b border-border-default">
          <h3 className="text-sm font-semibold text-text-secondary">调拨记录</h3>
        </div>
        {loading ? (
          <div className="p-8 text-center text-text-muted">加载中...</div>
        ) : (
          <table className="table-dark">
            <thead>
              <tr>
                <th>编号</th>
                <th>事件类型</th>
                <th>等级</th>
                <th>受灾区域</th>
                <th>影响人口</th>
                <th>状态</th>
                <th>创建时间</th>
              </tr>
            </thead>
            <tbody>
              {allocations.map((a) => (
                <tr key={a.id} onClick={() => navigate(`/allocations/${a.id}`)} style={{ cursor: 'pointer' }}>
                  <td className="font-mono text-xs text-accent">{a.id}</td>
                  <td>{eventTypes.find((t) => t.value === a.eventType)?.label || a.eventType}</td>
                  <td className="font-mono">{a.eventLevel}</td>
                  <td className="text-text-secondary">{a.affectedArea}</td>
                  <td className="font-mono text-sm">{a.estimatedPopulation.toLocaleString()}</td>
                  <td><span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusLabels[a.status].cls}`}>{statusLabels[a.status].label}</span></td>
                  <td className="text-xs text-text-muted">{new Date(a.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
