import { request } from '../../services/api';
export const dashboardApi = {
  stats: () => request('/api/dashboard/stats'),
  analytics: () => request('/api/dashboard/analytics'),
};
