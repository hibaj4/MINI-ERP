import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { claimsApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';

interface Claim {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
}

const ClientClaims = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);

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
    { header: 'Description', accessor: 'description' as keyof Claim },
    {
      header: 'Status',
      accessor: (row: Claim) => <StatusBadge status={row.status} />,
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Claims</h1>
        <Link
          to="/client/claims/create"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Create Claim
        </Link>
      </div>
      <DataTable data={claims} columns={columns} />
    </div>
  );
};

export default ClientClaims;

