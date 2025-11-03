import api from './api';
import { Collection, CollectionListItem, TraceabilityData, Herb } from '../types';

interface CreateCollectionData {
  herb_id: string;
  quantity: number;
  unit: string;
  harvest_date: string;
  harvest_method: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
    district?: string;
    state?: string;
    accuracy?: number;
  };
  notes?: string;
  photos?: string[];
  certifications?: string[];
  is_organic: boolean;
  blockchain_verify: boolean;
}

export const collectionService = {
  getHerbs: async (): Promise<Herb[]> => {
    const response = await api.get('/herbs');
    return response.data;
  },

  createCollection: async (data: CreateCollectionData): Promise<Collection> => {
    const response = await api.post('/collection', data);
    return response.data;
  },

  getMyCollections: async (): Promise<CollectionListItem[]> => {
    const response = await api.get('/collection/my');
    return response.data;
  },

  getCollectionDetail: async (batchId: string): Promise<Collection> => {
    const response = await api.get(`/collection/${batchId}`);
    return response.data;
  },

  getTraceability: async (batchId: string): Promise<TraceabilityData> => {
    const response = await api.get(`/collection/${batchId}/trace`);
    return response.data;
  },

  getQRCode: async (batchId: string): Promise<any> => {
    const response = await api.get(`/collection/${batchId}/qrcode`);
    return response.data;
  },
};