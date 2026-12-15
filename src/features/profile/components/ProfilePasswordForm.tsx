import React, { useState } from 'react';
import { Formik, Form, FormikHelpers } from 'formik';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { validateWithZod } from '@/lib/validation/zod-formik';
import { FormikInput } from '@/components/common/fields';
import { Button } from '@/components/ui';
import { useThemeStore } from '@/stores';
import { cn } from '@/lib/utils';
import { showToast } from '@/config/toast.config';
import { changePasswordSchema, ChangePasswordFormValues } from '../schemas/profile.schema';
import { profileService } from '../services/profile.service';

export const ProfilePasswordForm: React.FC = () => {
  const isLight = useThemeStore((state) => state.theme === 'light');
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const initialValues: ChangePasswordFormValues = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  const handleSubmit = async (
    values: ChangePasswordFormValues,
    { setSubmitting, resetForm }: FormikHelpers<ChangePasswordFormValues>
  ) => {
    setServerError(null);
    setSuccessMessage(null);
    try {
      const msg = await profileService.changePassword({
        currentPassword: values.currentPassword?.trim() || undefined,
        newPassword: values.newPassword,
      });
      setSuccessMessage(msg);
      resetForm();
      showToast({
        type: 'success',
        title: 'Password Updated',
        message: msg,
      });
    } catch (err: any) {
      const message = err?.message || 'Unable to update password.';
      setServerError(message);
      showToast({
        type: 'error',
        title: 'Password Update Failed',
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={cn(
        'border p-6 sm:p-8 space-y-6 transition-colors',
        isLight
          ? 'border-[#e8e4de] bg-white text-neutral-900'
          : 'border-neutral-800/80 bg-[#121113] text-neutral-100'
      )}
    >
      <div className={cn('border-b pb-4', isLight ? 'border-[#e8e4de]' : 'border-neutral-800/70')}>
        <div className="flex items-center gap-2">
          <Lock size={16} className={isLight ? 'text-[#8b633b]' : 'text-adwika-sand'} />
          <h2 className={cn('font-serif text-lg sm:text-xl uppercase tracking-wider', isLight ? 'text-neutral-900' : 'text-neutral-100')}>
            Password &amp; Security
          </h2>
        </div>
        <p className={cn('text-xs mt-1', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
          Set or update your account password. Leave current password blank if you signed up via OTP.
        </p>
      </div>

      {serverError && (
        <div
          className={cn(
            'flex items-start gap-2.5 p-3.5 border text-xs',
            isLight
              ? 'border-red-300 bg-red-50 text-red-700'
              : 'border-red-900/60 bg-red-950/30 text-red-300'
          )}
        >
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      {successMessage && (
        <div
          className={cn(
            'flex items-center gap-2.5 p-3.5 border text-xs',
            isLight
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-emerald-900/60 bg-emerald-950/30 text-emerald-300'
          )}
        >
          <CheckCircle2 size={15} className="shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <Formik<ChangePasswordFormValues>
        initialValues={initialValues}
        validate={validateWithZod(changePasswordSchema)}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5 max-w-xl">
            <FormikInput
              name="currentPassword"
              type="password"
              label="Current Password (Optional for OTP accounts)"
              placeholder="Enter current password"
              autoComplete="current-password"
              variant={isLight ? 'light' : 'dark'}
            />

            <FormikInput
              name="newPassword"
              type="password"
              label="New Password"
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              required
              variant={isLight ? 'light' : 'dark'}
            />

            <FormikInput
              name="confirmPassword"
              type="password"
              label="Confirm New Password"
              placeholder="Re-enter new password"
              autoComplete="new-password"
              required
              variant={isLight ? 'light' : 'dark'}
            />

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="filled"
                size="md"
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                Update Password
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};
