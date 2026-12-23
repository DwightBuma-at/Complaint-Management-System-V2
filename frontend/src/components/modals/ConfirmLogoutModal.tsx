import { LogOut } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from './Modal';

interface ConfirmLogoutModalProps {
  isOpen: boolean;
  isLoggingOut: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmLogoutModal({
  isOpen,
  isLoggingOut,
  onClose,
  onConfirm,
}: ConfirmLogoutModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      title="Log out"
      onClose={isLoggingOut ? () => {} : onClose}
      maxWidthClass="max-w-sm"
    >
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-slate-600">
          Are you sure you want to log out of your account?
        </p>

        <div className="-mx-5 -mb-4 flex items-center justify-end gap-2 border-t border-slate-200/90 bg-slate-50/80 px-5 py-3">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isLoggingOut}
            className="min-h-9 rounded-md border-slate-300 px-3.5 py-1.5 text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            isLoading={isLoggingOut}
            className="min-h-9 rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-medium hover:bg-red-700 active:bg-red-800 focus-visible:outline-red-600"
          >
            {!isLoggingOut && (
              <LogOut aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            <span>{isLoggingOut ? 'Signing out...' : 'Log out'}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
