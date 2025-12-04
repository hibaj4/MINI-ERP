import Layout from '../components/Layout';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard' },
    { path: '/admin/users', label: 'User Management' },
    { path: '/admin/leads', label: 'Leads' },
    { path: '/admin/clients', label: 'Clients' },
    { path: '/admin/products', label: 'Products' },
    { path: '/admin/claims', label: 'Claims' },
  ];

  return <Layout navItems={navItems} title="Admin Panel">{children}</Layout>;
};

export default AdminLayout;

