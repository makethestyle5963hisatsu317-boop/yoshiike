export interface Client {
  id: number
  company_name: string
  contact_name?: string
  title?: string
  phone?: string
  email?: string
  address?: string
  print_purpose?: string
  preferred_paper?: string
  common_specs?: string
  budget_range?: string
  printing_machines?: string
  notes?: string
  started_at?: string
  created_at: string
  updated_at: string
}

export interface ClientPhoto {
  id: number
  client_id: number
  filename: string
  photo_type: 'business_card' | 'document' | 'general'
  created_at: string
}

export interface ExtractedClientInfo {
  company_name?: string
  contact_name?: string
  title?: string
  phone?: string
  email?: string
  address?: string
  print_purpose?: string
  preferred_paper?: string
  common_specs?: string
  budget_range?: string
  printing_machines?: string
  notes?: string
  confidence: 'high' | 'medium' | 'low'
  raw_text?: string
}

export type ClientFormData = Omit<Client, 'id' | 'created_at' | 'updated_at'>

export interface ClientConsumable {
  id: number
  client_id: number
  category: string
  maker?: string
  model_number: string
  machine_name?: string
  notes?: string
  created_at: string
}

export type ConsumableFormData = Omit<ClientConsumable, 'id' | 'client_id' | 'created_at'>

export interface TonerLevel {
  id: number
  client_id: number
  machine_name?: string
  black_pct?: number
  magenta_pct?: number
  cyan_pct?: number
  yellow_pct?: number
  photo_filename?: string
  notes?: string
  scanned_at: string
}

export interface ExtractedTonerLevels {
  machine_name?: string
  black_pct?: number
  magenta_pct?: number
  cyan_pct?: number
  yellow_pct?: number
  confidence: 'high' | 'medium' | 'low'
  notes?: string
}
