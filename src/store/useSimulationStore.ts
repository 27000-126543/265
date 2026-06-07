import { create } from 'zustand';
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
  SimulationStatus,
  ApprovalStep,
  User,
  PushRecord,
} from '../types';
import { db } from '../database/indexedDB';
import { HydrateSimulationEngine } from '../engine/simulationEngine';
import { generateRecommendations, calculateDailyPerformance } from '../utils/recommendationEngine';
import { generateSimulationReport } from '../utils/reportGenerator';

interface SimulationState {
  initialized: boolean;
  currentUser: User;
  tasks: SimulationTask[];
  currentTask: SimulationTask | null;
  warnings: Warning[];
  approvals: Approval[];
  reports: Report[];
  wells: Well[];
  recommendations: Recommendation[];
  adjustmentLogs: AdjustmentLog[];
  performanceMetrics: PerformanceMetrics;
  simulationLogs: Record<string, SimulationLog[]>;
  pushRecords: PushRecord[];
  runningSimulations: Set<string>;

  init: () => Promise<void>;
  setCurrentTask: (task: SimulationTask | null) => void;
  createTask: (params: Partial<SimulationTask>) => Promise<SimulationTask>;
  updateTaskStatus: (id: string, status: SimulationStatus, progress?: number) => Promise<void>;
  startSimulation: (taskId: string) => Promise<void>;
  pauseSimulation: (taskId: string) => void;
  stopSimulation: (taskId: string) => void;
  addWarning: (warning: Omit<Warning, 'id' | 'createdAt'>) => Promise<void>;
  updateWarningStatus: (id: string, status: 'pending' | 'reviewed' | 'resolved', reviewedBy?: string) => Promise<void>;
  submitApproval: (taskId: string, step: ApprovalStep) => Promise<void>;
  processApproval: (id: string, action: 'approve' | 'reject', comments: string, approverName: string) => Promise<void>;
  adjustParameters: (taskId: string, warningId: string | undefined, newParams: Partial<SimulationTask['parameters']['injectionPlan']>, adjustedBy: string, reason: string) => Promise<void>;
  getTaskById: (id: string) => SimulationTask | undefined;
  addSimulationLog: (taskId: string, log: SimulationLog) => Promise<void>;
  loadSimulationLogs: (taskId: string) => Promise<void>;
  getPendingWarningsCount: () => number;
  getPendingApprovalsCount: () => number;
  generateRecommendations: (wellId: string) => Promise<Recommendation[]>;
  generateReport: (taskId: string) => Promise<string>;
  calculateDailyMetrics: () => Promise<void>;
  addPushRecord: (record: Omit<PushRecord, 'id' | 'createdAt'>) => Promise<void>;
  markInstability: (wellId: string) => Promise<void>;
}

const defaultUser: User = {
  id: 'u1',
  name: '张工程师',
  role: 'engineer',
  department: '海洋工程技术部',
  email: 'zhang@example.com',
};

