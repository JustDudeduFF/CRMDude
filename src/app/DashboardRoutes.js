import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { PermissionProvider } from '../shared/permissions/PermissionProvider';
import ProtectedRoute from '../shared/permissions/ProtectedRoute';
import Navbar from './navigation/Navbar';
import './DashboardRoutes.css';
import ErrorBoundary from '../shared/components/ErrorBoundary';

// 1. Lazy Loading Components (Optimizes Bundle Size)
const DashFirstDiv = lazy(() => import('../features/dashboard/DashFirstDiv'));
const EmployeeProfile = lazy(() => import('../features/employees/EmployeeProfileDash'));
const NewUserAdd = lazy(() => import('../features/subscribers/NewUserAdd'));
const Subscriber = lazy(() => import('../features/subscribers/Subscriber'));
const EmployeeDashboard = lazy(() => import('../features/employees/EmloyeeDashboard'));
const InventryDash = lazy(() => import('../features/inventory/InventryDash'));
const MasterDash = lazy(() => import('../features/master-data/MasterDash'));
const BulkUserEntry = lazy(() => import('../features/subscribers/BulkUserEntry'));
const LeadDash = lazy(() => import('../features/leads/LeadDash'));
const RackDashBoard = lazy(() => import('../features/network-rack/RackDashBoard'));
const PayrollandAttendence = lazy(() => import('../features/payroll/PayrollandAttendence'));
const MessageTemplateCreator = lazy(() => import('../features/messaging/MessageTemplateCreator'));
const Reports = lazy(() => import('../features/reports/Reports'));
const TicketdataDash = lazy(() => import('../features/tickets/TicketdataDash'));
const RevenueDash = lazy(() => import('../features/reports/RevenueDash'));
const ExpiredDash = lazy(() => import('../features/reports/ExpiredDash'));
const MongoDBDashboard = lazy(() => import('../features/database/MongoDBDashboard'));
const Dashboard = lazy(() => import('../features/partners/Dashboard'));
const CompanyManagement = lazy(() => import('../features/settings/CompanyManagement'));

// 2. Loading Fallback (Matches your Indigo-Purple Schema)
const PageLoader = () => (
  <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
    <div className="spinner-border text-primary" role="status" style={{ color: '#28675f' }}>
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);

function NewDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const contact = localStorage.getItem('contact');
    if (!contact) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  return (
    <div className="app-wrapper">
      <Navbar />
      
      <PermissionProvider>
        {/* Suspense handles the loading state of lazy components */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public/General Routes */}
            <Route path="/*" element={<DashFirstDiv />} />
            <Route path="/myprofile" element={<EmployeeProfile />} />
            <Route path="/master/*" element={<MasterDash />} />
            <Route path="/bulkuser/*" element={<BulkUserEntry />} />
            <Route path="/leadmanagment/*" element={<LeadDash />} />
            <Route path="/templates/*" element={<MessageTemplateCreator />} />
            <Route path="/reports/*" element={<Reports />} />
            <Route path="/tickets/*" element={<TicketdataDash />} />
            <Route path="/revenue/*" element={<RevenueDash />} />
            <Route path="/expired/*" element={<ExpiredDash />} />
            <Route path="/mongodb/*" element={<MongoDBDashboard />} />
            <Route path="/partnerview/*" element={<Dashboard />} />
            <Route path="/setting/*" element={<CompanyManagement />} />

            {/* Protected Routes with Permission Mapping */}
            <Route path="/adduser/*" element={
              <ProtectedRoute permission="ADD_CUSTOMER"><NewUserAdd /></ProtectedRoute>
            } />
            <Route path="/subscriber/*" element={
              <ProtectedRoute permission="VIEW_CUSTOMER"><ErrorBoundary><Subscriber /></ErrorBoundary></ProtectedRoute>
            } />
            <Route path="/employees/*" element={
              <ProtectedRoute permission="VIEW_EMP"><EmployeeDashboard /></ProtectedRoute>
            } />
            <Route path="/inventry/*" element={
              <ProtectedRoute permission="VIEW_INVENTORY"><InventryDash /></ProtectedRoute>
            } />
            <Route path="/networkrack/*" element={
              <ProtectedRoute permission="VIEW_RACK"><RackDashBoard /></ProtectedRoute>
            } />
            <Route path="/payrollandattendence/*" element={
              <ProtectedRoute permission={["VIEW_PAYOUT", "ACCOUNT_SECTION"]}><PayrollandAttendence /></ProtectedRoute>
            } />
          </Routes>
        </Suspense>
      </PermissionProvider>
    </div>
  );
}

export default NewDashboard;