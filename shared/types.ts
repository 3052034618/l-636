export interface Warehouse {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  usedCapacity: number;
  status: 'normal' | 'warning' | 'alert';
}

export interface InventoryItem {
  id: string;
  warehouseId: string;
  name: string;
  category: string;
  quantity: number;
  threshold: number;
  unit: string;
  status: 'normal' | 'low' | 'critical';
}

export interface AllocationSource {
  warehouseId: string;
  warehouseName: string;
  distance: number;
  items: { name: string; quantity: number }[];
}

export interface AllocationPlan {
  id: string;
  priority: 'distance' | 'stock' | 'cost';
  label: string;
  sources: AllocationSource[];
  totalDistance: number;
  estimatedTime: number;
  totalCost: number;
}

export interface RequiredItem {
  category: string;
  name: string;
  quantity: number;
  unit: string;
}

export interface Allocation {
  id: string;
  eventType: string;
  eventLevel: 'I' | 'II' | 'III' | 'IV';
  affectedArea: string;
  estimatedPopulation: number;
  status: 'locked' | 'pending_approval' | 'approved' | 'in_transit' | 'delivered' | 'completed';
  lockExpiry: string | null;
  approvalLevel: number;
  maxApprovalLevel: number;
  plan: AllocationPlan;
  requiredItems: RequiredItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalRecord {
  id: string;
  relatedId: string;
  relatedType: 'allocation' | 'replenishment';
  level: number;
  assignee: string;
  action: 'pending' | 'approved' | 'rejected';
  comment: string;
  deadline: string;
  createdAt: string;
  processedAt: string | null;
}

export interface TransportTask {
  id: string;
  allocationId: string;
  status: 'preparing' | 'in_transit' | 'delivered' | 'abnormal';
  currentLat: number;
  currentLng: number;
  route: { lat: number; lng: number }[];
  temperature: number;
  humidity: number;
  alerts: TransportAlert[];
  startedAt: string | null;
  estimatedArrival: string | null;
}

export interface TransportAlert {
  id: string;
  transportId: string;
  type: 'temperature' | 'humidity' | 'deviation' | 'delay';
  severity: 'warning' | 'critical';
  message: string;
  createdAt: string;
}

export interface EnvironmentData {
  id: string;
  transportId: string;
  temperature: number;
  humidity: number;
  recordedAt: string;
}

export interface ReceivingRecord {
  id: string;
  allocationId: string;
  warehouseId: string;
  receivedBy: string;
  items: { name: string; expectedQuantity: number; receivedQuantity: number }[];
  receivedAt: string;
}

export interface ReplenishmentOrder {
  id: string;
  warehouseId: string;
  warehouseName: string;
  items: { itemId: string; name: string; quantity: number; unit: string }[];
  supplier: string;
  status: 'pending' | 'level1_approved' | 'level2_approved' | 'approved' | 'rejected' | 'completed';
  approvalLevel: number;
  maxApprovalLevel: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalWarehouses: number;
  totalItems: number;
  activeAllocations: number;
  pendingApprovals: number;
  alertCount: number;
  inventoryTurnoverRate: number;
  allocationCompletionRate: number;
  avgResponseTime: number;
}

export interface MonthlyReport {
  period: string;
  allocations: { total: number; completed: number; avgResponseTime: number };
  inventory: { turnoverRate: number; lowStockItems: number };
  transport: { totalTrips: number; abnormalEvents: number };
}
