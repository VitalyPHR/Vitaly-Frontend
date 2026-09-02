import { createContext } from 'react';

export type User = {
  id: string;
  email: string;
  role: 'USUARIO_PRINCIPAL' | 'ADMIN' | 'CAREGIVER' | 'DEPENDENTE';
};

export interface AuthContextData {
  user: User | null;
  isLoading: boolean; // true enquanto verifica autenticação inicial
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterData) => Promise<unknown>;
  logout: () => Promise<void>;
  fetchProfile: () => Promise<User | null>;
}

export interface RegisterData {
  email: string;
  password1: string;
  password2: string;
  full_name: string;
  cpf?: string;
  gender_biologic: 'M' | 'F';
  date_of_birth: string;
  terms_accepted: boolean;
  marketing_consent?: boolean;
}

export const AuthContext = createContext<AuthContextData | undefined>(undefined);