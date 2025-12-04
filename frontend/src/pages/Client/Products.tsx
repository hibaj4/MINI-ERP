import { useEffect, useState } from 'react';
import { clientsApi } from '../../api/services';
import { useAuthStore } from '../../store/authStore';
import DataTable from '../../components/DataTable';

interface Product {
  id: string;
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
  };
  assignedAt: string;
}

const ClientProducts = () => {
  const { user } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const clientsRes = await clientsApi.getAll();
      const client = clientsRes.data.data.find((c: any) => c.email === user?.email);
      
      if (client) {
        const response = await clientsApi.getProducts(client.id);
        setProducts(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Product Name', accessor: (row: Product) => row.product.name },
    { header: 'Description', accessor: (row: Product) => row.product.description },
    {
      header: 'Price',
      accessor: (row: Product) => `$${Number(row.product.price).toFixed(2)}`,
    },
    { header: 'Category', accessor: (row: Product) => row.product.category },
    {
      header: 'Assigned',
      accessor: (row: Product) => new Date(row.assignedAt).toLocaleDateString(),
    },
  ];

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Products</h1>
      <DataTable data={products} columns={columns} />
    </div>
  );
};

export default ClientProducts;

