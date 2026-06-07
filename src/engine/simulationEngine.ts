import type {
  SimulationParameters,
  SimulationStepResult,
  WarningType,
  WarningLevel,
  SimulationResults,
} from '../types';

export interface ThresholdConfig {
  stressThreshold: number;
  pressureRateThreshold: number;
  stabilityIndexThreshold: number;
  level1Ratio: number;
  level2Ratio: number;
  level3Ratio: number;
}

const DEFAULT_THRESHOLDS: ThresholdConfig = {
  stressThreshold: 25.0,
  pressureRateThreshold: 0.3,
  stabilityIndexThreshold: 0.7,
  level1Ratio: 0.95,
  level2Ratio: 0.85,
  level3Ratio: 0.75,
};

const GRID_SIZE = 10;

export class HydrateSimulationEngine {
  private params: SimulationParameters;
  private thresholds: ThresholdConfig;
  private grid: { x: number; y: number; z: number }[] = [];
  private currentState: {
    saturation: number[];
    temperature: number[];
    pressure: number[];
    stress: number[];
    cumulativeGas: number;
    timeStep: number;
  };
  private initialSaturation: number[];
  private triggeredWarnings: Set<string> = new Set();

  constructor(params: SimulationParameters, thresholds: Partial<ThresholdConfig> = {}) {
    this.params = params;
    this.thresholds = { ...DEFAULT_THRESHOLDS, ...thresholds };
    this.grid = this.generateAdaptiveGrid();
    this.initialSaturation = this.initializeSaturation();
    this.currentState = {
      saturation: [...this.initialSaturation],
      temperature: [...this.params.wellProfile.temperature],
      pressure: [...this.params.wellProfile.pressure],
      stress: this.initializeStress(),
      cumulativeGas: 0,
      timeStep: 0,
    };
  }

  private generateAdaptiveGrid(): { x: number; y: number; z: number }[] {
    const grid: { x: number; y: number; z: number }[] = [];
    const depth = this.params.wellProfile.depth;
    const maxDepth = depth[depth.length - 1] || 1200;
    
    for (let i = 0; i < GRID_SIZE; i++) {
      const zRatio = i / (GRID_SIZE - 1);
      grid.push({
        x: 0,
        y: 0,
        z: zRatio * maxDepth,
      });
    }
    return grid;
  }

  private initializeSaturation(): number[] {
    return this.grid.map((_, i) => {
      const baseSaturation = 0.75 + Math.random() * 0.15;
      const depthFactor = 1 - (i / GRID_SIZE) * 0.3;
      return Math.max(0.4, Math.min(0.95, baseSaturation * depthFactor));
    });
  }

  private initializeStress(): number[] {
    const { geomechanics, wellProfile } = this.params;
    return this.grid.map((_, i) => {
      const depth = wellProfile.depth[i] || wellProfile.depth[wellProfile.depth.length - 1] * (i / GRID_SIZE);
      const overburdenStress = 0.022 * depth;
      const effectiveStress = overburdenStress * (1 - geomechanics.poissonRatio) / (1 - 2 * geomechanics.poissonRatio);
      return effectiveStress + Math.random() * 2;
    });
  }

  getTotalTimeSteps(): number {
    return Math.ceil(this.params.injectionPlan.duration / 10);
  }

  step(): SimulationStepResult {
    const { injectionPlan, geomechanics } = this.params;
    const dt = 10;
    
    this.currentState.timeStep++;
    const step = this.currentState.timeStep;

    const heatEffect = injectionPlan.heatRate / 200;
    const pressureEffect = injectionPlan.pressureDrop / 5;

    this.currentState.saturation = this.currentState.saturation.map((sat, i) => {
      const decompositionRate = 0.008 * (heatEffect + 0.6 * pressureEffect) * (1 + i / GRID_SIZE * 0.5);
      const newSat = sat - decompositionRate * (1 + Math.random() * 0.2 - 0.1);
      return Math.max(0.02, newSat);
    });

    this.currentState.temperature = this.currentState.temperature.map((temp, i) => {
      const heating = injectionPlan.heatRate * 0.0008 * Math.exp(-i / (GRID_SIZE / 2));
      const conductionLoss = 0.002 * (temp - this.params.wellProfile.temperature[i] || temp);
      return temp + heating - conductionLoss;
    });

    this.currentState.pressure = this.currentState.pressure.map((press, i) => {
      const drawdown = injectionPlan.pressureDrop * (1 - Math.exp(-step / 20)) * (1 - i / GRID_SIZE * 0.3);
      const gasBuildUp = (1 - this.currentState.saturation[i]) * 0.5;
      const basePress = this.params.wellProfile.pressure[i] || press;
      return Math.max(2, basePress - drawdown + gasBuildUp);
    });

    this.currentState.stress = this.currentState.stress.map((stress, i) => {
      const porePressure = this.currentState.pressure[i];
      const effectiveStressCoeff = 1 - geomechanics.poissonRatio;
      const tempStress = (this.currentState.temperature[i] - this.params.wellProfile.temperature[i]) * 0.015;
      const newStress = stress + (porePressure - this.params.wellProfile.pressure[i]) * effectiveStressCoeff + tempStress;
      return Math.max(5, newStress * (1 + Math.random() * 0.05));
    });

    const avgSaturation = this.currentState.saturation.reduce((a, b) => a + b, 0) / this.currentState.saturation.length;
    const gasRate = (this.initialSaturation.reduce((a, b) => a + b, 0) / this.initialSaturation.length - avgSaturation) * 500 * (heatEffect + pressureEffect);
    this.currentState.cumulativeGas += gasRate * dt / 24;

    const decompositionFront = this.calculateDecompositionFront();
    const stabilityIndex = this.calculateStabilityIndex();
    const warnings = this.checkThresholds();
    const shouldPause = stabilityIndex < this.thresholds.stabilityIndexThreshold * 0.7;

    return {
      timeStep: step,
      saturation: [...this.currentState.saturation],
      stress: [...this.currentState.stress],
      pressure: [...this.currentState.pressure],
      temperature: [...this.currentState.temperature],
      gasProductionRate: gasRate,
      gasProduction: gasRate,
      cumulativeGas: this.currentState.cumulativeGas,
      stabilityIndex,
      decompositionFront,
      warnings,
      shouldPause,
    };
  }

