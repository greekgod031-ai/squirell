import axios from 'axios';

const API = axios.create({
  baseURL: 'https://squirell-oucd.onrender.com/api/',
});

export const fetchVehicles = (params = {}) => API.get('vehicles/', { params });

export const fetchVehicleById = (id) => API.get(`vehicles/${id}/`);

export const createVehicle = (formData) =>
  API.post('vehicles/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

export default API;