import React, { useState } from 'react';
import { useClinicStore } from '../../store/useClinicStore';
import { translations } from '../../i18n/translations';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  X, 
  ArrowRight, 
  ArrowLeft,
  KeyRound,
  AlertCircle,
  Loader2,
  Stethoscope
} from 'lucide-react';

export const AdminLoginModal: React.FC = () => {
  const { 
    isLoginModalOpen, 
    setIsLoginModalOpen, 
    adminLogin, 
    adminEmail, 
    language 
  } = useClinicStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isLoginModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      await adminLogin(email.trim(), password);
    } catch (err: any) {
      setErrorMessage(
        err.message || 
        (language === 'ar' 
          ? 'بيانات الدخول غير صحيحة. يرجى التحقق من البريد وكلمة المرور' 
          : 'Invalid credentials. Please verify email and password')
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden relative">
        
        {/* Top Gradient Header */}
        <div className="bg-gradient-to-r from-slate-900 via-dental-950 to-slate-900 p-6 text-white text-center relative">
          <button
            onClick={() => setIsLoginModalOpen(false)}
            className="absolute top-4 left-4 rtl:left-auto rtl:right-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-cyanAccent-500/20 border border-cyanAccent-400/30 flex items-center justify-center mx-auto mb-3 shadow-lg">
            <ShieldCheck className="w-8 h-8 text-cyanAccent-400" />
          </div>

          <h3 className="text-xl font-black">
            {language === 'ar' ? 'بوابة دخول الكادر الطبي والإدارة' : 'Doctor & Staff Portal Access'}
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            {language === 'ar'
              ? 'مخصصة للكادر الطبي والإدارة المصرح لهم فقط'
              : 'Authorized Medical Staff & Administration Only'}
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* Error Banner */}
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-xs text-rose-700 flex items-center space-x-2 rtl:space-x-reverse">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Email Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {language === 'ar' ? 'البريد الإلكتروني' : 'Staff Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={language === 'ar' ? 'أدخل البريد الإلكتروني الخاص بك' : 'Enter your email address'}
                className="w-full pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-3 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500 font-mono"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {language === 'ar' ? 'كلمة المرور' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={language === 'ar' ? 'أدخل كلمة المرور' : 'Enter your password'}
                className="w-full pl-10 pr-10 rtl:pl-10 rtl:pr-10 py-3 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dental-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-dental-700 to-cyanAccent-600 text-white font-bold text-xs sm:text-sm shadow-lg shadow-dental-600/30 hover:shadow-xl hover:from-slate-800 hover:to-cyanAccent-700 active:scale-[0.99] transition flex items-center justify-center space-x-2 rtl:space-x-reverse"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2 ml-2" />
                  <span>{language === 'ar' ? 'جاري التحقق...' : 'Verifying...'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2 ml-2" />
                  <span>{language === 'ar' ? 'تسجيل الدخول إلى لوحة الإدارة' : 'Login to Dashboard'}</span>
                  {language === 'ar' ? (
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  ) : (
                    <ArrowRight className="w-4 h-4 ml-1" />
                  )}
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-center text-slate-400 pt-1">
            {language === 'ar'
              ? 'منطقة مؤمنة ومحمية بكلمة مرور خاصة بإدارة العيادة.'
              : 'Secure password-protected area for clinic administration.'}
          </p>
        </form>
      </div>
    </div>
  );
};
