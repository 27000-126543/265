import * as XLSX from 'xlsx';
import type { ParsedProfileData, WellProfile, InjectionPlan, GeomechanicsParams } from '../types';

export interface ParseResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function parseProfileFile(file: File): Promise<ParseResult<ParsedProfileData>> {
  try {
    const data = await readFileAsArrayBuffer(file);
    const workbook = XLSX.read(data, { type: 'array' });
    
    const result: ParsedProfileData = {
      wellProfile: { depth: [], temperature: [], pressure: [] },
    };

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      
      const parsed = parseSheetData(sheetName.toLowerCase(), jsonData);
      if (parsed.wellProfile) {
        result.wellProfile = mergeWellProfile(result.wellProfile, parsed.wellProfile);
      }
      if (parsed.injectionPlan) {
        result.injectionPlan = { ...result.injectionPlan, ...parsed.injectionPlan };
      }
      if (parsed.geomechanics) {
        result.geomechanics = { ...result.geomechanics, ...parsed.geomechanics };
      }
    }

    if (result.wellProfile.depth.length === 0) {
      result.wellProfile = generateDefaultWellProfile();
    }

    if (!isValidWellProfile(result.wellProfile)) {
      return { success: false, error: '井剖面数据不完整，请确保包含深度、温度、压力三列' };
    }

    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: `文件解析失败: ${error instanceof Error ? error.message : String(error)}` };
  }
}

async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

function parseSheetData(sheetName: string, data: any[][]): Partial<ParsedProfileData> {
  const result: Partial<ParsedProfileData> = {};
  
  if (data.length < 2) return result;

  const headers = data[0].map((h: any) => String(h || '').toLowerCase().trim());
  
  const depthIdx = findColumnIndex(headers, ['深度', 'depth', 'z', '井深']);
  const tempIdx = findColumnIndex(headers, ['温度', 'temperature', 'temp', 't']);
  const pressIdx = findColumnIndex(headers, ['压力', 'pressure', 'press', 'p']);

  if (depthIdx >= 0 && (tempIdx >= 0 || pressIdx >= 0)) {
    const wellProfile: WellProfile = { depth: [], temperature: [], pressure: [] };
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length === 0) continue;
      
      const depth = parseFloat(row[depthIdx]);
      if (!isNaN(depth)) {
        wellProfile.depth.push(depth);
        
        if (tempIdx >= 0) {
          const temp = parseFloat(row[tempIdx]);
          wellProfile.temperature.push(isNaN(temp) ? 4 + depth * 0.02 : temp);
        } else {
          wellProfile.temperature.push(4 + depth * 0.02);
        }
        
        if (pressIdx >= 0) {
          const press = parseFloat(row[pressIdx]);
          wellProfile.pressure.push(isNaN(press) ? 10 + depth * 0.01 : press);
        } else {
          wellProfile.pressure.push(10 + depth * 0.01);
        }
      }
    }
    
    if (wellProfile.depth.length > 0) {
      result.wellProfile = wellProfile;
    }
  }

  const heatRateIdx = findColumnIndex(headers, ['注热速率', '热功率', 'heatrate', 'heat_rate', 'heating']);
  const pressureDropIdx = findColumnIndex(headers, ['降压幅度', '压降', 'pressuredrop', 'pressure_drop', 'drawdown']);
  const durationIdx = findColumnIndex(headers, ['时长', '时间', 'duration', 'time']);

  if (heatRateIdx >= 0 || pressureDropIdx >= 0) {
    const injectionPlan: InjectionPlan = {
      heatRate: 150,
      pressureDrop: 3.5,
      duration: 720,
    };
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length === 0) continue;
      
      if (heatRateIdx >= 0) {
        const val = parseFloat(row[heatRateIdx]);
        if (!isNaN(val)) injectionPlan.heatRate = val;
      }
      if (pressureDropIdx >= 0) {
        const val = parseFloat(row[pressureDropIdx]);
        if (!isNaN(val)) injectionPlan.pressureDrop = val;
      }
      if (durationIdx >= 0) {
        const val = parseFloat(row[durationIdx]);
        if (!isNaN(val)) injectionPlan.duration = val;
      }
    }
    
    result.injectionPlan = injectionPlan;
  }

  const youngIdx = findColumnIndex(headers, ['杨氏模量', '弹性模量', 'young', 'youngs', 'e']);
  const poissonIdx = findColumnIndex(headers, ['泊松比', 'poisson', 'nu', 'v']);
  const cohesionIdx = findColumnIndex(headers, ['内聚力', '粘聚力', 'cohesion', 'c']);
  const frictionIdx = findColumnIndex(headers, ['内摩擦角', '摩擦角', 'friction', 'phi']);
  const tensileIdx = findColumnIndex(headers, ['抗拉强度', 'tensile', 't']);

  if (youngIdx >= 0 || poissonIdx >= 0 || cohesionIdx >= 0) {
    const geomechanics: GeomechanicsParams = {
      youngsModulus: 8.5,
      poissonRatio: 0.28,
      cohesion: 2.5,
      frictionAngle: 32,
      tensileStrength: 0.8,
    };
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length === 0) continue;
      
      if (youngIdx >= 0) {
        const val = parseFloat(row[youngIdx]);
        if (!isNaN(val)) geomechanics.youngsModulus = val;
      }
      if (poissonIdx >= 0) {
        const val = parseFloat(row[poissonIdx]);
        if (!isNaN(val)) geomechanics.poissonRatio = val;
      }
      if (cohesionIdx >= 0) {
        const val = parseFloat(row[cohesionIdx]);
        if (!isNaN(val)) geomechanics.cohesion = val;
      }
      if (frictionIdx >= 0) {
        const val = parseFloat(row[frictionIdx]);
        if (!isNaN(val)) geomechanics.frictionAngle = val;
      }
      if (tensileIdx >= 0) {
        const val = parseFloat(row[tensileIdx]);
        if (!isNaN(val)) geomechanics.tensileStrength = val;
      }
    }
    
    result.geomechanics = geomechanics;
  }

  return result;
}

