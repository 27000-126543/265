// @ts-nocheck
import type {
  SimulationTask,
  Warning,
  Approval,
  Report,
  Well,
  Recommendation,
  SimulationLog,
  AdjustmentLog,
  PerformanceMetrics,
} from '../types';

export const mockWells: Well[] = [
  { id: 'w1', name: 'SHW-01', location: '南海北部陆坡', depth: 1200, isSuspended: false, instabilityCount: 0 },
  { id: 'w2', name: 'SHW-02', location: '南海神狐海域', depth: 1350, isSuspended: false, instabilityCount: 1 },
  { id: 'w3', name: 'SHW-03', location: '南海东沙海域', depth: 1100, isSuspended: true, instabilityCount: 3 },
  { id: 'w4', name: 'SHW-04', location: '南海琼东南盆地', depth: 1450, isSuspended: false, instabilityCount: 0 },
];

export const mockTasks: SimulationTask[] = [
  {
    id: 't1',
    wellId: 'w1',
    wellName: 'SHW-01',
    name: 'SHW-01 注热降压联合模拟',
    status: 'decomposition',
    progress: 65,
    parameters: {
      wellProfile: {
        depth: [0, 200, 400, 600, 800, 1000, 1200],
        temperature: [4, 8, 12, 16, 20, 24, 28],
        pressure: [10, 12, 14, 16, 18, 20, 22],
      },
      injectionPlan: { heatRate: 150, pressureDrop: 3.5, duration: 720 },
      geomechanics: {
        youngsModulus: 8.5,
        poissonRatio: 0.28,
        cohesion: 2.5,
        frictionAngle: 32,
        tensileStrength: 0.8,
      },
    },
    createdBy: '张工程师',
    createdAt: new Date('2024-01-15T09:00:00'),
    updatedAt: new Date('2024-01-15T14:30:00'),
  },
  {
    id: 't2',
    wellId: 'w2',
    wellName: 'SHW-02',
    name: 'SHW-02 纯降压开采模拟',
    status: 'mechanics_evaluation',
    progress: 90,
    parameters: {
      wellProfile: {
        depth: [0, 250, 500, 750, 1000, 1250, 1350],
        temperature: [5, 9, 13, 17, 21, 25, 27],
        pressure: [11, 13, 15, 17, 19, 21, 23],
      },
      injectionPlan: { heatRate: 0, pressureDrop: 4.2, duration: 1080 },
      geomechanics: {
        youngsModulus: 7.8,
        poissonRatio: 0.3,
        cohesion: 2.2,
        frictionAngle: 30,
        tensileStrength: 0.7,
      },
    },
    results: {
      finalSaturation: 0.15,
      maxStress: 18.5,
      maxPressure: 16.8,
      totalGasProduction: 125000,
      stabilityIndex: 0.78,
      decompositionFront: [50, 85, 120, 150],
    },
    createdBy: '李工程师',
    createdAt: new Date('2024-01-14T10:00:00'),
    updatedAt: new Date('2024-01-15T12:00:00'),
  },
  {
    id: 't3',
    wellId: 'w1',
    wellName: 'SHW-01',
    name: 'SHW-01 高温注热模拟',
    status: 'completed',
    progress: 100,
    parameters: {
      wellProfile: {
        depth: [0, 200, 400, 600, 800, 1000, 1200],
        temperature: [4, 8, 12, 16, 20, 24, 28],
        pressure: [10, 12, 14, 16, 18, 20, 22],
      },
      injectionPlan: { heatRate: 200, pressureDrop: 2.8, duration: 720 },
      geomechanics: {
        youngsModulus: 8.5,
        poissonRatio: 0.28,
        cohesion: 2.5,
        frictionAngle: 32,
        tensileStrength: 0.8,
      },
    },
    results: {
      finalSaturation: 0.08,
      maxStress: 22.3,
      maxPressure: 18.2,
      totalGasProduction: 185000,
      stabilityIndex: 0.65,
      decompositionFront: [60, 100, 145, 180],
    },
    createdBy: '张工程师',
    createdAt: new Date('2024-01-10T08:00:00'),
    updatedAt: new Date('2024-01-12T18:00:00'),
  },
  {
    id: 't4',
    wellId: 'w4',
    wellName: 'SHW-04',
    name: 'SHW-04 初步参数验证',
    status: 'mesh_generation',
    progress: 25,
    parameters: {
      wellProfile: {
        depth: [0, 300, 600, 900, 1200, 1450],
        temperature: [3, 7, 11, 15, 19, 23],
        pressure: [9, 11, 13, 15, 17, 19],
      },
      injectionPlan: { heatRate: 120, pressureDrop: 3.0, duration: 960 },
      geomechanics: {
        youngsModulus: 9.2,
        poissonRatio: 0.26,
        cohesion: 2.8,
        frictionAngle: 34,
        tensileStrength: 0.9,
      },
    },
    createdBy: '王工程师',
    createdAt: new Date('2024-01-15T11:00:00'),
    updatedAt: new Date('2024-01-15T13:00:00'),
  },
  {
    id: 't5',
    wellId: 'w2',
    wellName: 'SHW-02',
    name: 'SHW-02 优化方案模拟',
    status: 'pending_validation',
    progress: 5,
    parameters: {
      wellProfile: {
        depth: [0, 250, 500, 750, 1000, 1250, 1350],
        temperature: [5, 9, 13, 17, 21, 25, 27],
        pressure: [11, 13, 15, 17, 19, 21, 23],
      },
      injectionPlan: { heatRate: 180, pressureDrop: 3.8, duration: 840 },
      geomechanics: {
        youngsModulus: 7.8,
        poissonRatio: 0.3,
        cohesion: 2.2,
        frictionAngle: 30,
        tensileStrength: 0.7,
      },
    },
    createdBy: '李工程师',
    createdAt: new Date('2024-01-15T15:00:00'),
    updatedAt: new Date('2024-01-15T15:00:00'),
  },
];

