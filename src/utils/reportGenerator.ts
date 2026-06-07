import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import * as echarts from 'echarts';
import type { SimulationTask, SimulationLog, Warning } from '../types';

export interface ReportData {
  task: SimulationTask;
  logs: SimulationLog[];
  warnings: Warning[];
}

function createChartContainer(id: string): HTMLDivElement {
  const div = document.createElement('div');
  div.id = id;
  div.style.width = '800px';
  div.style.height = '400px';
  div.style.position = 'absolute';
  div.style.left = '-9999px';
  div.style.top = '-9999px';
  div.style.backgroundColor = '#0F172A';
  document.body.appendChild(div);
  return div;
}

function removeChartContainer(element: HTMLElement) {
  if (element.parentNode) {
    element.parentNode.removeChild(element);
  }
}

function generateSaturationChart(logs: SimulationLog[]): HTMLCanvasElement | null {
  if (logs.length === 0) return null;

  const container = createChartContainer('saturation-chart');
  const chart = echarts.init(container, null, { renderer: 'canvas' });

  const steps = logs.map((l) => l.timeStep);
  const avgSaturation = logs.map((l) => {
    const avg = l.saturationData.reduce((a, b) => a + b, 0) / l.saturationData.length;
    return (avg * 100).toFixed(1);
  });

  const option = {
    backgroundColor: '#0F172A',
    title: {
      text: '水合物饱和度演化曲线',
      textStyle: { color: '#fff', fontSize: 16 },
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(62, 146, 204, 0.3)',
      textStyle: { color: '#fff' },
    },
    grid: { left: '10%', right: '5%', bottom: '15%', top: '15%' },
    xAxis: {
      type: 'category',
      data: steps.filter((_, i) => i % Math.ceil(steps.length / 10) === 0).map((_, i) => steps[i * Math.ceil(steps.length / 10)]),
      name: '时间步',
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#334155' } },
    },
    yAxis: {
      type: 'value',
      name: '饱和度(%)',
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#334155' } },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        name: '平均饱和度',
        type: 'line',
        smooth: true,
        data: avgSaturation,
        lineStyle: { color: '#3E92CC', width: 2 },
        itemStyle: { color: '#3E92CC' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(62, 146, 204, 0.4)' },
            { offset: 1, color: 'rgba(62, 146, 204, 0.05)' },
          ]),
        },
      },
    ],
  };

  chart.setOption(option);
  const canvas = chart.getDom().querySelector('canvas');
  chart.dispose();
  removeChartContainer(container);

  return canvas as HTMLCanvasElement;
}

function generateStressChart(logs: SimulationLog[]): HTMLCanvasElement | null {
  if (logs.length === 0) return null;

  const container = createChartContainer('stress-chart');
  const chart = echarts.init(container, null, { renderer: 'canvas' });

  const steps = logs.map((l) => l.timeStep);
  const maxStress = logs.map((l) => Math.max(...l.stressData).toFixed(2));
  const avgStress = logs.map((l) => {
    const avg = l.stressData.reduce((a, b) => a + b, 0) / l.stressData.length;
    return avg.toFixed(2);
  });

  const option = {
    backgroundColor: '#0F172A',
    title: {
      text: '储层应力演化曲线',
      textStyle: { color: '#fff', fontSize: 16 },
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(62, 146, 204, 0.3)',
      textStyle: { color: '#fff' },
    },
    legend: {
      data: ['最大有效应力', '平均有效应力'],
      textStyle: { color: '#94a3b8' },
      top: 30,
    },
    grid: { left: '10%', right: '5%', bottom: '15%', top: '20%' },
    xAxis: {
      type: 'category',
      data: steps.filter((_, i) => i % Math.ceil(steps.length / 10) === 0).map((_, i) => steps[i * Math.ceil(steps.length / 10)]),
      name: '时间步',
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#334155' } },
    },
    yAxis: {
      type: 'value',
      name: '应力(MPa)',
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#334155' } },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [
      {
        name: '最大有效应力',
        type: 'line',
        smooth: true,
        data: maxStress,
        lineStyle: { color: '#E71D36', width: 2 },
        itemStyle: { color: '#E71D36' },
      },
      {
        name: '平均有效应力',
        type: 'line',
        smooth: true,
        data: avgStress,
        lineStyle: { color: '#2EC4B6', width: 2 },
        itemStyle: { color: '#2EC4B6' },
      },
    ],
  };

  chart.setOption(option);
  const canvas = chart.getDom().querySelector('canvas');
  chart.dispose();
  removeChartContainer(container);

  return canvas as HTMLCanvasElement;
}

