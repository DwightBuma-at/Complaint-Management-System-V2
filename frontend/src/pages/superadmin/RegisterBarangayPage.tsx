import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Modal } from '../../components/modals/Modal';
import {
  BarangaySelect,
  findBarangayByValue,
  type DavaoBarangay,
} from '../../components/ui/BarangaySelect';
import { Button } from '../../components/ui/Button';
import { MainLayout } from '../../layouts/MainLayout';
import { api, getApiErrorMessage } from '../../services/api';
import type { CivilStatus, Resident } from '../../types/resident';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface RegisteredBarangay {
  id: string;
  barangayValue: string;
  barangayName: string;
  district: string;
  legislativeDistrict: number;
  email: string;
  password?: string;
  residentCount?: number;
  createdAt: string;
}

type RegistrationMode = 'barangay' | 'resident';

export function RegisterBarangayPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<RegistrationMode>('barangay');

  // Barangay registration state
  const [registeredList, setRegisteredList] = useState<RegisteredBarangay[]>(
    []
  );
  const [registeredResidentsCount, setRegisteredResidentsCount] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get<{ barangays: RegisteredBarangay[]; residents: Resident[] }>(
        '/auth/accounts'
      )
      .then((res) => {
        if (!active) return;
        setRegisteredList(res.data.barangays ?? []);
        setRegisteredResidentsCount((res.data.residents ?? []).length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const [barangayValue, setBarangayValue] = useState('');
  const [selectedBarangay, setSelectedBarangay] =
    useState<DavaoBarangay | null>(null);
  const [barangayError, setBarangayError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Resident registration state
  const [resFullName, setResFullName] = useState('');
  const [resAge, setResAge] = useState('');
  const [resGender, setResGender] = useState<'' | Resident['gender']>('');
  const [resNationality, setResNationality] = useState('');
  const [resCivilStatus, setResCivilStatus] = useState<'' | CivilStatus>('');
  const [resPhone, setResPhone] = useState('');
  const [resEmail, setResEmail] = useState('');
  const [resHouseLot, setResHouseLot] = useState('');
  const [resBarangayValue, setResBarangayValue] = useState('');
  const [resBarangayError, setResBarangayError] = useState('');
  const [resPassword, setResPassword] = useState('');
  const [showResPassword, setShowResPassword] = useState(false);

  // Shared submission & modal state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [successModal, setSuccessModal] = useState<{
    title: string;
    name: string;
    detail: string;
    targetLabel: string;
    targetPath: string;
  } | null>(null);

  const activatedBarangayValues = useMemo(
    () => new Set(registeredList.map((b) => b.barangayValue)),
    [registeredList]
  );

  const existingAccount = useMemo(
    () =>
      barangayValue
        ? (registeredList.find((b) => b.barangayValue === barangayValue) ??
          null)
        : null,
    [barangayValue, registeredList]
  );

  function handleModeSwitch(nextMode: RegistrationMode) {
    setMode(nextMode);
    setStatus(null);
    setBarangayError('');
    setResBarangayError('');
  }

  async function handleBarangaySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setBarangayError('');

    const validBarangay = findBarangayByValue(barangayValue);
    if (!validBarangay) {
      setBarangayError('Please select a district');
      return;
    }

    if (existingAccount) {
      setStatus({
        type: 'error',
        text: `${validBarangay.name} already has a registered account.`,
      });
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      setStatus({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (password.length < 8) {
      setStatus({
        type: 'error',
        text: 'Password must be at least 8 characters.',
      });
      return;
    }

    setIsSubmitting(true);
    const entry: RegisteredBarangay = {
      id: `BRGY-${validBarangay.id}`,
      barangayValue: validBarangay.value,
      barangayName: validBarangay.name,
      district: validBarangay.district,
      legislativeDistrict: validBarangay.legislativeDistrict,
      email: email.trim(),
      password,
      createdAt: new Date().toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    try {
      await Promise.all([
        api.post('/auth/register', {
          id: entry.id,
          name: entry.barangayName,
          username: entry.email,
          role: 'barangay',
          password,
          metadata: entry,
        }),
        new Promise((resolve) => window.setTimeout(resolve, 500)),
      ]);
      setRegisteredList((prev) => [entry, ...prev]);
      setBarangayValue('');
      setSelectedBarangay(null);
      setEmail('');
      setPassword('');
      setSuccessModal({
        title: 'District Registered',
        name: entry.barangayName,
        detail: `Account (${entry.email}) has been registered and can now sign in.`,
        targetLabel: 'View District Management',
        targetPath: '/superadmin/barangays',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: getApiErrorMessage(err, 'Unable to register barangay account.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResidentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setResBarangayError('');

    if (!resFullName.trim()) {
      setStatus({ type: 'error', text: 'Full name is required.' });
      return;
    }
    const parsedAge = Number(resAge);
    if (!resAge || Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setStatus({ type: 'error', text: 'Enter a valid age.' });
      return;
    }
    if (!resGender) {
      setStatus({ type: 'error', text: 'Please select a gender.' });
      return;
    }
    if (!resNationality.trim()) {
      setStatus({ type: 'error', text: 'Nationality is required.' });
      return;
    }
    if (!resCivilStatus) {
      setStatus({ type: 'error', text: 'Please select civil status.' });
      return;
    }
    if (!/^\d{11}$/.test(resPhone)) {
      setStatus({
        type: 'error',
        text: 'Phone number must be exactly 11 digits.',
      });
      return;
    }
    if (!EMAIL_REGEX.test(resEmail.trim())) {
      setStatus({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (!resHouseLot.trim()) {
      setStatus({ type: 'error', text: 'House / Lot is required.' });
      return;
    }
    const validBarangay = findBarangayByValue(resBarangayValue);
    if (!validBarangay) {
      setResBarangayError('Please select a district');
      return;
    }
    if (resPassword.length < 8) {
      setStatus({
        type: 'error',
        text: 'Password must be at least 8 characters.',
      });
      return;
    }

    setIsSubmitting(true);
    const entry: Resident = {
      id: `RID-${registeredResidentsCount + 1}`,
      dateRegistered: new Date().toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      fullName: resFullName.trim(),
      age: parsedAge,
      gender: resGender,
      nationality: resNationality.trim(),
      phoneNumber: resPhone.trim(),
      email: resEmail.trim(),
      password: resPassword,
      houseLot: resHouseLot.trim(),
      barangay: validBarangay.name,
      civilStatus: resCivilStatus,
    };

    try {
      await Promise.all([
        api.post('/auth/register', {
          id: entry.id,
          name: entry.fullName,
          username: entry.email,
          role: 'resident',
          password: resPassword,
          metadata: entry,
        }),
        new Promise((resolve) => window.setTimeout(resolve, 500)),
      ]);
      setRegisteredResidentsCount((prev) => prev + 1);
      setResFullName('');
      setResAge('');
      setResGender('');
      setResNationality('');
      setResCivilStatus('');
      setResPhone('');
      setResEmail('');
      setResHouseLot('');
      setResBarangayValue('');
      setResPassword('');
      setSuccessModal({
        title: 'Resident Registered',
        name: entry.fullName,
        detail: `${entry.id} (${entry.email}) has been registered and can now sign in.`,
        targetLabel: 'View Resident Management',
        targetPath: '/superadmin/residents',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: getApiErrorMessage(err, 'Unable to register resident account.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <MainLayout title="Registration" portalLabel="Super Admin">
      <div className="w-full">
        <section className="rounded-lg border border-slate-200/90 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-lg border-b border-slate-200/80 px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-950">
                {mode === 'barangay'
                  ? 'District Registration'
                  : 'Resident Registration'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'barangay'
                  ? 'Select a Davao City district to check its account status and register its administrator account.'
                  : 'Fill in the resident details below to create a new resident account.'}
              </p>
            </div>

            {/* Segmented Toggle */}
            <div
              role="tablist"
              aria-label="Registration type"
              className="inline-flex w-full rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'barangay'}
                onClick={() => handleModeSwitch('barangay')}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition sm:flex-initial ${
                  mode === 'barangay'
                    ? 'bg-white text-[#1449a8] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
                <span>District</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'resident'}
                onClick={() => handleModeSwitch('resident')}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition sm:flex-initial ${
                  mode === 'resident'
                    ? 'bg-white text-[#1449a8] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Resident</span>
              </button>
            </div>
          </div>

          {mode === 'barangay' ? (
            <form onSubmit={handleBarangaySubmit} noValidate>
              <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                <div className="sm:col-span-2">
                  <BarangaySelect
                    id="reg-barangay"
                    label="District"
                    placeholder="Select district"
                    value={barangayValue}
                    required
                    error={barangayError}
                    activatedValues={activatedBarangayValues}
                    onChange={(val, item) => {
                      setBarangayValue(val);
                      setSelectedBarangay(item);
                      setBarangayError('');
                      setStatus(null);
                    }}
                  />
                </div>

                {selectedBarangay && (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-xs sm:col-span-2 ${
                      existingAccount
                        ? 'border-amber-200 bg-amber-50/80 text-amber-900'
                        : 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium">
                      {existingAccount ? (
                        <>
                          <ShieldAlert
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-amber-600"
                          />
                          <span>
                            Status: District already has an account (
                            {existingAccount.email})
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-emerald-600"
                          />
                          <span>Status: No account yet — ready to register</span>
                        </>
                      )}
                    </div>
                    <span className="text-[11px] opacity-80">
                      {selectedBarangay.district} · District{' '}
                      {selectedBarangay.legislativeDistrict}
                    </span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Email <span className="text-[#1449a8]">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setStatus(null);
                    }}
                    placeholder="barangay@davaocity.gov.ph"
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-admin-password"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Password <span className="text-[#1449a8]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-admin-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setStatus(null);
                      }}
                      placeholder="At least 8 characters"
                      className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-3 pe-10 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute inset-y-0 end-1 inline-flex w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-900"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Eye aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-lg border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:px-5">
                <div className="text-xs font-medium">
                  {status?.type === 'error' && (
                    <span className="inline-flex items-center gap-1.5 text-red-700">
                      <AlertCircle aria-hidden="true" className="h-4 w-4" />
                      {status.text}
                    </span>
                  )}
                </div>

                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={Boolean(existingAccount)}
                  className="min-h-9 w-full rounded-md px-4 py-1.5 text-xs font-semibold sm:w-auto"
                >
                  {!isSubmitting && (
                    <Building2 aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isSubmitting ? 'Registering...' : 'Register District'}
                  </span>
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResidentSubmit} noValidate>
              <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-res-fullname"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Full Name <span className="text-[#1449a8]">*</span>
                  </label>
                  <input
                    id="reg-res-fullname"
                    type="text"
                    value={resFullName}
                    onChange={(e) => {
                      setResFullName(e.target.value);
                      setStatus(null);
                    }}
                    placeholder="e.g., Juan Dela Cruz"
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="reg-res-age"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Age <span className="text-[#1449a8]">*</span>
                    </label>
                    <input
                      id="reg-res-age"
                      type="number"
                      min={1}
                      max={120}
                      value={resAge}
                      onChange={(e) => {
                        setResAge(e.target.value);
                        setStatus(null);
                      }}
                      placeholder="e.g., 28"
                      className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 tabular-nums placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reg-res-gender"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Gender <span className="text-[#1449a8]">*</span>
                    </label>
                    <select
                      id="reg-res-gender"
                      value={resGender}
                      onChange={(e) => {
                        setResGender(e.target.value as '' | Resident['gender']);
                        setStatus(null);
                      }}
                      className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-res-nationality"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Nationality <span className="text-[#1449a8]">*</span>
                  </label>
                  <input
                    id="reg-res-nationality"
                    type="text"
                    value={resNationality}
                    onChange={(e) => {
                      setResNationality(e.target.value);
                      setStatus(null);
                    }}
                    placeholder="e.g., Filipino"
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-res-status"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Civil Status <span className="text-[#1449a8]">*</span>
                  </label>
                  <select
                    id="reg-res-status"
                    value={resCivilStatus}
                    onChange={(e) => {
                      setResCivilStatus(e.target.value as '' | CivilStatus);
                      setStatus(null);
                    }}
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  >
                    <option value="">Select status</option>
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Widowed">Widowed</option>
                    <option value="Separated">Separated</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-res-phone"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Phone Number <span className="text-[#1449a8]">*</span>
                  </label>
                  <input
                    id="reg-res-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={resPhone}
                    onChange={(e) => {
                      const digitsOnly = e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 11);
                      setResPhone(digitsOnly);
                      setStatus(null);
                    }}
                    placeholder="e.g., 09171234567"
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 tabular-nums placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-res-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Email <span className="text-[#1449a8]">*</span>
                  </label>
                  <input
                    id="reg-res-email"
                    type="email"
                    value={resEmail}
                    onChange={(e) => {
                      setResEmail(e.target.value);
                      setStatus(null);
                    }}
                    placeholder="resident@example.com"
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-res-houselot"
                    className="block text-xs font-medium text-slate-700"
                  >
                    House / Lot <span className="text-[#1449a8]">*</span>
                  </label>
                  <input
                    id="reg-res-houselot"
                    type="text"
                    value={resHouseLot}
                    onChange={(e) => {
                      setResHouseLot(e.target.value);
                      setStatus(null);
                    }}
                    placeholder="e.g., Blk 4 Lot 12, Purok 4"
                    className="block h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                  />
                </div>

                <div>
                  <BarangaySelect
                    id="reg-res-barangay"
                    label="District"
                    placeholder="Select district"
                    value={resBarangayValue}
                    required
                    error={resBarangayError}
                    activatedValues={activatedBarangayValues}
                    onChange={(val) => {
                      setResBarangayValue(val);
                      setResBarangayError('');
                      setStatus(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-res-password"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Password <span className="text-[#1449a8]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-res-password"
                      type={showResPassword ? 'text' : 'password'}
                      value={resPassword}
                      onChange={(e) => {
                        setResPassword(e.target.value);
                        setStatus(null);
                      }}
                      placeholder="At least 8 characters"
                      className="block h-9 w-full rounded-md border border-slate-300 bg-white ps-3 pe-10 text-sm text-slate-950 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResPassword((prev) => !prev)}
                      aria-label={
                        showResPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute inset-y-0 end-1 inline-flex w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-900"
                    >
                      {showResPassword ? (
                        <EyeOff aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Eye aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-lg border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:px-5">
                <div className="text-xs font-medium">
                  {status?.type === 'error' && (
                    <span className="inline-flex items-center gap-1.5 text-red-700">
                      <AlertCircle aria-hidden="true" className="h-4 w-4" />
                      {status.text}
                    </span>
                  )}
                </div>

                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  className="min-h-9 w-full rounded-md px-4 py-1.5 text-xs font-semibold sm:w-auto"
                >
                  {!isSubmitting && (
                    <UserPlus aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isSubmitting ? 'Registering...' : 'Register Resident'}
                  </span>
                </Button>
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Registration Success Modal */}
      <Modal
        isOpen={Boolean(successModal)}
        title={successModal?.title ?? 'Registered'}
        onClose={() => setSuccessModal(null)}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-2.5 py-2 text-center">
            <CheckCircle2
              aria-hidden="true"
              className="h-10 w-10 text-emerald-600"
              strokeWidth={1.75}
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-950">
                {successModal?.name}
              </p>
              <p className="text-xs text-slate-600">{successModal?.detail}</p>
            </div>
          </div>

          <div className="-mx-5 -mb-4 flex items-center justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
            <Button
              variant="secondary"
              onClick={() => setSuccessModal(null)}
              className="min-h-9 rounded-md border-slate-300 px-3.5 py-1.5 text-xs font-medium"
            >
              Close
            </Button>
            <Button
              type="button"
              onClick={() => {
                const path = successModal?.targetPath ?? '/superadmin';
                setSuccessModal(null);
                navigate(path);
              }}
              className="min-h-9 rounded-md px-4 py-1.5 text-xs font-medium"
            >
              {successModal?.targetLabel ?? 'View'}
            </Button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}
