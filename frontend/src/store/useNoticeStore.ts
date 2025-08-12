import { create } from 'zustand';

interface Notice {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  important: boolean;
  hostelId: string;
  authorId: string;
}

interface NoticeStore {
  notices: Notice[];
  loading: boolean;
  error: string | null;
  fetchNotices: (hostelId: string) => Promise<void>;
  createNotice: (notice: Omit<Notice, 'id' | 'createdAt'>) => Promise<void>;
  updateNotice: (id: string, notice: Partial<Notice>) => Promise<void>;
  deleteNotice: (id: string) => Promise<void>;
}

export const useNoticeStore = create<NoticeStore>((set) => ({
  notices: [],
  loading: false,
  error: null,

  fetchNotices: async (hostelId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`/api/notices?hostelId=${hostelId}`);
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.message || 'Failed to fetch notices');
      
      set({ notices: data.notices });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  createNotice: async (notice) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notice),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.message || 'Failed to create notice');
      
      set((state) => ({
        notices: [...state.notices, data.notice],
      }));
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  updateNotice: async (id: string, notice: Partial<Notice>) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`/api/notices/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notice),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.message || 'Failed to update notice');
      
      set((state) => ({
        notices: state.notices.map((n) =>
          n.id === id ? { ...n, ...notice } : n
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  deleteNotice: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`/api/notices/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.message || 'Failed to delete notice');
      
      set((state) => ({
        notices: state.notices.filter((notice) => notice.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },
}));
