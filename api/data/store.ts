import { v4 as uuidv4 } from 'uuid';
import type {
  Warehouse,
  InventoryItem,
  Allocation,
  AllocationPlan,
  AllocationSource,
  ApprovalRecord,
  TransportTask,
  TransportAlert,
  EnvironmentData,
  ReceivingRecord,
  ReplenishmentOrder,
  RequiredItem,
  DashboardSummary,
  MonthlyReport,
} from '../../shared/types.js';

const now = new Date().toISOString();
const thirtyMinLater = new Date(Date.now() + 30 * 60 * 1000).toISOString();

const warehouses: Warehouse[] = [
  { id: 'wh-001', name: '城东应急物资储备中心', address: '浦东新区应急路100号', latitude: 31.2304, longitude: 121.4737, capacity: 50000, usedCapacity: 35000, status: 'normal' },
  { id: 'wh-002', name: '城西应急物资储备库', address: '长宁区储备大道200号', latitude: 31.2284, longitude: 121.4337, capacity: 40000, usedCapacity: 28000, status: 'normal' },
  { id: 'wh-003', name: '城南应急物资仓库', address: '徐汇区仓库路300号', latitude: 31.2004, longitude: 121.4537, capacity: 35000, usedCapacity: 30000, status: 'warning' },
  { id: 'wh-004', name: '城北综合储备中心', address: '虹口区中心大道400号', latitude: 31.2504, longitude: 121.4637, capacity: 45000, usedCapacity: 15000, status: 'normal' },
  { id: 'wh-005', name: '高新区物资储备站', address: '张江高科技园区储备路500号', latitude: 31.2154, longitude: 121.5037, capacity: 30000, usedCapacity: 27000, status: 'alert' },
  { id: 'wh-006', name: '开发区应急仓库', address: '金桥开发区应急路600号', latitude: 31.2404, longitude: 121.5137, capacity: 25000, usedCapacity: 10000, status: 'normal' },
];

