import { useState } from 'react';
import { CheckSquare, Check, X, User, Clock, ChevronRight, FileText } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Link } from 'react-router-dom';

const stepLabels: Record<string, string> = {
  geologist_verify: '地质师验证',
  engineer_confirm: '工程师确认',
  field_push: '现场推送',
};

export default function ApprovalCenter() {
  const { approvals, processApproval, tasks } = useSimulationStore();
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const historyApprovals = approvals.filter((a) => a.status !== 'pending');

  const handleProcess = (id: string, action: 'approve' | 'reject') => {
    const comments = action === 'approve' ? '审核通过' : '需要调整参数后重新提交';
    processApproval(id, action, comments, '张工程师');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">审批中心</h1>
          <p className="text-gray-400 mt-1">模拟结果两级审批流程</p>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'pending'
                ? 'bg-tech-500/20 text-tech-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            待我审批 ({pendingApprovals.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'history'
                ? 'bg-tech-500/20 text-tech-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            审批记录
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {(activeTab === 'pending' ? pendingApprovals : historyApprovals).map((approval) => (
          <div key={approval.id} className="glass-card p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    approval.status === 'pending' ? 'bg-accent-orange/20 text-accent-orange animate-pulse' :
                    approval.status === 'approved' ? 'bg-accent-green/20 text-accent-green' :
                    'bg-accent-red/20 text-accent-red'
                  }`}>
                    {stepLabels[approval.step]}
                  </span>
                  <span className={`text-sm ${
                    approval.status === 'pending' ? 'text-accent-orange' :
                    approval.status === 'approved' ? 'text-accent-green' :
                    'text-accent-red'
                  }`}>
                    {approval.status === 'pending' ? '待审批' : approval.status === 'approved' ? '已通过' : '已驳回'}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-white mb-2">{approval.taskName}</h3>

                <div className="flex items-center gap-6 text-sm text-gray-400">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    提交时间: {new Date(approval.createdAt).toLocaleString()}
                  </span>
                  {approval.approverName && (
                    <span className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      处理人: {approval.approverName}
                    </span>
                  )}
                  {approval.approvedAt && (
                    <span>
                      处理时间: {new Date(approval.approvedAt).toLocaleString()}
                    </span>
                  )}
                </div>

                {approval.comments && (
                  <div className="mt-4 p-3 bg-white/5 rounded-lg">
                    <p className="text-sm text-gray-300">
                      <span className="text-gray-500">审批意见: </span>
                      {approval.comments}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 ml-6">
                <Link
                  to={`/tasks/${approval.taskId}`}
                  className="tech-btn-outline text-sm flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  查看详情
                </Link>
                {approval.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleProcess(approval.id, 'reject')}
                      className="px-4 py-2 rounded-lg bg-accent-red/20 text-accent-red hover:bg-accent-red/30 transition-colors flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      驳回
                    </button>
                    <button
                      onClick={() => handleProcess(approval.id, 'approve')}
                      className="px-4 py-2 rounded-lg bg-accent-green/20 text-accent-green hover:bg-accent-green/30 transition-colors flex items-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      通过
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <div className="flex items-center justify-center gap-4">
                {['geologist_verify', 'engineer_confirm', 'field_push'].map((step, idx) => {
                  const isCurrent = approval.step === step;
                  const isPast = ['geologist_verify', 'engineer_confirm', 'field_push'].indexOf(approval.step) > idx
                    || (approval.status === 'approved' && ['geologist_verify', 'engineer_confirm', 'field_push'].indexOf(approval.step) >= idx);
                  return (
                    <div key={step} className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isPast ? 'bg-accent-green text-white' :
                        isCurrent ? 'bg-tech-500 text-white' :
                        'bg-white/10 text-gray-500'
                      }`}>
                        {isPast ? <Check className="w-5 h-5" /> : idx + 1}
                      </div>
                      <span className={`ml-2 text-sm ${
                        isPast || isCurrent ? 'text-white' : 'text-gray-500'
                      }`}>
                        {stepLabels[step]}
                      </span>
                      {idx < 2 && <ChevronRight className="w-5 h-5 text-gray-500 mx-2" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}

        {(activeTab === 'pending' ? pendingApprovals : historyApprovals).length === 0 && (
          <div className="glass-card p-16 text-center">
            <CheckSquare className="w-16 h-16 text-accent-green mx-auto mb-4 opacity-50" />
            <p className="text-gray-400">
              {activeTab === 'pending' ? '暂无待审批事项' : '暂无审批记录'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
