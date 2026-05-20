import React, { useState, useRef, useEffect } from 'react';
import { useAppState, getAvatarFallback } from '../state';
import { 
  Phone, 
  ChevronDown, 
  Menu, 
  Search, 
  User, 
  ShoppingCart, 
  Heart, 
  X, 
  LogOut, 
  LayoutDashboard, 
  ShoppingBag, 
  MapPin, 
  Wallet,
  Globe
} from 'lucide-react';
import { Language, Currency } from '../types';

interface HeaderProps {
  onOpenDrawer: () => void;
  onNavigate: (section: string, params?: Record<string, any>) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenDrawer, onNavigate, searchQuery, setSearchQuery }) => {
  const { 
    language, 
    setLanguage, 
    currency, 
    setCurrency, 
    settings, 
    setSettings,
    currentUser, 
    logout, 
    cart, 
    formatPrice,
    t,
    products,
    categories
  } = useAppState();

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Cart total sum
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => {
    const price = item.product.discountedPrice || item.product.price;
    return acc + (price * item.quantity);
  }, 0);

  // Filter recommendations based on live query keyboard input
  const liveSuggestions = searchQuery.trim() 
    ? products.filter(p => 
        p.name[language]?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 5)
    : [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      onNavigate('search', { query: searchQuery.trim() });
    }
  };

  const handleSelectSuggestion = (productSlug: string) => {
    setShowSuggestions(false);
    setSearchQuery('');
    onNavigate('product-detail', { slug: productSlug });
  };

  return (
    <header className="w-full bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-sm border-b border-slate-100">
      {/* 1. Subheader - Top Fine Info Strip */}
      <div className="w-full h-10 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 px-4 flex items-center justify-between">
        {/* Contacts */}
        <a href={`tel:${settings.phone}`} className="flex items-center gap-1.5 hover:text-orange-500 transition-colors">
          <Phone className="w-3.5 h-3.5 text-orange-500" />
          <span>{settings.phone}</span>
        </a>

        {/* Locale Settings & Currency Switches */}
        <div className="flex items-center gap-4">
          {/* Dark Mode Toggle Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextDark = !settings.darkModeEnabled;
              setSettings({ ...settings, darkModeEnabled: nextDark });
            }}
            className="flex items-center justify-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-white text-slate-600 hover:text-orange-500 hover:bg-slate-50 transition-all cursor-pointer font-semibold shadow-4xs text-[10px] uppercase font-mono tracking-wider active:scale-95 select-none"
            title={settings.darkModeEnabled ? 'Activer Mode Clair' : 'Activer Mode Sombre'}
          >
            {settings.darkModeEnabled ? (
              <><span>☀️</span> <span className="text-[9px] text-amber-600 font-bold">Clair</span></>
            ) : (
              <><span>🌙</span> <span className="text-[9px] text-slate-500 font-bold">Sombre</span></>
            )}
          </button>

          {/* Currency Switcher */}
          <div className="relative group flex items-center gap-1 cursor-pointer hover:text-orange-500 font-medium">
            <span>{currency}</span>
            <ChevronDown className="w-3 h-3" />
            
            <div className="absolute right-0 top-6 hidden group-hover:block bg-white border border-slate-200 shadow-lg rounded py-1 z-50 text-slate-700 min-w-[120px]">
              {(['MAD', 'XOF', 'EUR', 'USD', 'GBP'] as Currency[]).map((cur) => (
                <button
                  key={cur}
                  onClick={() => setCurrency(cur)}
                  className={`w-full text-left px-3 py-1.5 hover:bg-slate-50 transition-colors flex items-center justify-between ${currency === cur ? 'text-orange-500 font-semibold' : ''}`}
                >
                  <span>{cur}</span>
                  <span className="text-slate-400 font-mono text-[10px]">
                    {cur === 'MAD' ? 'Maroc' : cur === 'XOF' ? 'Sénégal/Niger' : 'Global'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Language Switcher */}
          <div className="relative group flex items-center gap-1 cursor-pointer hover:text-orange-500 font-medium">
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>{language === 'fr' ? '🇫🇷 Français' : language === 'en' ? '🇬🇧 English' : '🇸🇦 العربية'}</span>
            <ChevronDown className="w-3 h-3" />
            
            <div className="absolute right-0 top-6 hidden group-hover:block bg-white border border-slate-200 shadow-lg rounded py-1 z-50 text-slate-700 min-w-[110px]">
              <button
                onClick={() => setLanguage('fr')}
                className={`w-full text-left px-3 py-1.5 hover:bg-slate-50 transition-colors flex items-center gap-2 ${language === 'fr' ? 'text-orange-500 font-semibold' : ''}`}
              >
                <span>🇫🇷</span> <span>Français</span>
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`w-full text-left px-3 py-1.5 hover:bg-slate-50 transition-colors flex items-center gap-2 ${language === 'en' ? 'text-orange-500 font-semibold' : ''}`}
              >
                <span>🇬🇧</span> <span>English</span>
              </button>
              <button
                onClick={() => setLanguage('ar')}
                className={`w-full text-left px-3 py-1.5 hover:bg-slate-50 transition-colors flex items-center gap-2 ${language === 'ar' ? 'text-orange-500 font-semibold' : ''}`}
              >
                <span>🇸🇦</span> <span>العربية</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Sticky Header bar */}
      <div className="w-full h-18 bg-transparent px-4 md:px-8 flex items-center justify-between gap-4 relative">
        {/* Left Side: Hamburger & Logo */}
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onOpenDrawer}
            className="p-1.5 hover:bg-slate-100 rounded-md transition-colors text-slate-700"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Logo Brand Click */}
          <div 
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 cursor-pointer select-none font-sans"
          >
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt={settings.appName || 'AfriShopLogo'} 
                className="w-10 h-10 object-contain rounded-xl border bg-slate-50/50 p-0.5"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-orange-500/20">
                <ShoppingCart className="w-5.5 h-5.5 stroke-[2.2]" />
              </div>
            )}
            <div className="hidden sm:block">
              <span className="text-xl font-bold tracking-tight text-slate-800">
                {settings.appName === 'AfriShop' || !settings.appName ? (
                  <>Afri<span className="text-orange-500">Shop</span></>
                ) : (
                  <span>{settings.appName}</span>
                )}
              </span>
              <p className="text-[9px] text-slate-400 -mt-1 font-mono tracking-widest uppercase">Cross-Border</p>
            </div>
          </div>
        </div>

        {/* Middle Search Bar with Live Recommendations Drawer */}
        <div ref={suggestionsRef} className="flex-1 max-w-[140px] xs:max-w-[200px] sm:max-w-xs md:max-w-lg relative mx-1 md:mx-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder={t('Rechercher...', 'Search...', 'بحث...')}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full h-9 md:h-11 pl-3 pr-8 md:pl-4 md:pr-11 bg-slate-50 border border-slate-200 focus:bg-white focus:border-orange-500 rounded-full text-[10px] md:text-sm outline-none transition-all placeholder:text-slate-400 font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-8 md:right-11 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 px-1 font-bold text-xs"
              >
                ✕
              </button>
            )}
            <button
              type="submit"
              className="absolute right-0.5 top-0.5 w-8 h-8 md:w-10 md:h-10 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center transition-colors shadow-md shadow-orange-500/10"
            >
              <Search className="w-3 md:w-4 h-3 md:h-4" />
            </button>
          </form>

          {/* Suggestions Dropdown Card */}
          {showSuggestions && searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-10 md:top-13 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 max-h-96 overflow-y-auto w-64 md:w-full">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold px-4 py-1.5">
                {t('Suggestions de produits', 'Suggested Products', 'مقترحات المنتجات')}
              </p>
              {liveSuggestions.length > 0 ? (
                liveSuggestions.map((prod) => (
                  <button
                    key={prod.id}
                    onClick={() => handleSelectSuggestion(prod.slug)}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center gap-3 border-b border-slate-50 last:border-0"
                  >
                    <img 
                      src={prod.thumbnail} 
                      alt="" 
                      className="w-8 h-8 rounded object-cover"
                    />
                    <div className="flex-1 truncate">
                      <p className="font-semibold text-xs text-slate-800 truncate">{prod.name[language]}</p>
                      <p className="text-[10px] text-slate-500">{formatPrice(prod.discountedPrice || prod.price)}</p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-xs text-slate-400 italic">
                  {t('Aucun produit correspondant trouvé', 'No matching products found', 'لم يتم العثور على منتجات مطابقة')}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions Block (Search icon on mobile, Wishlist, Profile options, Cart checkout) */}
        <div className="flex items-center gap-1 md:gap-3">
          {/* Wishlist Link */}
          <button
            onClick={() => {
              if (currentUser) {
                onNavigate('profile', { tab: 'wishlist' });
              } else {
                onNavigate('login');
              }
            }}
            className="p-2 hover:bg-slate-50 rounded-full text-slate-600 hover:text-orange-500 transition-all relative hidden sm:block"
          >
            <Heart className="w-5 h-5" />
            {currentUser && currentUser.wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white font-semibold text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {currentUser.wishlist.length}
              </span>
            )}
          </button>

          {/* User Account Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => {
                if (currentUser) {
                  setShowProfileMenu(!showProfileMenu);
                } else {
                  onNavigate('login');
                }
              }}
              className="flex items-center gap-1.5 p-1.5 md:px-3 hover:bg-slate-50 rounded-full text-slate-700 transition-all"
            >
              {currentUser ? (
                <img 
                  src={currentUser.avatar || getAvatarFallback(currentUser.firstName, currentUser.lastName, currentUser.id)} 
                  alt="" 
                  className="w-7 h-7 rounded-full object-cover border border-slate-200" 
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                  <User className="w-4.5 h-4.5" />
                </div>
              )}
              {currentUser && (
                <span className="text-xs font-semibold max-w-[80px] truncate hidden sm:inline">
                  {currentUser.firstName}
                </span>
              )}
            </button>

            {/* Profile Dropdown Options */}
            {showProfileMenu && currentUser && (
              <div className="absolute right-0 top-11 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 w-52 text-sm text-slate-700 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-800 truncate">{currentUser.firstName} {currentUser.lastName}</p>
                  <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                  <span className={`inline-block mt-1 text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${currentUser.role === 'admin' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                    {currentUser.role}
                  </span>
                </div>

                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onNavigate('admin');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center gap-2 text-orange-600 font-medium"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Panel Admin</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('profile', { tab: 'dashboard' });
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>{t('Mon Profil', 'My Profile', 'الملف الشخصي')}</span>
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('profile', { tab: 'orders' });
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-slate-400" />
                  <span>{t('Mes Commandes', 'My Orders', 'طلباتي')}</span>
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('profile', { tab: 'addresses' });
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{t('Mes Adresses', 'My Addresses', 'عناويني')}</span>
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('profile', { tab: 'wallet' });
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <Wallet className="w-4 h-4 text-slate-400" />
                  <span>{t('Portefeuille / Wallet', 'Wallet', 'المحفظة الالكترونية')}</span>
                </button>

                <div className="border-t border-slate-100 mt-1">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                      onNavigate('home');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 transition-colors flex items-center gap-2 font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t('Déconnexion', 'Logout', 'تسجيل الخروج')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Cart Icon trigger */}
          <button
            onClick={() => onNavigate('cart')}
            className="flex items-center gap-1 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 rounded-full text-orange-500 transition-colors"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2.5 -right-2 bg-orange-500 text-white font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white">
                  {cartItemCount}
                </span>
              )}
            </div>
            {cartItemCount > 0 && (
              <span className="text-xs font-bold font-mono tracking-tight hidden md:inline ml-1">
                {formatPrice(cartTotal)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Categories Navigation Bar layout */}
      <div className="w-full bg-slate-900 text-white text-xs px-4 md:px-8 hidden sm:flex items-center overflow-x-auto justify-center gap-6 select-none h-11 border-b border-slate-800">
        <button
          onClick={() => onNavigate('home')}
          className="hover:text-orange-400 font-semibold cursor-pointer uppercase transition-all tracking-wider"
        >
          {t('Accueil', 'Home', 'الرئيسية')}
        </button>

        {categories.map((cat) => (
          <div key={cat.id} className="relative group py-3">
            <button
              onClick={() => onNavigate('category', { slug: cat.slug })}
              className="hover:text-orange-400 font-medium cursor-pointer transition-all flex items-center gap-1 uppercase tracking-wider"
            >
              <span>{cat.icon}</span>
              <span>{cat.name[language]}</span>
              {cat.subcategories && cat.subcategories.length > 0 && <ChevronDown className="w-3 h-3 text-slate-400" />}
            </button>

            {/* Hovered submenus mega-menu dropdown list */}
            {cat.subcategories && cat.subcategories.length > 0 && (
              <div className="absolute left-0 mt-3 hidden group-hover:block bg-white border border-slate-200 text-slate-800 shadow-xl rounded-xl z-50 p-4 min-w-[200px] animate-in fade-in slide-in-from-top-2 duration-150">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-2 tracking-wider">
                  {t('Sous-catégories', 'Sub-categories', 'الأقسام الفرعية')}
                </p>
                <div className="flex flex-col gap-1.5">
                  {cat.subcategories.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => onNavigate('category', { slug: sub.slug })}
                      className="text-left py-1 hover:text-orange-500 hover:pl-1 transition-all text-xs font-medium text-slate-700"
                    >
                      {sub.name[language]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        <button
          onClick={() => onNavigate('search', { deal: 'flash' })}
          className="text-orange-400 cursor-pointer hover:text-orange-500 font-semibold uppercase transition-all flex items-center gap-1 tracking-wider"
        >
          ⚡ {t('SUPER DEALS', 'SUPER DEALS', 'عروض خارقة')}
        </button>
      </div>
    </header>
  );
};
