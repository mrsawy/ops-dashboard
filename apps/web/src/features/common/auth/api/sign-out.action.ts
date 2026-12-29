import { apiClient } from '@/shared/api';

export const signOut = () => apiClient.post<void>('/auth/logout');
