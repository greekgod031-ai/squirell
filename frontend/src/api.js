export const API_ORIGIN = 'https://squirell-oucd.onrender.com';
const VEHICLES_API = `${API_ORIGIN}/api/vehicles`;

export const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

// Match the exact storage key your AuthContext.jsx uses for the login token
const getAuthHeaders = () => {
  const token =
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('squirrel_token') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('squirrel_token');
  return token ? { Authorization: `Token ${token}` } : {};
};

export const createVehicle = (formData) =>
  axios.post(`${VEHICLES_API}/`, formData, {
    headers: { ...getAuthHeaders() },
  });

export const getMyListings = () =>
  axios.get(`${VEHICLES_API}/my-listings/`, {
    headers: { ...getAuthHeaders() },
  });

export const updateVehicle = (id, data) =>
  axios.patch(`${VEHICLES_API}/${id}/`, data, {
    headers: { ...getAuthHeaders() },
  });

export const deleteVehicle = (id) =>
  axios.delete(`${VEHICLES_API}/${id}/`, {
    headers: { ...getAuthHeaders() },
  });