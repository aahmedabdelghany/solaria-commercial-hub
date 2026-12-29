import { useState } from 'react';
import { Lock, ShieldCheck, User, X } from 'lucide-react';
import { AuthAccount, AuthSession } from '../../types';
import { authenticateAccount } from '../../utils/authSecurity';

interface AdminLoginModalProps {
  accounts: AuthAccount[];
  sessionTimeoutMinutes: number;
  onSuccess: (session: AuthSession) => void;
  onFailedAttempt: (username: string, reason: string) => void;
  onClose: () => void;
}

export function AdminLoginModal({
  accounts,
  sessionTimeoutMinutes,
  onSuccess,
  onFailedAttempt,
  onClose,
}: AdminLoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setLoading(true);
    setError('');
    try {
      const res = await authenticateAccount(accounts, username, password, sessionTimeoutMinutes);
      if (res.ok) {
        onSuccess(res.session);
      } else {
        setError(res.error);
        onFailedAttempt(username, res.error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">تسجيل الدخول (Developer / Sales)</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 text-xs">
          <p className="text-slate-300">
            سجّل الدخول بحساب المطور/المالك (كامل الصلاحيات) أو حساب المبيعات/العميل (إدارة الوحدات والحجوزات فقط).
          </p>

          <div>
            <label className="mb-1 block text-slate-400">اسم المستخدم (Username)</label>
            <div className="relative">
              <User className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                autoFocus
                required
                dir="ltr"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                placeholder="ahmed or sales"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-3 pr-9 text-sm text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-slate-400">كلمة المرور (Password)</label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400"
            />
            {error && <p className="mt-1.5 text-rose-400">{error}</p>}
          </div>

          <div className="space-y-1 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-[11px] text-slate-400">
            <div className="font-bold text-slate-300">حسابات التجربة الافتراضية (يُنصح بتغييرها):</div>
            <div>
              • المطور/المالك (أحمد): <code className="text-amber-300">ahmed</code> /{' '}
              <code className="text-amber-300">ahmed@solaria2026</code>
            </div>
            <div>
              • المبيعات/العميل: <code className="text-sky-300">sales</code> /{' '}
              <code className="text-sky-300">sales@2026</code>
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{loading ? 'جاري التحقق...' : 'دخول'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
