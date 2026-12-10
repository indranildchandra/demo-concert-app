import React, { useEffect, useState } from 'react';
import { X, UserPlus, Check } from 'lucide-react';
import { AvatarTone, QuickContact, SquadMember } from '../types';

interface AddFriendSheetProps {
  isOpen: boolean;
  existingHandles: string[];
  quickContacts: QuickContact[];
  onClose: () => void;
  onAddFriend: (member: Omit<SquadMember, 'id' | 'paid'>) => void;
}

const TONE_CYCLE: AvatarTone[] = ['secondary', 'tertiary', 'variant'];

export const AddFriendSheet: React.FC<AddFriendSheetProps> = ({
  isOpen,
  existingHandles,
  quickContacts,
  onClose,
  onAddFriend,
}) => {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setName('');
      setHandle('');
      setError('');
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizedExisting = new Set(
    existingHandles.map((h) => h.toLowerCase().trim())
  );

  const handleQuickAdd = (contact: QuickContact) => {
    if (normalizedExisting.has(contact.handle.toLowerCase())) return;
    onAddFriend({
      name: contact.name,
      initial: contact.name.charAt(0).toUpperCase(),
      handle: contact.handle,
      isSelf: false,
      avatarTone: contact.avatarTone,
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const rawHandle = handle.trim();

    if (trimmedName.length < 2 || trimmedName.length > 40) {
      setError('Enter your friend’s name (2–40 characters).');
      return;
    }
    if (/\s/.test(rawHandle) || !/^@?[a-zA-Z0-9._@-]{3,40}$/.test(rawHandle)) {
      setError('Enter a valid handle without spaces (e.g. @kiran.upi or kiran@okaxis).');
      return;
    }

    const formattedHandle =
      rawHandle.startsWith('@') || rawHandle.includes('@')
        ? rawHandle
        : `@${rawHandle}`;

    if (normalizedExisting.has(formattedHandle.toLowerCase())) {
      setError('This friend is already in your squad.');
      return;
    }

    const tone = TONE_CYCLE[trimmedName.length % TONE_CYCLE.length];

    onAddFriend({
      name: trimmedName,
      initial: trimmedName.charAt(0).toUpperCase(),
      handle: formattedHandle,
      isSelf: false,
      avatarTone: tone,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overscroll-none touch-none flex items-end md:items-center justify-center bg-[#1C1C19]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-friend-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] md:max-w-md max-h-[88vh] overflow-y-auto overscroll-contain touch-pan-y bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface rounded-t-[24px] md:rounded-[20px] border-t md:border border-light-on-surface dark:border-dark-outline-variant p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))] shadow-xl transition-transform duration-200 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-light-outline-variant dark:bg-dark-outline-variant rounded-full mx-auto mb-4 md:hidden" />

        <div className="flex items-center justify-between gap-3 mb-4">
          <h3
            id="add-friend-title"
            className="font-headline text-[20px] leading-6 font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            Add Squad Member
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add friend sheet"
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-5">
          <p className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2.5">
            Recent Squad Contacts
          </p>
          <div className="grid grid-cols-2 gap-2">
            {quickContacts.map((contact) => {
              const alreadyAdded = normalizedExisting.has(
                contact.handle.toLowerCase()
              );
              return (
                <button
                  key={contact.id}
                  type="button"
                  disabled={alreadyAdded}
                  onClick={() => handleQuickAdd(contact)}
                  className={`min-h-[48px] px-3 py-2 rounded-[12px] border text-left flex items-center justify-between gap-2 transition-colors ${
                    alreadyAdded
                      ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant opacity-55 cursor-not-allowed'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-light-on-surface dark:hover:border-dark-primary active:scale-[0.99]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-label text-[13px] font-semibold truncate">
                      {contact.name}
                    </div>
                    <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {contact.handle}
                    </div>
                  </div>
                  {alreadyAdded ? (
                    <Check className="w-4 h-4 text-success shrink-0" />
                  ) : (
                    <UserPlus className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label
                htmlFor="friend-name"
                className="block font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"
              >
                Friend’s Name
              </label>
              <input
                id="friend-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="e.g. Vikram Shenoy"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-on-surface dark:focus:border-dark-primary"
              />
            </div>

            <div>
              <label
                htmlFor="friend-handle"
                className="block font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"
              >
                UPI Handle or Username
              </label>
              <input
                id="friend-handle"
                type="text"
                maxLength={40}
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value);
                  setError('');
                }}
                placeholder="e.g. @vikram.s or vikram@okaxis"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-on-surface dark:focus:border-dark-primary"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-[12px] font-medium text-light-error dark:text-dark-error"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 w-full min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-surface dark:border-dark-on-primary shadow-[0_2px_0_0_#1C1C19] font-label text-[14px] font-semibold whitespace-nowrap active:translate-y-[1px] active:shadow-none transition-all"
            >
              Add to Squad Split
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
