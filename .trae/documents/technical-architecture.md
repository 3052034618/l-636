## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React + TypeScript"]
        A1["首页大屏"]
        A2["储备库管理"]
        A3["应急调拨"]
        A4["运输监控"]
        A5["签收管理"]
        A6["补货管理"]
        A7["审批中心"]
    end

    subgraph "后端层"
        B["Express + TypeScript"]
        B1["储备库API"]
        B2["物资API"]
        B3["调拨API"]
        B4["审批API"]
        B5["运输API"]
        B6["签收API"]
        B7["补货API"]
        B8["报表API"]
    end

    subgraph "数据层"
        C["SQLite + Mock数据"]
        C1["仓库表"]
        C2["物资表"]
        C3["调拨单表"]
        C4["审批记录表"]
        C5["运输任务表"]
        C6["签收记录表"]
        C7["补货单表"]
        C8["环境数据表"]
    end

    A --> B
    B --> C
```

## 2. 技术说明

- **前端**：React@18 + TailwindCSS@3 + Vite + Zustand + React Router DOM
- **初始化工具**：vite-init
- **后端**：Express@4 + TypeScript (ESM)
- **数据库**：SQLite (better-sqlite3)，含模拟数据
- **图表**：Recharts (轻量级React图表库)
- **地图**：纯CSS/SVG模拟地图展示（不依赖外部地图服务）
- **图标**：lucide-react
- **二维码**：qrcode.react (生成签收二维码)

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页大屏，实时数据看板 |
| /warehouses | 储备库管理，仓库列表和地图总览 |
| /warehouses/:id | 仓库详情，物资清单和库存状态 |
| /allocations | 应急调拨管理，事件创建和方案推荐 |
| /allocations/:id | 调拨详情，审批流程和锁定状态 |
| /transport | 运输监控，轨迹追踪和环境监控 |
| /receiving | 签收管理，扫码签收和记录 |
| /replenishment | 补货管理，预警和补货申请 |
| /approvals | 审批中心，统一审批入口 |

## 4. API定义

### 4.1 储备库 API

```typescript
// GET /api/warehouses
interface Warehouse {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  usedCapacity: number;
  status: "normal" | "warning" | "alert";
}

// GET /api/warehouses/:id/inventory
interface WarehouseInventory {
  warehouseId: string;
  items: InventoryItem[];
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  threshold: number;
  unit: string;
  status: "normal" | "low" | "critical";
}
```

### 4.2 调拨 API

```typescript
// POST /api/allocations/calculate
interface AllocationRequest {
  eventType: string;
  eventLevel: "I" | "II" | "III" | "IV";
  affectedArea: string;
  estimatedPopulation: number;
}

interface AllocationCalculation {
  requiredItems: RequiredItem[];
  recommendedPlans: AllocationPlan[];
}

interface RequiredItem {
  category: string;
  name: string;
  quantity: number;
  unit: string;
}

interface AllocationPlan {
  id: string;
  priority: "distance" | "stock" | "cost";
  label: string;
  sources: AllocationSource[];
  totalDistance: number;
  estimatedTime: number;
  totalCost: number;
}

interface AllocationSource {
  warehouseId: string;
  warehouseName: string;
  distance: number;
  items: { name: string; quantity: number }[];
}

// POST /api/allocations
interface CreateAllocation {
  planId: string;
  eventId: string;
  lockMinutes: number;
}

// GET /api/allocations/:id
interface AllocationDetail {
  id: string;
  status: "locked" | "pending_approval" | "approved" | "in_transit" | "delivered";
  lockExpiry: string;
  currentApprovalLevel: number;
  approvals: ApprovalRecord[];
  plan: AllocationPlan;
}
```

### 4.3 审批 API

```typescript
// GET /api/approvals?status=pending&type=allocation|replenishment
interface ApprovalTask {
  id: string;
  type: "allocation" | "replenishment";
  relatedId: string;
  level: number;
  maxLevel: number;
  assignee: string;
  createdAt: string;
  deadline: string;
  status: "pending" | "approved" | "rejected" | "escalated";
}

// POST /api/approvals/:id/action
interface ApprovalAction {
  action: "approve" | "reject";
  comment: string;
}
```

### 4.4 运输 API

```typescript
// GET /api/transport/:allocationId
interface TransportStatus {
  allocationId: string;
  status: "preparing" | "in_transit" | "delivered" | "abnormal";
  currentLocation: { latitude: number; longitude: number };
  route: { latitude: number; longitude: number }[];
  temperature: number;
  humidity: number;
  alerts: TransportAlert[];
  alternatives: AlternativePlan[];
}

interface TransportAlert {
  id: string;
  type: "temperature" | "humidity" | "deviation" | "delay";
  severity: "warning" | "critical";
  message: string;
  timestamp: string;
}
```

### 4.5 签收 API

```typescript
// POST /api/receiving/scan
interface ReceivingScan {
  allocationId: string;
  qrCode: string;
  receivedBy: string;
  items: { itemId: string; receivedQuantity: number }[];
}

// GET /api/receiving?warehouseId=xxx
interface ReceivingRecord {
  id: string;
  allocationId: string;
  warehouseId: string;
  receivedBy: string;
  receivedAt: string;
  items: { name: string; expectedQuantity: number; receivedQuantity: number }[];
}
```

### 4.6 补货 API

```typescript
// GET /api/replenishment/alerts
interface ReplenishmentAlert {
  warehouseId: string;
  warehouseName: string;
  itemId: string;
  itemName: string;
  currentQuantity: number;
  threshold: number;
  suggestedQuantity: number;
}

