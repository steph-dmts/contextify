export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Context {
  id: string;
  name: string;
  description: string;
  schema_definition: {
    required: string[];
    optional: string[];
  };
}

export interface Identity {
  id: string;
  user_id: string;
  context_id: string;
  context_name: string;
  attributes: Record<string, string>;
  locale: string;
  completeness_score: number;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface Permission {
  id: string;
  application_id: string;
  app_name: string;
  context_id: string;
  context_name: string;
  granted_at: string;
}

export interface AuditLogEntry {
  id: string;
  app_name: string | null;
  context_requested: string;
  action: string;
  result: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
  timestamp: string;
}
