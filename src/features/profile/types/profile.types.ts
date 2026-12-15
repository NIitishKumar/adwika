import type { AuthUser } from '@/features/auth';

export type ProfileGender = 'FEMALE' | 'MALE' | 'NON_BINARY' | 'PREFER_NOT_TO_SAY' | '';

export interface UserProfile extends AuthUser {
  name?: string;
  phone?: string;
  alternatePhone?: string;
  gender?: string;
  dateOfBirth?: string;
  avatar?: string;
  bio?: string;
  isNewsletterSubscribed?: boolean;
  isProfileComplete?: boolean;
  createdAt?: string;
}

export interface UpdateProfileDto {
  name?: string;
  email?: string;
  phone?: string;
  alternatePhone?: string;
  gender?: string;
  dateOfBirth?: string;
  avatar?: string;
  bio?: string;
  isNewsletterSubscribed?: boolean;
}

export interface ChangePasswordDto {
  currentPassword?: string;
  newPassword: string;
}

export type ProfileTab = 'overview' | 'security' | 'orders' | 'addresses' | 'reviews' | 'alerts';
