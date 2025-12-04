import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { claimsApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';

interface Claim {
  id: string;
  title: string;
  status: string;
  client: { firstName: string; lastName: string };
  assignedTo: { firstName: string; lastName: string } | null;
  createdAt: string;
}

const AdminClaims = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const response = await claimsApi.getAll();
      setClaims(response.data.data);
    } catch (error) {
      console.error('Failed to fetch claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Title', accessor: 'title' as keyof Claim },
    {
      header: 'Client',
      accessor: (row: Claim) => `${row.client.firstName} ${row.client.lastName}`,
    },
    {
      header: 'Status',
      accessor: (row: Claim) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Assigned To',
      accessor: (row: Claim) =>
        row.assignedTo ? `${row.assignedTo.firstName} ${row.assignedTo.lastName}` : 'Unassigned',
    },
    {
      header: 'Created',
      accessor: (row: Claim) => new Date(row.createdAt).toLocaleDateString(),
    },
  ];

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Claims</h1>
      <DataTable
        data={claims}
        columns={columns}
        onRowClick={(row) => navigate(`/admin/claims/${row.id}`)}
      />
    </div>
  );
};

export default AdminClaims;

