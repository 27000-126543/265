export type SimulationStatus =
  | 'pending_validation'
  | 'mesh_generation'
  | 'initialization'
  | 'decomposition'
  | 'mechanics_evaluation'
  | 'completed'
  | 'error';

export type WarningLevel = 'level1' | 'level2' | 'level3';
export type WarningType = 'stress' | 'pressure' | 'stability';
export type ApprovalStep = 'geologist_verify' | 'engineer_confirm' | 'field_push';

export interface WellProfile {
  depth: number[];
  temperature: number[];
  pressure: number[];
}

export interface InjectionPlan {
  heatRate: number;
  pressureDrop: number;
  duration: number;
}

export interface GeomechanicsParams {
  youngsModulus: number;
  poissonRatio: number;
  cohesion: number;
  frictionAngle: number;
  tensileStrength: number;
}

export interface SimulationParameters {
  wellProfile: WellProfile;
  injectionPlan: InjectionPlan;
  geomechanics: GeomechanicsParams;
}

export interface SimulationResults {
  finalSaturation: number;
  maxStress: number;
  maxPressure: number;
  totalGasProduction: number;
  stabilityIndex: number;
  decompositionFront: number[];
}

export interface SimulationTask {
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

export interface Warning {
  id: string;
  taskId: string;
  taskName: string;
  level: WarningLevel;
  type: WarningType;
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

export interface AdjustmentLog {
  id: string;
  taskId: string;
  warningId?: string;
  oldParams: Partial<InjectionPlan>;
  newParams: Partial<InjectionPlan>;
  adjustedBy: string;
  reason: string;
  createdAt: Date;
}

export interface Approval {
  id: string;
  taskId: string;
  taskName: string;
  step: ApprovalStep;
  status: 'pending' | 'approved' | 'rejected';
  approverId?: string;
  approverName?: string;
  comments?: string;
  createdAt: Date;
  approvedAt?: Date;
}

export interface Report {
  id: string;
  taskId: string;
  taskName: string;
  fileUrl: string;
  summary: {
    totalGas: number;
    stabilityScore: number;
    warningsCount: number;
    simulationDuration: number;
  };
  generatedAt: Date;
}

export interface SimulationLog {
  id: string;
  taskId: string;
  timeStep: number;
  saturationData: number[];
  stressData: number[];
  pressureData: number[];
  timestamp: Date;
}

export interface Well {
  id: string;
  name: string;
  location: string;
  depth: number;
  isSuspended: boolean;
  instabilityCount: number;
}

export interface Recommendation {
  id: string;
  wellId: string;
  wellName: string;
  heatRate: number;
  pressureDrop: number;
  expectedGas: number;
  stabilityScore: number;
  matchScore: number;
  similarCases: string[];
}

export interface PerformanceMetrics {
  completionRate: number;
  predictionAccuracy: number;
  avgWarningResponseTime: number;
  totalTasks: number;
  completedTasks: number;
  warningsCount: number;
}

export interface PushRecord {
  id: string;
  taskId: string;
  taskName: string;
  targetRole: string;
  targetUserId?: string;
  targetUserName?: string;
  message: string;
  type: 'warning' | 'approval' | 'result' | 'notification';
  createdAt: Date;
  read: boolean;
}

export interface ParsedProfileData {
  wellProfile: WellProfile;
  injectionPlan?: InjectionPlan;
  geomechanics?: GeomechanicsParams;
}

export interface SimulationStepResult {
  timeStep: number;
  saturation: number[];
  stress: number[];
  pressure: number[];
  temperature: number[];
  gasProductionRate: number;
  cumulativeGas: number;
  decompositionFront: number;
  warnings: Array<{
    type: WarningType;
    level: WarningLevel;
    currentValue: number;
    thresholdValue: number;
    message: string;
  }>;
}
