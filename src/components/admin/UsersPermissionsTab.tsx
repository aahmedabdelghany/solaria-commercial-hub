import { useState } from 'react';
import { EyeOff, KeyRound, Plus, Shield, Trash2, UserCheck, UserX } from 'lucide-react';
import { AppConfig, AuthAccount, AuthRole } from '../../types';
import { generateSalt, hashPassword } from '../../utils/authSecurity';

interface UsersPermissionsTabProps {
  accounts: AuthAccount[];
  currentAccountId: string;
  config: AppConfig;
  onUpdateAccounts: (next: AuthAccount[], auditNote: string) => void;
  onUpdateConfig: (next: AppConfig, auditNote: string) => void;
  onRequestConfirm: (opts: { title: string; message: string; onConfirm: () => void }) => void;
}

export function UsersPermissionsTab({
  accounts,
  currentAccountId,
  config,
  onUpdateAccounts,
  onUpdateConfig,
  onRequestConfirm,
}: UsersPermissionsTabProps) {
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<AuthRole>('sales');
  const [formError, setFormError] = useState('');
  const [passwordEditId, setPasswordEditId] = useState<string | null>(null);
  const [passwordDraft, setPasswordDraft] = useState('');

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const uname = newUsername.trim().toLowerCase();
    if (uname.length < 3) {
      setFormError('اسم المستخدم يجب أن يكون 3 أحرف على الأقل.');
      return;
    }
    if (newPassword.length < 6) {
      setFormError('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }
    if (accounts.some((a) => a.username.toLowerCase() === uname)) {
      setFormError('اسم المستخدم مستخدم بالفعل.');
      return;
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(newPassword, salt);
    const created: AuthAccount = {
      id: `acc-${Date.now()}`,
      username: uname,
      displayName: newDisplayName.trim() || uname,
      role: newRole,
      salt,
      passwordHash,
      active: true,
      createdAt: new Date().toISOString(),
    };

    onUpdateAccounts([...accounts, created], `إنشاء حساب ${uname} (${newRole})`);
    setNewUsername('');
    setNewDisplayName('');
    setNewPassword('');
    setNewRole('sales');
  };

  const handleChangePassword = async (acc: AuthAccount) => {
    if (passwordDraft.length < 6) {
      setFormError('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.');
      return;
    }
    const salt = generateSalt();
    const passwordHash = await hashPassword(passwordDraft, salt);
    const next = accounts.map((a) => (a.id === acc.id ? { ...a, salt, passwordHash } : a));
    onUpdateAccounts(next, `تغيير كلمة مرور الحساب ${acc.username}`);
    setPasswordEditId(null);
    setPasswordDraft('');
    setFormError('');
  };

  const handleToggleActive = (acc: AuthAccount) => {
    const activeDevelopers = accounts.filter((a) => a.role === 'developer' && a.active);
    if (acc.role === 'developer' && acc.active && activeDevelopers.length <= 1) {
      setFormError('لا يمكن تعطيل آخر حساب مطور نشط.');
      return;
    }
    const next = accounts.map((a) => (a.id === acc.id ? { ...a, active: !a.active } : a));
    onUpdateAccounts(next, `${acc.active ? 'تعطيل' : 'تفعيل'} حساب ${acc.username}`);
  };

  const handleDeleteAccount = (acc: AuthAccount) => {
    const developers = accounts.filter((a) => a.role === 'developer');
    if (acc.role === 'developer' && developers.length <= 1) {
      setFormError('لا يمكن حذف آخر حساب مطور.');
      return;
    }
    onRequestConfirm({
      title: `حذف الحساب ${acc.username}`,
      message: `هل أنت متأكد من حذف حساب "${acc.displayName}" نهائياً؟ لن يتمكن من تسجيل الدخول بعد ذلك.`,
      onConfirm: () => {
        onUpdateAccounts(
          accounts.filter((a) => a.id !== acc.id),
          `حذف حساب ${acc.username}`
        );
      },
    });
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Visitor Visibility Controls (Developer Only) */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
        <div className="flex items-center gap-2">
          <EyeOff className="h-4 w-4 text-sky-400" />
          <h4 className="text-sm font-bold text-white">التحكم في ما يظهر للزائر / المشتري (Visitor Visibility)</h4>
        </div>
        <p className="text-[11px] text-slate-400">
          افتراضياً، البيانات الحساسة (السعر الداخلي، الملاحظات الداخلية، الوحدات المخفية) لا تظهر للزائر إطلاقاً.
        </p>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5">
            <span className="text-slate-200">إظهار الأسعار العامة وحاسبة الأقساط للزائر</span>
            <input
              type="checkbox"
              checked={config.visibility.showPublicPricesToVisitors}
              onChange={(e) =>
                onUpdateConfig(
                  {
                    ...config,
                    visibility: { ...config.visibility, showPublicPricesToVisitors: e.target.checked },
                  },
                  `تعديل إظهار الأسعار العامة للزائر: ${e.target.checked}`
                )
              }
              className="accent-sky-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5">
            <span className="text-slate-200">إظهار السعر الداخلي (التكلفة) للزائر</span>
            <input
              type="checkbox"
              checked={config.visibility.showInternalPriceToVisitors}
              onChange={(e) =>
                onUpdateConfig(
                  {
                    ...config,
                    visibility: { ...config.visibility, showInternalPriceToVisitors: e.target.checked },
                  },
                  `تعديل إظهار السعر الداخلي للزائر: ${e.target.checked}`
                )
              }
              className="accent-rose-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5">
            <span className="text-slate-200">إظهار الملاحظات الداخلية للزائر</span>
            <input
              type="checkbox"
              checked={config.visibility.showInternalNotesToVisitors}
              onChange={(e) =>
                onUpdateConfig(
                  {
                    ...config,
                    visibility: { ...config.visibility, showInternalNotesToVisitors: e.target.checked },
                  },
                  `تعديل إظهار الملاحظات الداخلية للزائر: ${e.target.checked}`
                )
              }
              className="accent-rose-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5">
            <span className="text-slate-200">إظهار الوحدات المعلّمة كـ "مخفية" للزائر</span>
            <input
              type="checkbox"
              checked={config.visibility.showHiddenUnitsToVisitors}
              onChange={(e) =>
                onUpdateConfig(
                  {
                    ...config,
                    visibility: { ...config.visibility, showHiddenUnitsToVisitors: e.target.checked },
                  },
                  `تعديل إظهار الوحدات المخفية للزائر: ${e.target.checked}`
                )
              }
              className="accent-amber-500"
            />
          </label>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <span className="text-slate-300">مدة انتهاء جلسة الدخول (دقيقة):</span>
          <input
            type="number"
            min={5}
            max={1440}
            value={config.sessionTimeoutMinutes}
            onChange={(e) =>
              onUpdateConfig(
                { ...config, sessionTimeoutMinutes: Math.max(5, Number(e.target.value) || 240) },
                `تعديل مدة الجلسة إلى ${e.target.value} دقيقة`
              )
            }
            className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-center text-white"
          />
        </div>
      </div>

      {/* Create New Account */}
      <form onSubmit={handleCreateAccount} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
        <div className="flex items-center gap-2 font-bold text-white">
          <Shield className="h-4 w-4 text-amber-400" />
          <span>إدارة الحسابات والصلاحيات (مخزنة بـ SHA-256 Hash)</span>
        </div>

        {formError && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-rose-300">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
          <input
            dir="ltr"
            required
            placeholder="Username (e.g. sales2)"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
          />
          <input
            placeholder="الاسم المعروض"
            value={newDisplayName}
            onChange={(e) => setNewDisplayName(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
          />
          <input
            dir="ltr"
            type="password"
            required
            placeholder="كلمة المرور (6+ أحرف)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as AuthRole)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
          >
            <option value="sales">Client / Sales (داتابيز فقط)</option>
            <option value="developer">Developer / Owner (كامل)</option>
          </select>
          <button
            type="submit"
            className="flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة حساب</span>
          </button>
        </div>
      </form>

      {/* Accounts List */}
      <div className="space-y-2">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white">{acc.displayName}</span>
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-sky-300">
                  @{acc.username}
                </code>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    acc.role === 'developer'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-sky-500/20 text-sky-300'
                  }`}
                >
                  {acc.role === 'developer' ? 'Developer / Owner' : 'Client / Sales'}
                </span>
                {!acc.active && (
                  <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                    موقوف
                  </span>
                )}
              </div>
              <div className="mt-1 text-[10px] text-slate-500" dir="ltr">
                Hash: {acc.passwordHash.slice(0, 16)}... (Salted SHA-256)
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {passwordEditId === acc.id ? (
                <div className="flex items-center gap-1.5">
                  <input
                    dir="ltr"
                    type="password"
                    placeholder="كلمة مرور جديدة"
                    value={passwordDraft}
                    onChange={(e) => setPasswordDraft(e.target.value)}
                    className="w-36 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
                  />
                  <button
                    onClick={() => handleChangePassword(acc)}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white"
                  >
                    حفظ
                  </button>
                  <button
                    onClick={() => {
                      setPasswordEditId(null);
                      setPasswordDraft('');
                    }}
                    className="rounded-lg bg-slate-800 px-2 py-1 text-slate-300"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setPasswordEditId(acc.id)}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-200 hover:border-amber-400"
                >
                  <KeyRound className="h-3.5 w-3.5 text-amber-400" />
                  <span>تغيير كلمة المرور</span>
                </button>
              )}

              {acc.id !== currentAccountId && (
                <>
                  <button
                    onClick={() => handleToggleActive(acc)}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-200 hover:border-sky-500"
                  >
                    {acc.active ? (
                      <>
                        <UserX className="h-3.5 w-3.5 text-amber-400" />
                        <span>تعطيل</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                        <span>تفعيل</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteAccount(acc)}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/25"
                    title="حذف الحساب"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
