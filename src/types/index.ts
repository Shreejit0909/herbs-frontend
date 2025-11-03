export interface User {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: 'collector' | 'processor' | 'manufacturer' | 'consumer';
  wallet_address?: string;
  license_number?: string;
  organization_name?: string;
  created_at: string;
}

export interface Herb {
  id: string;
  common_name: string;
  scientific_name: string;
  sanskrit_name?: string;
  medicinal_uses: string[];
  description?: string;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
  district?: string;
  state?: string;
  accuracy?: number;
}

export interface BlockchainData {
  transaction_hash: string;
  block_number: number;
  contract_address: string;
  network: string;
  verified: boolean;
  timestamp: string;
}

export interface IPFSData {
  ipfs_hash: string;
  gateway_url: string;
  metadata: any;
}

export interface Collection {
  id: string;
  batch_id: string;
  herb: Herb;
  quantity: number;
  unit: string;
  harvest_date: string;
  harvest_method: 'wild' | 'cultivated' | 'organic';
  location: LocationData;
  collector: User;
  notes?: string;
  photos: string[];
  certifications: string[];
  is_organic: boolean;
  status: 'recorded' | 'processing' | 'manufactured' | 'verified';
  blockchain?: BlockchainData;
  ipfs?: IPFSData;
  created_at: string;
}

export interface CollectionListItem {
  id: string;
  batch_id: string;
  herb_name: string;
  herb_scientific_name: string;
  quantity: number;
  unit: string;
  harvest_date: string;
  location: LocationData;
  status: string;
  is_organic: boolean;
  created_at: string;
}

export interface TimelineEvent {
  event_type: string;
  title: string;
  description: string;
  timestamp: string;
  location?: LocationData;
  actor: string;
  photos: string[];
}

export interface TraceabilityData {
  collection: Collection;
  timeline: TimelineEvent[];
  total_events: number;
}