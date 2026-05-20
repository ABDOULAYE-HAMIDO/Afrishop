import React, { useState, useEffect } from 'react';
import { useAppState } from '../state';
import { Product, Brand, Category } from '../types';
import { 
  Flame, 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  ShoppingCart, 
  Clock, 
  Tag, 
  ArrowRight,
  Sparkles,
  Award,
  BookOpen
} from 'lucide-react';

interface HomeViewsProps {
  onNavigate: (section: string, params?: Record<string, any>) => void;
}

// 1. Home Popup Announcement Adv Modal
export const HomePopup: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, t } = useAppState();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs transition-opacity" />

      {/* Adv Container */}
      <div className="relative bg-white rounded-2xl overflow-hidden shadow-2xl max-w-lg w-full z-10 animate-in zoom-in-95 duration-200 select-none text-slate-800">
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/65 hover:bg-slate-900 text-white flex items-center justify-center transition-colors shadow z-20"
        >
          <X className="w-4 h-4" />
        </button>

        <img 
          src={settings.popupImage} 
          alt="PROMO" 
          className="w-full h-56 object-cover border-b border-slate-100"
        />

        <div className="p-6 text-center space-y-3">
          <span className="inline-block bg-orange-100 text-orange-600 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full">
            ✈️ {t('Ouverture conteneur Maroc → Niger', 'Maroc → Niger Container Arrival', 'شحنة حاوية المغرب إلى النيجر')}
          </span>
          <h3 className="text-lg font-bold text-slate-900 leading-tight">
            {t('Grande Vente Flash & Prix Directs !', 'Huge Flash Sale & Factory Prices!', 'تخفيضات كبرى مباشرة من المصنع')}
          </h3>
          <p className="text-xs text-slate-400">
            {t('Profitez de réductions allant jusqu’à -50% sur l’habillement, la maroquinerie et notre sélection d’électronique.', 
                'Enjoy up to 50% discount on clothing, leatherware and our premium electronics range.', 
                'استمتعوا بخصومات تصل إلى ٥٠٪ على الملابس، الجلود، والإلكترونيات.')}
          </p>
          
          <div className="pt-2 flex gap-3 justify-center">
            <button
              onClick={() => {
                onClose();
                window.scrollTo({ top: 300, behavior: 'smooth' });
              }}
              className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              {t('Découvrir les offres', 'Explore Offers', 'اكتشف العروض')}
            </button>
            <button 
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-all"
            >
              {t('Fermer', 'Close', 'إغلاق')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Hero Banner slider
export const HomeBannerSlider: React.FC<HomeViewsProps> = ({ onNavigate }) => {
  const { t } = useAppState();
  const [activeIndex, setActiveIndex] = useState(0);

  const savedSlides = localStorage.getItem('afrishop_custom_slides');
  const defaultSlides = [
    {
      titleFr: 'Mode Marocaine & Tendances',
      titleEn: 'Moroccan Style & Trends',
      titleAr: 'أزياء مغربية عصرية',
      subFr: 'Commandez des pièces uniques avec acheminement direct et sécurisé en transit.',
      subEn: 'Order unique local pieces with absolute direct and secure shipping transit.',
      subAr: 'احصل على أرقى التصاميم مباشرة إلى بيتك بأمان وسرعة.',
      img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900&h=500&fit=crop',
      bg: 'bg-gradient-to-r from-orange-50 to-orange-100/30',
      tag: 'Mode & Habillement',
    },
    {
      titleFr: 'Gadgets & Électronique Pro',
      titleEn: 'Gadgets & Power Electronics',
      titleAr: 'أحدث الهواتف والإلكترونيات',
      subFr: 'Smartphones Infinix, écouteurs de pointe et clés d’activations licites.',
      subEn: 'Infinix smartphones, premium Bluetooth audio and software legal activations.',
      subAr: 'هواتف إنفنيكس، سماعات بلوتوث ممتازة وتراخيص تشغيل أصلية.',
      img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&h=500&fit=crop',
      bg: 'bg-gradient-to-r from-sky-50 to-sky-100/30',
      tag: 'Technologie & Gadgets',
    }
  ];
  const slides = savedSlides ? JSON.parse(savedSlides) : defaultSlides;

  if (!savedSlides) {
    localStorage.setItem('afrishop_custom_slides', JSON.stringify(defaultSlides));
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="w-full relative h-[360px] md:h-[400px] overflow-hidden rounded-2xl border border-slate-100 shadow-sm group">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 flex flex-col md:flex-row items-center justify-between p-6 md:p-12 transition-all duration-700 select-none ${slide.bg} ${activeIndex === index ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20 pointer-events-none'}`}
        >
          {/* Details */}
          <div className="flex-1 space-y-4 max-w-md text-left z-10">
            <span className="inline-block bg-orange-100 text-orange-600 text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full">
              ✨ {slide.tag}
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
              {t(slide.titleFr, slide.titleEn, slide.titleAr)}
            </h2>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-sans font-medium">
              {t(slide.subFr, slide.subEn, slide.subAr)}
            </p>
            <div className="pt-2">
              <button 
                onClick={() => onNavigate('search')}
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>{t('Acheter Maintenant', 'Shop Now', 'تسوق الآن')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Photo */}
          <div className="flex-1 w-full md:w-auto h-40 md:h-full relative shrink-0 mt-4 md:mt-0 flex items-center justify-center">
            <img 
              src={slide.img} 
              alt="" 
              className="max-h-[85%] max-w-[85%] object-cover rounded-xl shadow-lg border-4 border-white"
            />
          </div>
        </div>
      ))}

      {/* Pagination scrollers */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`w-2 h-2 rounded-full transition-all ${idx === activeIndex ? 'bg-orange-500 w-6' : 'bg-slate-300'}`}
          />
        ))}
      </div>
    </div>
  );
};

