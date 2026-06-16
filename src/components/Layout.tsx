import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Warehouse,
  ArrowRightLeft,
  Truck,
  ClipboardCheck,
  RefreshCw,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  User,
  Shield,
} from 'lucide-react';
import useStore from '@/store/useStore';
import { useState, useEffect } from 'react';
import type { Warehouse as WarehouseType } from '../../shared/types';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '首页大屏' },
  { to: '/warehouses', icon: Warehouse, label: '储备库管理' },
  { to: '/allocations', icon: ArrowRightLeft, label: '应急调拨' },
  { to: '/transport', icon: Truck, label: '运输监控' },
  { to: '/receiving', icon: ClipboardCheck, label: '签收管理' },
  { to: '/replenishment', icon: RefreshCw, label: '补货管理' },
  { to: '/approvals', icon: CheckCircle, label: '审批中心' },
];

const pageTitles: Record<string, string> = {
  '/': '首页大屏',
  '/warehouses': '储备库管理',
  '/allocations': '应急调拨',
  '/transport': '运输监控',
  '/receiving': '签收管理',
  '/replenishment': '补货管理',
  '/approvals': '审批中心',
};

const categories = ['饮用水', '食品', '帐篷', '棉被', '医疗物资', '发电设备', '照明设备', '通信设备'];

export default function Layout() {
  const { sidebarCollapsed, toggleSidebar, currentWarehouse, currentCategory, setCurrentWarehouse, setCurrentCategory } = useStore();
  const location = useLocation();
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);

  const basePath = '/' + location.pathname.split('/')[1];
  const pageTitle = pageTitles[basePath] || '城市应急物资储备与调拨管理平台';

  useEffect(() => {
    fetch('/api/warehouses')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setWarehouses(json.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex h-screen bg-bg-primary overflow-hidden">
      <aside
        className={`flex-shrink-0 h-full bg-bg-surface border-r border-border-default flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div className="flex items-center gap-2 px-4 h-16 border-b border-border-default flex-shrink-0">
          <Shield className="w-6 h-6 text-accent flex-shrink-0" />
          {!sidebarCollapsed && (
            <span className="text-sm font-bold text-accent whitespace-nowrap">应急物资管理</span>
          )}
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-accent/10 text-accent border border-accent/30 shadow-[0_0_10px_rgba(0,212,255,0.15)]'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-card border border-transparent'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center h-12 border-t border-border-default text-text-muted hover:text-accent transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between h-16 px-6 border-b border-border-default bg-bg-surface flex-shrink-0">
          <h1 className="text-lg font-bold text-text-primary">{pageTitle}</h1>

          <div className="flex items-center gap-4">
            <select
              value={currentWarehouse}
              onChange={(e) => setCurrentWarehouse(e.target.value)}
              className="select-dark text-sm min-w-[140px]"
            >
              <option value="">全部仓库</option>
              {warehouses.map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.name}
                </option>
              ))}
            </select>

            <select
              value={currentCategory}
              onChange={(e) => setCurrentCategory(e.target.value)}
              className="select-dark text-sm min-w-[120px]"
            >
              <option value="">全部类别</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 ml-2 pl-4 border-l border-border-default">
              <div className="w-8 h-8 rounded-full bg-bg-card flex items-center justify-center">
                <User className="w-4 h-4 text-text-secondary" />
              </div>
              <span className="text-sm text-text-secondary">管理员</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
