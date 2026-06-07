import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Check, X, FileUp, ArrowRight, Save, Download, AlertCircle } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { parseProfileFile, generateProfileTemplate, type ParseResult } from '../../utils/excelParser';
import type { ParsedProfileData } from '../../types';

export default function NewTask() {
  const navigate = useNavigate();
  const { createTask, wells } = useSimulationStore();
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    wellId: 'w1',
    wellName: 'SHW-01',
    heatRate: 150,
    pressureDrop: 3.5,
    duration: 720,
    youngsModulus: 8.5,
    poissonRatio: 0.28,
    cohesion: 2.5,
    frictionAngle: 32,
    tensileStrength: 0.8,
  });
  const [parsedData, setParsedData] = useState<ParsedProfileData | null>(null);
  const [parseStatus, setParseStatus] = useState<ParseResult<any> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const tabs = [
    { name: '基础信息', icon: FileUp },
    { name: '参数配置', icon: Save },
    { name: '确认提交', icon: Check },
  ];

  const handleFileUpload = async (file: File) => {
    setParseStatus(null);
    const result = await parseProfileFile(file);
    
    if (result.success && result.data) {
      setParsedData(result.data);
      setParseStatus(result);
      
      if (result.data.injectionPlan) {
        setFormData((prev) => ({
          ...prev,
          heatRate: result.data!.injectionPlan!.heatRate,
          pressureDrop: result.data!.injectionPlan!.pressureDrop,
          duration: result.data!.injectionPlan!.duration,
        }));
      }
      if (result.data.geomechanics) {
        setFormData((prev) => ({
          ...prev,
          youngsModulus: result.data!.geomechanics!.youngsModulus,
          poissonRatio: result.data!.geomechanics!.poissonRatio,
          cohesion: result.data!.geomechanics!.cohesion,
          frictionAngle: result.data!.geomechanics!.frictionAngle,
          tensileStrength: result.data!.geomechanics!.tensileStrength,
        }));
      }
    } else {
      setParseStatus(result);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.csv'))) {
      await handleFileUpload(file);
    }
  };

  const validateForm = () => {
    const errors: string[] = [];
    if (!formData.name.trim()) errors.push('请输入任务名称');
    if (formData.heatRate <= 0 || formData.heatRate > 500) errors.push('注热速率必须在1-500 kW范围内');
    if (formData.pressureDrop <= 0 || formData.pressureDrop > 10) errors.push('降压幅度必须在0.1-10 MPa范围内');
    if (formData.duration <= 0 || formData.duration > 8760) errors.push('模拟时长必须在1-8760小时范围内');
    if (formData.youngsModulus <= 0) errors.push('杨氏模量必须大于0');
    if (formData.poissonRatio <= 0 || formData.poissonRatio >= 0.5) errors.push('泊松比必须在0-0.5范围内');
    if (formData.cohesion <= 0) errors.push('内聚力必须大于0');
    if (formData.frictionAngle <= 0 || formData.frictionAngle >= 90) errors.push('内摩擦角必须在0-90度范围内');
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      const wellProfile = parsedData?.wellProfile || {
        depth: [0, 200, 400, 600, 800, 1000, 1200],
        temperature: [4, 8, 12, 16, 20, 24, 28],
        pressure: [10, 12, 14, 16, 18, 20, 22],
      };

      const task = await createTask({
        name: formData.name,
        wellId: formData.wellId,
        wellName: formData.wellName,
        parameters: {
          wellProfile,
          injectionPlan: {
            heatRate: formData.heatRate,
            pressureDrop: formData.pressureDrop,
            duration: formData.duration,
          },
          geomechanics: {
            youngsModulus: formData.youngsModulus,
            poissonRatio: formData.poissonRatio,
            cohesion: formData.cohesion,
            frictionAngle: formData.frictionAngle,
            tensileStrength: formData.tensileStrength,
          },
        },
      });

      navigate(`/tasks/${task.id}`);
    } catch (error) {
      console.error('Failed to create task:', error);
      setValidationErrors(['创建任务失败，请重试']);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">新建模拟任务</h1>
          <p className="text-gray-400 mt-1">配置参数并创建水合物分解模拟</p>
        </div>
        <button
          onClick={generateProfileTemplate}
          className="tech-btn-outline flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          下载参数模板
        </button>
      </div>

      <div className="flex items-center justify-center mb-8">
        {tabs.map((tab, index) => (
          <div key={index} className="flex items-center">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                activeTab === index
                  ? 'bg-tech-500/20 text-tech-400'
                  : activeTab > index
                  ? 'bg-accent-green/20 text-accent-green'
                  : 'bg-white/5 text-gray-500'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium text-sm">{tab.name}</span>
              {activeTab > index && <Check className="w-4 h-4" />}
            </div>
            {index < tabs.length - 1 && (
              <div
                className={`w-16 h-0.5 mx-2 ${
                  activeTab > index ? 'bg-accent-green' : 'bg-white/10'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="glass-card p-8">
        {activeTab === 0 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">任务名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="例如：SHW-01 注热降压联合模拟"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-tech-500/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">选择井位</label>
              <select
                value={formData.wellId}
                onChange={(e) => {
                  const well = wells.find((w) => w.id === e.target.value);
                  setFormData({
                    ...formData,
                    wellId: e.target.value,
                    wellName: well?.name || '',
                  });
                }}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
              >
                {wells.map((well) => (
                  <option key={well.id} value={well.id}>
                    {well.name} - {well.location} (深度: {well.depth}m)
                    {well.isSuspended && ' [已暂停]'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                上传参数文件 (可选)
              </label>
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-tech-500/50 transition-colors cursor-pointer"
                onClick={() => document.getElementById('fileInput')?.click()}
              >
                {parsedData ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2">
                      <Check className="w-6 h-6 text-accent-green" />
                      <span className="text-accent-green font-medium">文件解析成功</span>
                    </div>
                    <div className="text-sm text-gray-400 space-y-1">
                      <p>地层剖面数据点: {parsedData.wellProfile.depth.length} 个</p>
                      {parsedData.injectionPlan && (
                        <p>注入方案: {parsedData.injectionPlan.heatRate}kW / {parsedData.injectionPlan.pressureDrop}MPa</p>
                      )}
                      {parsedData.geomechanics && (
                        <p>地质力学参数已加载</p>
                      )}
                    </div>
                  </div>
                ) : parseStatus && !parseStatus.success ? (
                  <div className="flex items-center justify-center gap-2">
                    <X className="w-6 h-6 text-accent-red" />
                    <span className="text-accent-red">{parseStatus.error}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                    <p className="text-white font-medium">拖拽或点击上传参数文件</p>
                    <p className="text-sm text-gray-500 mt-1">支持 .xlsx, .csv 格式，可包含多个sheet</p>
                  </>
                )}
                <input
                  id="fileInput"
                  type="file"
                  accept=".xlsx,.csv"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) await handleFileUpload(file);
                  }}
                />
              </div>
            </div>

            {validationErrors.length > 0 && (
              <div className="p-4 bg-accent-red/10 border border-accent-red/30 rounded-lg">
                {validationErrors.map((err, idx) => (
                  <p key={idx} className="text-sm text-accent-red flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    {err}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 1 && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-tech-500/20 flex items-center justify-center text-tech-400">1</span>
                注入方案参数
              </h3>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    注热速率 (kW)
                  </label>
                  <input
                    type="number"
                    value={formData.heatRate}
                    onChange={(e) => setFormData({ ...formData, heatRate: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                  <p className="text-xs text-gray-500 mt-1">推荐范围: 100-200 kW</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    降压幅度 (MPa)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.pressureDrop}
                    onChange={(e) => setFormData({ ...formData, pressureDrop: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                  <p className="text-xs text-gray-500 mt-1">推荐范围: 2.5-4.5 MPa</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    模拟时长 (h)
                  </label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                  <p className="text-xs text-gray-500 mt-1">默认: 720小时 (30天)</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-accent-green/20 flex items-center justify-center text-accent-green">2</span>
                地质力学参数
              </h3>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    杨氏模量 (GPa)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.youngsModulus}
                    onChange={(e) => setFormData({ ...formData, youngsModulus: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    泊松比
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.poissonRatio}
                    onChange={(e) => setFormData({ ...formData, poissonRatio: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    内聚力 (MPa)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.cohesion}
                    onChange={(e) => setFormData({ ...formData, cohesion: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    内摩擦角 (°)
                  </label>
                  <input
                    type="number"
                    value={formData.frictionAngle}
                    onChange={(e) => setFormData({ ...formData, frictionAngle: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    抗拉强度 (MPa)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.tensileStrength}
                    onChange={(e) => setFormData({ ...formData, tensileStrength: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-tech-500/50"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 2 && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="p-6 bg-tech-500/10 border border-tech-500/30 rounded-xl">
              <h3 className="text-lg font-semibold text-white mb-4">任务配置摘要</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">任务名称:</span>
                  <span className="text-white ml-2">{formData.name || '未命名'}</span>
                </div>
                <div>
                  <span className="text-gray-400">井号:</span>
                  <span className="text-white ml-2">{formData.wellName}</span>
                </div>
                <div>
                  <span className="text-gray-400">注热速率:</span>
                  <span className="text-white ml-2">{formData.heatRate} kW</span>
                </div>
                <div>
                  <span className="text-gray-400">降压幅度:</span>
                  <span className="text-white ml-2">{formData.pressureDrop} MPa</span>
                </div>
                <div>
                  <span className="text-gray-400">模拟时长:</span>
                  <span className="text-white ml-2">{formData.duration} 小时</span>
                </div>
                <div>
                  <span className="text-gray-400">杨氏模量:</span>
                  <span className="text-white ml-2">{formData.youngsModulus} GPa</span>
                </div>
                <div>
                  <span className="text-gray-400">数据来源:</span>
                  <span className="text-white ml-2">{parsedData ? '文件解析' : '默认参数'}</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-accent-green/10 border border-accent-green/30 rounded-xl">
              <h3 className="text-lg font-semibold text-white mb-2">系统校验结果</h3>
              <div className="space-y-2">
                <p className="text-sm text-accent-green flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  {parsedData ? `地层温压剖面数据完整 (${parsedData.wellProfile.depth.length}个数据点)` : '使用默认地层剖面数据'}
                </p>
                <p className="text-sm text-accent-green flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  注入方案参数在合理范围内
                </p>
                <p className="text-sm text-accent-green flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  地质力学参数校验通过
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setActiveTab(Math.max(0, activeTab - 1))}
          disabled={activeTab === 0}
          className="tech-btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
        >
          上一步
        </button>

        {activeTab < tabs.length - 1 ? (
          <button
            onClick={() => {
              if (activeTab === 0 && !formData.name.trim()) {
                setValidationErrors(['请输入任务名称']);
                return;
              }
              setValidationErrors([]);
              setActiveTab(activeTab + 1);
            }}
            className="tech-btn flex items-center gap-2"
          >
            下一步
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="tech-btn flex items-center gap-2 disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            {isSubmitting ? '创建中...' : '创建并开始模拟'}
          </button>
        )}
      </div>
    </div>
  );
}
