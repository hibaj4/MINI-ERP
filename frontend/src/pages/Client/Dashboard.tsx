import { useEffect, useState } from 'react';
import { clientsApi, claimsApi } from '../../api/services';
import { useAuthStore } from '../../store/authStore';

const ClientDashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    products: 0,
    claims: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Find client by email
        const clientsRes = await clientsApi.getAll();
        const client = clientsRes.data.data.find((c: any) => c.email === user?.email);
        
        if (client) {
          const [productsRes, claimsRes] = await Promise.all([
            clientsApi.getProducts(client.id),
            claimsApi.getAll(),
          ]);

          setStats({
            products: productsRes.data.data.length,
            claims: claimsRes.data.data.length,
          });
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Welcome, {user?.firstName}!</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">My Products</h3>
          <p className="text-3xl font-bold mt-2">{stats.products}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">My Claims</h3>
          <p className="text-3xl font-bold mt-2">{stats.claims}</p>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;

