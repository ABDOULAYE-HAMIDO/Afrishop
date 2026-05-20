import React, { useState } from 'react';
import { useAppState } from '../state';
import { Mail, Lock, User, Phone, CheckCircle, ShieldAlert, Camera, Upload } from 'lucide-react';

interface LoginViewProps {
  onNavigate: (section: string, params?: Record<string, any>) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onNavigate }) => {
  const { login, registerUser, t } = useAppState();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  
  // Sign in states
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  
  // Sign up states
  const [signUpFirst, setSignUpFirst] = useState('');
  const [signUpLast, setSignUpLast] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpAvatar, setSignUpAvatar] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSignUpAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await login(signInEmail.trim(), signInPassword);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => {
          onNavigate('home');
        }, 1000);
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Une erreur s'est produite lors de la connexion.");
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!signUpFirst || !signUpLast || !signUpEmail || !signUpPassword) {
      setErrorMsg('Veuillez remplir les informations requises.');
      return;
    }

    try {
      const res = await registerUser({
        firstName: signUpFirst.trim(),
        lastName: signUpLast.trim(),
        email: signUpEmail.trim(),
        phone: signUpPhone.trim(),
        password: signUpPassword,
        avatar: signUpAvatar || undefined,
      });

      if (res.success) {
        setSuccessMsg(res.message);
        setSignInEmail(signUpEmail);
        setSignInPassword(signUpPassword);
        setMode('signin');
        // Clear signup avatar state
        setSignUpAvatar('');
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Une erreur s'est produite lors de l'inscription.");
    }
  };

  // Demo accounts immediate login helpers
  const handleImmediateLogin = async (role: 'client' | 'admin') => {
    setErrorMsg('');
    setSuccessMsg('');
    
    const email = role === 'admin' ? 'admin@afrishop.com' : 'client@afrishop.com';
    const pass = role === 'admin' ? 'Admin@123456' : 'password123';
    
    try {
      const res = await login(email, pass);
      if (res.success) {
        setSuccessMsg(`Connexion Démo ${role === 'admin' ? 'Marchand' : 'Client'} Réussie !`);
        setTimeout(() => {
          if (role === 'admin') {
            onNavigate('admin');
          } else {
            onNavigate('home');
          }
        }, 1000);
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg("Erreur lors de la connexion démo.");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 select-none text-slate-800 text-left font-medium space-y-6">
      
      {/* Visual greeting logo */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">
          🛍️ {t('Espace Client AfriShop', 'Your AfriShop Account Gateway', 'حساب بوابتك في أفري شوب')}
        </h1>
        <p className="text-xs text-slate-400 max-w-xs mx-auto">
          {t('Connectez-vous pour suivre vos colis internationaux, utiliser votre portefeuille et cagnotter vos points.', 
              'Connect to track packages, top-up wallets and earn loyalty star points.',
              'قم بتسجيل الدخول لتتبع خط سير بضائعك وكسب نقاط الوفاء في المحفظة.')}
        </p>
      </div>

      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm text-xs font-semibold space-y-5">
        
        {/* Sign in / Sign up selectors */}
        <div className="flex bg-slate-50 p-1.5 rounded-xl text-xs font-extrabold select-none">
          <button
            type="button"
            onClick={() => { setMode('signin'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 rounded-lg text-center transition ${mode === 'signin' ? 'bg-white text-slate-900 shadow' : 'text-slate-400'}`}
          >
            {t('Se connecter', 'Sign In', 'تسجيل الدخول')}
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-2 rounded-lg text-center transition ${mode === 'signup' ? 'bg-white text-slate-900 shadow' : 'text-slate-400'}`}
          >
            {t('Créer un compte', 'Sign Up', 'إنشاء الحساب')}
          </button>
        </div>

        {/* Display feedback indicators */}
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-500 font-bold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-green-50 border border-green-150 rounded-xl text-green-600 font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 animate-bounce" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Sign in Form details */}
        {mode === 'signin' && (
          <form onSubmit={handleSignInSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-slate-400 font-bold">Email d’élection</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="client@afrishop.com"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 h-11 outline-none focus:border-orange-500 text-sm font-medium"
                  required
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-slate-400 font-bold">Mot de Passe</label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 h-11 outline-none focus:border-orange-500 text-sm"
                  required
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-orange-550 bg-orange-500 hover:bg-orange-600 text-white font-extrabold uppercase rounded-xl transition shadow active:scale-95 cursor-pointer text-center"
            >
              {t('Se connecter à AfriShop', 'Sign In To Proceed', 'تسجيل الدخول للمتابعة')}
            </button>
          </form>
        )}

        {/* Sign up Form details */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUpSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-slate-400 font-bold">Prénom</label>
                <input
                  type="text"
                  placeholder="Jean"
                  value={signUpFirst}
                  onChange={(e) => setSignUpFirst(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-10 outline-none focus:border-orange-500 font-medium"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase text-slate-400 font-bold">Nom</label>
                <input
                  type="text"
                  placeholder="Koffi"
                  value={signUpLast}
                  onChange={(e) => setSignUpLast(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-10 outline-none focus:border-orange-500 font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-slate-400 font-bold">Adresse Email</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="koffi@e-mail.com"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 h-10 outline-none focus:border-orange-500 font-medium font-mono text-xs"
                  required
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-slate-400 font-bold">Téléphone (Douane)</label>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="+225 07 11 22 33 44"
                  value={signUpPhone}
                  onChange={(e) => setSignUpPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 h-10 outline-none focus:border-orange-500 font-mono text-xs"
                />
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase text-slate-400 font-bold">Créer Mot de Passe</label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 h-10 outline-none focus:border-orange-500"
                  required
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            {/* Photo de profil (avatar) selection */}
            <div className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-150 rounded-xl">
              <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">
                {t('Photo de Profil (Optionnelle)', 'Profile Picture (Optional)', 'الصورة الشخصية (اختياري)')}
              </label>
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  {signUpAvatar ? (
                    <img src={signUpAvatar} alt="Preview" className="w-12 h-12 rounded-full object-cover border-2 border-orange-500" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold border border-slate-300">
                      {signUpFirst && signUpLast ? (
                        <span className="text-sm font-black text-slate-600">
                          {signUpFirst[0].toUpperCase()}{signUpLast[0].toUpperCase()}
                        </span>
                      ) : (
                        <User className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  )}
                  {signUpAvatar && (
                    <button
                      type="button"
                      onClick={() => setSignUpAvatar('')}
                      className="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center"
                      title="Supprimer la photo"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <label className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-lg text-xs font-bold transition cursor-pointer border border-orange-200">
                    <Camera className="w-3.5 h-3.5" />
                    <span>{t('Importer une photo', 'Upload custom photo', 'تحميل صورة')}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[9px] text-slate-400 font-medium leading-tight">
                    {signUpAvatar 
                      ? t('Photo importée avec succès !', 'Custom picture loaded!', 'تم تحميل الصورة بنجاح')
                      : t('Ou laissez vide pour un avatar vectoriel généré selon vos initiales.', 'Or leave empty for a stylized initials vector avatar.', 'أو اتركه فارغاً لإنشاء صورة رمزية بالحروف الأولى.')
                    }
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold uppercase rounded-xl transition shadow active:scale-95 cursor-pointer text-center text-xs"
            >
              Créer mon Espace Personnel
            </button>
          </form>
        )}

        <div className="border-t border-slate-100 pt-4 text-center space-y-3.5">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">⚡ Connexion simplifiée en un tapotement</p>
          <div className="flex gap-2.5">
            <button
              onClick={() => handleImmediateLogin('client')}
              className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span>Compte Client</span>
            </button>
            <button
              onClick={() => handleImmediateLogin('admin')}
              className="flex-1 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Backoffice Marchand</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