const inventoryItems: InventoryItem[] = [
  // wh-001 城东
  { id: 'inv-001', warehouseId: 'wh-001', name: '矿泉水', category: '饮用水', quantity: 5000, threshold: 2000, unit: '箱', status: 'normal' },
  { id: 'inv-002', warehouseId: 'wh-001', name: '压缩饼干', category: '食品', quantity: 3000, threshold: 1500, unit: '箱', status: 'normal' },
  { id: 'inv-003', warehouseId: 'wh-001', name: '12人帐篷', category: '帐篷', quantity: 200, threshold: 100, unit: '顶', status: 'normal' },
  { id: 'inv-004', warehouseId: 'wh-001', name: '军用棉被', category: '棉被', quantity: 800, threshold: 500, unit: '条', status: 'normal' },
  { id: 'inv-005', warehouseId: 'wh-001', name: '急救包', category: '医疗物资', quantity: 150, threshold: 200, unit: '个', status: 'low' },
  { id: 'inv-006', warehouseId: 'wh-001', name: '便携发电机', category: '发电设备', quantity: 30, threshold: 50, unit: '台', status: 'critical' },
  { id: 'inv-007', warehouseId: 'wh-001', name: 'LED应急灯', category: '照明设备', quantity: 500, threshold: 300, unit: '个', status: 'normal' },
  // wh-002 城西
  { id: 'inv-008', warehouseId: 'wh-002', name: '矿泉水', category: '饮用水', quantity: 4000, threshold: 2000, unit: '箱', status: 'normal' },
  { id: 'inv-009', warehouseId: 'wh-002', name: '方便面', category: '食品', quantity: 2500, threshold: 1500, unit: '箱', status: 'normal' },
  { id: 'inv-010', warehouseId: 'wh-002', name: '8人帐篷', category: '帐篷', quantity: 150, threshold: 100, unit: '顶', status: 'normal' },
  { id: 'inv-011', warehouseId: 'wh-002', name: '军用棉被', category: '棉被', quantity: 600, threshold: 500, unit: '条', status: 'normal' },
  { id: 'inv-012', warehouseId: 'wh-002', name: '消毒液', category: '医疗物资', quantity: 200, threshold: 300, unit: '桶', status: 'low' },
  { id: 'inv-013', warehouseId: 'wh-002', name: '对讲机', category: '通信设备', quantity: 80, threshold: 50, unit: '台', status: 'normal' },
  // wh-003 城南
  { id: 'inv-014', warehouseId: 'wh-003', name: '矿泉水', category: '饮用水', quantity: 1500, threshold: 2000, unit: '箱', status: 'low' },
  { id: 'inv-015', warehouseId: 'wh-003', name: '压缩饼干', category: '食品', quantity: 800, threshold: 1500, unit: '箱', status: 'critical' },
  { id: 'inv-016', warehouseId: 'wh-003', name: '12人帐篷', category: '帐篷', quantity: 120, threshold: 100, unit: '顶', status: 'normal' },
  { id: 'inv-017', warehouseId: 'wh-003', name: '棉衣', category: '棉被', quantity: 300, threshold: 400, unit: '件', status: 'low' },
  { id: 'inv-018', warehouseId: 'wh-003', name: '急救包', category: '医疗物资', quantity: 250, threshold: 200, unit: '个', status: 'normal' },
  { id: 'inv-019', warehouseId: 'wh-003', name: '便携发电机', category: '发电设备', quantity: 20, threshold: 30, unit: '台', status: 'low' },
  { id: 'inv-020', warehouseId: 'wh-003', name: '卫星电话', category: '通信设备', quantity: 10, threshold: 15, unit: '台', status: 'low' },
  // wh-004 城北
  { id: 'inv-021', warehouseId: 'wh-004', name: '矿泉水', category: '饮用水', quantity: 8000, threshold: 2000, unit: '箱', status: 'normal' },
  { id: 'inv-022', warehouseId: 'wh-004', name: '自热米饭', category: '食品', quantity: 5000, threshold: 2000, unit: '箱', status: 'normal' },
  { id: 'inv-023', warehouseId: 'wh-004', name: '12人帐篷', category: '帐篷', quantity: 300, threshold: 100, unit: '顶', status: 'normal' },
  { id: 'inv-024', warehouseId: 'wh-004', name: '军用棉被', category: '棉被', quantity: 1200, threshold: 500, unit: '条', status: 'normal' },
  { id: 'inv-025', warehouseId: 'wh-004', name: '急救包', category: '医疗物资', quantity: 500, threshold: 200, unit: '个', status: 'normal' },
  { id: 'inv-026', warehouseId: 'wh-004', name: '便携发电机', category: '发电设备', quantity: 60, threshold: 30, unit: '台', status: 'normal' },
  { id: 'inv-027', warehouseId: 'wh-004', name: 'LED应急灯', category: '照明设备', quantity: 400, threshold: 200, unit: '个', status: 'normal' },
  { id: 'inv-028', warehouseId: 'wh-004', name: '对讲机', category: '通信设备', quantity: 100, threshold: 50, unit: '台', status: 'normal' },
  // wh-005 高新区
  { id: 'inv-029', warehouseId: 'wh-005', name: '矿泉水', category: '饮用水', quantity: 1000, threshold: 2000, unit: '箱', status: 'critical' },
  { id: 'inv-030', warehouseId: 'wh-005', name: '压缩饼干', category: '食品', quantity: 600, threshold: 1500, unit: '箱', status: 'critical' },
  { id: 'inv-031', warehouseId: 'wh-005', name: '8人帐篷', category: '帐篷', quantity: 80, threshold: 100, unit: '顶', status: 'low' },
  { id: 'inv-032', warehouseId: 'wh-005', name: '棉衣', category: '棉被', quantity: 200, threshold: 300, unit: '件', status: 'low' },
  { id: 'inv-033', warehouseId: 'wh-005', name: '消毒液', category: '医疗物资', quantity: 50, threshold: 200, unit: '桶', status: 'critical' },
  { id: 'inv-034', warehouseId: 'wh-005', name: '卫星电话', category: '通信设备', quantity: 5, threshold: 10, unit: '台', status: 'low' },
  // wh-006 开发区
  { id: 'inv-035', warehouseId: 'wh-006', name: '矿泉水', category: '饮用水', quantity: 6000, threshold: 2000, unit: '箱', status: 'normal' },
  { id: 'inv-036', warehouseId: 'wh-006', name: '方便面', category: '食品', quantity: 4000, threshold: 1500, unit: '箱', status: 'normal' },
  { id: 'inv-037', warehouseId: 'wh-006', name: '12人帐篷', category: '帐篷', quantity: 180, threshold: 100, unit: '顶', status: 'normal' },
  { id: 'inv-038', warehouseId: 'wh-006', name: '军用棉被', category: '棉被', quantity: 900, threshold: 500, unit: '条', status: 'normal' },
  { id: 'inv-039', warehouseId: 'wh-006', name: '便携发电机', category: '发电设备', quantity: 40, threshold: 30, unit: '台', status: 'normal' },
  { id: 'inv-040', warehouseId: 'wh-006', name: 'LED应急灯', category: '照明设备', quantity: 350, threshold: 200, unit: '个', status: 'normal' },
];

