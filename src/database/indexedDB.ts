import type {
  SimulationTask,
  Warning,
  AdjustmentLog,
  Approval,
  Report,
  SimulationLog,
  Well,
  Recommendation,
  PerformanceMetrics,
  PushRecord,
} from '../types';

const DB_NAME = 'GHydrateDB';
const DB_VERSION = 1;

const STORES = {
  tasks: 'tasks',
  warnings: 'warnings',
  adjustmentLogs: 'adjustmentLogs',
  approvals: 'approvals',
  reports: 'reports',
  simulationLogs: 'simulationLogs',
  wells: 'wells',
  recommendations: 'recommendations',
  performanceMetrics: 'performanceMetrics',
  pushRecords: 'pushRecords',
  systemConfig: 'systemConfig',
};

export class Database {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  async init(): Promise<void> {
    if (this.initPromise) return this.initPromise;
    
    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains(STORES.tasks)) {
          const taskStore = db.createObjectStore(STORES.tasks, { keyPath: 'id' });
          taskStore.createIndex('wellId', 'wellId', { unique: false });
          taskStore.createIndex('status', 'status', { unique: false });
          taskStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.warnings)) {
          const warnStore = db.createObjectStore(STORES.warnings, { keyPath: 'id' });
          warnStore.createIndex('taskId', 'taskId', { unique: false });
          warnStore.createIndex('status', 'status', { unique: false });
          warnStore.createIndex('level', 'level', { unique: false });
          warnStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.adjustmentLogs)) {
          const adjStore = db.createObjectStore(STORES.adjustmentLogs, { keyPath: 'id' });
          adjStore.createIndex('taskId', 'taskId', { unique: false });
          adjStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.approvals)) {
          const appStore = db.createObjectStore(STORES.approvals, { keyPath: 'id' });
          appStore.createIndex('taskId', 'taskId', { unique: false });
          appStore.createIndex('status', 'status', { unique: false });
          appStore.createIndex('step', 'step', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.reports)) {
          const repStore = db.createObjectStore(STORES.reports, { keyPath: 'id' });
          repStore.createIndex('taskId', 'taskId', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.simulationLogs)) {
          const logStore = db.createObjectStore(STORES.simulationLogs, { keyPath: 'id' });
          logStore.createIndex('taskId_timeStep', ['taskId', 'timeStep'], { unique: true });
          logStore.createIndex('taskId', 'taskId', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.wells)) {
          db.createObjectStore(STORES.wells, { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains(STORES.recommendations)) {
          const recStore = db.createObjectStore(STORES.recommendations, { keyPath: 'id' });
          recStore.createIndex('wellId', 'wellId', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.performanceMetrics)) {
          const perfStore = db.createObjectStore(STORES.performanceMetrics, { keyPath: 'date' });
        }

        if (!db.objectStoreNames.contains(STORES.pushRecords)) {
          const pushStore = db.createObjectStore(STORES.pushRecords, { keyPath: 'id' });
          pushStore.createIndex('taskId', 'taskId', { unique: false });
          pushStore.createIndex('targetRole', 'targetRole', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.systemConfig)) {
          db.createObjectStore(STORES.systemConfig, { keyPath: 'key' });
        }
      };
    });

    return this.initPromise;
  }

  private async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');
    return this.db.transaction(storeName, mode).objectStore(storeName);
  }

  private promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private async getAllFromStore<T>(storeName: string): Promise<T[]> {
    const store = await this.getStore(storeName);
    return this.promisifyRequest<T[]>(store.getAll());
  }

  private async putToStore<T>(storeName: string, data: T): Promise<void> {
    const store = await this.getStore(storeName, 'readwrite');
    await this.promisifyRequest(store.put(data));
  }

  private async bulkPutToStore<T>(storeName: string, data: T[]): Promise<void> {
    const store = await this.getStore(storeName, 'readwrite');
    for (const item of data) {
      await this.promisifyRequest(store.put(item));
    }
  }

  private async getFromStore<T>(storeName: string, key: string): Promise<T | undefined> {
    const store = await this.getStore(storeName);
    const result = await this.promisifyRequest<T | undefined>(store.get(key));
    return result;
  }

  async getAllTasks(): Promise<SimulationTask[]> {
    const tasks = await this.getAllFromStore<SimulationTask>(STORES.tasks);
    return tasks.map(t => ({
      ...t,
      createdAt: new Date(t.createdAt),
      updatedAt: new Date(t.updatedAt),
    })).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getTaskById(id: string): Promise<SimulationTask | undefined> {
    const task = await this.getFromStore<SimulationTask>(STORES.tasks, id);
    if (task) {
      return {
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
      };
    }
    return undefined;
  }

  async saveTask(task: SimulationTask): Promise<void> {
    await this.putToStore(STORES.tasks, task);
  }

  async getTasksByWellId(wellId: string): Promise<SimulationTask[]> {
    const tasks = await this.getAllTasks();
    return tasks.filter(t => t.wellId === wellId);
  }

  async getCompletedTasksByWellId(wellId: string): Promise<SimulationTask[]> {
    const tasks = await this.getTasksByWellId(wellId);
    return tasks.filter(t => t.status === 'completed');
  }

  async getAllWarnings(): Promise<Warning[]> {
    const warnings = await this.getAllFromStore<Warning>(STORES.warnings);
    return warnings.map(w => ({
      ...w,
      createdAt: new Date(w.createdAt),
    })).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getWarningsByTaskId(taskId: string): Promise<Warning[]> {
    const warnings = await this.getAllWarnings();
    return warnings.filter(w => w.taskId === taskId);
  }

  async saveWarning(warning: Warning): Promise<void> {
    await this.putToStore(STORES.warnings, warning);
  }

  async getSimulationLogs(taskId: string): Promise<SimulationLog[]> {
    const store = await this.getStore(STORES.simulationLogs);
    const index = store.index('taskId');
    const logs = await this.promisifyRequest<SimulationLog[]>(index.getAll(taskId));
    return logs.map(l => ({
      ...l,
      timestamp: new Date(l.timestamp),
    })).sort((a, b) => a.timeStep - b.timeStep);
  }

  async saveSimulationLog(log: SimulationLog): Promise<void> {
    await this.putToStore(STORES.simulationLogs, log);
  }

  async saveSimulationLogs(logs: SimulationLog[]): Promise<void> {
    await this.bulkPutToStore(STORES.simulationLogs, logs);
  }

  async getAllAdjustmentLogs(): Promise<AdjustmentLog[]> {
    const logs = await this.getAllFromStore<AdjustmentLog>(STORES.adjustmentLogs);
    return logs
      .map(l => ({ ...l, createdAt: new Date(l.createdAt) }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getAdjustmentLogs(taskId: string): Promise<AdjustmentLog[]> {
    const logs = await this.getAllAdjustmentLogs();
    return logs.filter(l => l.taskId === taskId);
  }

  async saveAdjustmentLog(log: AdjustmentLog): Promise<void> {
    await this.putToStore(STORES.adjustmentLogs, log);
  }

  async getAllApprovals(): Promise<Approval[]> {
    const approvals = await this.getAllFromStore<Approval>(STORES.approvals);
    return approvals.map(a => ({
      ...a,
      createdAt: new Date(a.createdAt),
      approvedAt: a.approvedAt ? new Date(a.approvedAt) : undefined,
    })).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getApprovalsByTaskId(taskId: string): Promise<Approval[]> {
    const approvals = await this.getAllApprovals();
    return approvals.filter(a => a.taskId === taskId);
  }

  async saveApproval(approval: Approval): Promise<void> {
    await this.putToStore(STORES.approvals, approval);
  }

  async getAllWells(): Promise<Well[]> {
    return this.getAllFromStore<Well>(STORES.wells);
  }

  async saveWell(well: Well): Promise<void> {
    await this.putToStore(STORES.wells, well);
  }

  async saveWells(wells: Well[]): Promise<void> {
    await this.bulkPutToStore(STORES.wells, wells);
  }

  async incrementWellInstability(wellId: string): Promise<Well | undefined> {
    const well = await this.getFromStore<Well>(STORES.wells, wellId);
    if (!well) return undefined;
    
    const newCount = well.instabilityCount + 1;
    const updatedWell: Well = {
      ...well,
      instabilityCount: newCount,
      isSuspended: newCount >= 3,
    };
    await this.saveWell(updatedWell);
    return updatedWell;
  }

  async getAllReports(): Promise<Report[]> {
    const reports = await this.getAllFromStore<Report>(STORES.reports);
    return reports.map(r => ({ ...r, createdAt: new Date(r.createdAt) }));
  }

  async getAllPushRecords(): Promise<PushRecord[]> {
    const records = await this.getAllFromStore<PushRecord>(STORES.pushRecords);
    return records
      .map(r => ({ ...r, createdAt: new Date(r.createdAt) }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async saveReport(report: Report): Promise<void> {
    await this.putToStore(STORES.reports, report);
  }

  async getAllRecommendations(): Promise<Recommendation[]> {
    return this.getAllFromStore<Recommendation>(STORES.recommendations);
  }

  async saveRecommendation(rec: Recommendation): Promise<void> {
    await this.putToStore(STORES.recommendations, rec);
  }

  async saveRecommendations(recs: Recommendation[]): Promise<void> {
    await this.bulkPutToStore(STORES.recommendations, recs);
  }

  async savePushRecord(record: PushRecord): Promise<void> {
    await this.putToStore(STORES.pushRecords, record);
  }

  async getPushRecordsByTaskId(taskId: string): Promise<PushRecord[]> {
    const records = await this.getAllFromStore<PushRecord>(STORES.pushRecords);
    return records
      .filter(r => r.taskId === taskId)
      .map(r => ({ ...r, createdAt: new Date(r.createdAt) }));
  }

  async saveDailyPerformance(metrics: PerformanceMetrics & { date: string }): Promise<void> {
    await this.putToStore(STORES.performanceMetrics, metrics);
  }

  async getPerformanceByDate(date: string): Promise<(PerformanceMetrics & { date: string }) | undefined> {
    return this.getFromStore(STORES.performanceMetrics, date);
  }

  async getSystemConfig(key: string): Promise<any> {
    const result = await this.getFromStore<{ key: string; value: any }>(STORES.systemConfig, key);
    return result?.value;
  }

  async setSystemConfig(key: string, value: any): Promise<void> {
    await this.putToStore(STORES.systemConfig, { key, value });
  }

  async clearAll(): Promise<void> {
    await this.init();
    if (!this.db) return;
    
    const transaction = this.db.transaction(Object.values(STORES), 'readwrite');
    for (const storeName of Object.values(STORES)) {
      transaction.objectStore(storeName).clear();
    }
    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

export const db = new Database();
