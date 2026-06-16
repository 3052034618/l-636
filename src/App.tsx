import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import Warehouses from '@/pages/Warehouses';
import WarehouseDetail from '@/pages/WarehouseDetail';
import Allocations from '@/pages/Allocations';
import AllocationDetail from '@/pages/AllocationDetail';
import Transport from '@/pages/Transport';
import Receiving from '@/pages/Receiving';
import Replenishment from '@/pages/Replenishment';
import Approvals from '@/pages/Approvals';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/warehouses" element={<Warehouses />} />
          <Route path="/warehouses/:id" element={<WarehouseDetail />} />
          <Route path="/allocations" element={<Allocations />} />
          <Route path="/allocations/:id" element={<AllocationDetail />} />
          <Route path="/transport" element={<Transport />} />
          <Route path="/receiving" element={<Receiving />} />
          <Route path="/replenishment" element={<Replenishment />} />
          <Route path="/approvals" element={<Approvals />} />
        </Route>
      </Routes>
    </Router>
  );
}