function generateGasProductionChart(logs: SimulationLog[]): HTMLCanvasElement | null {
  if (logs.length === 0) return null;

  const container = createChartContainer('gas-chart');
  const chart = echarts.init(container, null, { renderer: 'canvas' });

  const steps = logs.map((l) => l.timeStep);
  const gasRate = logs.map((l) => Math.round(l.gasProduction));
  const cumulativeGas: number[] = [];
  let total = 0;
  for (const l of logs) {
    total += l.gasProduction;
    cumulativeGas.push(Math.round(total));
  }

  const option = {
    backgroundColor: '#0F172A',
    title: {
      text: '产气速率与累计产气量',
      textStyle: { color: '#fff', fontSize: 16 },
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(62, 146, 204, 0.3)',
      textStyle: { color: '#fff' },
    },
    legend: {
      data: ['瞬时产气速率', '累计产气量'],
      textStyle: { color: '#94a3b8' },
      top: 30,
    },
    grid: { left: '10%', right: '5%', bottom: '15%', top: '20%' },
    xAxis: {
      type: 'category',
      data: steps.filter((_, i) => i % Math.ceil(steps.length / 10) === 0).map((_, i) => steps[i * Math.ceil(steps.length / 10)]),
      name: '时间步',
      axisLabel: { color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#334155' } },
    },
    yAxis: [
      {
        type: 'value',
        name: '产气速率(m³/h)',
        axisLabel: { color: '#94a3b8' },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { lineStyle: { color: '#1e293b' } },
      },
      {
        type: 'value',
        name: '累计产量(m³)',
        position: 'right',
        axisLabel: { color: '#94a3b8' },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '瞬时产气速率',
        type: 'bar',
        data: gasRate,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#3E92CC' },
            { offset: 1, color: '#1E4DAD' },
          ]),
        },
        yAxisIndex: 0,
        barWidth: '40%',
      },
      {
        name: '累计产气量',
        type: 'line',
        smooth: true,
        data: cumulativeGas,
        lineStyle: { color: '#FF9F1C', width: 2 },
        itemStyle: { color: '#FF9F1C' },
        yAxisIndex: 1,
      },
    ],
  };

  chart.setOption(option);
  const canvas = chart.getDom().querySelector('canvas');
  chart.dispose();
  removeChartContainer(container);

  return canvas as HTMLCanvasElement;
}

