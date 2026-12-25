import React, { useState } from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { 
  KeyRound, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  X, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  ShieldCheck,
  Loader2 
} from 'lucide-react';

export const AccountSettingsModal: React.FC = () => {
  const { 
    isAccountSettingsModalOpen, 
    setIsAccountSettingsModalOpen, 
    adminEmail, 
    updateAdminCredentials, 
    language 
  } = useClinicStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState(adminEmail);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isAccountSettingsModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword && newPassword !== confirmPassword) {
      setError(language === 'ar' ? 'كلمة المرور الجديدة وتأكيدها غير متطابقين' : 'Passwords do not match');
      return;
    }

    if (!newEmail && !newPassword) {
      setError(language === 'ar' ? 'يرجى إدخال بريد إلكتروني أو كلمة مرور جديدة' : 'Please provide new email or password');
      return;
    }

    setIsLoading(true);
    try {
      await updateAdminCredentials({
        currentPassword,
        newEmail: newEmail.trim() || undefined,
        newPassword: newPassword || undefined,
      });
      setIsAccountSettingsModalOpen(false);
    } catch (err: any) {
      setError(err.message || (language === 'ar' ? 'فشل التحديث. تأكد من كلمة المرور الحالية.' : 'Update failed. Check current password.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden relative">
        
        {/* Header */}
        <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-10 h-10 rounded-xl bg-cyanAccent-500/20 border border-cyanAccent-400/30 flex items-center justify-center">
              <KeyRound className="w-5 h-5 text-cyanAccent-400" />
            </div>
            <div>
              <h3 className="text-lg font-black">
                {language === 'ar' ? 'إعدادات الحساب وتغيير كلمة المرور' : 'Account Security & Credentials'}
              </h3>
              <p className="text-xs text-slate-300">
                {language === 'ar' ? 'تعديل البريد وكلمة المرور الخاصة بلوحة الإدارة' : 'Update your administrator email and password'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAccountSettingsModalOpen(false)}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-xs text-rose-700 flex items-center space-x-2 rtl:space-x-reverse">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Current Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'ar' ? 'كلمة المرور الحالية للتأكيد *' : 'Current Password (Required for verification) *'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الحالية..."
                className="w-full pl-10 pr-10 rtl:pl-10 rtl:pr-10 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500 font-mono"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* New Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'ar' ? 'البريد الإلكتروني الجديد' : 'New Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500 font-mono"
              />
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'ar' ? 'كلمة المرور الجديدة (١٢ حرفًا على الأقل أو اتركها فارغة)' : 'New Password (min. 12 characters or leave blank)'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPasswords ? 'text' : 'password'}
                minLength={12}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الجديدة..."
                className="w-full pl-10 pr-10 rtl:pl-10 rtl:pr-10 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          {newPassword && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ar' ? 'تأكيد كلمة المرور الجديدة *' : 'Confirm New Password *'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required={Boolean(newPassword)}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="أعد كتابة كلمة المرور للتأكيد..."
                  className="w-full pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500 font-mono"
                />
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2 rtl:space-x-reverse">
            <button
              type="button"
              onClick={() => setIsAccountSettingsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 text-xs font-bold hover:bg-slate-50 transition"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 rounded-xl bg-dental-600 hover:bg-dental-700 text-white text-xs sm:text-sm font-bold shadow-md transition flex items-center space-x-1.5 rtl:space-x-reverse"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5 ml-1.5" />
                  <span>{language === 'ar' ? 'جاري الحفظ...' : 'Saving...'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-1.5 ml-1.5" />
                  <span>{language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