// POST /api/replenishment
interface CreateReplenishment {
  warehouseId: string;
  items: { itemId: string; quantity: number }[];
  supplier: string;
}

// GET /api/replenishment/:id
interface ReplenishmentDetail {
  id: string;
  status: "pending" | "level1_approved" | "level2_approved" | "approved" | "rejected" | "completed";
  currentLevel: number;
  approvals: ApprovalRecord[];
  items: { name: string; quantity: number; unit: string }[];
}
```

### 4.7 报表 API

```typescript
// GET /api/reports/dashboard?warehouseId=&category=
interface DashboardData {
  inventoryTurnover: { date: string; rate: number }[];
  allocationProgress: { status: string; count: number }[];
  responseTime: { event: string; duration: number }[];
  summary: {
    totalWarehouses: number;
    totalItems: number;
    activeAllocations: number;
    pendingApprovals: number;
    alertCount: number;
  };
}

// GET /api/reports/monthly?month=YYYY-MM
interface MonthlyReport {
  period: string;
  allocations: { total: number; completed: number; avgResponseTime: number };
  inventory: { turnoverRate: number; lowStockItems: number };
  transport: { totalTrips: number; abnormalEvents: number };
}
```

## 5. 服务器架构图

```mermaid
graph LR
    A["Controller"] --> B["Service"]
    B --> C["Repository"]
    C --> D["SQLite"]
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Warehouse" ||--o{ "InventoryItem" : "contains"
    "Warehouse" ||--o{ "Allocation" : "source"
    "Allocation" ||--o{ "ApprovalRecord" : "has"
    "Allocation" ||--|| "TransportTask" : "tracked_by"
    "TransportTask" ||--o{ "EnvironmentData" : "records"
    "TransportTask" ||--o{ "TransportAlert" : "triggers"
    "Allocation" ||--|| "ReceivingRecord" : "confirmed_by"
    "InventoryItem" ||--o{ "ReplenishmentOrder" : "triggers"
    "ReplenishmentOrder" ||--o{ "ApprovalRecord" : "has"

    Warehouse {
        string id PK
        string name
        string address
        float latitude
        float longitude
        int capacity
        int used_capacity
        string status
    }

    InventoryItem {
        string id PK
        string warehouse_id FK
        string name
        string category
        int quantity
        int threshold
        string unit
        string status
    }

    Allocation {
        string id PK
        string event_type
        string event_level
        string status
        datetime lock_expiry
        int approval_level
        int max_approval_level
        datetime created_at
    }

    ApprovalRecord {
        string id PK
        string related_id FK
        string related_type
        int level
        string assignee
        string action
        string comment
        datetime created_at
        datetime deadline
    }

    TransportTask {
        string id PK
        string allocation_id FK
        string status
        float current_lat
        float current_lng
        float temperature
        float humidity
    }

    EnvironmentData {
        string id PK
        string transport_id FK
        float temperature
        float humidity
        datetime recorded_at
    }

    TransportAlert {
        string id PK
        string transport_id FK
        string type
        string severity
        string message
        datetime created_at
    }

    ReceivingRecord {
        string id PK
        string allocation_id FK
        string warehouse_id FK
        string received_by
        datetime received_at
    }

    ReplenishmentOrder {
        string id PK
        string warehouse_id FK
        string status
        int approval_level
        datetime created_at
    }
```

### 6.2 数据定义语言

```sql
CREATE TABLE warehouses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  capacity INTEGER NOT NULL,
  used_capacity INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'normal'
);

CREATE TABLE inventory_items (
  id TEXT PRIMARY KEY,
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  threshold INTEGER NOT NULL,
  unit TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'normal'
);

CREATE TABLE allocations (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  event_level TEXT NOT NULL,
  affected_area TEXT,
  estimated_population INTEGER,
  status TEXT NOT NULL DEFAULT 'locked',
  lock_expiry TEXT,
  approval_level INTEGER NOT NULL DEFAULT 0,
  max_approval_level INTEGER NOT NULL DEFAULT 2,
  plan_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL
);

CREATE TABLE approval_records (
  id TEXT PRIMARY KEY,
  related_id TEXT NOT NULL,
  related_type TEXT NOT NULL,
  level INTEGER NOT NULL,
  assignee TEXT NOT NULL,
  action TEXT,
  comment TEXT,
  deadline TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  processed_at TEXT
);

CREATE TABLE transport_tasks (
  id TEXT PRIMARY KEY,
  allocation_id TEXT NOT NULL REFERENCES allocations(id),
  status TEXT NOT NULL DEFAULT 'preparing',
  current_lat REAL,
  current_lng REAL,
  route_json TEXT,
  temperature REAL,
  humidity REAL,
  started_at TEXT,
  estimated_arrival TEXT
);

CREATE TABLE environment_data (
  id TEXT PRIMARY KEY,
  transport_id TEXT NOT NULL REFERENCES transport_tasks(id),
  temperature REAL NOT NULL,
  humidity REAL NOT NULL,
  recorded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE transport_alerts (
  id TEXT PRIMARY KEY,
  transport_id TEXT NOT NULL REFERENCES transport_tasks(id),
  type TEXT NOT NULL,
  severity TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE receiving_records (
  id TEXT PRIMARY KEY,
  allocation_id TEXT NOT NULL REFERENCES allocations(id),
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id),
  received_by TEXT NOT NULL,
  items_json TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE replenishment_orders (
  id TEXT PRIMARY KEY,
  warehouse_id TEXT NOT NULL REFERENCES warehouses(id),
  items_json TEXT NOT NULL,
  supplier TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  approval_level INTEGER NOT NULL DEFAULT 0,
  max_approval_level INTEGER NOT NULL DEFAULT 3,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL
);
```
