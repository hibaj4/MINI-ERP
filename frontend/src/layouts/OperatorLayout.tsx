import Layout from '../components/Layout';

interface OperatorLayoutProps {
  children: React.ReactNode;
}

const OperatorLayout: React.FC<OperatorLayoutProps> = ({ children }) => {
  const navItems = [
    { path: '/operator/dashboard', label: 'Dashboard' },
    { path: '/operator/leads', label: 'My Leads' },
    { path: '/operator/clients', label: 'My Clients' },
    { path: '/operator/claims', label: 'Assigned Claims' },
  ];

  return <Layout navItems={navItems} title="Operator Panel">{children}</Layout>;
};

export default OperatorLayout;