function findColumnIndex(headers: string[], keywords: string[]): number {
  for (let i = 0; i < headers.length; i++) {
    const h = headers[i];
    if (keywords.some(kw => h.includes(kw.toLowerCase()))) {
      return i;
    }
  }
  return -1;
}

function mergeWellProfile(a: WellProfile, b: WellProfile): WellProfile {
  if (a.depth.length === 0) return b;
  if (b.depth.length === 0) return a;
  
  return b.depth.length > a.depth.length ? b : a;
}

function isValidWellProfile(profile: WellProfile): boolean {
  return profile.depth.length > 0 && 
         profile.depth.length === profile.temperature.length && 
         profile.depth.length === profile.pressure.length;
}

function generateDefaultWellProfile(): WellProfile {
  const depth: number[] = [];
  const temperature: number[] = [];
  const pressure: number[] = [];
  
  for (let i = 0; i <= 12; i++) {
    const d = i * 100;
    depth.push(d);
    temperature.push(4 + d * 0.02);
    pressure.push(10 + d * 0.01);
  }
  
  return { depth, temperature, pressure };
}

export function generateProfileTemplate(): void {
  const wb = XLSX.utils.book_new();
  
  const profileData = [
    ['深度(m)', '温度(°C)', '压力(MPa)'],
    [0, 4, 10],
    [200, 8, 12],
    [400, 12, 14],
    [600, 16, 16],
    [800, 20, 18],
    [1000, 24, 20],
    [1200, 28, 22],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(profileData);
  XLSX.utils.book_append_sheet(wb, ws1, '地层剖面');

  const injectionData = [
    ['注热速率(kW)', '降压幅度(MPa)', '模拟时长(h)'],
    [150, 3.5, 720],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(injectionData);
  XLSX.utils.book_append_sheet(wb, ws2, '注入方案');

  const geoData = [
    ['杨氏模量(GPa)', '泊松比', '内聚力(MPa)', '内摩擦角(°)', '抗拉强度(MPa)'],
    [8.5, 0.28, 2.5, 32, 0.8],
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(geoData);
  XLSX.utils.book_append_sheet(wb, ws3, '地质力学');

  XLSX.writeFile(wb, '水合物模拟参数模板.xlsx');
}
