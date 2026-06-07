## 1. 架构设计

```mermaid
flowchart LR
    subgraph "前端应用"
        A["React SPA"] --> B["状态管理 (Zustand)"]
        A --> C["路由 (React Router)"]
        A --> D["UI组件库"]
        A --> E["数据可视化 (ECharts)"]
        A --> F["3D可视化 (Three.js)"]
        A --> G["文件处理 (xlsx, jspdf)"]
    end
    
    subgraph "数据层"
        H["LocalStorage"] --> I["模拟数据持久化"]
        J["Mock API"] --> K["模拟后端接口"]
        L["IndexedDB"] --> M["大文件缓存"]
    end
    
    subgraph "外部服务"
        N["CDN资源"] --> O["字体/图标"]
    end
    
    B --> H
    B --> J
    D --> N
```

## 2. 技术选型说明

| 分类 | 技术栈 | 版本 | 用途说明 |
|------|--------|------|----------|
| 核心框架 | React | 18.x | 前端框架，函数式组件 + Hooks |
| 构建工具 | Vite | 5.x | 快速开发构建 |
| 编程语言 | TypeScript | 5.x | 类型安全 |
| 样式方案 | TailwindCSS | 3.x | 原子化CSS |
| 状态管理 | Zustand | 4.x | 轻量级状态管理 |
| 路由 | React Router | 6.x | 单页路由 |
| UI组件 | shadcn/ui | latest | 高质量组件库 |
| 图标 | Lucide React | latest | 统一图标库 |
| 图表 | ECharts | 5.x | 数据可视化 |
| 3D渲染 | Three.js | 0.160.x | 三维地质模型可视化 |
| Excel处理 | xlsx | 0.18.x | Excel/CSV文件解析 |
| PDF生成 | jsPDF + html2canvas | latest | 报告生成 |
| 动画 | Framer Motion | 11.x | 页面过渡动画 |

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|----------|----------|------|
| / | 工作台首页 | 任务概览、实时预警、性能指标 |
| /tasks | 模拟任务列表 | 所有任务列表、筛选搜索 |
| /tasks/new | 新建模拟任务 | 参数上传、配置、校验 |
| /tasks/:id | 任务详情 | 状态追踪、实时监控、3D可视化 |
| /warnings | 预警中心 | 预警列表、复核操作 |
| /reports | 报告中心 | 报告列表、预览下载 |
| /recommendations | 智能推荐 | 参数推荐、历史案例 |
| /approvals | 审批中心 | 待办审批、审批记录 |
| /export | 数据导出 | 全场数据导出、分解前沿追踪 |
| /settings | 系统设置 | 用户管理、失稳管理 |

## 4. 数据模型定义

### 4.1 核心数据结构

```mermaid
erDiagram
    SIMULATION_TASK ||--o{ SIMULATION_LOG : has
    SIMULATION_TASK ||--o{ WARNING : triggers
    SIMULATION_TASK ||--o{ ADJUSTMENT_LOG : has
    SIMULATION_TASK ||--o{ APPROVAL : requires
    SIMULATION_TASK ||--o{ REPORT : generates
    WELL ||--o{ SIMULATION_TASK : has
    
    SIMULATION_TASK {
        string id PK
        string wellId FK
        string name
        string status
        number progress
        object parameters
        object results
        string createdBy
        datetime createdAt
        datetime updatedAt
    }
    
    WELL {
        string id PK
        string name
        string location
        number depth
        object geologicParams
        boolean isSuspended
        number instabilityCount
    }
    
    WARNING {
        string id PK
        string taskId FK
        string level
        string type
        string message
        object thresholdData
        string status
        string reviewedBy
        datetime createdAt
    }
    
    ADJUSTMENT_LOG {
        string id PK
        string taskId FK
        string warningId FK
        object oldParams
        object newParams
        string adjustedBy
        string reason
        datetime createdAt
    }
    
    APPROVAL {
        string id PK
        string taskId FK
        string step
        string status
        string approverId
        string comments
        datetime createdAt
        datetime approvedAt
    }
    
    REPORT {
        string id PK
        string taskId FK
        string fileUrl
        object summary
        datetime generatedAt
    }
    
    SIMULATION_LOG {
        string id PK
        string taskId FK
        number timeStep
        object saturationData
        object stressData
        object pressureData
        datetime timestamp
    }
```

### 4.2 类型定义

