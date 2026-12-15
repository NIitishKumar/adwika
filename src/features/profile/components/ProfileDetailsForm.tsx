import React, { useState } from 'react';
import { Formik, Form, Field, FormikHelpers } from 'formik';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { validateWithZod } from '@/lib/validation/zod-formik';
import { FormikInput } from '@/components/common/fields';
import { Button } from '@/components/ui';
import { useThemeStore } from '@/stores';
import { cn } from '@/lib/utils';
import { showToast } from '@/config/toast.config';
import { profileSchema, ProfileFormValues } from '../schemas/profile.schema';
import { profileService } from '../services/profile.service';
import type { UserProfile } from '../types/profile.types';

interface ProfileDetailsFormProps {
  profile: UserProfile;
  onProfileUpdated: (updated: UserProfile) => void;
}

export const ProfileDetailsForm: React.FC<ProfileDetailsFormProps> = ({
  profile,
  onProfileUpdated,
}) => {
  const isLight = useThemeStore((state) => state.theme === 'light');
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<boolean>(false);

  const initialValues: ProfileFormValues = {
    name: profile.name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    alternatePhone: profile.alternatePhone || '',
    gender: profile.gender || '',
    dateOfBirth: profile.dateOfBirth || '',
    bio: profile.bio || '',
    isNewsletterSubscribed: Boolean(profile.isNewsletterSubscribed),
  };

  const handleSubmit = async (
    values: ProfileFormValues,
    { setSubmitting }: FormikHelpers<ProfileFormValues>
  ) => {
    setServerError(null);
    setSavedBanner(false);
    try {
      const updated = await profileService.updateProfile({
        name: values.name?.trim() || undefined,
        phone: values.phone?.trim() || undefined,
        alternatePhone: values.alternatePhone?.trim() || undefined,
        gender: values.gender || undefined,
        dateOfBirth: values.dateOfBirth || undefined,
        bio: values.bio?.trim() || undefined,
        isNewsletterSubscribed: values.isNewsletterSubscribed,
      });
      onProfileUpdated(updated);
      setSavedBanner(true);
      showToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your personal details have been saved.',
      });
    } catch (err: any) {
      const message = err?.message || 'Unable to update profile details.';
      setServerError(message);
      showToast({
        type: 'error',
        title: 'Update Failed',
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectClass = cn(
    'w-full px-4 py-3 rounded-none text-sm transition-all duration-200 outline-none border',
    isLight
      ? 'bg-white text-neutral-900 border-neutral-300 focus:border-adwika-black'
      : 'bg-[#121214] text-neutral-100 border-neutral-800 focus:border-adwika-sand'
  );

  const labelClass = cn(
    'text-xs uppercase tracking-wider font-medium',
    isLight ? 'text-neutral-600' : 'text-neutral-400'
  );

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
        <h2 className={cn('font-serif text-lg sm:text-xl uppercase tracking-wider', isLight ? 'text-neutral-900' : 'text-neutral-100')}>
          Personal Details
        </h2>
        <p className={cn('text-xs mt-1', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
          Manage your patron identity, contact numbers, and atelier preferences.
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

      {savedBanner && (
        <div
          className={cn(
            'flex items-center gap-2.5 p-3.5 border text-xs',
            isLight
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-emerald-900/60 bg-emerald-950/30 text-emerald-300'
          )}
        >
          <CheckCircle2 size={15} className="shrink-0" />
          <span>Your profile changes are saved.</span>
        </div>
      )}

      <Formik<ProfileFormValues>
        enableReinitialize
        initialValues={initialValues}
        validate={validateWithZod(profileSchema)}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, dirty, errors, touched }) => (
          <Form className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormikInput
                name="name"
                label="Full Name"
                placeholder="Enter your full name"
                autoComplete="name"
                variant={isLight ? 'light' : 'dark'}
              />
              <FormikInput
                name="email"
                type="email"
                label="Email Address"
                disabled
                helperText="Registered email cannot be changed."
                variant={isLight ? 'light' : 'dark'}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormikInput
                name="phone"
                type="tel"
                label="Phone Number"
                placeholder="+91 98765 43210"
                autoComplete="tel"
                variant={isLight ? 'light' : 'dark'}
              />
              <FormikInput
                name="alternatePhone"
                type="tel"
                label="Alternate Phone"
                placeholder="Optional backup number"
                variant={isLight ? 'light' : 'dark'}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="w-full flex flex-col gap-1.5 text-left">
                <label htmlFor="field-gender" className={labelClass}>
                  Gender
                </label>
                <Field as="select" id="field-gender" name="gender" className={selectClass}>
                  <option value="">Select gender (optional)</option>
                  <option value="FEMALE">Female</option>
                  <option value="MALE">Male</option>
                  <option value="NON_BINARY">Non-Binary</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                </Field>
                {touched.gender && errors.gender && (
                  <p className="text-xs text-red-400">{errors.gender}</p>
                )}
              </div>

              <FormikInput
                name="dateOfBirth"
                type="date"
                label="Date of Birth"
                variant={isLight ? 'light' : 'dark'}
              />
            </div>

            <div className="w-full flex flex-col gap-1.5 text-left">
              <label htmlFor="field-bio" className={labelClass}>
                Style Notes / Bio
              </label>
              <Field
                as="textarea"
                id="field-bio"
                name="bio"
                rows={3}
                placeholder="Share your preferred silhouettes, fabrics, or bespoke fitting notes..."
                className={cn(
                  'w-full px-4 py-3 rounded-none text-sm transition-all duration-200 outline-none border resize-y',
                  isLight
                    ? 'bg-white text-neutral-900 border-neutral-300 focus:border-adwika-black placeholder:text-neutral-400'
                    : 'bg-[#121214] text-neutral-100 border-neutral-800 focus:border-adwika-sand placeholder:text-neutral-600'
                )}
              />
              {touched.bio && errors.bio && (
                <p className="text-xs text-red-400">{errors.bio}</p>
              )}
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
              <Field
                type="checkbox"
                name="isNewsletterSubscribed"
                className="w-4 h-4 accent-[#8b633b]"
              />
              <span className={cn('text-xs', isLight ? 'text-neutral-700' : 'text-neutral-300')}>
                Receive private releases, seasonal edits, and salon invitations (Patrons Circle)
              </span>
            </label>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="filled"
                size="md"
                isLoading={isSubmitting}
                disabled={isSubmitting || !dirty}
              >
                Save Changes
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};
