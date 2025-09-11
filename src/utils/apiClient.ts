// Cliente API para comunicación con el backend SQLite

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface QueryResult {
  success: boolean;
  data?: any[];
  error?: string;
  message?: string;
}

export interface ValidationResult {
  success: boolean;
  isValid?: boolean;
  error?: string;
}

export interface SchemaResult {
  success: boolean;
  tableName?: string;
  columns?: {
    name: string;
    type: string;
    notNull: boolean;
    primaryKey: boolean;
  }[];
  error?: string;
}

class APIClient {
  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async executeQuery(query: string): Promise<QueryResult> {
    try {
      return await this.makeRequest<QueryResult>('/query', {
        method: 'POST',
        body: JSON.stringify({ query }),
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error de conexión con el servidor'
      };
    }
  }

  async validateQuery(userQuery: string, expectedQuery: string): Promise<ValidationResult> {
    try {
      return await this.makeRequest<ValidationResult>('/validate', {
        method: 'POST',
        body: JSON.stringify({ userQuery, expectedQuery }),
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error de conexión con el servidor'
      };
    }
  }

  async getTableSchema(tableName: string): Promise<SchemaResult> {
    try {
      return await this.makeRequest<SchemaResult>(`/schema/${tableName}`);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error obteniendo esquema de tabla'
      };
    }
  }

  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    return await this.makeRequest<{ status: string; timestamp: string }>('/health');
  }
}

export const apiClient = new APIClient();