```typescript
// 任务状态枚举
type SimulationStatus = 
  | 'pending_validation'
  | 'mesh_generation'
  | 'initialization'
  | 'decomposition'
  | 'mechanics_evaluation'
  | 'completed'
  | 'error';

// 预警级别
type WarningLevel = 'level1' | 'level2' | 'level3';

// 审批步骤
type ApprovalStep = 'geologist_verify' | 'engineer_confirm' | 'field_push';

// 模拟参数
interface SimulationParameters {
  wellProfile: {
    depth: number[];
    temperature: number[];
    pressure: number[];
  };
  injectionPlan: {
    heatRate: number;
    pressureDrop: number;
    duration: number;
  };
  geomechanics: {
    youngsModulus: number;
    poissonRatio: number;
    cohesion: number;
    frictionAngle: number;
    tensileStrength: number;
  };
}

// 模拟任务
interface SimulationTask {
  id: string;
  wellId: string;
  wellName: string;
  name: string;
  status: SimulationStatus;
  progress: number;
  parameters: SimulationParameters;
  results?: SimulationResults;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// 预警
interface Warning {
  id: string;
  taskId: string;
  taskName: string;
  level: WarningLevel;
  type: 'stress' | 'pressure' | 'stability';
  message: string;
  thresholdData: {
    currentValue: number;
    thresholdValue: number;
    ratio: number;
  };
  status: 'pending' | 'reviewed' | 'resolved';
  reviewedBy?: string;
  createdAt: Date;
}

// 审批
interface Approval {
  id: string;
  taskId: string;
  step: ApprovalStep;
  status: 'pending' | 'approved' | 'rejected';
  approverId?: string;
  approverName?: string;
  comments?: string;
  createdAt: Date;
  approvedAt?: Date;
}
```

## 5. 状态管理设计

### 5.1 Store 结构

```typescript
// useSimulationStore
interface SimulationState {
  tasks: SimulationTask[];
  currentTask: SimulationTask | null;
  warnings: Warning[];
  approvals: Approval[];
  logs: SimulationLog[];
  
  // Actions
  createTask: (params: Partial<SimulationTask>) => void;
  updateTaskStatus: (id: string, status: SimulationStatus) => void;
  addWarning: (warning: Omit<Warning, 'id'>) => void;
  reviewWarning: (id: string, action: 'approve' | 'adjust', params?: any) => void;
  submitApproval: (taskId: string, step: ApprovalStep) => void;
  processApproval: (id: string, action: 'approve' | 'reject', comments: string) => void;
}
```

## 6. 核心模块划分

```
src/
├── components/          # 通用组件
│   ├── ui/             # shadcn/ui 组件
│   ├── layout/         # 布局组件
│   ├── charts/         # 图表组件
│   ├── 3d/             # 3D可视化组件
│   └── common/         # 业务组件
├── pages/              # 页面组件
│   ├── Dashboard/
│   ├── Tasks/
│   ├── Warnings/
│   ├── Reports/
│   ├── Recommendations/
│   ├── Approvals/
│   ├── Export/
│   └── Settings/
├── store/              # 状态管理
│   └── useSimulationStore.ts
├── types/              # TypeScript类型
│   └── index.ts
├── utils/              # 工具函数
│   ├── simulation.ts   # 模拟计算逻辑
│   ├── report.ts       # 报告生成
│   └── excel.ts        # Excel处理
├── hooks/              # 自定义Hooks
│   ├── useSimulation.ts
│   └── useRealtime.ts
├── mock/               # Mock数据
│   └── data.ts
├── App.tsx
└── main.tsx
```

## 7. 关键实现方案

### 7.1 模拟计算引擎
- 前端使用Web Worker进行计算，避免阻塞UI
- 实现简化的多相流-热-力学耦合计算模型（用于演示）
- 实时推送计算进度和中间结果到主线程

### 7.2 实时监控
- 使用定时器模拟实时数据流
- ECharts动态数据更新
- WebSocket连接模拟（可扩展到真实后端）

### 7.3 PDF报告生成
- 使用jsPDF + html2canvas组合方案
- 预定义报告模板，包含图表、表格、文字说明
- 支持中文排版

### 7.4 智能推荐
- 基于历史数据的简单推荐算法
- 参数组合评分（产气量权重60%，稳定性权重40%）
- 相似案例匹配（基于井深、地层参数相似度）

### 7.5 3D可视化
- Three.js实现简化的地质模型
- 颜色映射展示饱和度分布
- 支持旋转、缩放、切片查看
