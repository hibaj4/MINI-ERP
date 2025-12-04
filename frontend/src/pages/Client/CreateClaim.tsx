import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { claimsApi, clientsApi } from '../../api/services';
import { useAuthStore } from '../../store/authStore';

const CreateClaim = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Find client by email
      const clientsRes = await clientsApi.getAll();
      const client = clientsRes.data.data.find((c: any) => c.email === user?.email);

      if (!client) {
        throw new Error('Client profile not found');
      }

      // Create claim
      const claimRes = await claimsApi.create({
        title: formData.title,
        description: formData.description,
        clientId: client.id,
      });

      // Upload file if provided
      if (file) {
        await claimsApi.uploadFile(claimRes.data.data.id, file);
      }

      navigate('/client/claims');
    } catch (err: any) {
      setError(err.message || 'Failed to create claim');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Create Claim</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
            rows={5}
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Attach File (PDF, JPG, PNG)</label>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            accept=".pdf,.jpg,.jpeg,.png"
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Claim'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/client/claims')}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateClaim;

