// src/services/authService.ts

import api from '../lib/axios';

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/auth/login/', { email, password });
    console.log('Login successful:', response.data);
    return response.data;
  },

  async socialLogin(provider: 'google' | 'facebook' | 'apple', accessToken: string, idToken?: string): Promise<LoginResponse> {
    const payload: Record<string, string> = {
      provider,
      access_token: accessToken,
    };

    if (idToken) {
      payload.id_token = idToken;
    }

    const response = await api.post<LoginResponse>('/auth/social/login/', payload);
    console.log('Vitaly login successful:', response.data);
    return response.data;
  },

  async register(data: {
    email: string;
    password1: string;
    password2: string;
    full_name: string;
    cpf?: string;
    gender_biologic: 'M' | 'F';
    date_of_birth: string;
    terms_accepted: boolean;
    marketing_consent?: boolean;
  }) {
    const response = await api.post('/auth/register/', data);
    console.log('Registration successful:', response.data);
    return response.data;
  },

  async logout() {
    // O cookie de refresh será invalidado no backend.
    // Frontend apenas limpa estado local.
    await api.post('/auth/logout/');
    console.log('Logout successful');
    // Remove dados do usuário do contexto/estado
  },

  async passwordReset(
    data: {
      email: string
    }
  ) {
    await api.post('/auth/password/reset/', data);
    console.log('Email Enviado!')
  },

  async passwordResetConfirm(data:{
    token: string,
    new_password1: string,
    new_password2: string
  }) {
    await api.post('/auth/password/reset/confirm/', data)
    console.log("Senha resetada!");
    
  },

  async passwordChange(data: {
    new_password1: string;
    new_password2: string;
  }) {
    const response = await api.post<{ detail: string }>(
      '/auth/password/change/',
      data,
    );
    return response.data;
  },

  async getProfile() {
    const response = await api.get('/auth/user/');
    console.log('Profile retrieved:', response.data);
    return response.data;
  },
};