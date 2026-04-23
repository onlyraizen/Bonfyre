import { create } from 'zustand';
import { messageApi } from '../api/messageApi';

const useMessageStore = create((set) => ({
  conversations: [],
  unreadTotal: 0,
  loading: false,

  loadConversations: async () => {
    set({ loading: true });
    try {
      const data = await messageApi.getConversations();
      const unreadTotal = data.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
      set({ conversations: data, unreadTotal, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  loadUnreadCount: async () => {
    try {
      const count = await messageApi.getUnreadCount();
      set({ unreadTotal: count });
    } catch {}
  },

  markConversationRead: (friendId) => {
    set((state) => {
      const updated = state.conversations.map((c) =>
        c.friend.id === friendId ? { ...c, unreadCount: 0 } : c
      );
      const unreadTotal = updated.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
      return { conversations: updated, unreadTotal };
    });
  },

  reset: () => set({ conversations: [], unreadTotal: 0, loading: false }),
}));

export default useMessageStore;