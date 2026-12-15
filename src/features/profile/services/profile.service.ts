import { API_BASE_URL, authFetch, extractApiDataObject } from '@/config/api.config';
import { getCurrentUser } from '@/config/auth.config';
import type { ChangePasswordDto, UpdateProfileDto, UserProfile } from '../types/profile.types';

function extractErrorMessage(json: any, fallback: string): string {
  if (!json) return fallback;
  if (Array.isArray(json.message)) return json.message.join(', ');
  return json.message || fallback;
}

function normalizeProfile(raw: any): UserProfile {
  const fallback = getCurrentUser();
  const dob = raw?.dateOfBirth ? String(raw.dateOfBirth).slice(0, 10) : '';

  return {
    id: raw?.id || raw?._id || fallback?.id || '',
    email: raw?.email || fallback?.email || '',
    role: raw?.role || fallback?.role || 'USER',
    isActive: raw?.isActive !== undefined ? Boolean(raw.isActive) : (fallback?.isActive ?? true),
    name: raw?.name || [raw?.firstName, raw?.lastName].filter(Boolean).join(' ') || '',
    phone: raw?.phone || '',
    alternatePhone: raw?.alternatePhone || '',
    gender: raw?.gender || '',
    dateOfBirth: dob,
    avatar: raw?.avatar || '',
    bio: raw?.bio || '',
    isNewsletterSubscribed: Boolean(raw?.isNewsletterSubscribed),
    isProfileComplete: Boolean(raw?.isProfileComplete),
    createdAt: raw?.createdAt,
  };
}

export const profileService = {
  /**
   * GET /api/v1/profile
   */
  async getProfile(): Promise<UserProfile> {
    const res = await authFetch(`${API_BASE_URL}/profile`);
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(extractErrorMessage(json, 'Unable to load profile details.'));
    }

    const data = extractApiDataObject<any>(json) || json?.data || json;
    return normalizeProfile(data);
  },

  /**
   * PATCH /api/v1/profile
   */
  async updateProfile(dto: UpdateProfileDto): Promise<UserProfile> {
    const res = await authFetch(`${API_BASE_URL}/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(extractErrorMessage(json, 'Unable to update profile details.'));
    }

    const data = extractApiDataObject<any>(json) || json?.data || json;
    return normalizeProfile(data);
  },

  /**
   * POST /api/v1/profile/avatar (multipart/form-data, field: file)
   */
  async uploadAvatar(file: File): Promise<UserProfile> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await authFetch(`${API_BASE_URL}/profile/avatar`, {
      method: 'POST',
      body: formData,
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(extractErrorMessage(json, 'Unable to upload avatar.'));
    }

    const data = extractApiDataObject<any>(json) || json?.data || json;
    return normalizeProfile(data);
  },

  /**
   * DELETE /api/v1/profile/avatar
   */
  async removeAvatar(): Promise<UserProfile> {
    const res = await authFetch(`${API_BASE_URL}/profile/avatar`, {
      method: 'DELETE',
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(extractErrorMessage(json, 'Unable to remove avatar.'));
    }

    const data = extractApiDataObject<any>(json) || json?.data || json;
    return normalizeProfile(data);
  },

  /**
   * PATCH /api/v1/profile/password
   */
  async changePassword(dto: ChangePasswordDto): Promise<string> {
    const res = await authFetch(`${API_BASE_URL}/profile/password`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(extractErrorMessage(json, 'Unable to update password.'));
    }

    return json?.message || 'Password updated successfully.';
  },
};
