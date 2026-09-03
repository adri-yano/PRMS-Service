import axios from 'axios';
import {
  Supplier,
  SupplierRequest,
  SupplierSummary,
  PagedResponse,
  SupplierFilter,
} from '../types/supplier';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const supplierApi = {
  createSupplier: async (data: SupplierRequest): Promise<Supplier> => {
    const response = await api.post('/suppliers', data);
    return response.data.data;
  },

  getSupplier: async (id: string): Promise<Supplier> => {
    const response = await api.get(`/suppliers/${id}`);
    return response.data.data;
  },

  searchSuppliers: async (filters: SupplierFilter): Promise<PagedResponse<SupplierSummary>> => {
    const params = new URLSearchParams();
    if (filters.status)    params.append('status',    filters.status);
    if (filters.category)  params.append('category',  filters.category);
    if (filters.search)    params.append('search',    filters.search);
    if (filters.page  !== undefined) params.append('page',   filters.page.toString());
    if (filters.size  !== undefined) params.append('size',   filters.size.toString());
    if (filters.sortBy)    params.append('sortBy',    filters.sortBy);
    if (filters.direction) params.append('direction', filters.direction);
    const response = await api.get(`/suppliers?${params.toString()}`);
    return response.data.data;
  },

  updateSupplier: async (id: string, data: SupplierRequest): Promise<Supplier> => {
    const response = await api.put(`/suppliers/${id}`, data);
    return response.data.data;
  },

  updateSupplierStatus: async (id: string, status: string): Promise<void> => {
    await api.patch(`/suppliers/${id}/status?status=${status}`);
  },

  deleteSupplier: async (id: string): Promise<void> => {
    await api.delete(`/suppliers/${id}`);
  },
};
