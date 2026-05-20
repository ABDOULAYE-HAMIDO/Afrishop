import React, { useState } from 'react';
import { useAppState, getAvatarFallback } from '../state';
import { 
  X, 
  Home, 
  ShoppingBag, 
  MapPin, 
  Wallet, 
  Heart, 
  HelpCircle, 
  LayoutDashboard, 
  ChevronDown, 
  ChevronRight, 
  Lock,
  LogOut,
  User,
  Tags,
  Map,
  Truck
} from 'lucide-react';
import { Language, Currency } from '../types';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: string, params?: Record<string, any>) => void;
}

export const Drawer: React.FC<DrawerProps> = ({ isOpen, onClose, onNavigate }) => {
  const { 
    language, 
    setLanguage, 
    currency, 
    setCurrency, 
    categories, 
    currentUser, 
    logout, 
    t 
  } = useAppState();

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (id: string) => {
    setExpandedCategories(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* 1. Dark Backdrop overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* 2. Slide Drawer content */}
      <div className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl z-10 transition-transform animate-in slide-in-from-left duration-250 select-none">
        
        {/* User identification display header */}
        <div className="w-full bg-slate-900 text-white p-5 flex flex-col relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {currentUser ? (
            <div className="flex items-center gap-3 mt-2">
              <img 
                src={currentUser.avatar || getAvatarFallback(currentUser.firstName, currentUser.lastName, currentUser.id)} 
                alt="" 
                className="w-12 h-12 rounded-full object-cover border border-slate-705 border-slate-700"
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{currentUser.firstName} {currentUser.lastName}</p>
                <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                <span className="inline-block mt-1 text-[9px] font-extrabold uppercase bg-orange-500/20 text-orange-400 border border-orange-500/30 px-1.5 py-0.5 rounded leading-none">
                  {currentUser.role}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-200">{t('Bienvenue sur AfriShop', 'Welcome to AfriShop', 'مرحباً بكم في أفري شوب')}</p>
              <p className="text-xs text-slate-400 mt-1">{t('Connectez-vous pour profiter d’offres personnalisées.', 'Login to discover personalized offers.', 'سجل دخولك لتكتشف أفضل العروض.')}</p>
              
              <div className="flex gap-2.5 mt-4">
                <button
                  onClick={() => { onClose(); onNavigate('login'); }}
                  className="px-4 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  {t('Se connecter', 'Login', 'تسجيل الدخول')}
                </button>
                <button
                  onClick={() => { onClose(); onNavigate('register'); }}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors border border-slate-700"
                >
                  {t('S’inscrire', 'Sign Up', 'إنشاء حساب')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Collapsible Categories list & Quick Actions */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 text-sm">
          
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">
              {t('Navigation', 'Navigation', 'قائمة التصفح')}
            </p>
            
            <button
              onClick={() => { onClose(); onNavigate('home'); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-orange-500 rounded-lg transition-all text-left"
            >
              <Home className="w-4 h-4" />
              <span className="font-medium">{t('Accueil', 'Home', 'الرئيسية')}</span>
            </button>

            {currentUser?.role === 'admin' && (
              <button
                onClick={() => { onClose(); onNavigate('admin'); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-orange-50 text-orange-600 rounded-lg transition-all text-left"
              >
                <Lock className="w-4 h-4 text-orange-500" />
                <span className="font-bold">{t('Dashboard Admin', 'Admin Panel', 'لوحة التحكم')}</span>
              </button>
            )}

            <button
              onClick={() => { onClose(); onNavigate('track-order'); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-orange-500 rounded-lg transition-all text-left"
            >
              <Truck className="w-4 h-4" />
              <span className="font-medium">{t('Suivre un Colis', 'Track Package', 'تتبع شحنة')}</span>
            </button>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">
              {t('Catégories de Produits', 'Product Categories', 'فئات المنتجات')}
            </p>

            {categories.map((cat) => {
              const matches = expandedCategories[cat.id];
              return (
                <div key={cat.id} className="space-y-0.5">
                  <div className="w-full flex items-center justify-between hover:bg-slate-50 rounded-lg transition-all pr-1">
                    <button
                      onClick={() => { onClose(); onNavigate('category', { slug: cat.slug }); }}
                      className="flex-1 flex items-center gap-3 px-3 py-2 text-slate-700 font-medium text-left truncate"
                    >
                      <span className="text-base">{cat.icon}</span>
                      <span className="truncate">{cat.name[language]}</span>
                    </button>
                    
                    {cat.subcategories && cat.subcategories.length > 0 && (
                      <button
                        onClick={() => toggleCategory(cat.id)}
                        className="p-1.5 hover:text-orange-500 text-slate-400 shrink-0"
                      >
                        {matches ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    )}
                  </div>

                  {/* Nested collapsing drawer panel */}
                  {matches && cat.subcategories && cat.subcategories.length > 0 && (
                    <div className="pl-9 pr-2 py-1 flex flex-col gap-1 border-l-2 border-slate-100 ml-4 animate-in slide-in-from-top-1 duration-150">
                      {cat.subcategories.map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => { onClose(); onNavigate('category', { slug: sub.slug }); }}
                          className="w-full text-left py-1.5 px-2 hover:bg-slate-50 hover:text-orange-500 transition-colors text-xs font-medium text-slate-600 rounded"
                        >
                          {sub.name[language]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {currentUser && (
            <div className="space-y-1 pt-3 border-t border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">
                {t('Espace Client', 'Customer Account', 'حساب العميل')}
              </p>

              <button
                onClick={() => { onClose(); onNavigate('profile', { tab: 'dashboard' }); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-orange-500 rounded-lg transition-all text-left"
              >
                <User className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{t('Tableau de Bord', 'My Dashboard', 'حسابي')}</span>
              </button>

              <button
                onClick={() => { onClose(); onNavigate('profile', { tab: 'orders' }); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-orange-500 rounded-lg transition-all text-left"
              >
                <ShoppingBag className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{t('Mes Commandes', 'My Orders', 'طلباتي')}</span>
              </button>

              <button
                onClick={() => { onClose(); onNavigate('profile', { tab: 'wallet' }); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-orange-500 rounded-lg transition-all text-left"
              >
                <Wallet className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{t('Mon Solde / Points', 'Balance / Points', 'محفظتي والتقاط النقاط')}</span>
              </button>

              <button
                onClick={() => { onClose(); logout(); onNavigate('home'); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-red-50 text-red-600 rounded-lg transition-all text-left font-medium"
              >
                <LogOut className="w-4 h-4 text-red-500" />
                <span>{t('Se déconnecter', 'Logout', 'تسجيل خروج')}</span>
              </button>
            </div>
          )}
        </div>

        {/* 4. Compact Settings controls at bottom edge */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-bold uppercase tracking-wider">{t('Devise', 'Currency', 'العملة')}</span>
            <div className="flex gap-1.5">
              {(['MAD', 'XOF', 'EUR', 'USD'] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  onClick={() => setCurrency(cur)}
                  className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors ${currency === cur ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-500 font-bold uppercase tracking-wider">{t('Langues', 'Languages', 'اللغات')}</span>
            <div className="flex gap-1">
              {(['fr', 'en', 'ar'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-2 py-1 rounded text-[10px] uppercase font-bold border transition-colors ${language === lang ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