// 3. Secondary Banners row widget
export const HomeSecondaryBanners: React.FC<HomeViewsProps> = ({ onNavigate }) => {
  const { t } = useAppState();

  const banners = [
    { title: t('Sneakers Urban', 'Urban Sneakers', 'أحذية رياضية عصرية'), desc: '-30%', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=200&fit=crop', link: 'shoes' },
    { title: t('Parfums Marocains', 'Moroccan Scents', 'عطور مغربية أصيلة'), desc: 'New', img: 'https://images.unsplash.com/photo-1608248597481-496100c80836?w=400&h=200&fit=crop', link: 'sante-beaute' },
    { title: t('Accessoires Premium', 'Premium Gear', 'إكسسوارات فاخرة'), desc: 'Hot', img: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=200&fit=crop', link: 'watches' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full select-none">
      {banners.map((ban, i) => (
        <div 
          key={i}
          onClick={() => onNavigate('search', { query: ban.title })}
          className="relative h-28 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group cursor-pointer border border-slate-100"
        >
          <img 
            src={ban.img} 
            alt={ban.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-slate-950/45 flex flex-col justify-end p-4 text-left">
            <span className="text-[9px] uppercase font-mono tracking-widest font-extrabold text-orange-400 leading-none">{ban.desc}</span>
            <h4 className="text-white text-xs font-bold leading-tight mt-1">{ban.title}</h4>
          </div>
        </div>
      ))}
    </div>
  );
};

// 4. Flash Deal timer block scrolling products
export const HomeFlashDeal: React.FC<HomeViewsProps> = ({ onNavigate }) => {
  const { products, formatPrice, t, addToCart } = useAppState();
  const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 14, minutes: 22, seconds: 40 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        clearInterval(interval);
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const flashProducts = products.filter(p => p.discountedPrice);

  return (
    <div className="w-full bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6 text-white text-left select-none relative overflow-hidden shadow-xl">
      <div className="absolute right-0 top-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Timer Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-orange-400 font-bold">
            <Flame className="w-5 h-5 animate-bounce" />
            <span className="text-base uppercase tracking-wider">{t('Offre Flash AfriShop', 'AfriShop Super Flash Deal', 'عروض عاجلة كبرى')}</span>
          </div>
          <p className="text-xs text-slate-400">
            {t('Profitez de réductions inédites à durée strictement limitée !', 'Enjoy unique discount opportunities available now only!', 'فرصة مميزة للحصول على المنتجات بتخفيضات كبرى ومحدودة')}
          </p>
        </div>

        {/* Real Countdown timer state indicators */}
        <div className="flex items-center gap-2 font-mono">
          <Clock className="w-4 h-4 text-orange-400" />
          <div className="flex items-center gap-1">
            <div className="bg-slate-800 px-2 py-1 rounded-md text-center">
              <span className="text-sm font-bold text-orange-400">{String(timeLeft.days).padStart(2, '0')}</span>
              <p className="text-[8px] text-slate-500 font-sans uppercase">Jours</p>
            </div>
            <span className="text-slate-600 font-extrabold">:</span>
            <div className="bg-slate-800 px-2 py-1 rounded-md text-center">
              <span className="text-sm font-bold text-orange-400">{String(timeLeft.hours).padStart(2, '0')}</span>
              <p className="text-[8px] text-slate-500 font-sans uppercase">H</p>
            </div>
            <span className="text-slate-600 font-extrabold">:</span>
            <div className="bg-slate-800 px-2 py-1 rounded-md text-center">
              <span className="text-sm font-bold text-orange-400">{String(timeLeft.minutes).padStart(2, '0')}</span>
              <p className="text-[8px] text-slate-500 font-sans uppercase">Min</p>
            </div>
            <span className="text-slate-600 font-extrabold">:</span>
            <div className="bg-slate-800 px-2 py-1 rounded-md text-center">
              <span className="text-sm font-bold text-orange-400">{String(timeLeft.seconds).padStart(2, '0')}</span>
              <p className="text-[8px] text-slate-500 font-sans uppercase">Sec</p>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal horizontal items container */}
      <div className="w-full overflow-x-auto flex gap-4 pb-2">
        {flashProducts.map((prod) => {
          const originalPrice = prod.price;
          const discountedPrice = prod.discountedPrice || prod.price;
          const pct = Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);

          return (
            <div
              key={prod.id}
              className="bg-slate-950 border border-slate-800 rounded-xl p-3 shrink-0 w-44 hover:border-orange-500 transition-colors flex flex-col justify-between"
            >
              <div 
                onClick={() => onNavigate('product-detail', { slug: prod.slug })}
                className="cursor-pointer space-y-2"
              >
                {/* Image */}
                <div className="relative w-full h-32 rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
                  <img src={prod.thumbnail} alt="" className="w-full h-full object-cover" />
                  <span className="absolute top-1.5 left-1.5 bg-orange-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded leading-none">
                    -{pct}%
                  </span>
                </div>
                {/* Title */}
                <h4 className="text-xs font-bold text-slate-200 line-clamp-2 min-h-8">
                  {prod.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}
                </h4>
              </div>

              {/* Price & Action */}
              <div className="space-y-2 mt-2">
                <div>
                  <span className="text-[10px] text-slate-500 line-through block leading-none">
                    {formatPrice(prod.price)}
                  </span>
                  <span className="text-xs font-extrabold text-orange-400 font-mono">
                    {formatPrice(discountedPrice)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const error = addToCart(prod, 1);
                    if (error) {
                      alert(error);
                    } else {
                      onNavigate('cart');
                    }
                  }}
                  className="w-full py-1.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold rounded-md text-[10px] uppercase transition-all flex items-center justify-center gap-1"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>{t('Ajouter', 'Add', 'إضافة')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 5. Categorized Products listing organized by Rayons (with active subcategory tabs)
export const HomeProductsSection: React.FC<{
  title?: string;
  subtitle?: string;
  type?: 'featured' | 'best-selling' | 'latest' | 'top-rated';
  onNavigate: (section: string, params?: Record<string, any>) => void;
}> = ({ onNavigate }) => {
  const { products, formatPrice, t, toggleWishlist, currentUser, categories } = useAppState();

  // Keep track of the active subcategory ID per Category/Rayon
  const [activeSubcategoryIds, setActiveSubcategoryIds] = useState<Record<string, string | null>>({});

  return (
    <div className="w-full space-y-12 text-left select-none text-slate-800">
      {categories.map((cat) => {
        // Find products belonging to this category
        const allCategoryProducts = products.filter(p => p.isActive && p.categoryId === cat.id);
        
        // If there are zero products and no subcategories listed, we can still show a beautiful empty shelf or skip.
        // Let's filter products by selected subcategory if any is active
        const selectedSubId = activeSubcategoryIds[cat.id] || null;
        const filteredList = selectedSubId
          ? allCategoryProducts.filter(p => p.subCategoryId === selectedSubId)
          : allCategoryProducts;

        // Subcategories list for this Category
        const subs = cat.subcategories || [];

        return (
          <div key={cat.id} className="space-y-4 border-b border-slate-100/60 pb-8 last:border-none animate-in fade-in duration-300">
            {/* Header section specifying the Rayon name */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4 border-orange-500 pl-3.5">
              <div>
                <h3 className="text-lg font-black text-slate-950 flex items-center gap-2 tracking-tight uppercase">
                  <span>{cat.icon || '🛍️'}</span>
                  <span>{cat.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar'] || cat.name.fr}</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-medium">
                  {t(
                    `Explorez tous les articles du rayon ${cat.name.fr}`,
                    `Browse through all items listed under ${cat.name.en}`,
                    `تصفح المنتجات المتوفرة في قسم ${cat.name.ar}`
                  )}
                </p>
              </div>

              {/* Navigation button to go to full department */}
              <button 
                onClick={() => onNavigate('category', { slug: cat.slug })}
                className="text-[11px] text-orange-600 hover:text-orange-700 font-extrabold uppercase transition-colors flex items-center gap-1 leading-none bg-orange-50/50 hover:bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-100/50"
              >
                <span>{t('Tout voir', 'See full shelf', 'رؤية الكل')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Subcategories tags/badges layout list under the Rayon header */}
            <div className="flex flex-wrap gap-2 pt-1">
              {/* "Tous" (All) button tag */}
              <button
                onClick={() => setActiveSubcategoryIds(prev => ({ ...prev, [cat.id]: null }))}
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition-all border ${!selectedSubId ? 'bg-orange-600 border-orange-600 text-white shadow-xs' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-500'}`}
              >
                ✨ {t('Tous les articles', 'All items', 'الكل')}
              </button>

              {/* Individual database subcategories */}
              {subs.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubcategoryIds(prev => ({ ...prev, [cat.id]: sub.id }))}
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition-all border ${selectedSubId === sub.id ? 'bg-orange-600 border-orange-600 text-white shadow-xs' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-500'}`}
                >
                  {sub.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar'] || sub.name.fr}
                </button>
              ))}
            </div>

            {/* Products grid of that Rayon */}
            {filteredList.length === 0 ? (
              <div className="py-8 text-center bg-slate-50/50 rounded-2xl border border-dashed text-slate-400 text-xs font-semibold">
                {t(
                  'Aucun article disponible pour l’instant dans cette sous-catégorie.', 
                  'No items available right now in this specific subcategory.', 
                  'لا توجد منتجات متوفرة حالياً في هذا القسم.'
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {filteredList.map((prod) => {
                  const originalPrice = prod.price;
                  const discountedPrice = prod.discountedPrice || prod.price;
                  const hasDiscount = !!prod.discountedPrice;
                  const pct = Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);

                  return (
                    <div 
                      key={prod.id} 
                      className="bg-white border border-slate-100 rounded-xl hover:shadow-lg hover:border-orange-300 transition-all select-none p-3 flex flex-col justify-between group h-full relative"
                    >
                      <div 
                        onClick={() => onNavigate('product-detail', { slug: prod.slug })}
                        className="cursor-pointer space-y-3"
                      >
                        {/* Thumbnail photo slots */}
                        <div className="relative w-full h-40 rounded-lg overflow-hidden bg-slate-50">
                          <img 
                            src={prod.thumbnail} 
                            alt={prod.name.fr} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {hasDiscount && (
                            <span className="absolute top-2 left-2 bg-orange-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded leading-none">
                              -{pct}%
                            </span>
                          )}
                          <span className={`absolute bottom-2 left-2 font-mono text-[8px] tracking-wider uppercase px-1.5 py-0.5 rounded leading-none ${prod.productType === 'digital' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                            {prod.productType}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {/* Reviews Rating Info */}
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400 text-amber-400" />
                            <span className="text-[10px] text-slate-500 font-bold font-mono">{prod.rating}</span>
                            <span className="text-[8px] text-slate-400">({prod.reviewCount})</span>
                          </div>

                          {/* Dynamic Multilingual Title */}
                          <h4 className="text-xs font-bold text-slate-800 line-clamp-2">
                            {prod.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar'] || prod.name.fr}
                          </h4>
                        </div>
                      </div>

                      {/* Buy Action and wishlists */}
                      <div className="space-y-2 mt-3 block">
                        <div className="flex items-baseline justify-between">
                          <div>
                            {hasDiscount && (
                              <span className="text-[10px] text-slate-400 line-through leading-none block">
                                {formatPrice(prod.price)}
                              </span>
                            )}
                            <span className="text-sm font-extrabold text-slate-900 font-mono">
                              {formatPrice(discountedPrice)}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2.5">
                          <button
                            onClick={() => {
                              if (!currentUser) {
                                onNavigate('login');
                              } else {
                                toggleWishlist(prod.id);
                              }
                            }}
                            className={`p-1.5 border rounded-lg transition-colors cursor-pointer ${currentUser?.wishlist.includes(prod.id) ? 'bg-red-50 text-red-500 border-red-100 hover:bg-red-100' : 'bg-slate-50 text-slate-400 border-slate-100 hover:text-orange-500 hover:bg-orange-50'}`}
                          >
                            <Star className="w-4 h-4 fill-current stroke-current" />
                          </button>
                          <button
                            onClick={() => onNavigate('product-detail', { slug: prod.slug })}
                            className="flex-1 py-1.5 bg-slate-950 hover:bg-orange-500 text-white font-bold rounded-lg text-xs leading-none uppercase transition-colors cursor-pointer"
                          >
                            {t('Acheter', 'Buy', 'اشتري')}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// 6. Category Showcase panel
export const HomeCategoryShowcase: React.FC<HomeViewsProps> = ({ onNavigate }) => {
  const { categories, t } = useAppState();

  return (
    <div className="w-full space-y-4 text-left select-none text-slate-800">
      <div className="border-b border-slate-100 pb-2.5">
        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
          🗂️ {t('Grandes Catégories', 'Main Categories Selection', 'الفئات الكبرى المميزة')}
        </h3>
        <p className="text-[10px] text-slate-400">{t('Parcourez nos collections par univers produits.', 'Browse through collections depending on product departments.', 'تصفح كل منتجاتنا المنظمة حسب الفئات')}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {categories.slice(0, 4).map((cat) => (
          <div
            key={cat.id}
            onClick={() => onNavigate('category', { slug: cat.slug })}
            className="group cursor-pointer rounded-xl overflow-hidden border border-slate-100 shadow-sm relative h-28 hover:border-orange-400 transition-colors"
          >
            <div className="absolute inset-0 bg-slate-950/45 flex flex-col justify-end p-4 text-left z-10">
              <span className="text-xl">{cat.icon}</span>
              <h4 className="text-white text-xs font-bold leading-none mt-1 group-hover:text-orange-300 transition-colors">
                {cat.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}
              </h4>
              <p className="text-[9px] text-slate-300 leading-none mt-1">{cat.productCount} {t('Produits', 'Products', 'منتجات')}</p>
            </div>
            
            <img 
              src={cat.slug === 'mode-homme' 
                ? 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=300&h=150&fit=crop'
                : cat.slug === 'mode-femme'
                ? 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&h=150&fit=crop'
                : 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=300&h=150&fit=crop'
              } 
              alt="" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// 7. Brand Slider rolling widgets
export const HomeBrandsSlider: React.FC<HomeViewsProps> = ({ onNavigate }) => {
  const { brands, t } = useAppState();

  return (
    <div className="w-full bg-slate-50 rounded-2xl p-6 border border-slate-200/60 text-left select-none text-slate-800">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
        💎 {t('Nos Partenariats Officiels', 'Authorized Brand Partners', 'شركاؤنا الرسميون')}
      </p>
      <h3 className="text-sm font-extrabold text-slate-800 tracking-tight mb-4">
        {t('Marques Certifiées et Importées', 'Certified & Imported Brands', 'علامات تجارية معتمدة ومستوردة')}
      </h3>

      <div className="overflow-x-auto flex gap-4 pb-2 justify-between">
        {brands.map((brand) => (
          <div
            key={brand.id}
            onClick={() => onNavigate('search', { brand: brand.name })}
            className="flex flex-col items-center gap-2 bg-white rounded-xl py-3 px-4 border border-slate-150 shadow-xs shrink-0 w-28 text-center cursor-pointer hover:border-orange-400 transition-colors select-none"
          >
            <img 
              src={brand.logo} 
              alt={brand.name} 
              className="w-11 h-11 rounded-full object-cover border border-slate-100" 
            />
            <span className="font-bold text-[10px] text-slate-800 truncate w-full">{brand.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 8. Deal of the Day widget
export const HomeDealOfDay: React.FC<HomeViewsProps> = ({ onNavigate }) => {
  const { products, formatPrice, t, addToCart } = useAppState();
  const dealProd = products.find(p => p.isDealOfDay) || products[0];

  const pct = dealProd.discountedPrice 
    ? Math.round(((dealProd.price - dealProd.discountedPrice) / dealProd.price) * 100)
    : 15;

  return (
    <div className="w-full bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl text-white text-left select-none relative overflow-hidden shadow-lg p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="absolute left-0 right-0 top-0 bottom-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_40%)] pointer-events-none" />

      {/* product layout details */}
      <div className="flex-1 space-y-4 max-w-md z-10">
        <span className="inline-block bg-white/20 text-white text-[9px] font-extrabold uppercase px-2.5 py-1 rounded">
          🔥 {t('OFFRE EXCEPTIONNELLE DU JOUR', 'EXCEPTIONAL DEAL OF THE DAY', 'عروض مميزة اليوم')}
        </span>
        <h3 className="text-xl md:text-2xl font-black tracking-tight leading-none">
          {dealProd.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}
        </h3>
        <p className="text-xs text-white/85 line-clamp-2 md:line-clamp-3">
          {dealProd.shortDescription[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}
        </p>

        <div className="flex items-baseline gap-3">
          {dealProd.discountedPrice && (
            <span className="text-xs text-orange-200 line-through font-mono">
              {formatPrice(dealProd.price)}
            </span>
          )}
          <span className="text-2xl font-extrabold text-white font-mono leading-none">
            {formatPrice(dealProd.discountedPrice || dealProd.price)}
          </span>
          <span className="bg-yellow-400 text-slate-900 font-extrabold rounded px-1.5 py-0.5 text-[10px] uppercase leading-none">
            -{pct}% OFF
          </span>
        </div>

        <div className="pt-2 flex gap-3">
          <button
            onClick={() => {
              const error = addToCart(dealProd, 1);
              if (error) {
                alert(error);
              } else {
                onNavigate('cart');
              }
            }}
            className="px-5 py-2.5 bg-white hover:bg-orange-50 text-orange-600 font-extrabold text-xs rounded-xl shadow-md transition-all uppercase leading-none cursor-pointer"
          >
            {t('Acheter Maintenant', 'Buy Immediately', 'اشتري الآن')}
          </button>
          <button
            onClick={() => onNavigate('product-detail', { slug: dealProd.slug })}
            className="px-4 py-2.5 bg-orange-700/40 hover:bg-orange-700/60 text-white font-bold text-xs rounded-xl transition-all uppercase leading-none"
          >
            {t('Détails', 'Details Page', 'المزيد من التفاصيل')}
          </button>
        </div>
      </div>

      {/* Photo Layout */}
      <div className="flex-1 w-44 md:w-auto h-40 md:h-full flex items-center justify-center shrink-0">
        <img 
          src={dealProd.thumbnail} 
          alt="" 
          className="max-h-[95%] max-w-[95%] object-cover rounded-xl shadow-xl border-4 border-white/20" 
        />
      </div>
    </div>
  );
};

// Bypassing X compile conflict
import { X } from 'lucide-react';