export const useSimulationStore = create<SimulationState>((set, get) => ({
  initialized: false,
  currentUser: defaultUser,
  tasks: [],
  currentTask: null,
  warnings: [],
  approvals: [],
  reports: [],
  wells: [],
  recommendations: [],
  adjustmentLogs: [],
  performanceMetrics: {
    avgCompletionRate: 0.85,
    avgPredictionAccuracy: 0.82,
    avgWarningResponseTime: 15.6,
    totalTasksCompleted: 328,
    totalGasProduction: 48500000,
  },
  simulationLogs: {},
  pushRecords: [],
  runningSimulations: new Set(),

  init: async () => {
    if (get().initialized) return;
    
    await db.init();
    
    const [tasks, warnings, approvals, reports, wells, recommendations, adjustmentLogs, pushRecords] = await Promise.all([
      db.getAllTasks(),
      db.getAllWarnings(),
      db.getAllApprovals(),
      db.getAllReports(),
      db.getAllWells(),
      db.getAllRecommendations(),
      db.getAllAdjustmentLogs(),
      db.getAllPushRecords(),
    ]);

    if (wells.length === 0) {
      const defaultWells: Well[] = [
        {
          id: 'w1',
          name: 'SHW-01',
          location: '南海神狐海域',
          depth: 1200,
          hydrateSaturation: 0.72,
          porosity: 0.38,
          permeability: 120,
          createdAt: new Date(Date.now() - 86400000 * 365),
          instabilityCount: 0,
        },
        {
          id: 'w2',
          name: 'SHW-02',
          location: '南海荔湾海域',
          depth: 1450,
          hydrateSaturation: 0.65,
          porosity: 0.35,
          permeability: 95,
          createdAt: new Date(Date.now() - 86400000 * 200),
          instabilityCount: 1,
        },
        {
          id: 'w3',
          name: 'SHW-03',
          location: '南海东部海域',
          depth: 980,
          hydrateSaturation: 0.80,
          porosity: 0.42,
          permeability: 150,
          createdAt: new Date(Date.now() - 86400000 * 90),
          instabilityCount: 0,
        },
      ];
      for (const well of defaultWells) {
        await db.saveWell(well);
      }
      set({ wells: defaultWells });
    } else {
      set({ wells });
    }

    if (tasks.length === 0) {
      await createSeedData();
      const seedTasks = await db.getAllTasks();
      set({ tasks: seedTasks });
    } else {
      set({ tasks });
    }

    set({
      warnings,
      approvals,
      reports,
      recommendations,
      adjustmentLogs,
      pushRecords,
      initialized: true,
    });
  },

  setCurrentTask: (task) => set({ currentTask: task }),

  createTask: async (params) => {
    const newTask: SimulationTask = {
      id: `t${Date.now()}`,
      wellId: params.wellId || 'w1',
      wellName: params.wellName || 'SHW-01',
      name: params.name || '新模拟任务',
      status: 'pending_validation',
      progress: 5,
      parameters: params.parameters || {
        wellProfile: { depth: [], temperature: [], pressure: [] },
        injectionPlan: { heatRate: 150, pressureDrop: 3.5, duration: 720 },
        geomechanics: {
          youngsModulus: 8.5,
          poissonRatio: 0.28,
          cohesion: 2.5,
          frictionAngle: 32,
          tensileStrength: 0.8,
        },
      },
      createdBy: params.createdBy || get().currentUser.name,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.saveTask(newTask);
    set((state) => ({ tasks: [newTask, ...state.tasks] }));
    return newTask;
  },

  updateTaskStatus: async (id, status, progress) => {
    const task = get().getTaskById(id);
    if (!task) return;

    const updated = {
      ...task,
      status,
      progress: progress ?? task.progress,
      updatedAt: new Date(),
    };

    await db.saveTask(updated);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
      currentTask: state.currentTask?.id === id ? updated : state.currentTask,
    }));
  },

  startSimulation: async (taskId) => {
    const task = get().getTaskById(taskId);
    if (!task) return;

    if (get().runningSimulations.has(taskId)) return;
    
    get().runningSimulations.add(taskId);
    set({ runningSimulations: new Set(get().runningSimulations) });

    await get().updateTaskStatus(taskId, 'initialization', 10);

    const engine = new HydrateSimulationEngine(task.parameters);
    
    const steps = task.parameters.injectionPlan.duration;
    const statuses: Array<{ status: SimulationStatus; atStep: number; progress: number }> = [
      { status: 'mesh_generation', atStep: Math.floor(steps * 0.1), progress: 15 },
      { status: 'initialization', atStep: Math.floor(steps * 0.2), progress: 25 },
      { status: 'decomposition', atStep: Math.floor(steps * 0.3), progress: 40 },
      { status: 'mechanics_evaluation', atStep: Math.floor(steps * 0.7), progress: 80 },
    ];
    let statusIdx = 0;

    let stepCount = 0;
    let totalGas = 0;
    const logs: SimulationLog[] = [];

    const runStep = async () => {
      if (!get().runningSimulations.has(taskId)) {
        return;
      }

      const result = engine.step();
      stepCount++;
      totalGas += result.gasProduction;

      const log: SimulationLog = {
        taskId,
        timeStep: stepCount,
        saturationData: result.saturation,
        temperatureData: result.temperature,
        pressureData: result.pressure,
        stressData: result.stress,
        stabilityIndex: result.stabilityIndex,
        gasProduction: result.gasProduction,
        timestamp: new Date(),
      };
      logs.push(log);
      await get().addSimulationLog(taskId, log);

      if (result.warnings.length > 0) {
        for (const w of result.warnings) {
          await get().addWarning({
            taskId,
            taskName: task.name,
            wellId: task.wellId,
            wellName: task.wellName,
            level: w.level,
            type: w.type,
            message: w.message,
            thresholdData: w.thresholdData,
            status: 'pending',
          });
        }
      }

      if (result.shouldPause) {
        await get().updateTaskStatus(taskId, 'paused', 60);
        await get().markInstability(task.wellId);
        await get().addPushRecord({
          taskId,
          type: 'instability_pause',
          title: '模拟自动暂停',
          content: `任务「${task.name}」因储层失稳风险已自动暂停，稳定性指数：${(result.stabilityIndex * 100).toFixed(1)}%`,
          targetRole: 'engineer',
        });
        get().runningSimulations.delete(taskId);
        set({ runningSimulations: new Set(get().runningSimulations) });
        return;
      }

      if (statusIdx < statuses.length && stepCount >= statuses[statusIdx].atStep) {
        await get().updateTaskStatus(taskId, statuses[statusIdx].status, statuses[statusIdx].progress);
        statusIdx++;
      } else {
        const progress = Math.min(95, Math.floor((stepCount / steps) * 100));
        const currentTask = get().getTaskById(taskId);
        if (currentTask && currentTask.progress !== progress) {
          await get().updateTaskStatus(taskId, currentTask.status, progress);
        }
      }

      if (stepCount < steps && get().runningSimulations.has(taskId)) {
        setTimeout(runStep, 50);
      } else if (stepCount >= steps) {
        const finalResults = engine.getFinalResults();
        const updatedTask: SimulationTask = {
          ...task,
          status: 'completed',
          progress: 100,
          results: {
            ...finalResults,
            totalGasProduction: totalGas,
          },
          updatedAt: new Date(),
        };
        await db.saveTask(updatedTask);
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === taskId ? updatedTask : t)),
          currentTask: state.currentTask?.id === taskId ? updatedTask : state.currentTask,
        }));

        await get().addPushRecord({
          taskId,
          type: 'completion',
          title: '模拟完成',
          content: `任务「${task.name}」模拟计算已完成`,
          targetRole: 'engineer',
        });

        get().runningSimulations.delete(taskId);
        set({ runningSimulations: new Set(get().runningSimulations) });
      }
    };

    setTimeout(runStep, 100);
  },

  pauseSimulation: (taskId) => {
    get().runningSimulations.delete(taskId);
    set({ runningSimulations: new Set(get().runningSimulations) });
    get().updateTaskStatus(taskId, 'paused');
  },

  stopSimulation: (taskId) => {
    get().runningSimulations.delete(taskId);
    set({ runningSimulations: new Set(get().runningSimulations) });
    get().updateTaskStatus(taskId, 'error');
  },

  addWarning: async (warning) => {
    const newWarning: Warning = {
      ...warning,
      id: `warn${Date.now()}`,
      createdAt: new Date(),
    };
    await db.saveWarning(newWarning);
    set((state) => ({ warnings: [newWarning, ...state.warnings] }));
  },

  updateWarningStatus: async (id, status, reviewedBy) => {
    const warning = get().warnings.find((w) => w.id === id);
    if (!warning) return;

    const updated = { ...warning, status, reviewedBy };
    await db.saveWarning(updated);
    set((state) => ({
      warnings: state.warnings.map((w) => (w.id === id ? updated : w)),
    }));
  },

  submitApproval: async (taskId, step) => {
    const task = get().getTaskById(taskId);
    if (!task) return;

    const newApproval: Approval = {
      id: `app${Date.now()}`,
      taskId,
      taskName: task.name,
      step,
      status: 'pending',
      createdAt: new Date(),
      submittedBy: get().currentUser.name,
    };

    await db.saveApproval(newApproval);
    set((state) => ({ approvals: [newApproval, ...state.approvals] }));

    const role = step === 'first_level' ? 'team_leader' : 'department_head';
    await get().addPushRecord({
      taskId,
      type: 'approval',
      title: '新审批待处理',
      content: `任务「${task.name}」提交了${step === 'first_level' ? '一级' : '二级'}审批`,
      targetRole: role,
    });
  },

  processApproval: async (id, action, comments, approverName) => {
    const approval = get().approvals.find((a) => a.id === id);
    if (!approval) return;

    const updated: Approval = {
      ...approval,
      status: action === 'approve' ? 'approved' : 'rejected',
      comments,
      approverName,
      approvedAt: new Date(),
    };

    await db.saveApproval(updated);
    set((state) => ({
      approvals: state.approvals.map((a) => (a.id === id ? updated : a)),
    }));

    if (action === 'approve') {
      await get().addPushRecord({
        taskId: approval.taskId,
        type: 'approval_result',
        title: '审批通过',
        content: `任务「${approval.taskName}」${approval.step === 'first_level' ? '一级' : '二级'}审批已通过`,
        targetRole: 'engineer',
      });

      if (approval.step === 'second_level') {
        await get().updateTaskStatus(approval.taskId, 'decomposition', 40);
        setTimeout(() => get().startSimulation(approval.taskId), 500);
      }
    }
  },

  adjustParameters: async (taskId, warningId, newParams, adjustedBy, reason) => {
    const task = get().getTaskById(taskId);
    if (!task) return;

    const oldParams = { ...task.parameters.injectionPlan };

    const adjustmentLog: AdjustmentLog = {
      id: `adj${Date.now()}`,
      taskId,
      warningId,
      oldParams,
      newParams,
      adjustedBy,
      reason,
      createdAt: new Date(),
    };

    await db.saveAdjustmentLog(adjustmentLog);

    const updatedTask: SimulationTask = {
      ...task,
      parameters: {
        ...task.parameters,
        injectionPlan: { ...task.parameters.injectionPlan, ...newParams },
      },
      updatedAt: new Date(),
    };

    await db.saveTask(updatedTask);
    set((state) => ({
      adjustmentLogs: [adjustmentLog, ...state.adjustmentLogs],
      tasks: state.tasks.map((t) => (t.id === taskId ? updatedTask : t)),
      currentTask: state.currentTask?.id === taskId ? updatedTask : state.currentTask,
    }));

    if (get().runningSimulations.has(taskId)) {
      get().runningSimulations.delete(taskId);
      set({ runningSimulations: new Set(get().runningSimulations) });
    }

    await get().updateTaskStatus(taskId, 'decomposition', 40);
    setTimeout(() => get().startSimulation(taskId), 1000);
  },

  getTaskById: (id) => {
    return get().tasks.find((t) => t.id === id);
  },

  addSimulationLog: async (taskId, log) => {
    await db.saveSimulationLog(log);
    set((state) => ({
      simulationLogs: {
        ...state.simulationLogs,
        [taskId]: [...(state.simulationLogs[taskId] || []), log],
      },
    }));
  },

  loadSimulationLogs: async (taskId) => {
    const logs = await db.getSimulationLogs(taskId);
    set((state) => ({
      simulationLogs: { ...state.simulationLogs, [taskId]: logs },
    }));
  },

  getPendingWarningsCount: () => {
    return get().warnings.filter((w) => w.status === 'pending').length;
  },

  getPendingApprovalsCount: () => {
    return get().approvals.filter((a) => a.status === 'pending').length;
  },

  generateRecommendations: async (wellId) => {
    const well = get().wells.find((w) => w.id === wellId);
    if (!well) return [];

    const recs = generateRecommendations(well, get().tasks);
    for (const rec of recs) {
      await db.saveRecommendation(rec);
    }
    set((state) => ({ recommendations: [...recs, ...state.recommendations] }));
    return recs;
  },

  generateReport: async (taskId) => {
    const task = get().getTaskById(taskId);
    if (!task) throw new Error('任务不存在');

    const logs = get().simulationLogs[taskId] || (await db.getSimulationLogs(taskId));
    const warnings = get().warnings.filter((w) => w.taskId === taskId);

    const fileName = await generateSimulationReport({ task, logs, warnings });

    const report: Report = {
      id: `r${Date.now()}`,
      taskId,
      taskName: task.name,
      fileName,
      generatedBy: get().currentUser.name,
      createdAt: new Date(),
    };

    await db.saveReport(report);
    set((state) => ({ reports: [report, ...state.reports] }));

    return fileName;
  },

  calculateDailyMetrics: async () => {
    const today = new Date();
    const metrics = calculateDailyPerformance(get().tasks, get().warnings, today);
    const completedTasks = get().tasks.filter((t) => t.status === 'completed').length;
    const totalGas = get().tasks.reduce((sum, t) => sum + (t.results?.totalGasProduction || 0), 0);

    const perfMetrics = {
      date: today.toISOString().split('T')[0],
      avgCompletionRate: metrics.completionRate,
      avgPredictionAccuracy: metrics.predictionAccuracy,
      avgWarningResponseTime: metrics.avgWarningResponseTime,
      totalTasksCompleted: completedTasks,
      totalGasProduction: totalGas,
    };

    await db.saveDailyPerformance(perfMetrics);

    set({
      performanceMetrics: perfMetrics,
    });
  },

  addPushRecord: async (record) => {
    const newRecord: PushRecord = {
      ...record,
      id: `push${Date.now()}`,
      createdAt: new Date(),
    };
    await db.savePushRecord(newRecord);
    set((state) => ({ pushRecords: [newRecord, ...state.pushRecords] }));
  },

  markInstability: async (wellId) => {
    const updated = await db.incrementWellInstability(wellId);
    if (updated) {
      set((state) => ({
        wells: state.wells.map((w) => (w.id === wellId ? updated : w)),
      }));
    }
  },
}));