export async function generateSimulationReport(data: ReportData): Promise<string> {
  const { task, logs, warnings } = data;
  const doc = new jsPDF('p', 'mm', 'a4');

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  let yPos = margin;

  const saturationCanvas = generateSaturationChart(logs);
  const stressCanvas = generateStressChart(logs);
  const gasCanvas = generateGasProductionChart(logs);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(0, 0, 0);
  doc.text('水合物分解模拟综合报告', pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`生成时间: ${new Date().toLocaleString()}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 12;

  doc.setDrawColor(62, 146, 204);
  doc.setLineWidth(0.5);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(62, 146, 204);
  doc.text('一、任务基本信息', margin, yPos);
  yPos += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);

  const infoItems = [
    ['任务名称', task.name],
    ['井号', task.wellName],
    ['创建人', task.createdBy],
    ['创建时间', new Date(task.createdAt).toLocaleString()],
    ['任务状态', getStatusLabel(task.status)],
    ['模拟时长', `${task.parameters.injectionPlan.duration} 小时`],
  ];

  for (const [label, value] of infoItems) {
    doc.text(`${label}:`, margin, yPos);
    doc.text(String(value), margin + 30, yPos);
    yPos += 5;
  }
  yPos += 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(62, 146, 204);
  doc.text('二、模拟参数配置', margin, yPos);
  yPos += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text('2.1 注入方案参数', margin, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const injectionItems = [
    ['注热速率', `${task.parameters.injectionPlan.heatRate} kW`],
    ['降压幅度', `${task.parameters.injectionPlan.pressureDrop} MPa`],
    ['模拟时长', `${task.parameters.injectionPlan.duration} h`],
  ];
  for (const [label, value] of injectionItems) {
    doc.text(`${label}:`, margin, yPos);
    doc.text(value, margin + 25, yPos);
    yPos += 5;
  }
  yPos += 3;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('2.2 地质力学参数', margin, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const geoItems = [
    ['杨氏模量', `${task.parameters.geomechanics.youngsModulus} GPa`],
    ['泊松比', String(task.parameters.geomechanics.poissonRatio)],
    ['内聚力', `${task.parameters.geomechanics.cohesion} MPa`],
    ['内摩擦角', `${task.parameters.geomechanics.frictionAngle}°`],
  ];
  for (const [label, value] of geoItems) {
    doc.text(`${label}:`, margin, yPos);
    doc.text(value, margin + 25, yPos);
    yPos += 5;
  }
  yPos += 4;

  if (task.results) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(62, 146, 204);
    doc.text('三、模拟结果汇总', margin, yPos);
    yPos += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);

    const resultItems = [
      ['最终平均饱和度', `${(task.results.finalSaturation * 100).toFixed(2)}%`],
      ['最大有效应力', `${task.results.maxStress.toFixed(2)} MPa`],
      ['最大孔隙压力', `${task.results.maxPressure.toFixed(2)} MPa`],
      ['累计产气量', `${task.results.totalGasProduction.toLocaleString()} m³`],
      ['稳定性指数', `${(task.results.stabilityIndex * 100).toFixed(2)}%`],
    ];

    for (const [label, value] of resultItems) {
      doc.text(`${label}:`, margin, yPos);
      doc.text(value, margin + 35, yPos);
      yPos += 5;
    }
    yPos += 4;
  }

  if (saturationCanvas) {
    if (yPos > 220) {
      doc.addPage();
      yPos = margin;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(62, 146, 204);
    doc.text('四、饱和度演化曲线', margin, yPos);
    yPos += 8;

    const imgData = saturationCanvas.toDataURL('image/png');
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (imgWidth * 400) / 800;

    doc.addImage(imgData, 'PNG', margin, yPos, imgWidth, imgHeight);
    yPos += imgHeight + 8;
  }

  if (stressCanvas) {
    if (yPos > 200) {
      doc.addPage();
      yPos = margin;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(62, 146, 204);
    doc.text('五、应力演化曲线', margin, yPos);
    yPos += 8;

    const imgData = stressCanvas.toDataURL('image/png');
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (imgWidth * 400) / 800;

    doc.addImage(imgData, 'PNG', margin, yPos, imgWidth, imgHeight);
    yPos += imgHeight + 8;
  }

  if (gasCanvas) {
    if (yPos > 200) {
      doc.addPage();
      yPos = margin;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(62, 146, 204);
    doc.text('六、产气速率曲线', margin, yPos);
    yPos += 8;

    const imgData = gasCanvas.toDataURL('image/png');
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (imgWidth * 400) / 800;

    doc.addImage(imgData, 'PNG', margin, yPos, imgWidth, imgHeight);
    yPos += imgHeight + 8;
  }

  if (warnings.length > 0) {
    if (yPos > 180) {
      doc.addPage();
      yPos = margin;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(231, 29, 54);
    doc.text('七、预警记录', margin, yPos);
    yPos += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);

    for (let i = 0; i < Math.min(warnings.length, 5); i++) {
      const w = warnings[i];
      const levelText = w.level === 'level1' ? '一级' : w.level === 'level2' ? '二级' : '三级';
      doc.text(`${i + 1}. [${levelText}预警] ${w.message}`, margin, yPos);
      doc.text(
        `   当前值: ${w.thresholdData.currentValue.toFixed(2)}, 阈值: ${w.thresholdData.thresholdValue}`,
        margin + 3,
        yPos + 4
      );
      doc.text(
        `   触发时间: ${new Date(w.createdAt).toLocaleString()}`,
        margin + 3,
        yPos + 8
      );
      yPos += 13;
    }
    yPos += 4;
  }

  doc.addPage();
  yPos = margin;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(62, 146, 204);
  doc.text('八、结论与建议', margin, yPos);
  yPos += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);

  const conclusions = generateConclusions(task, logs, warnings);
  for (const line of conclusions) {
    doc.text(line, margin, yPos);
    yPos += 5;
  }

  const fileName = `${task.name}_模拟报告_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);

  return fileName;
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending_validation: '待校验',
    mesh_generation: '网格生成',
    initialization: '初始化',
    decomposition: '分解计算',
    mechanics_evaluation: '力学评估',
    completed: '已完成',
    error: '异常',
    paused: '已暂停',
  };
  return labels[status] || status;
}

