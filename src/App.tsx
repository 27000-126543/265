import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import TaskList from './pages/Tasks/TaskList';
import NewTask from './pages/Tasks/NewTask';
import TaskDetail from './pages/Tasks/TaskDetail';
import WarningCenter from './pages/Warnings';
import ReportCenter from './pages/Reports';
import Recommendations from './pages/Recommendations';
import ApprovalCenter from './pages/Approvals';
import DataExport from './pages/Export';
import SystemSettings from './pages/Settings';
import { useSimulationStore } from './store/useSimulationStore';

export default function App() {
  const init = useSimulationStore((state) => state.init);
  const calculateDailyMetrics = useSimulationStore((state) => state.calculateDailyMetrics);

  useEffect(() => {
    init().then(() => {
      calculateDailyMetrics();
    });

    const dailyInterval = setInterval(() => {
      calculateDailyMetrics();
    }, 3600000);

    return () => clearInterval(dailyInterval);
  }, [init, calculateDailyMetrics]);

  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/tasks/new" element={<NewTask />} />
          <Route path="/tasks/:id" element={<TaskDetail />} />
          <Route path="/warnings" element={<WarningCenter />} />
          <Route path="/reports" element={<ReportCenter />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/approvals" element={<ApprovalCenter />} />
          <Route path="/export" element={<DataExport />} />
          <Route path="/settings" element={<SystemSettings />} />
        </Route>
      </Routes>
    </Router>
  );
}
