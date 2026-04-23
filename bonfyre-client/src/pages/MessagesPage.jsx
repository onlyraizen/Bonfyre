import { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, MessageSquare, Loader2, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { messageApi } from '../api/messageApi';
import useAuthStore from '../store/authStore';
import useMessageStore from '../store/messageStore';
import useFriendStore from '../store/friendStore';
import AppShell from '../components/layout/AppShell';
import Avatar from '../components/ui/Avatar';
import { formatShortRelative, formatStatus } from '../utils/formatDate';

const POLL_INTERVAL = 5000;

export default function MessagesPage() {
  const { friendId: friendIdParam } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { conversations, loading, loadConversations, markConversationRead } = useMessageStore();
  const { friends, loadFriends } = useFriendStore();

  const [showNewChatModal, setShowNewChatModal] = useState(false);

  const activeFriendId = friendIdParam ? parseInt(friendIdParam, 10) : null;
  const activeConversation = conversations.find((c) => c.friend.id === activeFriendId);

  // If you jump to /messages/:friendId and don't have a conversation with them yet,
  // find the friend info from the friends list for the header.
  const friendFromList = useMemo(() => {
    if (!activeFriendId) return null;
    const match = friends.find((f) => f.user.id === activeFriendId);
    return match?.user || null;
  }, [activeFriendId, friends]);

  const activeFriend = activeConversation?.friend || friendFromList;

  useEffect(() => {
    loadConversations();
    loadFriends();
    const interval = setInterval(loadConversations, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [loadConversations, loadFriends]);

  // Friends who already have a conversation
  const conversationFriendIds = new Set(conversations.map((c) => c.friend.id));
  // Friends you haven't messaged yet
  const friendsWithoutConvo = friends.filter(
    (f) => !conversationFriendIds.has(f.user.id)
  );

  return (
    <AppShell pageTitle="Messages">
      <div className="flex h-full overflow-hidden">
        {/* ── Conversations sidebar ────────────── */}
        <aside className="w-72 border-r border-discord-border bg-discord-bg-dark flex flex-col overflow-hidden flex-shrink-0">
          <div className="flex items-center justify-between p-3 border-b border-discord-border">
            <h2 className="text-xs font-bold uppercase text-discord-text-secondary tracking-wide">
              Direct Messages
            </h2>
            <button
              onClick={() => setShowNewChatModal(true)}
              className="p-1 rounded hover:bg-discord-bg-hover text-discord-text-muted hover:text-discord-text-primary transition-colors"
              aria-label="New message"
              title="Start a new conversation"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading && conversations.length === 0 && (
              <div className="p-4 text-sm text-discord-text-muted animate-pulse text-center">
                Loading...
              </div>
            )}

            {!loading && conversations.length === 0 && (
              <div className="p-4 text-sm text-discord-text-muted text-center">
                No conversations yet.
                {friends.length > 0 && (
                  <>
                    <br />
                    <button
                      onClick={() => setShowNewChatModal(true)}
                      className="text-discord-primary hover:underline mt-2 inline-block"
                    >
                      Start one now →
                    </button>
                  </>
                )}
              </div>
            )}

            {conversations.map((conv) => {
              const isActive = conv.friend.id === activeFriendId;
              return (
                <button
                  key={conv.friend.id}
                  onClick={() => navigate(`/messages/${conv.friend.id}`)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors
                    ${isActive ? 'bg-discord-primary/20' : 'hover:bg-discord-bg-hover'}
                  `}
                >
                  <Avatar
                    username={conv.friend.username}
                    displayName={conv.friend.displayName}
                    status={conv.friend.status}
                    avatarUrl={conv.friend.avatarUrl}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-discord-text-primary truncate">
                        {conv.friend.displayName || conv.friend.username}
                      </span>
                      <span className="text-xs text-discord-text-muted flex-shrink-0 ml-2">
                        {formatShortRelative(conv.lastMessageAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs truncate ${
                        conv.unreadCount > 0 && !conv.lastMessageIsMine
                          ? 'text-discord-text-primary font-semibold'
                          : 'text-discord-text-muted'
                      }`}>
                        {conv.lastMessageIsMine && 'You: '}
                        {conv.lastMessage}
                      </span>
                      {conv.unreadCount > 0 && !conv.lastMessageIsMine && (
                        <span className="flex-shrink-0 bg-discord-red text-white text-xs font-bold rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center">
                          {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* ── Thread ──────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {activeFriendId ? (
            <MessageThread
              friendId={activeFriendId}
              friendInfo={activeFriend}
              currentUser={user}
              onFriendMessagesRead={() => markConversationRead(activeFriendId)}
              onFirstMessageSent={() => loadConversations()}
            />
          ) : (
            <EmptyThreadState onStartNewChat={() => setShowNewChatModal(true)} hasFriends={friends.length > 0} />
          )}
        </div>
      </div>

      {/* ── New conversation modal ─────────────── */}
      {showNewChatModal && (
        <NewChatModal
          friends={friendsWithoutConvo.length > 0 ? friendsWithoutConvo : friends}
          onClose={() => setShowNewChatModal(false)}
          onPick={(friendId) => {
            setShowNewChatModal(false);
            navigate(`/messages/${friendId}`);
          }}
        />
      )}
    </AppShell>
  );
}

function EmptyThreadState({ onStartNewChat, hasFriends }) {
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="flex flex-col items-center text-center max-w-md">
        <div className="w-16 h-16 bg-discord-bg-input rounded-full flex items-center justify-center mb-4">
          <MessageSquare className="w-8 h-8 text-discord-text-muted" />
        </div>
        <h2 className="text-lg font-bold text-discord-text-primary mb-2">
          Select a conversation
        </h2>
        <p className="text-sm text-discord-text-secondary mb-4">
          Pick a friend from the left, or start a new chat.
        </p>
        {hasFriends && (
          <button
            onClick={onStartNewChat}
            className="flex items-center gap-2 bg-discord-primary hover:bg-indigo-500 text-white px-4 py-2 rounded-full text-sm font-bold transition-colors"
          >
            <Plus className="w-4 h-4" />
            New message
          </button>
        )}
      </div>
    </div>
  );
}

function NewChatModal({ friends, onClose, onPick }) {
  if (!friends || friends.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
        <div className="bg-discord-bg-dark rounded-lg w-full max-w-md border border-discord-border p-6 mx-4">
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-bold text-discord-text-primary">No friends yet</h3>
            <button onClick={onClose} className="text-discord-text-muted hover:text-discord-text-primary">
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-discord-text-secondary">
            You need to add some friends before you can send messages. Visit the Friends tab to find people!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="bg-discord-bg-dark rounded-lg w-full max-w-md border border-discord-border mx-4 max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-discord-border">
          <h3 className="text-lg font-bold text-discord-text-primary">Start a new conversation</h3>
          <button onClick={onClose} className="text-discord-text-muted hover:text-discord-text-primary">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-1">
            {friends.map((f) => (
              <li key={f.id}>
                <button
                  onClick={() => onPick(f.user.id)}
                  className="w-full flex items-center gap-3 p-2 hover:bg-discord-bg-hover rounded-md transition-colors text-left"
                >
                  <Avatar
                    username={f.user.username}
                    displayName={f.user.displayName}
                    status={f.user.status}
                    avatarUrl={f.user.avatarUrl}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-discord-text-primary truncate">
                      {f.user.displayName || f.user.username}
                    </div>
                    <div className="text-xs text-discord-text-muted truncate">
                      @{f.user.username} · {formatStatus(f.user.status)}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MessageThread({ friendId, friendInfo, currentUser, onFriendMessagesRead, onFirstMessageSent }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [friend, setFriend] = useState(friendInfo);
  const scrollRef = useRef(null);

  const loadThread = async () => {
    try {
      const data = await messageApi.getThread(friendId);
      setMessages(data);
      if (!friend && data.length > 0) {
        const sample = data[0];
        setFriend(sample.isMine ? sample.receiver : sample.sender);
      }
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFriend(friendInfo);
  }, [friendInfo]);

  useEffect(() => {
    setLoading(true);
    setMessages([]);
    loadThread();
    messageApi.markAsRead(friendId).then(() => {
      if (onFriendMessagesRead) onFriendMessagesRead();
    }).catch(() => {});

    const interval = setInterval(() => {
      messageApi.getThread(friendId).then((data) => {
        setMessages(data);
        messageApi.markAsRead(friendId).catch(() => {});
      }).catch(() => {});
    }, POLL_INTERVAL);

    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [friendId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || sending) return;

    const wasEmpty = messages.length === 0;
    setSending(true);
    try {
      const newMessage = await messageApi.send(friendId, trimmed);
      setMessages((prev) => [...prev, newMessage]);
      setContent('');
      if (wasEmpty && onFirstMessageSent) {
        onFirstMessageSent();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 px-5 py-3 border-b border-discord-border bg-discord-bg-dark/60 flex-shrink-0">
        {friend ? (
          <>
            <Avatar
              username={friend.username}
              displayName={friend.displayName}
              status={friend.status}
              avatarUrl={friend.avatarUrl}
              size="md"
            />
            <div>
              <div className="text-sm font-bold text-discord-text-primary">
                {friend.displayName || friend.username}
              </div>
              <div className="text-xs text-discord-text-muted">
                @{friend.username} · {formatStatus(friend.status)}
              </div>
            </div>
          </>
        ) : (
          <div className="text-sm text-discord-text-muted">Loading...</div>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 flex flex-col gap-2">
        {loading && (
          <div className="text-center text-discord-text-muted animate-pulse py-8">
            Loading messages...
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="text-center text-discord-text-muted py-8 text-sm">
            No messages yet. Say hi! 👋
          </div>
        )}

        {messages.map((msg, idx) => {
          const prev = idx > 0 ? messages[idx - 1] : null;
          const showAvatar = !prev || prev.sender.id !== msg.sender.id;
          return (
            <MessageBubble
              key={msg.id}
              message={msg}
              showAvatar={showAvatar}
              currentUser={currentUser}
            />
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-4 py-3 border-t border-discord-border bg-discord-bg-dark flex-shrink-0"
      >
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Message @${friend?.username || ''}`}
          maxLength={2000}
          disabled={sending || !friend}
          className="
            flex-1 bg-discord-bg-input text-sm text-discord-text-primary
            placeholder-discord-text-muted rounded-lg px-4 py-2.5
            outline-none focus:ring-2 focus:ring-discord-primary
            disabled:opacity-50
          "
        />
        <button
          type="submit"
          disabled={!content.trim() || sending || !friend}
          className="
            bg-discord-primary hover:bg-indigo-500 text-white
            px-4 py-2.5 rounded-lg flex items-center gap-2
            transition-colors disabled:opacity-40 disabled:cursor-not-allowed
          "
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </>
  );
}

function MessageBubble({ message, showAvatar, currentUser }) {
  const { isMine, content, createdAt, sender } = message;

  return (
    <div className={`flex gap-2 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
      {showAvatar ? (
        <Avatar
          username={sender.username}
          displayName={sender.displayName}
          status={sender.status}
          avatarUrl={
            isMine
              ? currentUser?.avatarUrl ?? sender.avatarUrl
              : sender.avatarUrl
          }
          size="sm"
          showStatus={false}
        />
      ) : (
        <div className="w-8 flex-shrink-0" />
      )}

      <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} max-w-md`}>
        <div
          className={`
            rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap
            ${isMine
              ? 'bg-discord-primary text-white rounded-br-sm'
              : 'bg-discord-bg-input text-discord-text-primary rounded-bl-sm'}
          `}
        >
          {content}
        </div>
        <span className="text-[10px] text-discord-text-muted mt-0.5 px-1">
          {formatShortRelative(createdAt)}
        </span>
      </div>
    </div>
  );
}