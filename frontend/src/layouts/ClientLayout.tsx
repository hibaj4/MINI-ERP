import Layout from '../components/Layout';

interface ClientLayoutProps {
  children: React.ReactNode;
}

const ClientLayout: React.FC<ClientLayoutProps> = ({ children }) => {
  const navItems = [
    { path: '/client/dashboard', label: 'Dashboard' },
    { path: '/client/products', label: 'My Products' },
    { path: '/client/claims', label: 'My Claims' },
  ];

  return <Layout navItems={navItems} title="Client Portal">{children}</Layout>;
};

export default ClientLayout;

