const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

function getToken() {
  return localStorage.getItem('carepin_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (options.rawResponse) {
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || 'Request failed');
    }
    return response;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  // Doctors
  searchDoctors: (specialization = '') => {
    const query = specialization ? `?specialization=${encodeURIComponent(specialization)}` : '';
    return request(`/doctors${query}`);
  },

  // Patients
  getMyProfile: () => request('/patients/me'),
  updateMyProfile: (payload) =>
    request('/patients/me', { method: 'PUT', body: JSON.stringify(payload) }),
  getPatientProfile: (patientId) => request(`/patients/${patientId}`),

  // Appointments
  createAppointment: (payload) =>
    request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  listAppointments: (status = '') => {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/appointments${query}`);
  },
  updateAppointmentStatus: (id, status) =>
    request(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Reports
  uploadReport: (formData) =>
    request('/reports', { method: 'POST', body: formData }),
  listReports: (patientId) => {
    const query = patientId ? `?patientId=${encodeURIComponent(patientId)}` : '';
    return request(`/reports${query}`);
  },
  fetchReportBlob: async (id) => {
    const res = await request(`/reports/${id}/download`, { rawResponse: true });
    return res.blob();
  },
  downloadReport: async (id, filename) => {
    const res = await request(`/reports/${id}/download`, { rawResponse: true });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `report-${id}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  deleteReport: (id) => request(`/reports/${id}`, { method: 'DELETE' }),

  // Doctor Notes
  getAppointmentNotes: (appointmentId) =>
    request(`/appointments/${appointmentId}/notes`),
  addDoctorNote: (appointmentId, note) =>
    request(`/appointments/${appointmentId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note }),
    }),
  updateDoctorNote: (noteId, note) =>
    request(`/notes/${noteId}`, {
      method: 'PUT',
      body: JSON.stringify({ note }),
    }),
  deleteDoctorNote: (noteId) =>
    request(`/notes/${noteId}`, { method: 'DELETE' }),
};