export const mockWarnings: Warning[] = [
  {
    id: 'warn1',
    taskId: 't1',
    taskName: 'SHW-01 注热降压联合模拟',
    level: 'level2',
    type: 'stress',
    message: '有效应力接近破坏准则，当前值已达阈值的85%',
    thresholdData: { currentValue: 21.3, thresholdValue: 25.0, ratio: 0.85 },
    status: 'pending',
    createdAt: new Date('2024-01-15T14:20:00'),
  },
  {
    id: 'warn2',
    taskId: 't1',
    taskName: 'SHW-01 注热降压联合模拟',
    level: 'level1',
    type: 'pressure',
    message: '孔隙压力上升速率超过警戒值',
    thresholdData: { currentValue: 17.2, thresholdValue: 18.0, ratio: 0.96 },
    status: 'pending',
    createdAt: new Date('2024-01-15T14:25:00'),
  },
  {
    id: 'warn3',
    taskId: 't2',
    taskName: 'SHW-02 纯降压开采模拟',
    level: 'level3',
    type: 'stability',
    message: '地层稳定性指数偏低，建议调整参数',
    thresholdData: { currentValue: 0.72, thresholdValue: 0.7, ratio: 1.03 },
    status: 'reviewed',
    reviewedBy: '陈地质师',
    createdAt: new Date('2024-01-15T10:00:00'),
  },
];

export const mockApprovals: Approval[] = [
  {
    id: 'app1',
    taskId: 't3',
    taskName: 'SHW-01 高温注热模拟',
    step: 'geologist_verify',
    status: 'approved',
    approverId: 'geo1',
    approverName: '陈地质师',
    comments: '模型参数合理，地质条件验证通过',
    createdAt: new Date('2024-01-12T09:00:00'),
    approvedAt: new Date('2024-01-12T10:30:00'),
  },
  {
    id: 'app2',
    taskId: 't3',
    taskName: 'SHW-01 高温注热模拟',
    step: 'engineer_confirm',
    status: 'approved',
    approverId: 'eng1',
    approverName: '刘首席工程师',
    comments: '开采方案可行，注意监测应力变化',
    createdAt: new Date('2024-01-12T11:00:00'),
    approvedAt: new Date('2024-01-12T14:00:00'),
  },
  {
    id: 'app3',
    taskId: 't2',
    taskName: 'SHW-02 纯降压开采模拟',
    step: 'geologist_verify',
    status: 'pending',
    createdAt: new Date('2024-01-15T12:00:00'),
  },
];

