import { create } from 'zustand';
import { postApi } from '../api/postApi';

const usePostStore = create((set, get) => ({
  feed: [],
  loadingFeed: false,

  loadFeed: async () => {
    set({ loadingFeed: true });
    try {
      const data = await postApi.getFeed();
      set({ feed: data, loadingFeed: false });
    } catch {
      set({ loadingFeed: false });
    }
  },

  addPost: (post) => {
    set((state) => ({ feed: [post, ...state.feed] }));
  },

  updatePost: (updated) => {
    set((state) => ({
      feed: state.feed.map((p) => (p.id === updated.id ? updated : p)),
    }));
  },

  removePost: (id) => {
    set((state) => ({ feed: state.feed.filter((p) => p.id !== id) }));
  },

  reset: () => set({ feed: [], loadingFeed: false }),
}));

export default usePostStore;