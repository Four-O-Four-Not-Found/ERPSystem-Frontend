import {
	faCheck,
	faCopy,
	faEnvelope,
	faEnvelopeCircleCheck,
	faTriangleExclamation,
	faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from 'react';
import { toast } from 'sonner';

interface UserCredentialsModalProps {
  credentials: {
    staffId: string;
    name: string;
    email: string;
    username: string;
    password: string;
    role: string;
    emailSent?: boolean;
  };
  onClose: () => void;
  onResendEmail?: () => void;
}

export default function UserCredentialsModal({
  credentials,
  onClose,
  onResendEmail,
}: UserCredentialsModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success(`${field} copied to clipboard`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[4px]">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/60 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Account Credentials
            </h2>
            <p className="mt-0.5 text-sm font-medium text-slate-500">
              Please save these credentials for {credentials.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          >
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-8">
          {credentials.emailSent === false && (
            <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4">
              <div className="flex items-start gap-3">
                <FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" style={{ fontSize: "20px" }} />
                <div className="flex-1">
                  <p className="text-sm font-bold text-yellow-800">
                    Email Not Sent
                  </p>
                  <p className="mt-1 text-xs text-yellow-700">
                    The welcome email could not be sent automatically. Please
                    save these credentials and share them with the staff member.
                  </p>
                  {onResendEmail && (
                    <button
                      onClick={onResendEmail}
                      className="mt-3 text-xs font-bold text-yellow-800 underline hover:text-yellow-900"
                    >
                      Try to resend email
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {credentials.emailSent === true && (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <FontAwesomeIcon icon={faEnvelopeCircleCheck} className="h-5 w-5 text-green-600" style={{ fontSize: "20px" }} />
                <p className="text-sm font-medium text-green-800">
                  Welcome email sent to {credentials.email}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Staff ID
            </label>
            <div className="relative">
              <input
                readOnly
                value={credentials.staffId}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 pr-12 text-sm font-mono font-bold text-slate-700"
              />
              <button
                onClick={() => handleCopy(credentials.staffId, 'Staff ID')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600"
              >
                {copiedField === 'Staff ID' ? (
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: "16px" }} />
                ) : (
                  <FontAwesomeIcon icon={faCopy} style={{ fontSize: "16px" }} />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Username
            </label>
            <div className="relative">
              <input
                readOnly
                value={credentials.username}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 pr-12 text-sm font-mono font-bold text-slate-700"
              />
              <button
                onClick={() => handleCopy(credentials.username, 'Username')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600"
              >
                {copiedField === 'Username' ? (
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: "16px" }} />
                ) : (
                  <FontAwesomeIcon icon={faCopy} style={{ fontSize: "16px" }} />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Temporary Password
            </label>
            <div className="relative">
              <input
                readOnly
                value={credentials.password}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 pr-12 text-sm font-mono font-bold text-slate-700"
              />
              <button
                onClick={() => handleCopy(credentials.password, 'Password')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600"
              >
                {copiedField === 'Password' ? (
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: "16px" }} />
                ) : (
                  <FontAwesomeIcon icon={faCopy} style={{ fontSize: "16px" }} />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Role
            </label>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <span className="text-sm font-bold text-slate-700">
                {credentials.role}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex gap-3">
              <FontAwesomeIcon icon={faEnvelope} className="h-5 w-5 flex-shrink-0 text-blue-600" style={{ fontSize: "20px" }} />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
                  Security Notice
                </p>
                <p className="mt-1 text-xs text-blue-700">
                  Staff members should change their password upon first login.
                  Never share credentials via unsecured channels.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 p-5 sm:flex-row sm:justify-end sm:p-8">
          <button
            onClick={onClose}
            className="rounded-2xl bg-blue-600 px-8 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700"
          >
            I've Saved the Credentials
          </button>
        </div>
      </div>
    </div>
  );
}
