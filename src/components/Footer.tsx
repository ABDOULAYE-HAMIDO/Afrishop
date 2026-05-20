import React, { useState, useEffect } from 'react';
import { useAppState } from '../state';
import { 
  Send, 
  Phone, 
  Mail, 
  MapPin, 
  ArrowUp, 
  MessageCircle,
  Facebook,
  Instagram,
  Twitter,
  Youtube
} from 'lucide-react';

interface FooterProps {
  onNavigate: (section: string, params?: Record<string, any>) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { settings, t } = useAppState();
  const [emailInput, setEmailInput] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setIsSubscribed(true);
      setEmailInput('');
      setTimeout(() => setIsSubscribed(false), 4000);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-slate-900 text-slate-300 relative mt-auto border-t border-slate-800">
      {/* 1. Newsletter Form & Store Downloads */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8 border-b border-slate-800">
        <div className="space-y-4">
          <h3 className="text-white text-lg font-bold font-sans">
            📬 {t('Abonnez-vous à notre Newsletter', 'Subscribe to Our Newsletter', 'اشترك في بريدنا الإخباري')}
          </h3>
          <p className="text-xs text-slate-400 max-w-md">
            {t('Soyez informé en avant-première des offres flash, lancements de nouveaux conteneurs et promotions exceptionnelles.', 
                'Be the first to know about flash deals, new container arrivals and outstanding promotions.', 
                'كن أول من يعرف عن العروض العاجلة، وصول الحاويات الجديدة والعروض الاستثنائية.')}
          </p>
          <form onSubmit={handleSubscribe} className="flex max-w-sm relative">
            <input
              type="email"
              placeholder={t('Entrez votre e-mail...', 'Enter your email...', 'أدخل بريدك الإلكتروني...')}
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full h-11 bg-slate-800 border border-slate-700 text-white pl-4 pr-12 rounded-lg text-xs outline-none focus:border-orange-500 transition-colors"
              required
            />
            <button
              type="submit"
              className="absolute right-1 top-1 w-9 h-9 bg-orange-500 hover:bg-orange-600 text-white rounded-md flex items-center justify-center transition-all shadow"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          {isSubscribed && (
            <p className="text-xs text-green-400 font-semibold animate-pulse">
              ✓ {t('Merci pour votre abonnement !', 'Thank you for subscribing!', 'شكراً على اشتراكك!')}
            </p>
          )}
        </div>

        {/* Mobile App Download badges */}
        <div className="flex flex-col sm:flex-row lg:justify-end items-start sm:items-center gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-extrabold">{t('Téléchargez notre App', 'Download our App', 'تحميل التطبيق الخاص بنا')}</p>
            <p className="text-[10px] text-slate-500">{t('Disponible sur iOS & Android', 'Available on iOS & Android', 'متوفر على جميع الأجهزة')}</p>
          </div>
          <div className="flex gap-3">
            <a 
              href={settings.appStoreUrl}
              target="_blank"
              rel="referrer"
              className="h-11 bg-black hover:bg-slate-950 border border-slate-800 rounded-lg px-3 flex items-center gap-2 transition-all cursor-pointer"
            >
              <img 
                src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=40&h=40&fit=crop" 
                alt="App Store" 
                className="w-5 h-5 rounded-full object-cover" 
              />
              <div className="text-left">
                <p className="text-[8px] text-slate-400 uppercase leading-none font-medium">Download on the</p>
                <p className="text-xs text-white leading-none font-bold mt-0.5">App Store</p>
              </div>
            </a>

            <a 
              href={settings.playStoreUrl}
              target="_blank"
              rel="referrer"
              className="h-11 bg-black hover:bg-slate-950 border border-slate-800 rounded-lg px-3 flex items-center gap-2 transition-all cursor-pointer"
            >
              <img 
                src="https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?w=40&h=40&fit=crop" 
                alt="Play Store" 
                className="w-5 h-5 rounded-full object-cover" 
              />
              <div className="text-left">
                <p className="text-[8px] text-slate-400 uppercase leading-none font-medium">GET IT ON</p>
                <p className="text-xs text-white leading-none font-bold mt-0.5">Google Play</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Structured Multi-Column directories */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* About column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold font-sans text-white">
              Afri<span className="text-orange-500">Shop</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t('AfriShop est le premier réseau e-commerce cross-border simplifiant vos achats depuis le Maroc vers le Niger et toute l’Afrique subsaharienne avec un acheminement sécurisé.',
                'AfriShop is the premier cross-border e-commerce network simplifying your orders from Morocco to Niger and all of Sub-Saharan Africa with highly secured transit.',
                'أفري شوب هو شبكتكم التجارة عبر الحدود الأولى لتسوقكم الآمن من المغرب إلى النيجر وكل أفريقيا.')}
          </p>
          <div className="flex items-center gap-3">
            <a href={settings.facebookUrl || "https://facebook.com/afrishop"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-800 hover:bg-orange-500 hover:text-white rounded-full flex items-center justify-center transition-all text-slate-400"><Facebook className="w-4 h-4" /></a>
            <a href={settings.instagramUrl || "https://instagram.com/afrishop"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-800 hover:bg-orange-500 hover:text-white rounded-full flex items-center justify-center transition-all text-slate-400"><Instagram className="w-4 h-4" /></a>
            <a href={settings.twitterUrl || "https://twitter.com/afrishop"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-800 hover:bg-orange-500 hover:text-white rounded-full flex items-center justify-center transition-all text-slate-400"><Twitter className="w-4 h-4" /></a>
            <a href={settings.telegramUrl || "https://t.me/afrishop"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-800 hover:bg-orange-500 hover:text-white rounded-full flex items-center justify-center transition-all text-slate-400 text-[10px] font-bold">TG</a>
            <a href={settings.tiktokUrl || "https://tiktok.com/@afrishop"} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-800 hover:bg-orange-500 hover:text-white rounded-full flex items-center justify-center transition-all text-slate-400 text-[10px] font-bold">TT</a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="space-y-3">
          <h4 className="text-white text-xs uppercase tracking-widest font-extrabold">{t('Liens Rapides', 'Quick Links', 'روابط سريعة')}</h4>
          <ul className="text-xs space-y-2 text-slate-400">
            <li><button onClick={() => onNavigate('home')} className="hover:text-orange-400 transition-colors text-left">{t('Page d’Accueil', 'Home Dashboard', 'الرئيسية')}</button></li>
            <li><button onClick={() => onNavigate('search', { deal: 'flash' })} className="hover:text-orange-400 transition-colors text-left">{t('Offres Flash', 'Flash Deals', 'عروض عاجلة')}</button></li>
            <li><button onClick={() => onNavigate('track-order')} className="hover:text-orange-400 transition-colors text-left">{t('Suivi de Commande', 'Order Tracking', 'تتبع الطلبية')}</button></li>
            <li><button onClick={() => onNavigate('profile', { tab: 'wallet' })} className="hover:text-orange-400 transition-colors text-left">{t('Portefeuille Recharge', 'Wallet Account', 'شحن رصيد المحفظة')}</button></li>
          </ul>
        </div>

        {/* Column 3: Static informational pages */}
        <div className="space-y-3">
          <h4 className="text-white text-xs uppercase tracking-widest font-extrabold">{t('Informations Légales', 'Legal Information', 'المعلومات القانونية')}</h4>
          <ul className="text-xs space-y-2 text-slate-400">
            <li><button onClick={() => onNavigate('static-page', { slug: 'about-us' })} className="hover:text-orange-400 transition-colors text-left">{t('À propos d’AfriShop', 'About AfriShop', 'حول أفري شوب')}</button></li>
            <li><button onClick={() => onNavigate('static-page', { slug: 'cgv' })} className="hover:text-orange-400 transition-colors text-left">{t('Conditions d’Utilisation (CGV)', 'Terms of Service', 'شروط الاستخدام')}</button></li>
            <li><button onClick={() => onNavigate('static-page', { slug: 'privacy-policy' })} className="hover:text-orange-400 transition-colors text-left">{t('Politique de Confidentialité', 'Privacy Policy', 'سياسة الخصوصية')}</button></li>
            <li><button onClick={() => onNavigate('static-page', { slug: 'refund-policy' })} className="hover:text-orange-400 transition-colors text-left">{t('Remboursements & Annulation', 'Refunds & Returns', 'قوانين الاسترجاع')}</button></li>
          </ul>
        </div>

        {/* Column 4: Contact details */}
        <div className="space-y-3">
          <h4 className="text-white text-xs uppercase tracking-widest font-extrabold">{t('Nous Contacter', 'Contact Us', 'اتصل بنا')}</h4>
          <ul className="text-xs space-y-2.5 text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-orange-400 shrink-0" />
              <a href={`tel:${settings.phone}`} className="hover:text-orange-400 transition-colors">{settings.phone}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-orange-400 shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-orange-400 transition-colors">{settings.email}</a>
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Outer Copyright strip */}
      <div className="bg-slate-950 py-6 border-t border-slate-800 text-center text-[10px] text-slate-500">
        <p className="max-w-7xl mx-auto px-6">
          Copyright AfriShop © {new Date().getFullYear()}. All Rights Reserved. Crafted with high excellence for Cross-Border trade.
        </p>
      </div>

      {/* Floating Interactive Action Overlays */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-40">
        {/* WhatsApp Support launcher */}
        <a
          href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 bg-emerald-500 hover:bg-emerald-600 hover:scale-105 active:scale-95 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-emerald-500/20 transition-all cursor-pointer"
          title="Support WhatsApp"
        >
          <MessageCircle className="w-6 h-6 stroke-[2.2]" />
        </a>

        {/* Go back upward button */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="w-12 h-12 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-orange-500/20 hover:-translate-y-1 transition-all active:scale-95"
            title="Scroll to Top"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}
      </div>
    </footer>
  );
};

// Quick helper to bypass inline export conflict
import { ShoppingCart } from 'lucide-react';
