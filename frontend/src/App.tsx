import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import SupervisorLayout from './layouts/SupervisorLayout';
import OperatorLayout from './layouts/OperatorLayout';
import ClientLayout from './layouts/ClientLayout';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import UserManagement from './pages/Admin/UserManagement';
import AdminLeads from './pages/Admin/Leads';
import AdminClients from './pages/Admin/Clients';
import AdminProducts from './pages/Admin/Products';
import AdminClaims from './pages/Admin/Claims';

// Supervisor Pages
import SupervisorDashboard from './pages/Supervisor/Dashboard';
import SupervisorLeads from './pages/Supervisor/Leads';
import SupervisorClients from './pages/Supervisor/Clients';
import SupervisorClaims from './pages/Supervisor/Claims';

// Operator Pages
import OperatorDashboard from './pages/Operator/Dashboard';
import OperatorLeads from './pages/Operator/Leads';
import OperatorClients from './pages/Operator/Clients';
import OperatorClaims from './pages/Operator/Claims';

// Client Pages
import ClientDashboard from './pages/Client/Dashboard';
import ClientProducts from './pages/Client/Products';
import ClientClaims from './pages/Client/Claims';
import CreateClaim from './pages/Client/CreateClaim';

function App() {
  const { user, isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
        />
        
        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout>
                <Routes>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="leads" element={<AdminLeads />} />
                  <Route path="clients" element={<AdminClients />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="claims" element={<AdminClaims />} />
                  <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Supervisor Routes */}
        <Route
          path="/supervisor/*"
          element={
            <ProtectedRoute allowedRoles={['SUPERVISOR']}>
              <SupervisorLayout>
                <Routes>
                  <Route path="dashboard" element={<SupervisorDashboard />} />
                  <Route path="leads" element={<SupervisorLeads />} />
                  <Route path="clients" element={<SupervisorClients />} />
                  <Route path="claims" element={<SupervisorClaims />} />
                  <Route path="*" element={<Navigate to="/supervisor/dashboard" replace />} />
                </Routes>
              </SupervisorLayout>
            </ProtectedRoute>
          }
        />

        {/* Operator Routes */}
        <Route
          path="/operator/*"
          element={
            <ProtectedRoute allowedRoles={['OPERATOR']}>
              <OperatorLayout>
                <Routes>
                  <Route path="dashboard" element={<OperatorDashboard />} />
                  <Route path="leads" element={<OperatorLeads />} />
                  <Route path="clients" element={<OperatorClients />} />
                  <Route path="claims" element={<OperatorClaims />} />
                  <Route path="*" element={<Navigate to="/operator/dashboard" replace />} />
                </Routes>
              </OperatorLayout>
            </ProtectedRoute>
          }
        />

        {/* Client Routes */}
        <Route
          path="/client/*"
          element={
            <ProtectedRoute allowedRoles={['CLIENT']}>
              <ClientLayout>
                <Routes>
                  <Route path="dashboard" element={<ClientDashboard />} />
                  <Route path="products" element={<ClientProducts />} />
                  <Route path="claims" element={<ClientClaims />} />
                  <Route path="claims/create" element={<CreateClaim />} />
                  <Route path="*" element={<Navigate to="/client/dashboard" replace />} />
                </Routes>
              </ClientLayout>
            </ProtectedRoute>
          }
        />

        {/* Root redirect */}
        <Route
          path="/"
          element={
            isAuthenticated && user ? (
              <Navigate
                to={
                  user.role === 'ADMIN'
                    ? '/admin/dashboard'
                    : user.role === 'SUPERVISOR'
                    ? '/supervisor/dashboard'
                    : user.role === 'OPERATOR'
                    ? '/operator/dashboard'
                    : '/client/dashboard'
                }
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

