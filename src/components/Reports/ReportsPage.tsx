import { Navigate } from 'react-router-dom';

const ReportsPage: React.FC = () => {
  // Redirect to leave report by default
  return <Navigate to="/reports/leave-report" replace />;
};

export default ReportsPage;

