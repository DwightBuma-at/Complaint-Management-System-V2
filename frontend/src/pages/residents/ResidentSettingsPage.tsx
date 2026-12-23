import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Modal } from '../../components/modals/Modal';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { MainLayout } from '../../layouts/MainLayout';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESIDENT_BARANGAY_KEY = 'cms_resident_barangay';

const DAVAO_BARANGAYS = [
  'Barangay 76-A Bucana',
  'Barangay Matina Crossing',
  'Barangay Buhangin Proper',
  'Barangay Talomo Proper',
  'Barangay Maa',
  'Barangay Toril Proper',
];

export function ResidentSettingsPage() {
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.name ?? 'Maria Santos');
  const [phoneNumber, setPhoneNumber] = useState('0917 482 1934');
  const [houseLot, setHouseLot] = useState('Blk 4 Lot 12, Purok 4');
  const [barangay, setBarangay] = useState(
    () =>
      window.sessionStorage.getItem(RESIDENT_BARANGAY_KEY) ||
      'Barangay 76-A Bucana'
  );
  const [civilStatus, setCivilStatus] = useState('Married');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [email, setEmail] = useState('maria.santos@example.com');
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [nextEmail, setNextEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [credentialsMessage, setCredentialsMessage] = useState('');

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileStatus(null);

    if (!fullName.trim()) {
      setProfileStatus({ type: 'error', text: 'Full name is required.' });
      return;
    }

    setIsSavingProfile(true);
    window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(RESIDENT_BARANGAY_KEY, barangay);
      } catch {
        // Ignore storage errors
      }
      setIsSavingProfile(false);
      setProfileStatus({ type: 'success', text: 'Profile details saved.' });
    }, 450);
  }

  function handleSaveEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailError('');

    const trimmed = nextEmail.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    if (!emailPassword) {
      setEmailError('Enter your current password to confirm.');
      return;
    }

    setIsSavingEmail(true);
    window.setTimeout(() => {
      setEmail(trimmed);
      setIsSavingEmail(false);
      setIsEmailModalOpen(false);
      setCredentialsMessage('Email address updated.');
    }, 500);
  }

  function handleSavePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setIsSavingPassword(true);
    window.setTimeout(() => {
      setIsSavingPassword(false);
      setIsPasswordModalOpen(false);
      setCredentialsMessage('Password updated successfully.');
    }, 500);
  }

  return (
    <MainLayout title="Settings" portalLabel="Resident Portal">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        {/* Login & Security */}
        <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                Login &amp; Security
              </h2>
              <p className="text-xs text-slate-500">
                Manage your email address and password for signing in.
              </p>
            </div>
            {credentialsMessage && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                {credentialsMessage}
              </span>
            )}
          </div>

          <div className="divide-y divide-slate-200/80">
            <div className="grid gap-4 bg-slate-50/60 px-5 py-3.5 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Resident ID</p>
                <p className="font-medium text-slate-950">RID-1</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Barangay</p>
                <p className="font-medium text-slate-950">{barangay}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Username</p>
                <p className="font-medium text-slate-950">
                  @{user?.username ?? 'resident'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="flex items-start gap-3">
                <Mail
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                />
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Email Address
                  </p>
                  <p className="text-sm font-medium text-slate-950">{email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setNextEmail(email);
                  setEmailPassword('');
                  setEmailError('');
                  setIsEmailModalOpen(true);
                }}
                className="inline-flex h-8 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              >
                Change Email
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="flex items-start gap-3">
                <KeyRound
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                />
                <div>
                  <p className="text-xs font-medium text-slate-500">Password</p>
                  <p className="text-sm font-medium tracking-widest text-slate-950">
                    ••••••••••••
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setPasswordError('');
                  setIsPasswordModalOpen(true);
                }}
                className="inline-flex h-8 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              >
                Change Password
              </button>
            </div>
          </div>
        </section>

        {/* Resident Profile */}
        <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
          <div className="border-b border-slate-200/80 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-950">
              Resident Profile
            </h2>
            <p className="text-xs text-slate-500">
              Keep your personal and contact information up to date.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} noValidate>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="res-full-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="res-full-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    setProfileStatus(null);
                  }}
                  className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="res-phone"
                  className="block text-xs font-medium text-slate-700"
                >
                  Phone Number
                </label>
                <input
                  id="res-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(event) => {
                    setPhoneNumber(event.target.value);
                    setProfileStatus(null);
                  }}
                  className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="res-house-lot"
                  className="block text-xs font-medium text-slate-700"
                >
                  House / Lot
                </label>
                <input
                  id="res-house-lot"
                  type="text"
                  value={houseLot}
                  onChange={(event) => {
                    setHouseLot(event.target.value);
                    setProfileStatus(null);
                  }}
                  className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="res-barangay"
                  className="block text-xs font-medium text-slate-700"
                >
                  Barangay
                </label>
                <select
                  id="res-barangay"
                  value={barangay}
                  onChange={(event) => {
                    setBarangay(event.target.value);
                    setProfileStatus(null);
                  }}
                  className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                >
                  {DAVAO_BARANGAYS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="res-civil-status"
                  className="block text-xs font-medium text-slate-700"
                >
                  Status
                </label>
                <select
                  id="res-civil-status"
                  value={civilStatus}
                  onChange={(event) => {
                    setCivilStatus(event.target.value);
                    setProfileStatus(null);
                  }}
                  className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                >
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Separated">Separated</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-5 py-3">
              <div className="text-xs font-medium">
                {profileStatus?.type === 'error' && (
                  <span className="inline-flex items-center gap-1.5 text-red-700">
                    <AlertCircle aria-hidden="true" className="h-4 w-4" />
                    {profileStatus.text}
                  </span>
                )}
                {profileStatus?.type === 'success' && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                    {profileStatus.text}
                  </span>
                )}
              </div>

              <Button
                type="submit"
                isLoading={isSavingProfile}
                className="min-h-9 rounded-md px-4 py-1.5 text-xs font-semibold"
              >
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </section>
      </div>

      {/* Change Email Modal */}
      <Modal
        isOpen={isEmailModalOpen}
        title="Change Email Address"
        onClose={isSavingEmail ? () => {} : () => setIsEmailModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveEmail} noValidate className="space-y-4">
          {emailError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{emailError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="res-modal-email"
              className="block text-xs font-medium text-slate-700"
            >
              New Email Address
            </label>
            <input
              id="res-modal-email"
              type="email"
              autoComplete="email"
              value={nextEmail}
              onChange={(event) => {
                setNextEmail(event.target.value);
                setEmailError('');
              }}
              className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="res-modal-email-pw"
              className="block text-xs font-medium text-slate-700"
            >
              Current Password
            </label>
            <input
              id="res-modal-email-pw"
              type="password"
              autoComplete="current-password"
              value={emailPassword}
              onChange={(event) => {
                setEmailPassword(event.target.value);
                setEmailError('');
              }}
              className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
            />
          </div>

          <div className="-mx-5 -mb-4 flex items-center justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
            <Button
              variant="secondary"
              onClick={() => setIsEmailModalOpen(false)}
              disabled={isSavingEmail}
              className="min-h-9 rounded-md border-slate-300 px-3.5 py-1.5 text-xs font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSavingEmail}
              className="min-h-9 rounded-md px-3.5 py-1.5 text-xs font-medium"
            >
              {isSavingEmail ? 'Updating...' : 'Update Email'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        title="Change Password"
        onClose={
          isSavingPassword ? () => {} : () => setIsPasswordModalOpen(false)
        }
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSavePassword} noValidate className="space-y-4">
          {passwordError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="res-modal-cur-pw"
              className="block text-xs font-medium text-slate-700"
            >
              Current Password
            </label>
            <div className="relative">
              <input
                id="res-modal-cur-pw"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value);
                  setPasswordError('');
                }}
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-3 pe-10 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={
                  showCurrent
                    ? 'Hide current password'
                    : 'Show current password'
                }
                className="absolute inset-y-0 end-1 inline-flex w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-900"
              >
                {showCurrent ? (
                  <EyeOff aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Eye aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="res-modal-new-pw"
              className="block text-xs font-medium text-slate-700"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="res-modal-new-pw"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  setPasswordError('');
                }}
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-3 pe-10 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute inset-y-0 end-1 inline-flex w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-900"
              >
                {showNew ? (
                  <EyeOff aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Eye aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="res-modal-confirm-pw"
              className="block text-xs font-medium text-slate-700"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="res-modal-confirm-pw"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setPasswordError('');
                }}
                className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-3 pe-10 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="absolute inset-y-0 end-1 inline-flex w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-900"
              >
                {showConfirm ? (
                  <EyeOff aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Eye aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="-mx-5 -mb-4 flex items-center justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
            <Button
              variant="secondary"
              onClick={() => setIsPasswordModalOpen(false)}
              disabled={isSavingPassword}
              className="min-h-9 rounded-md border-slate-300 px-3.5 py-1.5 text-xs font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isSavingPassword}
              className="min-h-9 rounded-md px-3.5 py-1.5 text-xs font-medium"
            >
              {isSavingPassword ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  );
}
