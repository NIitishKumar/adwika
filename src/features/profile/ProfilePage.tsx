import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Package,
  MapPin,
  MessageSquare,
  Bell,
  LogOut,
  Shield,
  Sparkles,
  Loader2,
  Camera,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';
import { useThemeStore } from '@/stores';
import { isLoggedIn, isAdminUser } from '@/config/auth.config';
import { showToast } from '@/config/toast.config';
import type { AuthUser } from '@/features/auth';
import { profileService } from './services/profile.service';
import type { ProfileTab, UserProfile } from './types/profile.types';
import { ProfileDetailsForm } from './components/ProfileDetailsForm';
import { ProfilePasswordForm } from './components/ProfilePasswordForm';
import { ProfileOrdersSection } from './components/ProfileOrdersSection';
import { ProfileAddressesSection } from './components/ProfileAddressesSection';
import { ProfileReviewsSection } from './components/ProfileReviewsSection';
import { ProfileSubscriptionsSection } from './components/ProfileSubscriptionsSection';

interface ProfilePageProps {
  currentUser: AuthUser | null;
  onOpenAccountModal: () => void;
  onLogout: () => void;
}

const TABS: { id: ProfileTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'orders', label: 'Consignments', icon: Package },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'reviews', label: 'My Appraisals', icon: MessageSquare },
  { id: 'overview', label: 'Personal Details', icon: User },
  { id: 'security', label: 'Password & Security', icon: Lock },
  { id: 'alerts', label: 'Restock Alerts', icon: Bell },
];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  currentUser,
  onOpenAccountModal,
  onLogout,
}) => {
  const navigate = useNavigate();
  const isLight = useThemeStore((state) => state.theme === 'light');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<ProfileTab>('orders');
  const [profile, setProfile] = useState<UserProfile | null>(
    currentUser ? { ...currentUser } : null
  );
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isAvatarBusy, setIsAvatarBusy] = useState<boolean>(false);

  const loggedIn = Boolean(currentUser) || isLoggedIn();
  const showAdmin = isAdminUser();
  const currentUserId = currentUser?.id;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!loggedIn) {
      setProfile(null);
      return;
    }

    let mounted = true;
    setIsLoadingProfile(true);
    setProfileError(null);
    profileService
      .getProfile()
      .then((data) => {
        if (mounted) setProfile(data);
      })
      .catch((err: any) => {
        if (mounted) {
          setProfileError(err?.message || 'Unable to load profile from server.');
        }
      })
      .finally(() => {
        if (mounted) setIsLoadingProfile(false);
      });

    return () => {
      mounted = false;
    };
  }, [loggedIn, currentUserId]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsAvatarBusy(true);
    try {
      const updated = await profileService.uploadAvatar(file);
      setProfile(updated);
      showToast({
        type: 'success',
        title: 'Avatar Updated',
        message: 'Your profile portrait has been uploaded.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Upload Failed',
        message: err?.message || 'Could not upload avatar.',
      });
    } finally {
      setIsAvatarBusy(false);
    }
  };

  const handleAvatarRemove = async () => {
    setIsAvatarBusy(true);
    try {
      const updated = await profileService.removeAvatar();
      setProfile(updated);
      showToast({
        type: 'success',
        title: 'Avatar Removed',
        message: 'Your profile portrait has been removed.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Remove Failed',
        message: err?.message || 'Could not remove avatar.',
      });
    } finally {
      setIsAvatarBusy(false);
    }
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-6 max-w-xl mx-auto text-center animate-fadeIn">
        <div
          className={cn(
            'border p-10 space-y-5',
            isLight
              ? 'border-[#e8e4de] bg-white text-neutral-900'
              : 'border-neutral-800/80 bg-[#121113] text-neutral-100'
          )}
        >
          <div
            className={cn(
              'w-12 h-12 rounded-full border flex items-center justify-center mx-auto',
              isLight
                ? 'bg-[#faf8f5] border-[#d6c4b2] text-[#8b633b]'
                : 'bg-white/5 border-neutral-800 text-adwika-sand'
            )}
          >
            <User size={20} />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl uppercase tracking-wider">
            Client Sanctuary
          </h1>
          <p className={cn('text-xs leading-relaxed', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
            Sign in to view your personal details, saved addresses, consignments, and restock alerts.
          </p>
          <Button variant="filled" size="md" onClick={onOpenAccountModal}>
            Sign In / Register
          </Button>
        </div>
      </div>
    );
  }

  const displayName = profile?.name || profile?.email || 'Patron';
  const initials = (profile?.name?.[0] || profile?.email?.[0] || 'A').toUpperCase();

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 md:px-12 max-w-[1440px] mx-auto animate-fadeIn">
      {/* Header */}
      <div
        className={cn(
          'flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b mb-6',
          isLight ? 'border-[#e8e4de]' : 'border-neutral-800/70'
        )}
      >
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          {/* Avatar + Upload/Remove */}
          <div className="relative group shrink-0">
            <div
              className={cn(
                'w-14 h-14 sm:w-16 sm:h-16 rounded-full border flex items-center justify-center font-serif text-xl overflow-hidden',
                isLight
                  ? 'border-[#c9a87c] bg-[#f5efe8] text-[#54382c]'
                  : 'border-adwika-sand/50 bg-[#1a1714] text-adwika-sand'
              )}
            >
              {isAvatarBusy ? (
                <Loader2 size={18} className="animate-spin" />
              ) : profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />

            <div className="flex items-center justify-center gap-1 mt-1.5">
              <button
                type="button"
                disabled={isAvatarBusy}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'p-1 rounded border text-[10px] transition-colors disabled:opacity-40',
                  isLight
                    ? 'border-[#d6c4b2] text-[#54382c] hover:bg-[#f5efe8]'
                    : 'border-neutral-700 text-neutral-300 hover:border-adwika-sand'
                )}
                title="Upload avatar"
                aria-label="Upload avatar"
              >
                <Camera size={11} />
              </button>
              {profile?.avatar && (
                <button
                  type="button"
                  disabled={isAvatarBusy}
                  onClick={handleAvatarRemove}
                  className={cn(
                    'p-1 rounded border text-[10px] transition-colors disabled:opacity-40',
                    isLight
                      ? 'border-[#e8e4de] text-neutral-500 hover:text-red-700'
                      : 'border-neutral-700 text-neutral-400 hover:text-red-400'
                  )}
                  title="Remove avatar"
                  aria-label="Remove avatar"
                >
                  <Trash2 size={11} />
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div
                className={cn(
                  'inline-flex items-center gap-1.5 text-[10px] tracking-[0.25em] uppercase',
                  isLight ? 'text-[#8b633b]' : 'text-adwika-sand'
                )}
              >
                <Sparkles size={11} />
                <span>Patron Sanctuary</span>
              </div>
              {profile && profile.isProfileComplete === false && (
                <span
                  className={cn(
                    'text-[9px] uppercase tracking-widest px-2 py-0.5 border font-mono',
                    isLight
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-amber-800/60 bg-amber-950/30 text-amber-300'
                  )}
                >
                  Profile Incomplete
                </span>
              )}
            </div>
            <h1
              className={cn(
                'font-serif text-xl sm:text-3xl md:text-4xl uppercase tracking-wider truncate',
                isLight ? 'text-neutral-900' : 'text-neutral-100'
              )}
            >
              {displayName}
            </h1>
            <p className={cn('text-xs font-mono mt-1 truncate', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
              {profile?.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {showAdmin && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate('/admin')}
              className={cn(
                'inline-flex items-center gap-1.5',
                isLight && 'border-[#d6c4b2] text-[#54382c] hover:bg-[#f5efe8]'
              )}
            >
              <Shield size={13} className={isLight ? 'text-[#8b633b]' : 'text-[#c9a87c]'} />
              <span>Admin Console</span>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onLogout();
              navigate('/');
            }}
            className={cn(
              'inline-flex items-center gap-1.5',
              isLight
                ? 'border-[#e8e4de] text-neutral-700 hover:text-red-700 hover:border-red-300'
                : 'text-neutral-300 hover:text-red-300'
            )}
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {profileError && (
        <div
          className={cn(
            'mb-6 flex items-center gap-2.5 p-3.5 border text-xs',
            isLight
              ? 'border-red-300 bg-red-50 text-red-700'
              : 'border-red-900/60 bg-red-950/30 text-red-300'
          )}
        >
          <AlertCircle size={15} className="shrink-0" />
          <span>{profileError}</span>
        </div>
      )}

      {/* Horizontal Navigation Tabs (Desktop & Mobile) */}
      <nav
        aria-label="Profile sections"
        className={cn(
          'mb-8 border-b overflow-x-auto overflow-y-hidden no-scrollbar',
          isLight ? 'border-[#e8e4de]' : 'border-neutral-800/80'
        )}
      >
        <div className="flex items-center gap-1 sm:gap-2 min-w-max">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative flex items-center gap-2 px-3.5 sm:px-5 py-3 text-[11px] sm:text-xs uppercase tracking-widest transition-colors whitespace-nowrap border-b-2',
                  isActive
                    ? isLight
                      ? 'border-[#54382c] text-[#54382c] font-semibold bg-[#f5efe8]/60'
                      : 'border-adwika-sand text-adwika-sand font-medium bg-[#1a1714]/60'
                    : isLight
                      ? 'border-transparent text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100/60'
                      : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.03]'
                )}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Tab Content */}
      <section>
        {activeTab === 'overview' && (
          isLoadingProfile && !profile ? (
            <div
              className={cn(
                'border p-12 flex items-center justify-center gap-2 text-xs',
                isLight
                  ? 'border-[#e8e4de] bg-white text-neutral-600'
                  : 'border-neutral-800/80 bg-[#121113] text-neutral-400'
              )}
            >
              <Loader2 size={16} className={cn('animate-spin', isLight ? 'text-[#8b633b]' : 'text-adwika-sand')} />
              <span>Loading profile...</span>
            </div>
          ) : profile ? (
            <ProfileDetailsForm
              profile={profile}
              onProfileUpdated={(updated) => setProfile(updated)}
            />
          ) : null
        )}

        {activeTab === 'security' && <ProfilePasswordForm />}
        {activeTab === 'orders' && <ProfileOrdersSection />}
        {activeTab === 'addresses' && <ProfileAddressesSection />}
        {activeTab === 'reviews' && <ProfileReviewsSection />}
        {activeTab === 'alerts' && <ProfileSubscriptionsSection />}
      </section>
    </div>
  );
};

export default ProfilePage;
