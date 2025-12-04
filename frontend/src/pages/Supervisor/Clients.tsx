import { useEffect, useState } from 'react';
import { clientsApi } from '../../api/services';
import DataTable from '../../components/DataTable';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  _count: { products: number };
}

const SupervisorClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await clientsApi.getAll();
      setClients(response.data.data);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Name', accessor: (row: Client) => `${row.firstName} ${row.lastName}` },
    { header: 'Email', accessor: 'email' as keyof Client },
    { header: 'Company', accessor: 'company' as keyof Client },
    {
      header: 'Products',
      accessor: (row: Client) => row._count?.products || 0,
    },
  ];

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Team Clients</h1>
      <DataTable data={clients} columns={columns} />
    </div>
  );
};

export default SupervisorClients;

