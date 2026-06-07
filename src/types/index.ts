export type SimulationStatus =
  | 'pending_validation'
  | 'mesh_generation'
  | 'initialization'
  | 'decomposition'
  | 'mechanics_evaluation'
  | 'completed'
  | 'error'
  | 'paused';

export type WarningLevel = 'level1' | 'level2' | 'level3';
export type WarningType = 'stress' | 'pressure' | 'stability';
export type ApprovalStep = 'first_level' | 'second_level';

export interface User {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
}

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
  decompositionFront?: number[];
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
  wellId: string;
  wellName: string;
  level: WarningLevel;
  type: WarningType;
  message: string;
  thresholdData: {
    thresholdType?: string;
    currentValue: number;
    thresholdValue: number;
    ratio?: number;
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
  submittedBy?: string;
}

export interface Report {
  id: string;
  taskId: string;
  taskName: string;
  fileName: string;
  generatedBy: string;
  createdAt: Date;
}

export interface SimulationLog {
  id?: string;
  taskId: string;
  timeStep: number;
  saturationData: number[];
  temperatureData: number[];
  stressData: number[];
  pressureData: number[];
  stabilityIndex: number;
  gasProduction: number;
  timestamp: Date;
}

export interface Well {
  id: string;
  name: string;
  location: string;
  depth: number;
  hydrateSaturation: number;
  porosity: number;
  permeability: number;
  wellProfile?: WellProfile;
  isSuspended?: boolean;
  instabilityCount: number;
  createdAt: Date;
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
  avgCompletionRate: number;
  avgPredictionAccuracy: number;
  avgWarningResponseTime: number;
  totalTasksCompleted: number;
  totalGasProduction: number;
}

export interface PushRecord {
  id: string;
  taskId: string;
  taskName?: string;
  targetRole: string;
  targetUserId?: string;
  targetUserName?: string;
  type: 'warning' | 'approval' | 'result' | 'notification' | 'instability_pause' | 'completion' | 'approval_result';
  title?: string;
  content?: string;
  message?: string;
  createdAt: Date;
  read?: boolean;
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
  gasProduction: number;
  cumulativeGas: number;
  decompositionFront: number;
  stabilityIndex: number;
  shouldPause?: boolean;
  warnings: Array<{
    type: WarningType;
    level: WarningLevel;
    currentValue: number;
    thresholdValue: number;
    message: string;
    thresholdData?: any;
  }>;
}
