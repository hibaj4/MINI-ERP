import { useEffect, useState } from 'react';
import { leadsApi, clientsApi, claimsApi } from '../../api/services';

const SupervisorDashboard = () => {
  const [stats, setStats] = useState({
    leads: 0,
    clients: 0,
    claims: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [leadsRes, clientsRes, claimsRes] = await Promise.all([
          leadsApi.getAll(),
          clientsApi.getAll(),
          claimsApi.getAll(),
        ]);

        setStats({
          leads: leadsRes.data.data.length,
          clients: clientsRes.data.data.length,
          claims: claimsRes.data.data.length,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Supervisor Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">Team Leads</h3>
          <p className="text-3xl font-bold mt-2">{stats.leads}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">Team Clients</h3>
          <p className="text-3xl font-bold mt-2">{stats.clients}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm font-medium">Claims Review</h3>
          <p className="text-3xl font-bold mt-2">{stats.claims}</p>
        </div>
      </div>
    </div>
  );
};

export default SupervisorDashboard;