async function createSeedData() {
  const wells = await db.getAllWells();
  const well1 = wells[0];

  const completedTask: SimulationTask = {
    id: 't-seed-1',
    wellId: well1.id,
    wellName: well1.name,
    name: '基准方案模拟-SHW01-2024',
    status: 'completed',
    progress: 100,
    parameters: {
      wellProfile: well1.wellProfile || { depth: [], temperature: [], pressure: [] },
      injectionPlan: { heatRate: 160, pressureDrop: 3.5, duration: 720 },
      geomechanics: {
        youngsModulus: 8.5,
        poissonRatio: 0.28,
        cohesion: 2.5,
        frictionAngle: 32,
        tensileStrength: 0.8,
      },
    },
    createdBy: '李工程师',
    createdAt: new Date(Date.now() - 86400000 * 7),
    updatedAt: new Date(Date.now() - 86400000 * 7),
    results: {
      finalSaturation: 0.28,
      maxStress: 18.5,
      maxPressure: 15.2,
      totalGasProduction: 168500,
      stabilityIndex: 0.76,
    },
  };

  const runningTask: SimulationTask = {
    id: 't-seed-2',
    wellId: well1.id,
    wellName: well1.name,
    name: '高温注热方案验证',
    status: 'decomposition',
    progress: 45,
    parameters: {
      wellProfile: well1.wellProfile || { depth: [], temperature: [], pressure: [] },
      injectionPlan: { heatRate: 190, pressureDrop: 3.8, duration: 720 },
      geomechanics: {
        youngsModulus: 8.5,
        poissonRatio: 0.28,
        cohesion: 2.5,
        frictionAngle: 32,
        tensileStrength: 0.8,
      },
    },
    createdBy: '张工程师',
    createdAt: new Date(Date.now() - 3600000),
    updatedAt: new Date(Date.now() - 1800000),
  };

  const pendingTask: SimulationTask = {
    id: 't-seed-3',
    wellId: 'w2',
    wellName: 'SHW-02',
    name: '荔湾井位参数优化',
    status: 'pending_validation',
    progress: 10,
    parameters: {
      wellProfile: { depth: [], temperature: [], pressure: [] },
      injectionPlan: { heatRate: 140, pressureDrop: 3.2, duration: 720 },
      geomechanics: {
        youngsModulus: 9.0,
        poissonRatio: 0.26,
        cohesion: 2.8,
        frictionAngle: 34,
        tensileStrength: 0.9,
      },
    },
    createdBy: '王工程师',
    createdAt: new Date(Date.now() - 7200000),
    updatedAt: new Date(Date.now() - 7200000),
  };

  await db.saveTask(completedTask);
  await db.saveTask(runningTask);
  await db.saveTask(pendingTask);

  const warn1: Warning = {
    id: 'warn-seed-1',
    taskId: 't-seed-2',
    taskName: '高温注热方案验证',
    wellId: well1.id,
    wellName: well1.name,
    level: 'level2',
    type: 'stress',
    message: '储层有效应力接近安全阈值',
    thresholdData: {
      thresholdType: 'stress',
      currentValue: 16.8,
      thresholdValue: 18,
    },
    status: 'pending',
    createdAt: new Date(Date.now() - 1800000),
  };
  await db.saveWarning(warn1);

  const approval1: Approval = {
    id: 'app-seed-1',
    taskId: 't-seed-3',
    taskName: '荔湾井位参数优化',
    step: 'first_level',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600000),
    submittedBy: '王工程师',
  };
  await db.saveApproval(approval1);
}
