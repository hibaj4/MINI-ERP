import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leadsApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  status: string;
  assignedTo: { firstName: string; lastName: string } | null;
}

const AdminLeads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await leadsApi.getAll();
      setLeads(response.data.data);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Name', accessor: (row: Lead) => `${row.firstName} ${row.lastName}` },
    { header: 'Email', accessor: 'email' as keyof Lead },
    { header: 'Phone', accessor: 'phone' as keyof Lead },
    { header: 'Company', accessor: 'company' as keyof Lead },
    {
      header: 'Status',
      accessor: (row: Lead) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Assigned To',
      accessor: (row: Lead) =>
        row.assignedTo ? `${row.assignedTo.firstName} ${row.assignedTo.lastName}` : 'Unassigned',
    },
  ];

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Leads</h1>
      <DataTable
        data={leads}
        columns={columns}
        onRowClick={(row) => navigate(`/admin/leads/${row.id}`)}
      />
    </div>
  );
};

export default AdminLeads;

