import Layout from '../components/Layout';

interface SupervisorLayoutProps {
  children: React.ReactNode;
}

const SupervisorLayout: React.FC<SupervisorLayoutProps> = ({ children }) => {
  const navItems = [
    { path: '/supervisor/dashboard', label: 'Dashboard' },
    { path: '/supervisor/leads', label: 'Team Leads' },
    { path: '/supervisor/clients', label: 'Team Clients' },
    { path: '/supervisor/claims', label: 'Claims Review' },
  ];

  return <Layout navItems={navItems} title="Supervisor Panel">{children}</Layout>;
};

export default SupervisorLayout;

