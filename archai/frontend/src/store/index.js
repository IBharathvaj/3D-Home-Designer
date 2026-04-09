import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

// ─── Auth Store ───
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          set({ user: data.user, token: data.token, isLoading: false });
          return true;
        } catch (err) {
          set({ error: err.response?.data?.message || 'Login failed', isLoading: false });
          return false;
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await api.post('/auth/register', { name, email, password });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          set({ user: data.user, token: data.token, isLoading: false });
          return true;
        } catch (err) {
          set({ error: err.response?.data?.message || 'Registration failed', isLoading: false });
          return false;
        }
      },

      logout: () => {
        delete api.defaults.headers.common['Authorization'];
        set({ user: null, token: null });
      },

      initAuth: () => {
        const token = get().token;
        if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      },

      clearError: () => set({ error: null })
    }),
    { name: 'archai-auth', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);

// ─── Design Store ───
export const useDesignStore = create((set, get) => ({
  designs: [],
  currentDesign: null,
  selectedRoomId: null,
  isLoading: false,
  isSaving: false,
  activeTab: 'properties', // properties | cost | simulate | ai
  viewMode: '3d',          // 3d | floorplan | section
  activeStyle: 'modern',

  fetchDesigns: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/designs');
      set({ designs: data.designs, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
    }
  },

  createDesign: async (payload) => {
    try {
      const { data } = await api.post('/designs', payload);
      set((s) => ({ designs: [data.design, ...s.designs] }));
      return data.design;
    } catch (err) {
      throw err;
    }
  },

  loadDesign: async (id) => {
    set({ isLoading: true });
    try {
      const { data } = await api.get(`/designs/${id}`);
      set({ currentDesign: data.design, isLoading: false });
      return data.design;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  saveDesign: async () => {
    const { currentDesign } = get();
    if (!currentDesign) return;
    set({ isSaving: true });
    try {
      const { data } = await api.put(`/designs/${currentDesign._id}`, currentDesign);
      set((s) => ({
        currentDesign: data.design,
        isSaving: false,
        designs: s.designs.map(d => d._id === data.design._id ? data.design : d)
      }));
      return data.design;
    } catch (err) {
      set({ isSaving: false });
      throw err;
    }
  },

  updateCurrentDesign: (updates) => {
    set((s) => ({
      currentDesign: s.currentDesign ? { ...s.currentDesign, ...updates } : null
    }));
  },

  updateRoom: (roomId, updates) => {
    set((s) => {
      if (!s.currentDesign) return s;
      const rooms = s.currentDesign.rooms.map(r => r.id === roomId ? { ...r, ...updates } : r);
      return { currentDesign: { ...s.currentDesign, rooms } };
    });
  },

  addRoom: (room) => {
    set((s) => {
      if (!s.currentDesign) return s;
      return { currentDesign: { ...s.currentDesign, rooms: [...s.currentDesign.rooms, room] } };
    });
  },

  deleteRoom: (roomId) => {
    set((s) => {
      if (!s.currentDesign) return s;
      return {
        currentDesign: { ...s.currentDesign, rooms: s.currentDesign.rooms.filter(r => r.id !== roomId) },
        selectedRoomId: s.selectedRoomId === roomId ? null : s.selectedRoomId
      };
    });
  },

  deleteDesign: async (id) => {
    try {
      await api.delete(`/designs/${id}`);
      set((s) => ({ designs: s.designs.filter(d => d._id !== id) }));
    } catch (err) {
      throw err;
    }
  },

  duplicateDesign: async (id) => {
    try {
      const { data } = await api.post(`/designs/${id}/duplicate`);
      set((s) => ({ designs: [data.design, ...s.designs] }));
      return data.design;
    } catch (err) {
      throw err;
    }
  },

  saveVersion: async (label) => {
    const { currentDesign } = get();
    if (!currentDesign) return;
    try {
      await api.post(`/designs/${currentDesign._id}/version`, { label });
    } catch (err) {
      throw err;
    }
  },

  setSelectedRoom: (id) => set({ selectedRoomId: id }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setViewMode: (mode) => set({ viewMode: mode }),
}));
