'use client';

import React, { useMemo, useState } from 'react';
import { MessageSquare, Send, CheckCheck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { INITIAL_PROFILES, Profile } from '@/lib/store';
import { inspectAndSanitizeContent } from '@/lib/link-guard';
import { DEFAULT_MEMBER, STORAGE_KEYS } from '@/lib/user-session';
import { useStorageSnapshot } from '@/lib/use-storage';

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  time: string;
}

const INITIAL_CONVERSATIONS: Record<string, ChatMessage[]> = {
  'usr-2': [
    {
      id: 'm1',
      senderId: 'usr-2',
      senderName: 'Meron Tadesse',
      text: 'Selam! How is your habit routine going today?',
      time: '10:15 AM',
    },
    {
      id: 'm2',
      senderId: 'usr-3',
      senderName: 'Samuel Alemu',
      text: 'Selam Meron! Going great, completed my daily practice session.',
      time: '10:18 AM',
    },
    {
      id: 'm3',
      senderId: 'usr-2',
      senderName: 'Meron Tadesse',
      text: 'Awesome! I just logged my routine entry for today as well.',
      time: '10:20 AM',
    },
  ],
};

export default function MessagesPage() {
  const userRaw = useStorageSnapshot(STORAGE_KEYS.USER);
  const currentUser = useMemo<Profile>(() => {
    if (!userRaw) return DEFAULT_MEMBER;
    try {
      return JSON.parse(userRaw) as Profile;
    } catch {
      return DEFAULT_MEMBER;
    }
  }, [userRaw]);

  const partnerProfiles = useMemo(
    () =>
      INITIAL_PROFILES.filter(
        (p) => p.id !== currentUser.id && p.username !== currentUser.username
      ),
    [currentUser.id, currentUser.username]
  );

  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('');
  const selectedUser = useMemo<Profile | null>(() => {
    if (partnerProfiles.length === 0) return null;
    return partnerProfiles.find((p) => p.id === selectedPartnerId) ?? partnerProfiles[0];
  }, [partnerProfiles, selectedPartnerId]);

  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(INITIAL_CONVERSATIONS);
  const [inputMessage, setInputMessage] = useState('');
  const [blockedMap, setBlockedMap] = useState<Record<string, boolean>>({});
  const [spamAlert, setSpamAlert] = useState<string | null>(null);

  const isBlocked = selectedUser ? !!blockedMap[selectedUser.id] : false;
  const activeMessages = selectedUser ? messagesMap[selectedUser.id] || [] : [];

  const handleToggleBlock = () => {
    if (!selectedUser) return;
    setBlockedMap((prev) => ({ ...prev, [selectedUser.id]: !prev[selectedUser.id] }));
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !selectedUser || isBlocked) return;
    // Always prevent sending to yourself / impersonating another member
    if (selectedUser.id === currentUser.id) return;

    const guard = inspectAndSanitizeContent(inputMessage, 420, 30);
    if (!guard.isClean && guard.actionTaken === 'BLOCKED') {
      setSpamAlert(`Message blocked by Anti-Spam Guard: ${guard.detectedThreats.join(', ')}`);
      setTimeout(() => setSpamAlert(null), 4000);
      return;
    }

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.display_name,
      text: guard.sanitizedText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessagesMap((prev) => ({
      ...prev,
      [selectedUser.id]: [...(prev[selectedUser.id] || []), newMessage],
    }));

    setInputMessage('');
  };

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <MessageSquare className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>Direct Messaging & Partner Chat</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Private 1-on-1 chat (demo preview stored locally in your browser; not end-to-end encrypted).
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
          <Avatar name={currentUser.display_name} src={currentUser.avatar_url} size="sm" />
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">Signed in as</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">{currentUser.display_name}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 min-h-[500px] md:h-[600px] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
        {/* Left: Conversation List */}
        <div className="border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-3 space-y-2 overflow-y-auto max-h-52 md:max-h-none">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
            Partners & Squad Members
          </span>

          {partnerProfiles.map((partner) => {
            const isSelected = selectedUser?.id === partner.id;
            return (
              <button
                key={partner.id}
                type="button"
                onClick={() => setSelectedPartnerId(partner.id)}
                className={`w-full flex items-center space-x-3 p-3 rounded-xl text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/40'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Avatar name={partner.display_name} src={partner.avatar_url} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{partner.display_name}</p>
                    {partner.sub_city && <span className="text-[9px] text-slate-400">({partner.sub_city})</span>}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">@{partner.username}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Message Window */}
        <div className="md:col-span-2 flex flex-col min-h-[380px] h-full bg-slate-50/50 dark:bg-slate-950/50">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2">
                <div className="flex items-center space-x-3 min-w-0">
                  <Avatar name={selectedUser.display_name} src={selectedUser.avatar_url} size="sm" />
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{selectedUser.display_name}</h3>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center space-x-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span className="truncate">Accountability Partner</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleToggleBlock}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                    isBlocked
                      ? 'bg-red-600 text-white border-red-500'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isBlocked ? 'Unblock User' : 'Block User'}
                </button>
              </div>

              {spamAlert && (
                <div className="p-2 bg-red-600 text-white text-xs font-semibold text-center">
                  {spamAlert}
                </div>
              )}

              {/* Messages Body */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 min-h-0">
                {isBlocked ? (
                  <div className="p-4 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs text-center rounded-xl font-medium">
                    You have blocked messages from {selectedUser.display_name}.
                  </div>
                ) : activeMessages.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No messages with {selectedUser.display_name} yet. Start the conversation below as {currentUser.display_name}.
                  </div>
                ) : (
                  activeMessages.map((msg) => {
                    const isMe = msg.senderId === currentUser.id;
                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                          {isMe ? `You (${currentUser.display_name})` : msg.senderName}
                        </span>
                        <div
                          className={`max-w-xs sm:max-w-md p-3 rounded-2xl text-xs space-y-1 ${
                            isMe
                              ? 'bg-emerald-600 text-white rounded-br-none shadow-xs'
                              : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <p>{msg.text}</p>
                          <div className={`flex items-center justify-end space-x-1 text-[10px] ${isMe ? 'text-emerald-100' : 'text-slate-400'}`}>
                            <span>{msg.time}</span>
                            {isMe && <CheckCheck className="w-3 h-3" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Input Footer */}
              {!isBlocked && (
                <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                  <p className="text-[10px] text-slate-400">
                    Sending as <strong className="text-slate-600 dark:text-slate-200">{currentUser.display_name}</strong> (@{currentUser.username}) — locked to your session.
                  </p>
                  <div className="flex items-center space-x-2">
                    <Input
                      placeholder={`Message ${selectedUser.display_name}...`}
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <Button variant="primary" onClick={handleSendMessage} leftIcon={<Send className="w-4 h-4" />}>
                      Send
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-6 text-center text-xs text-slate-400 m-auto">
              No other members available to message yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