  private calculateDecompositionFront(): number {
    const threshold = 0.5;
    let frontIndex = 0;
    for (let i = 0; i < this.currentState.saturation.length; i++) {
      if (this.currentState.saturation[i] < threshold) {
        frontIndex = i;
      }
    }
    const depth = this.params.wellProfile.depth;
    const maxDepth = depth[depth.length - 1] || 1200;
    return (frontIndex / (GRID_SIZE - 1)) * maxDepth;
  }

  private checkThresholds(): SimulationStepResult['warnings'] {
    const warnings: SimulationStepResult['warnings'] = [];
    const step = this.currentState.timeStep;

    const maxStress = Math.max(...this.currentState.stress);
    const stressRatio = maxStress / this.thresholds.stressThreshold;
    const stressKey = `stress-${step}`;
    
    if (stressRatio >= this.thresholds.level3Ratio && !this.triggeredWarnings.has(stressKey)) {
      this.triggeredWarnings.add(stressKey);
      const level = stressRatio >= this.thresholds.level1Ratio ? 'level1' : stressRatio >= this.thresholds.level2Ratio ? 'level2' : 'level3';
      warnings.push({
        type: 'stress',
        level,
        currentValue: maxStress,
        thresholdValue: this.thresholds.stressThreshold,
        message: `有效应力接近破坏准则，当前值已达阈值的 ${(stressRatio * 100).toFixed(1)}%`,
        thresholdData: {
          thresholdType: 'stress',
          currentValue: maxStress,
          thresholdValue: this.thresholds.stressThreshold,
          ratio: stressRatio,
        },
      });
    }

    if (step > 1) {
      const pressRate = Math.abs(this.currentState.pressure[0] - (this.currentState.pressure[1] || this.currentState.pressure[0]));
      const pressKey = `pressure-${step}`;
      const pressRatio = pressRate / (this.thresholds.pressureRateThreshold + 0.001);
      
      if (pressRate >= this.thresholds.pressureRateThreshold && !this.triggeredWarnings.has(pressKey)) {
        this.triggeredWarnings.add(pressKey);
        const level = pressRatio >= 1.5 ? 'level1' : 'level2';
        warnings.push({
          type: 'pressure',
          level,
          currentValue: pressRate,
          thresholdValue: this.thresholds.pressureRateThreshold,
          message: `孔隙压力变化速率超过警戒值`,
          thresholdData: {
            thresholdType: 'pressure',
            currentValue: pressRate,
            thresholdValue: this.thresholds.pressureRateThreshold,
            ratio: pressRatio,
          },
        });
      }
    }

    const stabilityIndex = this.calculateStabilityIndex();
    const stabilityKey = `stability-${step}`;
    const stabilityRatio = 1 - (stabilityIndex / (this.thresholds.stabilityIndexThreshold + 0.001));
    
    if (stabilityIndex < this.thresholds.stabilityIndexThreshold && !this.triggeredWarnings.has(stabilityKey)) {
      this.triggeredWarnings.add(stabilityKey);
      const level = stabilityIndex < 0.6 ? 'level1' : stabilityIndex < 0.65 ? 'level2' : 'level3';
      warnings.push({
        type: 'stability',
        level,
        currentValue: stabilityIndex,
        thresholdValue: this.thresholds.stabilityIndexThreshold,
        message: `地层稳定性指数偏低，当前值: ${stabilityIndex.toFixed(3)}`,
        thresholdData: {
          thresholdType: 'stability',
          currentValue: stabilityIndex,
          thresholdValue: this.thresholds.stabilityIndexThreshold,
          ratio: stabilityRatio,
        },
      });
    }

    return warnings;
  }

  private calculateStabilityIndex(): number {
    const { geomechanics } = this.params;
    const maxStress = Math.max(...this.currentState.stress);
    const strength = geomechanics.cohesion + (maxStress * Math.tan(geomechanics.frictionAngle * Math.PI / 180));
    const stressRatio = maxStress / (strength + 0.1);
    const satFactor = 1 - Math.max(...this.currentState.saturation) * 0.3;
    return Math.max(0, Math.min(1, (1 - stressRatio * 0.8) * satFactor));
  }

  getFinalResults(): SimulationResults {
    const stabilityIndex = this.calculateStabilityIndex();
    return {
      finalSaturation: this.currentState.saturation.reduce((a, b) => a + b, 0) / this.currentState.saturation.length,
      maxStress: Math.max(...this.currentState.stress),
      maxPressure: Math.max(...this.currentState.pressure),
      totalGasProduction: this.currentState.cumulativeGas,
      stabilityIndex,
      decompositionFront: this.grid.map((_, i) => {
        const depth = this.params.wellProfile.depth;
        const maxDepth = depth[depth.length - 1] || 1200;
        return (i / (GRID_SIZE - 1)) * maxDepth * (1 - this.currentState.saturation[i]);
      }),
    };
  }

  getGrid(): { x: number; y: number; z: number }[] {
    return this.grid;
  }

  getCurrentState() {
    return { ...this.currentState };
  }
}

export function createSimulationEngine(params: SimulationParameters): HydrateSimulationEngine {
  return new HydrateSimulationEngine(params);
}