const allocations: Allocation[] = [
  {
    id: 'alloc-001',
    eventType: 'earthquake',
    eventLevel: 'II',
    affectedArea: '浦东新区',
    estimatedPopulation: 50000,
    status: 'locked',
    lockExpiry: thirtyMinLater,
    approvalLevel: 0,
    maxApprovalLevel: 3,
    plan: {
      id: 'plan-001',
      priority: 'distance',
      label: '就近优先方案',
      sources: [
        { warehouseId: 'wh-001', warehouseName: '城东应急物资储备中心', distance: 5.2, items: [{ name: '矿泉水', quantity: 3000 }, { name: '压缩饼干', quantity: 2000 }] },
        { warehouseId: 'wh-004', warehouseName: '城北综合储备中心', distance: 8.7, items: [{ name: '12人帐篷', quantity: 150 }, { name: '军用棉被', quantity: 800 }] },
      ],
      totalDistance: 13.9,
      estimatedTime: 45,
      totalCost: 28000,
    },
    requiredItems: [
      { category: '饮用水', name: '矿泉水', quantity: 3000, unit: '箱' },
      { category: '食品', name: '压缩饼干', quantity: 2000, unit: '箱' },
      { category: '帐篷', name: '12人帐篷', quantity: 150, unit: '顶' },
      { category: '棉被', name: '军用棉被', quantity: 800, unit: '条' },
    ],
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    updatedAt: now,
  },
  {
    id: 'alloc-002',
    eventType: 'flood',
    eventLevel: 'III',
    affectedArea: '徐汇区',
    estimatedPopulation: 20000,
    status: 'pending_approval',
    lockExpiry: null,
    approvalLevel: 1,
    maxApprovalLevel: 2,
    plan: {
      id: 'plan-002',
      priority: 'stock',
      label: '库存优先方案',
      sources: [
        { warehouseId: 'wh-002', warehouseName: '城西应急物资储备库', distance: 6.3, items: [{ name: '矿泉水', quantity: 2000 }, { name: '方便面', quantity: 1500 }] },
        { warehouseId: 'wh-003', warehouseName: '城南应急物资仓库', distance: 3.1, items: [{ name: '8人帐篷', quantity: 80 }, { name: '急救包', quantity: 150 }] },
      ],
      totalDistance: 9.4,
      estimatedTime: 30,
      totalCost: 15000,
    },
    requiredItems: [
      { category: '饮用水', name: '矿泉水', quantity: 2000, unit: '箱' },
      { category: '食品', name: '方便面', quantity: 1500, unit: '箱' },
      { category: '帐篷', name: '8人帐篷', quantity: 80, unit: '顶' },
      { category: '医疗物资', name: '急救包', quantity: 150, unit: '个' },
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'alloc-003',
    eventType: 'typhoon',
    eventLevel: 'I',
    affectedArea: '浦东新区沿海',
    estimatedPopulation: 100000,
    status: 'in_transit',
    lockExpiry: null,
    approvalLevel: 3,
    maxApprovalLevel: 3,
    plan: {
      id: 'plan-003',
      priority: 'cost',
      label: '成本优先方案',
      sources: [
        { warehouseId: 'wh-006', warehouseName: '开发区应急仓库', distance: 12.5, items: [{ name: '矿泉水', quantity: 5000 }, { name: '方便面', quantity: 3000 }] },
        { warehouseId: 'wh-004', warehouseName: '城北综合储备中心', distance: 15.3, items: [{ name: '12人帐篷', quantity: 200 }, { name: '军用棉被', quantity: 1000 }, { name: '便携发电机', quantity: 40 }] },
        { warehouseId: 'wh-001', warehouseName: '城东应急物资储备中心', distance: 7.8, items: [{ name: 'LED应急灯', quantity: 400 }, { name: '急救包', quantity: 300 }] },
      ],
      totalDistance: 35.6,
      estimatedTime: 90,
      totalCost: 45000,
    },
    requiredItems: [
      { category: '饮用水', name: '矿泉水', quantity: 5000, unit: '箱' },
      { category: '食品', name: '方便面', quantity: 3000, unit: '箱' },
      { category: '帐篷', name: '12人帐篷', quantity: 200, unit: '顶' },
      { category: '棉被', name: '军用棉被', quantity: 1000, unit: '条' },
      { category: '发电设备', name: '便携发电机', quantity: 40, unit: '台' },
      { category: '照明设备', name: 'LED应急灯', quantity: 400, unit: '个' },
      { category: '医疗物资', name: '急救包', quantity: 300, unit: '个' },
    ],
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

const approvalRecords: ApprovalRecord[] = [
  {
    id: 'apr-001', relatedId: 'alloc-001', relatedType: 'allocation', level: 1,
    assignee: '张明', action: 'pending', comment: '', deadline: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), processedAt: null,
  },
  {
    id: 'apr-002', relatedId: 'alloc-001', relatedType: 'allocation', level: 2,
    assignee: '李红', action: 'pending', comment: '', deadline: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), processedAt: null,
  },
  {
    id: 'apr-003', relatedId: 'alloc-001', relatedType: 'allocation', level: 3,
    assignee: '王强', action: 'pending', comment: '', deadline: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), processedAt: null,
  },
  {
    id: 'apr-004', relatedId: 'alloc-002', relatedType: 'allocation', level: 1,
    assignee: '赵伟', action: 'approved', comment: '同意调拨', deadline: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'apr-005', relatedId: 'alloc-002', relatedType: 'allocation', level: 2,
    assignee: '孙丽', action: 'pending', comment: '', deadline: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), processedAt: null,
  },
  {
    id: 'apr-006', relatedId: 'alloc-003', relatedType: 'allocation', level: 1,
    assignee: '周军', action: 'approved', comment: '紧急情况，同意', deadline: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 5.5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'apr-007', relatedId: 'alloc-003', relatedType: 'allocation', level: 2,
    assignee: '吴芳', action: 'approved', comment: '同意调拨方案', deadline: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5.5 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'apr-008', relatedId: 'alloc-003', relatedType: 'allocation', level: 3,
    assignee: '郑华', action: 'approved', comment: '一级响应，立即执行', deadline: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
];

