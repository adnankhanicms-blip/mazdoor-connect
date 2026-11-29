import React, { useEffect, useRef, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { MessageSquare, Send } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { sendChatMessage } from '../services/firestoreService';
import { ChatMessage, Conversation, UserProfile } from '../types';

interface MessagesScreenProps {
  userProfile: UserProfile;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (convId: string) => void;
}

export const MessagesScreen: React.FC<MessagesScreenProps> = ({
  userProfile,
  conversations,
  activeConversationId,
  onSelectConversation,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const selectedConv =
    conversations.find((c) => c.id === activeConversationId) || conversations[0] || null;

  useEffect(() => {
    if (!selectedConv) {
      setMessages([]);
      return;
    }

    const msgPath = `conversations/${selectedConv.id}/messages`;
    const q = query(collection(db, 'conversations', selectedConv.id, 'messages'), orderBy('createdAt', 'asc'));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMessage, 'id'>) }));
        setMessages(list);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, msgPath);
      }
    );

    return () => unsub();
  }, [selectedConv?.id]);

  const getOtherParticipant = (conv: Conversation) => {
    if (conv.participantA === userProfile.uid) {
      return { uid: conv.participantB, name: conv.participantBName };
    }
    return { uid: conv.participantA, name: conv.participantAName };
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConv || !draft.trim()) return;
    const other = getOtherParticipant(selectedConv);
    const text = draft;
    setDraft('');
    setSending(true);
    try {
      await sendChatMessage({
        conversationId: selectedConv.id,
        senderId: userProfile.uid,
        senderName: userProfile.fullName,
        recipientId: other.uid,
        text,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#0F294A]">Real-Time Messages</h1>
        <p className="text-xs text-slate-600 mt-0.5">
          Chat directly with local employers and workers to confirm job timings and daily wages.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
        {/* Left Pane: Conversations */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 divide-y divide-slate-100 max-h-[260px] md:max-h-[600px] overflow-y-auto">
          {conversations.length > 0 ? (
            conversations.map((conv) => {
              const other = getOtherParticipant(conv);
              const isSelected = selectedConv?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => onSelectConversation(conv.id)}
                  className={`w-full p-4 text-left transition-smooth cursor-pointer ${
                    isSelected ? 'bg-[#0F294A]/5 border-r-2 border-[#0F294A]' : 'hover:bg-slate-50'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900 truncate">{other.name}</p>
                  <p className="text-xs text-slate-500 truncate mt-1">{conv.lastMessage}</p>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-500">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-medium">No conversations yet</p>
              <p className="text-xs mt-1">Click "Message" on any worker profile or job page to start chatting.</p>
            </div>
          )}
        </div>

        {/* Right Pane: Active Thread */}
        <div className="md:col-span-8 flex flex-col h-[460px] md:h-[600px]">
          {selectedConv ? (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#0F294A]">
                    {getOtherParticipant(selectedConv).name}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium">Live Firebase Messaging</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/40">
                {messages.map((msg) => {
                  const isMine = msg.senderId === userProfile.uid;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                          isMine
                            ? 'bg-[#0F294A] text-white'
                            : 'bg-white border border-slate-200 text-slate-900'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
                <input
                  type="text"
                  maxLength={1000}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message (e.g., Are you available tomorrow at 8 AM?)..."
                  className="flex-1 min-h-[44px] px-4 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0F294A]"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-center text-slate-500">
              <div>
                <MessageSquare className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-medium">Select a conversation to view messages</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
