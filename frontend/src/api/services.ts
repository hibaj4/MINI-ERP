import api from './axios';

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

// Users
export const usersApi = {
  getAll: () => api.get('/users'),
  getById: (id: string) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  deactivate: (id: string) => api.delete(`/users/${id}`),
  assignOperator: (supervisorId: string, operatorId: string) =>
    api.post(`/users/${supervisorId}/operators/${operatorId}`),
  getSupervisorOperators: (supervisorId: string) =>
    api.get(`/users/${supervisorId}/operators`),
};

// Leads
export const leadsApi = {
  getAll: () => api.get('/leads'),
  getById: (id: string) => api.get(`/leads/${id}`),
  create: (data: any) => api.post('/leads', data),
  update: (id: string, data: any) => api.put(`/leads/${id}`, data),
  delete: (id: string) => api.delete(`/leads/${id}`),
  assign: (id: string, operatorId: string) =>
    api.post(`/leads/${id}/assign`, { operatorId }),
  convert: (id: string, data: any) => api.post(`/leads/${id}/convert`, data),
  getComments: (id: string) => api.get(`/leads/${id}/comments`),
  addComment: (id: string, content: string) =>
    api.post(`/leads/${id}/comments`, { content }),
};

// Clients
export const clientsApi = {
  getAll: () => api.get('/clients'),
  getById: (id: string) => api.get(`/clients/${id}`),
  create: (data: any) => api.post('/clients', data),
  update: (id: string, data: any) => api.put(`/clients/${id}`, data),
  getProducts: (id: string) => api.get(`/clients/${id}/products`),
  assignProduct: (id: string, productId: string, notes?: string) =>
    api.post(`/clients/${id}/products`, { productId, notes }),
  removeProduct: (id: string, productId: string) =>
    api.delete(`/clients/${id}/products/${productId}`),
  getIncome: (id: string) => api.get(`/clients/${id}/income`),
  getComments: (id: string) => api.get(`/clients/${id}/comments`),
  addComment: (id: string, content: string) =>
    api.post(`/clients/${id}/comments`, { content }),
  getActivity: (id: string) => api.get(`/clients/${id}/activity`),
};

// Products
export const productsApi = {
  getAll: (includeInactive?: boolean) =>
    api.get('/products', { params: { includeInactive } }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// Claims
export const claimsApi = {
  getAll: () => api.get('/claims'),
  getById: (id: string) => api.get(`/claims/${id}`),
  create: (data: any) => api.post('/claims', data),
  update: (id: string, data: any) => api.put(`/claims/${id}`, data),
  assign: (id: string, assigneeId: string) =>
    api.post(`/claims/${id}/assign`, { assigneeId }),
  updateStatus: (id: string, status: string) =>
    api.put(`/claims/${id}/status`, { status }),
  getComments: (id: string) => api.get(`/claims/${id}/comments`),
  addComment: (id: string, content: string) =>
    api.post(`/claims/${id}/comments`, { content }),
  uploadFile: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/claims/${id}/files`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getFiles: (id: string) => api.get(`/claims/${id}/files`),
  downloadFile: (id: string, fileId: string) =>
    api.get(`/claims/${id}/files/${fileId}/download`, { responseType: 'blob' }),
  deleteFile: (id: string, fileId: string) =>
    api.delete(`/claims/${id}/files/${fileId}`),
};