const transportTasks: TransportTask[] = [
  {
    id: 'trans-001', allocationId: 'alloc-003', status: 'in_transit',
    currentLat: 31.235, currentLng: 121.49,
    route: [
      { lat: 31.2404, lng: 121.5137 }, { lat: 31.239, lng: 121.505 },
      { lat: 31.237, lng: 121.498 }, { lat: 31.235, lng: 121.49 },
      { lat: 31.233, lng: 121.482 }, { lat: 31.231, lng: 121.475 },
      { lat: 31.2304, lng: 121.4737 },
    ],
    temperature: 22.5, humidity: 65,
    alerts: [
      { id: 'ta-001', transportId: 'trans-001', type: 'temperature', severity: 'warning', message: '车厢温度偏高，当前22.5°C', createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString() },
    ],
    startedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    estimatedArrival: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'trans-002', allocationId: 'alloc-003', status: 'in_transit',
    currentLat: 31.248, currentLng: 121.475,
    route: [
      { lat: 31.2504, lng: 121.4637 }, { lat: 31.249, lng: 121.468 },
      { lat: 31.248, lng: 121.475 }, { lat: 31.237, lng: 121.478 },
      { lat: 31.2304, lng: 121.4737 },
    ],
    temperature: 18.3, humidity: 55,
    alerts: [],
    startedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
    estimatedArrival: new Date(Date.now() + 1.5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'trans-003', allocationId: 'alloc-003', status: 'abnormal',
    currentLat: 31.232, currentLng: 121.48,
    route: [
      { lat: 31.2304, lng: 121.4737 }, { lat: 31.231, lng: 121.477 },
      { lat: 31.232, lng: 121.48 }, { lat: 31.2304, lng: 121.4737 },
    ],
    temperature: 28.1, humidity: 78,
    alerts: [
      { id: 'ta-002', transportId: 'trans-003', type: 'temperature', severity: 'critical', message: '车厢温度异常升高，当前28.1°C，超出安全范围', createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
      { id: 'ta-003', transportId: 'trans-003', type: 'humidity', severity: 'warning', message: '湿度偏高，当前78%', createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString() },
    ],
    startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    estimatedArrival: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  },
];

function generateEnvData(): EnvironmentData[] {
  const data: EnvironmentData[] = [];
  for (const task of transportTasks) {
    const baseTime = new Date(task.startedAt!).getTime();
    for (let i = 0; i < 20; i++) {
      data.push({
        id: uuidv4(),
        transportId: task.id,
        temperature: 18 + Math.random() * 8 + (task.status === 'abnormal' ? 4 : 0),
        humidity: 50 + Math.random() * 20 + (task.status === 'abnormal' ? 8 : 0),
        recordedAt: new Date(baseTime + i * 10 * 60 * 1000).toISOString(),
      });
    }
  }
  return data;
}

const environmentData: EnvironmentData[] = generateEnvData();

const receivingRecords: ReceivingRecord[] = [
  {
    id: 'recv-001', allocationId: 'alloc-003', warehouseId: 'wh-001', receivedBy: '张明',
    items: [
      { name: '矿泉水', expectedQuantity: 5000, receivedQuantity: 5000 },
      { name: 'LED应急灯', expectedQuantity: 400, receivedQuantity: 398 },
    ],
    receivedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'recv-002', allocationId: 'alloc-003', warehouseId: 'wh-004', receivedBy: '李红',
    items: [
      { name: '12人帐篷', expectedQuantity: 200, receivedQuantity: 200 },
      { name: '军用棉被', expectedQuantity: 1000, receivedQuantity: 995 },
    ],
    receivedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
];

const replenishmentOrders: ReplenishmentOrder[] = [
  {
    id: 'repl-001', warehouseId: 'wh-003', warehouseName: '城南应急物资仓库',
    items: [
      { itemId: 'inv-014', name: '矿泉水', quantity: 2000, unit: '箱' },
      { itemId: 'inv-015', name: '压缩饼干', quantity: 2000, unit: '箱' },
      { itemId: 'inv-020', name: '卫星电话', quantity: 10, unit: '台' },
    ],
    supplier: '华东物资供应有限公司', status: 'pending', approvalLevel: 0, maxApprovalLevel: 2,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: now,
  },
  {
    id: 'repl-002', warehouseId: 'wh-005', warehouseName: '高新区物资储备站',
    items: [
      { itemId: 'inv-029', name: '矿泉水', quantity: 3000, unit: '箱' },
      { itemId: 'inv-030', name: '压缩饼干', quantity: 2000, unit: '箱' },
      { itemId: 'inv-033', name: '消毒液', quantity: 300, unit: '桶' },
    ],
    supplier: '上海应急物资集团', status: 'level1_approved', approvalLevel: 1, maxApprovalLevel: 2,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

function getItemStatus(quantity: number, threshold: number): 'normal' | 'low' | 'critical' {
  if (quantity <= threshold * 0.3) return 'critical';
  if (quantity <= threshold) return 'low';
  return 'normal';
}

function getWarehouseStatus(usedCapacity: number, capacity: number): 'normal' | 'warning' | 'alert' {
  const ratio = usedCapacity / capacity;
  if (ratio >= 0.9) return 'alert';
  if (ratio >= 0.8) return 'warning';
  return 'normal';
}

const EVENT_LEVEL_MULTIPLIERS: Record<string, number> = { I: 1.5, II: 1.2, III: 1.0, IV: 0.8 };

const BASE_REQUIREMENTS: Record<string, { category: string; name: string; perThousand: number; unit: string }[]> = {
  earthquake: [
    { category: '饮用水', name: '矿泉水', perThousand: 50, unit: '箱' },
    { category: '食品', name: '压缩饼干', perThousand: 30, unit: '箱' },
    { category: '帐篷', name: '12人帐篷', perThousand: 8, unit: '顶' },
    { category: '棉被', name: '军用棉被', perThousand: 20, unit: '条' },
    { category: '医疗物资', name: '急救包', perThousand: 10, unit: '个' },
    { category: '发电设备', name: '便携发电机', perThousand: 2, unit: '台' },
    { category: '照明设备', name: 'LED应急灯', perThousand: 15, unit: '个' },
  ],
  flood: [
    { category: '饮用水', name: '矿泉水', perThousand: 60, unit: '箱' },
    { category: '食品', name: '方便面', perThousand: 40, unit: '箱' },
    { category: '帐篷', name: '8人帐篷', perThousand: 10, unit: '顶' },
    { category: '医疗物资', name: '消毒液', perThousand: 5, unit: '桶' },
    { category: '医疗物资', name: '急救包', perThousand: 12, unit: '个' },
    { category: '通信设备', name: '对讲机', perThousand: 3, unit: '台' },
  ],
  typhoon: [
    { category: '饮用水', name: '矿泉水', perThousand: 50, unit: '箱' },
    { category: '食品', name: '方便面', perThousand: 35, unit: '箱' },
    { category: '帐篷', name: '12人帐篷', perThousand: 6, unit: '顶' },
    { category: '棉被', name: '军用棉被', perThousand: 15, unit: '条' },
    { category: '发电设备', name: '便携发电机', perThousand: 3, unit: '台' },
    { category: '照明设备', name: 'LED应急灯', perThousand: 20, unit: '个' },
    { category: '通信设备', name: '卫星电话', perThousand: 1, unit: '台' },
  ],
  fire: [
    { category: '饮用水', name: '矿泉水', perThousand: 40, unit: '箱' },
    { category: '医疗物资', name: '急救包', perThousand: 20, unit: '个' },
    { category: '医疗物资', name: '消毒液', perThousand: 8, unit: '桶' },
    { category: '棉被', name: '棉衣', perThousand: 15, unit: '件' },
    { category: '照明设备', name: 'LED应急灯', perThousand: 10, unit: '个' },
  ],
  epidemic: [
    { category: '医疗物资', name: '急救包', perThousand: 25, unit: '个' },
    { category: '医疗物资', name: '消毒液', perThousand: 15, unit: '桶' },
    { category: '饮用水', name: '矿泉水', perThousand: 30, unit: '箱' },
    { category: '食品', name: '自热米饭', perThousand: 25, unit: '箱' },
    { category: '通信设备', name: '对讲机', perThousand: 2, unit: '台' },
  ],
};

export function calculateRequiredItems(eventType: string, eventLevel: string, population: number): RequiredItem[] {
  const baseItems = EVENT_LEVEL_MULTIPLIERS[eventLevel]
    ? BASE_REQUIREMENTS[eventType] || BASE_REQUIREMENTS['earthquake']
    : BASE_REQUIREMENTS['earthquake'];
  const multiplier = EVENT_LEVEL_MULTIPLIERS[eventLevel] || 1.0;
  return baseItems.map(item => ({
    category: item.category,
    name: item.name,
    quantity: Math.round(item.perThousand * (population / 1000) * multiplier),
    unit: item.unit,
  }));
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function generateAllocationPlans(requiredItems: RequiredItem[]): AllocationPlan[] {
  const targetLat = 31.2204;
  const targetLng = 121.4637;

  const sourcesWithDistance = warehouses.map(wh => ({
    warehouse: wh,
    distance: haversineDistance(targetLat, targetLng, wh.latitude, wh.longitude),
    items: inventoryItems.filter(inv => inv.warehouseId === wh.id),
  }));

  const plans: AllocationPlan[] = [];
  const priorities: Array<{ key: 'distance' | 'stock' | 'cost'; label: string }> = [
    { key: 'distance', label: '就近优先方案' },
    { key: 'stock', label: '库存优先方案' },
    { key: 'cost', label: '成本优先方案' },
  ];

  for (const { key, label } of priorities) {
    const sorted = [...sourcesWithDistance].sort((a, b) => {
      if (key === 'distance') return a.distance - b.distance;
      if (key === 'stock') return (b.warehouse.capacity - b.warehouse.usedCapacity) - (a.warehouse.capacity - a.warehouse.usedCapacity);
      return a.distance * 0.6 + (a.warehouse.usedCapacity / a.warehouse.capacity) * 10 - (b.distance * 0.6 + (b.warehouse.usedCapacity / b.warehouse.capacity) * 10);
    });

    const remaining = requiredItems.map(item => ({ ...item }));
    const planSources: AllocationSource[] = [];
    let totalDist = 0;

    for (const source of sorted) {
      if (remaining.every(r => r.quantity <= 0)) break;
      const allocatedItems: { name: string; quantity: number }[] = [];

      for (const req of remaining) {
        if (req.quantity <= 0) continue;
        const match = source.items.find(inv => inv.name === req.name && inv.category === req.category);
        if (match) {
          const qty = Math.min(match.quantity, req.quantity);
          if (qty > 0) {
            allocatedItems.push({ name: req.name, quantity: qty });
            req.quantity -= qty;
          }
        }
      }

      if (allocatedItems.length > 0) {
        planSources.push({
          warehouseId: source.warehouse.id,
          warehouseName: source.warehouse.name,
          distance: Math.round(source.distance * 10) / 10,
          items: allocatedItems,
        });
        totalDist += source.distance;
      }
    }

    plans.push({
      id: uuidv4(),
      priority: key,
      label,
      sources: planSources,
      totalDistance: Math.round(totalDist * 10) / 10,
      estimatedTime: Math.round(totalDist * 3.2 + planSources.length * 15),
      totalCost: Math.round(totalDist * 800 + planSources.length * 5000),
    });
  }

  return plans;
}

export function getDashboardData(warehouseId?: string, category?: string) {
  const filteredItems = inventoryItems.filter(item => {
    if (warehouseId && item.warehouseId !== warehouseId) return false;
    if (category && item.category !== category) return false;
    return true;
  });

  const lowStockItems = filteredItems.filter(i => i.status === 'low' || i.status === 'critical');
  const activeAllocations = allocations.filter(a => ['locked', 'pending_approval', 'approved', 'in_transit'].includes(a.status));
  const pendingApprovals = approvalRecords.filter(a => a.action === 'pending');
  const alertCount = transportTasks.reduce((sum, t) => sum + t.alerts.length, 0) + lowStockItems.length;

  const summary: DashboardSummary = {
    totalWarehouses: warehouses.length,
    totalItems: filteredItems.length,
    activeAllocations: activeAllocations.length,
    pendingApprovals: pendingApprovals.length,
    alertCount,
    inventoryTurnoverRate: 2.4,
    allocationCompletionRate: 78.5,
    avgResponseTime: 42,
  };

  const inventoryTurnover = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    inventoryTurnover.push({
      date: date.toISOString().split('T')[0],
      rate: 1.8 + Math.random() * 1.2,
    });
  }

  const allocationProgress = [
    { status: 'locked', count: allocations.filter(a => a.status === 'locked').length },
    { status: 'pending_approval', count: allocations.filter(a => a.status === 'pending_approval').length },
    { status: 'approved', count: allocations.filter(a => a.status === 'approved').length },
    { status: 'in_transit', count: allocations.filter(a => a.status === 'in_transit').length },
    { status: 'delivered', count: allocations.filter(a => a.status === 'delivered').length },
    { status: 'completed', count: allocations.filter(a => a.status === 'completed').length },
  ];

  const responseTime = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    responseTime.push({
      date: date.toISOString().split('T')[0],
      avgMinutes: 35 + Math.random() * 20,
    });
  }

  return { summary, inventoryTurnover, allocationProgress, responseTime };
}

export function getMonthlyReport(month: string): MonthlyReport {
  const [year, m] = month.split('-').map(Number);
  const seed = year * 12 + m;
  const pseudoRandom = (n: number) => {
    const x = Math.sin(n * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };

  return {
    period: month,
    allocations: {
      total: Math.round(8 + pseudoRandom(seed) * 12),
      completed: Math.round(6 + pseudoRandom(seed + 1) * 8),
      avgResponseTime: Math.round(30 + pseudoRandom(seed + 2) * 30),
    },
    inventory: {
      turnoverRate: Math.round((2 + pseudoRandom(seed + 3) * 1.5) * 10) / 10,
      lowStockItems: Math.round(3 + pseudoRandom(seed + 4) * 8),
    },
    transport: {
      totalTrips: Math.round(10 + pseudoRandom(seed + 5) * 20),
      abnormalEvents: Math.round(pseudoRandom(seed + 6) * 5),
    },
  };
}

// Warehouse CRUD
export function getAllWarehouses() { return warehouses; }
export function getWarehouseById(id: string) { return warehouses.find(w => w.id === id); }
export function getWarehouseInventory(warehouseId: string) { return inventoryItems.filter(i => i.warehouseId === warehouseId); }

export function createWarehouse(data: Omit<Warehouse, 'id'>): Warehouse {
  const wh: Warehouse = { ...data, id: `wh-${uuidv4().slice(0, 6)}` };
  warehouses.push(wh);
  return wh;
}

export function updateWarehouse(id: string, data: Partial<Warehouse>): Warehouse | undefined {
  const idx = warehouses.findIndex(w => w.id === id);
  if (idx === -1) return undefined;
  warehouses[idx] = { ...warehouses[idx], ...data, id };
  return warehouses[idx];
}

// Inventory CRUD
export function getAllInventory(warehouseId?: string, category?: string) {
  return inventoryItems.filter(item => {
    if (warehouseId && item.warehouseId !== warehouseId) return false;
    if (category && item.category !== category) return false;
    return true;
  });
}

export function getInventoryItemById(id: string) { return inventoryItems.find(i => i.id === id); }

export function createInventoryItem(data: Omit<InventoryItem, 'id'>): InventoryItem {
  const item: InventoryItem = { ...data, id: `inv-${uuidv4().slice(0, 6)}` };
  inventoryItems.push(item);
  return item;
}

export function updateInventoryItem(id: string, data: Partial<InventoryItem>): InventoryItem | undefined {
  const idx = inventoryItems.findIndex(i => i.id === id);
  if (idx === -1) return undefined;
  inventoryItems[idx] = { ...inventoryItems[idx], ...data, id };
  if (data.quantity !== undefined || data.threshold !== undefined) {
    inventoryItems[idx].status = getItemStatus(inventoryItems[idx].quantity, inventoryItems[idx].threshold);
  }
  return inventoryItems[idx];
}

// Allocation CRUD
export function getAllAllocations(status?: string) {
  if (status) return allocations.filter(a => a.status === status);
  return allocations;
}

export function getAllocationById(id: string) { return allocations.find(a => a.id === id); }

export function createAllocation(data: {
  eventType: string;
  eventLevel: 'I' | 'II' | 'III' | 'IV';
  affectedArea: string;
  estimatedPopulation: number;
  plan: AllocationPlan;
  requiredItems: RequiredItem[];
}): Allocation {
  const maxApproval = data.eventLevel === 'I' ? 3 : data.eventLevel === 'II' ? 3 : data.eventLevel === 'III' ? 2 : 1;
  const alloc: Allocation = {
    id: `alloc-${uuidv4().slice(0, 6)}`,
    ...data,
    status: 'locked',
    lockExpiry: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    approvalLevel: 0,
    maxApprovalLevel: maxApproval,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  allocations.push(alloc);
  return alloc;
}

export function updateAllocationStatus(id: string, status: Allocation['status']): Allocation | undefined {
  const idx = allocations.findIndex(a => a.id === id);
  if (idx === -1) return undefined;
  allocations[idx].status = status;
  allocations[idx].updatedAt = new Date().toISOString();
  if (status === 'pending_approval') {
    allocations[idx].lockExpiry = null;
  }
  return allocations[idx];
}

export function updateAllocation(id: string, data: Partial<Allocation>): Allocation | undefined {
  const idx = allocations.findIndex(a => a.id === id);
  if (idx === -1) return undefined;
  allocations[idx] = { ...allocations[idx], ...data, id, updatedAt: new Date().toISOString() };
  return allocations[idx];
}

// Approval CRUD
export function getAllApprovals(relatedType?: string, action?: string) {
  return approvalRecords.filter(a => {
    if (relatedType && a.relatedType !== relatedType) return false;
    if (action && a.action !== action) return false;
    return true;
  });
}

export function getApprovalById(id: string) { return approvalRecords.find(a => a.id === id); }

export function createApproval(data: Omit<ApprovalRecord, 'id'>): ApprovalRecord {
  const record: ApprovalRecord = { ...data, id: `apr-${uuidv4().slice(0, 6)}` };
  approvalRecords.push(record);
  return record;
}

export function processApproval(id: string, action: 'approved' | 'rejected', comment: string): ApprovalRecord | undefined {
  const idx = approvalRecords.findIndex(a => a.id === id);
  if (idx === -1) return undefined;
  approvalRecords[idx].action = action;
  approvalRecords[idx].comment = comment;
  approvalRecords[idx].processedAt = new Date().toISOString();
  return approvalRecords[idx];
}

// Transport CRUD
export function getAllTransportTasks(allocationId?: string) {
  if (allocationId) return transportTasks.filter(t => t.allocationId === allocationId);
  return transportTasks;
}

export function getTransportTaskById(id: string) { return transportTasks.find(t => t.id === id); }

export function createTransportTask(data: Omit<TransportTask, 'id' | 'alerts'>): TransportTask {
  const task: TransportTask = { ...data, id: `trans-${uuidv4().slice(0, 6)}`, alerts: [] };
  transportTasks.push(task);
  return task;
}

export function updateTransportTask(id: string, data: Partial<TransportTask>): TransportTask | undefined {
  const idx = transportTasks.findIndex(t => t.id === id);
  if (idx === -1) return undefined;
  transportTasks[idx] = { ...transportTasks[idx], ...data, id };
  return transportTasks[idx];
}

export function getTransportAlerts(transportId: string) {
  const task = transportTasks.find(t => t.id === transportId);
  return task ? task.alerts : [];
}

export function addTransportAlert(alert: Omit<TransportAlert, 'id'>): TransportAlert {
  const newAlert: TransportAlert = { ...alert, id: `ta-${uuidv4().slice(0, 6)}` };
  const task = transportTasks.find(t => t.id === alert.transportId);
  if (task) task.alerts.push(newAlert);
  return newAlert;
}

// Environment data
export function getEnvironmentData(transportId: string) {
  return environmentData.filter(e => e.transportId === transportId);
}

// Receiving CRUD
export function getAllReceivingRecords(allocationId?: string) {
  if (allocationId) return receivingRecords.filter(r => r.allocationId === allocationId);
  return receivingRecords;
}

export function createReceivingRecord(data: Omit<ReceivingRecord, 'id'>): ReceivingRecord {
  const record: ReceivingRecord = { ...data, id: `recv-${uuidv4().slice(0, 6)}` };
  receivingRecords.push(record);
  return record;
}

// Replenishment CRUD
export function getAllReplenishmentOrders(status?: string) {
  if (status) return replenishmentOrders.filter(o => o.status === status);
  return replenishmentOrders;
}

export function getReplenishmentById(id: string) { return replenishmentOrders.find(o => o.id === id); }

export function createReplenishmentOrder(data: Omit<ReplenishmentOrder, 'id' | 'createdAt' | 'updatedAt'>): ReplenishmentOrder {
  const order: ReplenishmentOrder = {
    ...data,
    id: `repl-${uuidv4().slice(0, 6)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  replenishmentOrders.push(order);
  return order;
}

export function updateReplenishmentOrder(id: string, data: Partial<ReplenishmentOrder>): ReplenishmentOrder | undefined {
  const idx = replenishmentOrders.findIndex(o => o.id === id);
  if (idx === -1) return undefined;
  replenishmentOrders[idx] = { ...replenishmentOrders[idx], ...data, id, updatedAt: new Date().toISOString() };
  return replenishmentOrders[idx];
}

export function getLowStockAlerts(warehouseId?: string) {
  return inventoryItems.filter(item => {
    if (item.status === 'normal') return false;
    if (warehouseId && item.warehouseId !== warehouseId) return false;
    return true;
  });
}
