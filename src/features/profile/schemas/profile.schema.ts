import { z } from 'zod';

const phoneRegex = /^[+]?[0-9\s-]{8,15}$/;

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .max(80, 'Name must be 80 characters or fewer')
    .optional()
    .or(z.literal('')),
  email: z.string().email('Valid email is required'),
  phone: z
    .string()
    .trim()
    .refine((val) => val === '' || phoneRegex.test(val), 'Please enter a valid phone number'),
  alternatePhone: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || phoneRegex.test(val),
      'Please enter a valid alternate phone number'
    ),
  gender: z.string().optional().or(z.literal('')),
  dateOfBirth: z.string().optional().or(z.literal('')),
  bio: z
    .string()
    .trim()
    .max(300, 'Bio must be 300 characters or fewer')
    .optional()
    .or(z.literal('')),
  isNewsletterSubscribed: z.boolean(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().optional().or(z.literal('')),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters')
      .max(100, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
