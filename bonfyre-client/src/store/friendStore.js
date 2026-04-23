import { create } from 'zustand';
import { friendApi } from '../api/friendApi';

const useFriendStore = create((set, get) => ({
  // ─── State ───────────────────────────────
  friends: [],
  pendingRequests: [],
  loadingFriends: false,
  loadingPending: false,

  // ─── Actions ─────────────────────────────

  loadFriends: async () => {
    set({ loadingFriends: true });
    try {
      const data = await friendApi.listFriends();
      set({ friends: data, loadingFriends: false });
    } catch {
      set({ loadingFriends: false });
    }
  },

  loadPending: async () => {
    set({ loadingPending: true });
    try {
      const data = await friendApi.listPending();
      set({ pendingRequests: data, loadingPending: false });
    } catch {
      set({ loadingPending: false });
    }
  },

  sendRequest: async (addresseeId) => {
    const dto = await friendApi.sendRequest(addresseeId);
    set((state) => ({
      pendingRequests: [...state.pendingRequests, dto],
    }));
    return dto;
  },

  acceptRequest: async (friendshipId) => {
    const dto = await friendApi.accept(friendshipId);
    set((state) => ({
      pendingRequests: state.pendingRequests.filter((r) => r.id !== friendshipId),
      friends: [dto, ...state.friends],
    }));
    return dto;
  },

  removeFriendship: async (friendshipId) => {
    await friendApi.remove(friendshipId);
    set((state) => ({
      pendingRequests: state.pendingRequests.filter((r) => r.id !== friendshipId),
      friends: state.friends.filter((f) => f.id !== friendshipId),
    }));
  },

  /**
   * Clear all friend state (used on logout).
   */
  reset: () => {
    set({
      friends: [],
      pendingRequests: [],
      loadingFriends: false,
      loadingPending: false,
    });
  },

  /**
   * Count of pending incoming requests — used for the badge on the Friends nav icon.
   */
  incomingCount: () => {
    return get().pendingRequests.filter((r) => r.direction === 'incoming').length;
  },
}));

export default useFriendStore;