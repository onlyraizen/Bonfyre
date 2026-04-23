import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import useAuthStore from './store/authStore';
import useFriendStore from './store/friendStore';
import usePostStore from './store/postStore';

function App() {
  const loadUser = useAuthStore((state) => state.loadUser);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loadFriends = useFriendStore((state) => state.loadFriends);
  const loadPending = useFriendStore((state) => state.loadPending);
  const resetFriends = useFriendStore((state) => state.reset);
  const resetPosts = usePostStore((state) => state.reset);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (isAuthenticated) {
      loadFriends();
      loadPending();
    } else {
      resetFriends();
      resetPosts();
    }
  }, [isAuthenticated, loadFriends, loadPending, resetFriends, resetPosts]);

  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#2b2d31',
            color: '#f2f3f5',
            border: '1px solid #3f4147',
          },
          success: {
            iconTheme: {
              primary: '#23a559',
              secondary: '#f2f3f5',
            },
          },
          error: {
            iconTheme: {
              primary: '#f23f43',
              secondary: '#f2f3f5',
            },
          },
        }}
      />
    </>
  );
}

export default App;