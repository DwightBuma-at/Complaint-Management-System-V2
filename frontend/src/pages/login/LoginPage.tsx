import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  User as UserIcon,
} from 'lucide-react';
import {
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import { AuthLayout } from '../../layouts/AuthLayout';
import { getApiErrorMessage } from '../../services/api';
import {
  validateLoginForm,
  validatePassword,
  validateUsername,
  type LoginFormErrors,
} from '../../utils/validation';

type FieldName = 'username' | 'password';

function getHomeRouteForRole(role?: string): string {
  switch (role) {
    case 'barangay':
      return '/barangays';
    case 'superadmin':
      return '/superadmin';
    case 'resident':
      return '/residents';
    default:
      return '/barangays';
  }
}

export function LoginPage() {
  const { user, isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ username: '', password: '' });
  const [touched, setTouched] = useState({ username: false, password: false });
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({
    username: '',
    password: '',
  });
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  if (isLoading) {
    return (
      <AuthLayout>
        <div className="flex min-h-56 items-center justify-center">
          <p className="text-sm text-slate-600">Loading...</p>
        </div>
      </AuthLayout>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={getHomeRouteForRole(user?.role)} replace />;
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as FieldName;
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFormError('');

    if (touched[name]) {
      const error =
        name === 'username'
          ? validateUsername(value)
          : validatePassword(value);
      setFieldErrors((prev) => ({ ...prev, [name]: error }));
    }
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const name = event.target.name as FieldName;
    const { value } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error =
      name === 'username' ? validateUsername(value) : validatePassword(value);
    setFieldErrors((prev) => ({ ...prev, [name]: error }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');

    const errors = validateLoginForm(values);
    setTouched({ username: true, password: true });
    setFieldErrors(errors);

    if (errors.username) {
      usernameRef.current?.focus();
      return;
    }

    if (errors.password) {
      passwordRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedInUser = await login({
        username: values.username.trim(),
        password: values.password,
      });
      navigate(getHomeRouteForRole(loggedInUser.role), { replace: true });
    } catch (error) {
      setFormError(
        getApiErrorMessage(error, 'Unable to sign in. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mx-auto w-full max-w-sm">
        <h1
          id="sign-in-heading"
          className="text-2xl font-bold tracking-tight text-slate-900"
        >
          Sign in
        </h1>

        <div className="mt-4 mb-2 min-h-[44px]">
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
            >
              <AlertCircle
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-red-700"
              />
              <span>{formError}</span>
            </div>
          )}
        </div>

        <form
          method="post"
          onSubmit={handleSubmit}
          aria-labelledby="sign-in-heading"
          noValidate
          className="space-y-5"
        >
          <Input
            ref={usernameRef}
            id="username"
            name="username"
            type="text"
            label="Username"
            placeholder="Enter username"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            required
            value={values.username}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.username ? fieldErrors.username : ''}
            startAdornment={<UserIcon className="h-4 w-4" strokeWidth={1.75} />}
          />

          <Input
            ref={passwordRef}
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
            placeholder="Enter password"
            autoComplete="current-password"
            enterKeyHint="done"
            required
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.password ? fieldErrors.password : ''}
            startAdornment={<Lock className="h-4 w-4" strokeWidth={1.75} />}
            endAdornment={
              <>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-describedby="toggle-password-warning"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#1449a8] transition hover:bg-[#e8f0fe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
                >
                  {showPassword ? (
                    <EyeOff
                      aria-hidden="true"
                      className="h-4 w-4"
                      strokeWidth={1.75}
                    />
                  ) : (
                    <Eye
                      aria-hidden="true"
                      className="h-4 w-4"
                      strokeWidth={1.75}
                    />
                  )}
                </button>
                <span id="toggle-password-warning" className="visually-hidden">
                  Warning: this will display your password on the screen.
                </span>
              </>
            }
          />

          <div className="pt-1">
            <Button
              type="submit"
              isLoading={isSubmitting}
              className="w-full bg-gradient-to-r from-[#0d357a] to-[#1653bd] hover:from-[#0a2a63] hover:to-[#12459e]"
            >
              <span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
              {!isSubmitting && (
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={2}
                />
              )}
            </Button>
          </div>
        </form>

        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600">
          <p className="mb-1.5 font-semibold text-slate-800">
            Test Access Credentials
          </p>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <span>Super Admin</span>
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] break-all text-slate-900 ring-1 ring-slate-200">
                superadmin / admin123
              </code>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <span>District Admin (1-A)</span>
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] break-all text-slate-900 ring-1 ring-slate-200">
                barangay-admin / admin123
              </code>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <span>Resident (Test User)</span>
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] break-all text-slate-900 ring-1 ring-slate-200">
                resident / admin123
              </code>
            </div>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
