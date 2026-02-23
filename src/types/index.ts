export interface Patient {
  id: number;
  full_name: string;
  date_of_birth: string;
  email: string;
}

export interface Consultation {
  id: number;
  patient: Patient;
  symptoms: string;
  diagnosis: string | null;
  created_at: string;
  ai_summary: string | null;
}

export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface TokenPair {
  access: string;
  refresh: string;
}