export const mockReports: Report[] = [
  {
    id: 'r1',
    taskId: 't3',
    taskName: 'SHW-01 高温注热模拟',
    fileUrl: '/reports/t3.pdf',
    summary: {
      totalGas: 185000,
      stabilityScore: 0.65,
      warningsCount: 2,
      simulationDuration: 48,
    },
    generatedAt: new Date('2024-01-12T18:30:00'),
  },
];

export const mockRecommendations: Recommendation[] = [
  {
    id: 'rec1',
    wellId: 'w1',
    wellName: 'SHW-01',
    heatRate: 165,
    pressureDrop: 3.2,
    expectedGas: 168000,
    stabilityScore: 0.78,
    matchScore: 0.92,
    similarCases: ['t3', 't6', 't9'],
  },
  {
    id: 'rec2',
    wellId: 'w1',
    wellName: 'SHW-01',
    heatRate: 140,
    pressureDrop: 3.8,
    expectedGas: 152000,
    stabilityScore: 0.85,
    matchScore: 0.88,
    similarCases: ['t3', 't7'],
  },
  {
    id: 'rec3',
    wellId: 'w2',
    wellName: 'SHW-02',
    heatRate: 175,
    pressureDrop: 3.5,
    expectedGas: 142000,
    stabilityScore: 0.72,
    matchScore: 0.85,
    similarCases: ['t2', 't5'],
  },
];

export const generateSimulationLogs = (taskId: string, count: number = 50): SimulationLog[] => {
  const logs: SimulationLog[] = [];
  for (let i = 0; i < count; i++) {
    logs.push({
      id: `log-${taskId}-${i}`,
      taskId,
      timeStep: i,
      saturationData: Array.from({ length: 10 }, () => Math.random() * 0.8 + 0.1),
      stressData: Array.from({ length: 10 }, () => Math.random() * 15 + 10),
      pressureData: Array.from({ length: 10 }, () => Math.random() * 8 + 12),
      timestamp: new Date(Date.now() - (count - i) * 60000),
    });
  }
  return logs;
};

export const mockAdjustmentLogs: AdjustmentLog[] = [
  {
    id: 'adj1',
    taskId: 't1',
    warningId: 'warn1',
    oldParams: { heatRate: 180, pressureDrop: 4.0 },
    newParams: { heatRate: 150, pressureDrop: 3.5 },
    adjustedBy: '张工程师',
    reason: '应力接近阈值，降低注热速率和降压幅度',
    createdAt: new Date('2024-01-15T13:00:00'),
  },
];

export const mockPerformanceMetrics: PerformanceMetrics = {
  completionRate: 0.87,
  predictionAccuracy: 0.82,
  avgWarningResponseTime: 12.5,
  totalTasks: 47,
  completedTasks: 41,
  warningsCount: 23,
};

export const statusLabels: Record<string, string> = {
  pending_validation: '待校验',
  mesh_generation: '网格生成',
  initialization: '初始化',
  decomposition: '分解计算',
  mechanics_evaluation: '力学评估',
  completed: '已完成',
  error: '异常',
};

export const statusColors: Record<string, string> = {
  pending_validation: 'bg-accent-yellow/20 text-accent-yellow',
  mesh_generation: 'bg-tech-500/20 text-tech-400',
  initialization: 'bg-tech-500/20 text-tech-400',
  decomposition: 'bg-accent-green/20 text-accent-green',
  mechanics_evaluation: 'bg-accent-orange/20 text-accent-orange',
  completed: 'bg-accent-green/20 text-accent-green',
  error: 'bg-accent-red/20 text-accent-red',
};

export const warningLevelLabels: Record<string, string> = {
  level1: '一级预警',
  level2: '二级预警',
  level3: '三级预警',
};

export const warningLevelColors: Record<string, string> = {
  level1: 'bg-accent-red/20 text-accent-red border-accent-red/50',
  level2: 'bg-accent-orange/20 text-accent-orange border-accent-orange/50',
  level3: 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/50',
};