function generateConclusions(
  task: SimulationTask,
  logs: SimulationLog[],
  warnings: Warning[]
): string[] {
  const conclusions: string[] = [];

  if (task.results) {
    conclusions.push('1. 模拟结果总结：');
    conclusions.push(
      `   - 模拟完成后，水合物平均饱和度从约75%降至${(
        task.results.finalSaturation * 100
      ).toFixed(1)}%`
    );
    conclusions.push(`   - 累计产气量约为${Math.round(task.results.totalGasProduction).toLocaleString()} m³`);
    conclusions.push(`   - 地层稳定性指数为${(task.results.stabilityIndex * 100).toFixed(1)}%`);

    if (task.results.stabilityIndex >= 0.7) {
      conclusions.push('   - 储层整体稳定性良好，可考虑现场作业应用');
    } else if (task.results.stabilityIndex >= 0.6) {
      conclusions.push('   - 储层稳定性中等，建议优化注入参数后再次模拟');
    } else {
      conclusions.push('   - 储层稳定性较差，存在失稳风险，需谨慎作业');
    }
  }

  if (warnings.length > 0) {
    conclusions.push('');
    conclusions.push('2. 预警情况说明：');
    conclusions.push(`   - 模拟过程中共触发${warnings.length}次预警`);

    const level1Count = warnings.filter((w) => w.level === 'level1').length;
    const level2Count = warnings.filter((w) => w.level === 'level2').length;

    if (level1Count > 0) {
      conclusions.push(`   - 其中一级预警${level1Count}次，需重点关注应力和压力变化`);
    }
    if (level2Count > 0) {
      conclusions.push(`   - 二级预警${level2Count}次，建议适当降低注热速率或降压幅度`);
    }
  }

  conclusions.push('');
  conclusions.push('3. 开采建议：');

  const heatRate = task.parameters.injectionPlan.heatRate;
  const pressureDrop = task.parameters.injectionPlan.pressureDrop;

  if (heatRate > 180) {
    conclusions.push(`   - 当前注热速率${heatRate}kW偏高，建议降至150-170kW以保障稳定性`);
  } else if (heatRate < 120) {
    conclusions.push(`   - 当前注热速率${heatRate}kW偏低，可适当提高以增加产气量`);
  } else {
    conclusions.push(`   - 当前注热速率${heatRate}kW处于合理范围`);
  }

  if (pressureDrop > 4.0) {
    conclusions.push(`   - 当前降压幅度${pressureDrop}MPa较大，建议控制在3.5MPa以内`);
  } else {
    conclusions.push(`   - 当前降压幅度${pressureDrop}MPa较为合理`);
  }

  return conclusions;
}

export async function captureChart(elementId: string): Promise<string | undefined> {
  const element = document.getElementById(elementId);
  if (!element) return undefined;

  try {
    const canvas = await html2canvas(element, {
      backgroundColor: '#0F172A',
      scale: 2,
    });
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Failed to capture chart:', error);
    return undefined;
  }
}
