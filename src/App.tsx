import React, { useState } from 'react';
import { AppProvider, useAppState } from './state';
import { Header } from './components/Header';
import { Drawer } from './components/Drawer';
import { Footer } from './components/Footer';
import { 
  HomeBannerSlider, 
  HomeSecondaryBanners, 
  HomeFlashDeal, 
  HomeProductsSection, 
  HomeCategoryShowcase, 
  HomeBrandsSlider, 
  HomeDealOfDay,
  HomePopup
} from './components/HomeViews';
import { ProductDetailView } from './components/ProductDetailView';
import { CheckoutView } from './components/CheckoutView';
import { ProfileView } from './components/ProfileView';
import { AdminPanel } from './components/AdminPanel';
import { LoginView } from './components/LoginView';
import { Search, SlidersHorizontal, Heart, ShoppingCart } from 'lucide-react';

function AppContent() {
  const {
    currentView,
    currentParams,
    navigate,
    products,
    categories,
    formatPrice,
    toggleWishlist,
    currentUser,
    addToCart,
    t,
    language,
    settings
  } = useAppState();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);

  // Clients filters states
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(10000);
  const [minRatingFilter, setMinRatingFilter] = useState<number>(0);
  const [sortByFilter, setSortByFilter] = useState<'default' | 'priceAsc' | 'priceDesc' | 'rating' | 'sales'>('default');

  // Dynamic Web branding titles, favicons synchronizer of settings
  React.useEffect(() => {
    if (settings.faviconUrl) {
      let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }
  }, [settings.faviconUrl]);

  React.useEffect(() => {
    if (settings.appName) {
      document.title = settings.appName + ' - Boutique Transfrontalière';
    }
  }, [settings.appName]);

  // Quick navigation callback
  const handleNavigate = (view: string, params?: Record<string, any>) => {
    navigate(view, params);
    // Reset search query and subcategory filters on main route change
    if (view !== 'category') {
      setSelectedSubCategory(null);
    }
    // Close sidebar drawer
    setIsDrawerOpen(false);
  };

  // Perform search filter matches
  const baseFilteredProducts = products.filter(p => {
    if (!p.isActive) return false;
    
    // Search match
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      const matchesTitle = 
        p.name.fr.toLowerCase().includes(q) || 
        (p.name.en && p.name.en.toLowerCase().includes(q)) || 
        (p.name.ar && p.name.ar.includes(q));
      
      const matchesSku = p.sku.toLowerCase().includes(q);
      
      const matchesDesc = 
        p.shortDescription.fr.toLowerCase().includes(q) || 
        (p.shortDescription.en && p.shortDescription.en.toLowerCase().includes(q)) || 
        (p.shortDescription.ar && p.shortDescription.ar.includes(q)) ||
        p.longDescription.fr.toLowerCase().includes(q) ||
        (p.longDescription.en && p.longDescription.en.toLowerCase().includes(q)) ||
        (p.longDescription.ar && p.longDescription.ar.includes(q));
        
      const matchesTags = p.tags && p.tags.some(t => t.toLowerCase().includes(q));
      
      const categoryOfProd = categories.find(c => c.id === p.categoryId);
      const matchesCategory = categoryOfProd && (
        categoryOfProd.name.fr.toLowerCase().includes(q) ||
        (categoryOfProd.name.en && categoryOfProd.name.en.toLowerCase().includes(q)) ||
        (categoryOfProd.name.ar && categoryOfProd.name.ar.includes(q)) ||
        categoryOfProd.subcategories?.some(sub => 
          sub.name.fr.toLowerCase().includes(q) ||
          (sub.name.en && sub.name.en.toLowerCase().includes(q))
        )
      );

      if (!matchesTitle && !matchesSku && !matchesDesc && !matchesTags && !matchesCategory) return false;
    }

    // Category / Params match
    if (currentView === 'category' && currentParams?.slug) {
      const cat = categories.find(c => c.slug === currentParams.slug);
      if (!cat) return false;
      const subCatIds = cat.subcategories?.map(s => s.id) || [];
      const allowedCatIds = [cat.id, ...subCatIds];
      if (!allowedCatIds.includes(p.categoryId) && p.subCategoryId !== cat.id) return false;
    }

    // Live client price limit filter matches
    const displayPrice = p.discountedPrice !== undefined ? p.discountedPrice : p.price;
    if (displayPrice > maxPriceFilter) return false;

    // Live rating limit filter matches
    const ratingValue = p.rating || 5;
    if (ratingValue < minRatingFilter) return false;

    return true;
  });

  const filteredProducts = [...baseFilteredProducts].sort((a, b) => {
    const priceA = a.discountedPrice !== undefined ? a.discountedPrice : a.price;
    const priceB = b.discountedPrice !== undefined ? b.discountedPrice : b.price;

    if (sortByFilter === 'priceAsc') return priceA - priceB;
    if (sortByFilter === 'priceDesc') return priceB - priceA;
    if (sortByFilter === 'rating') return (b.rating || 5) - (a.rating || 5);
    if (sortByFilter === 'sales') return (b.salesCount || 0) - (a.salesCount || 0);
    return 0; // Default Recommended
  });

  // Dynamic Global Maintenance Overlay Check
  if (settings.maintenanceMode && currentView !== 'admin' && currentUser?.role !== 'admin' && currentView !== 'login') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-6 text-center select-none font-sans">
        <div className="max-w-md w-full p-8 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl space-y-6 animate-in fade-in duration-300">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500 rounded-2xl flex items-center justify-center mx-auto text-2xl">
            🏗️
          </div>
          <div className="space-y-2 text-center">
            <h1 className="text-xl font-black tracking-tight">{settings.appName || 'AfriShop'}</h1>
            <p className="text-amber-400 font-extrabold text-[10px] uppercase tracking-widest leading-none">Maintenance Technique En Cours</p>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            Nous renouvelons les configurations de transit et d'expédition transfrontaliers pour optimiser l'acheminement local. Nos équipes logistiques poursuivent le suivi de vos colis actifs par messagerie.
          </p>

          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <a 
              href={settings.whatsappNumber ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}` : 'https://wa.me/21260000000'}
              target="_blank" 
              referrerPolicy="no-referrer"
              className="w-full h-9.5 bg-green-600 hover:bg-green-700 text-white font-extrabold text-xs uppercase tracking-wide rounded-xl flex items-center justify-center gap-1.5 shadow"
            >
              💬 Rejoindre le bureau d'aide WhatsApp
            </a>
            
            <button
              onClick={() => handleNavigate('login')}
              className="w-full h-9.5 bg-slate-800 hover:bg-slate-705 text-slate-300 font-bold text-xs uppercase tracking-wide rounded-xl transition cursor-pointer"
            >
              🔑 Authentification Administration
            </button>
          </div>
          <p className="text-[9px] text-slate-500 font-mono tracking-tight">
            Réseau sécurisé transsaharien • AfriShop
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased font-sans select-none">
      
      {/* Dynamic Brand Color Styling Overrides & Light/Dark Theme Engine */}
      <style dangerouslySetInnerHTML={{ __html: `
        /* Dynamic Primary Brand Color CSS Overrides */
        :root {
          --color-primary: ${settings.primaryColor || '#FF6B35'};
          --color-secondary: ${settings.secondaryColor || '#1B4F72'};
        }
        
        /* Entire app interface color option */
        body, .min-h-screen, .bg-slate-50 {
          background-color: ${settings.appInterfaceBgColor || '#F8FAFC'} !important;
        }

        /* Header bg and texts customized */
        header {
          background-color: ${settings.headerBgColor || '#1B4F72'} !important;
          border-color: rgba(255,255,255,0.1) !important;
        }
        header a, header button, header span, header div, header label {
          color: #FFFFFF !important;
        }
        header select, header input {
          color: #1e293b !important;
        }
        
        /* Subheader / top strip custom */
        header .h-10, header .bg-slate-50 {
          background-color: ${settings.subheaderBgColor || '#101B2B'} !important;
          color: #E2E8F0 !important;
        }

        /* Accent/Notification banner backgrounds custom */
        .bg-orange-500, .bg-orange-600, .hover\\:bg-orange-650:hover, .hover\\:bg-orange-600:hover, .bg-orange-550 {
          background-color: ${settings.buttonBgColor || settings.primaryColor || '#FF6B35'} !important;
        }
        .text-orange-500, .text-orange-600, .hover\\:text-orange-500:hover, .text-orange-550 {
          color: ${settings.buttonBgColor || settings.primaryColor || '#FF6B35'} !important;
        }
        .border-orange-500, .border-orange-200 {
          border-color: ${settings.buttonBgColor || settings.primaryColor || '#FF6B35'} !important;
        }

        /* Sections backgrounds custom */
        .bg-white {
          background-color: ${settings.sectionBgColor || '#FFFFFF'} !important;
        }

        /* Notifications button/pill */
        .bg-red-500, .text-red-500, .bg-amber-500, .bg-rose-500 {
          background-color: ${settings.notificationBgColor || '#F97316'} !important;
        }

        /* DARK MODE DYNAMIC INJECTION OVERRIDES */
        ${settings.darkModeEnabled ? `
        body, .min-h-screen, .bg-slate-50, .bg-slate-100 {
          background-color: #090E1A !important;
          color: #E2E8F0 !important;
        }
        .bg-white, .bg-slate-50/50, .bg-slate-50/15, .bg-slate-100/50, .bg-slate-50/20 {
          background-color: #151D30 !important;
          color: #F8FAFC !important;
        }
        .text-slate-800, .text-slate-900, .text-slate-700, .text-slate-950, .text-slate-650, .text-slate-850, .text-gray-900, .text-slate-600, .text-slate-755, .text-slate-750 {
          color: #F1F5F9 !important;
        }
        .text-slate-400, .text-slate-500, .text-gray-500, .text-slate-450 {
          color: #94A3B8 !important;
        }
        .border, .border-slate-100, .border-slate-150, .border-slate-200, .border-slate-200/50, .border-slate-100/50 {
          border-color: #1E293B !important;
        }
        input, select, textarea {
          background-color: #1F2937 !important;
          color: #FFFFFF !important;
          border-color: #374151 !important;
        }
        .text-slate-900 {
          color: #FFFFFF !important;
        }
        .shadow-sm, .shadow, .shadow-md, .shadow-lg, .shadow-2xl, .shadow-3xs, .shadow-4xs {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -1px rgba(0, 0, 0, 0.2) !important;
        }
        header select, header input {
          color: #FFFFFF !important;
        }
        ` : ''}
      `}} />
      
      {/* 1. Sticky Multilingual Header */}
      <Header 
        onOpenDrawer={() => setIsDrawerOpen(prev => !prev)} 
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          if (q && currentView !== 'category') {
            handleNavigate('home');
          }
        }}
      />

      {/* 2. Left Overlay Sidebar Drawer */}
      <Drawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        onNavigate={handleNavigate} 
      />

      {/* 3. Global Promotional Welcome Popup Alert */}
      {isPopupOpen && <HomePopup onClose={() => setIsPopupOpen(false)} />}

      {/* 4. MAIN CENTRAL CONTENT AREA */}
      <main className="flex-grow">
        
        {/* HOMEPAGE VIEW CONTAINER */}
        {currentView === 'home' && !searchQuery && (
          <div className="animate-in fade-in duration-300">
            {/* Carousel Slider */}
            {(settings.salesSections || ['slider', 'flash-deals', 'promo-banners', 'categories', 'products', 'deal-of-day', 'brands']).includes('slider') && (
              <HomeBannerSlider onNavigate={handleNavigate} />
            )}
            
            <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12 py-8">
              {/* Flash deals countdown cards */}
              {(settings.salesSections || ['slider', 'flash-deals', 'promo-banners', 'categories', 'products', 'deal-of-day', 'brands']).includes('flash-deals') && (
                <HomeFlashDeal onNavigate={handleNavigate} />
              )}

              {/* Grid promotional tiers */}
              {(settings.salesSections || ['slider', 'flash-deals', 'promo-banners', 'categories', 'products', 'deal-of-day', 'brands']).includes('promo-banners') && (
                <HomeSecondaryBanners onNavigate={handleNavigate} />
              )}

              {/* Dynamic scroll categories */}
              {(settings.salesSections || ['slider', 'flash-deals', 'promo-banners', 'categories', 'products', 'deal-of-day', 'brands']).includes('categories') && (
                <HomeCategoryShowcase onNavigate={handleNavigate} />
              )}

              {/* Product subsections catalog grids */}
              {(settings.salesSections || ['slider', 'flash-deals', 'promo-banners', 'categories', 'products', 'deal-of-day', 'brands']).includes('products') && (
                <HomeProductsSection onNavigate={handleNavigate} />
              )}

              {/* High-Contrast Interactive Deal of the Day widget */}
              {(settings.salesSections || ['slider', 'flash-deals', 'promo-banners', 'categories', 'products', 'deal-of-day', 'brands']).includes('deal-of-day') && (
                <HomeDealOfDay onNavigate={handleNavigate} />
              )}

              {/* Partner brands logo sliders */}
              {(settings.salesSections || ['slider', 'flash-deals', 'promo-banners', 'categories', 'products', 'deal-of-day', 'brands']).includes('brands') && (
                <HomeBrandsSlider onNavigate={handleNavigate} />
              )}
            </div>
          </div>
        )}

        {/* SEARCH & CATEGORIES CATALOG DRAWER VIEW MODE */}
        {(searchQuery || currentView === 'category') && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 animate-in fade-in duration-200 text-left">
            <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h1 className="text-xl md:text-2xl font-black text-slate-900 leading-tight">
                  {currentView === 'category' && currentParams?.slug 
                    ? categories.find(c => c.slug === currentParams.slug)?.name[language] 
                    : t('Résultats de votre recherche', 'Search results matches', 'نتائج البحث')}
                </h1>
                <p className="text-[10px] text-slate-400 mt-1">
                  {filteredProducts.length} {t('articles trouvés correspondant', 'corresponding items located', 'من المنتجات المطابقة في المتجر')}
                </p>
              </div>

              {/* Search clear tag */}
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-500 rounded text-[10px] font-extrabold uppercase transition border border-red-100 select-none cursor-pointer"
                >
                  Effacer la recherche ×
                </button>
              )}
            </div>

            {/* BARRES DE FILTRAGE ET TRI POUR LES CLIENTS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6 p-4 bg-white border border-slate-100/70 rounded-2xl shadow-3xs text-xs font-semibold text-slate-750 select-none">
              <div className="space-y-1.5">
                <div className="flex justify-between items-baseline text-[9px] uppercase font-black tracking-wider text-slate-400">
                  <span>{t('Prix Maximum', 'Maximum Price', 'الحد الأقصى للسعر')}</span>
                  <span className="text-orange-600 font-mono font-bold">{maxPriceFilter} MAD</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="10000"
                  step="50"
                  value={maxPriceFilter}
                  onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block">{t('Note Minimale', 'Minimum Rating', 'الحد الأدنى للتقييم')}</span>
                <select
                  value={minRatingFilter}
                  onChange={(e) => setMinRatingFilter(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 h-8.5 outline-none focus:border-orange-500 text-xs font-bold text-slate-700 cursor-pointer shadow-3xs"
                >
                  <option value="0">⭐⭐⭐⭐⭐ {t('Tout afficher', 'Show all ratings', 'عرض الجميع')}</option>
                  <option value="4">⭐⭐⭐⭐ {t('4 étoiles & plus', '4 stars & up', '4 نجوم فما فوق')}</option>
                  <option value="4.5">⭐⭐⭐⭐⭐ {t('4.5 étoiles & plus', '4.5 stars & up', '4.5 نجوم فما فوق')}</option>
                  <option value="5">⭐⭐⭐⭐⭐ {t('Uniquement 5 étoiles', '5 stars only', '5 نجوم فقط')}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 block">{t('Trier par', 'Sort by', 'ترتيب حسب')}</span>
                <select
                  value={sortByFilter}
                  onChange={(e) => setSortByFilter(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 h-8.5 outline-none focus:border-orange-500 text-xs font-bold text-slate-700 cursor-pointer shadow-3xs"
                >
                  <option value="default">{t('Pertinence / Recommandé', 'Recommended Relevance', 'الأفضل مطابقة')}</option>
                  <option value="priceAsc">{t('Prix : Croissant 📈', 'Price: Low to High', 'السعر: من الأقل إلى الأعلى')}</option>
                  <option value="priceDesc">{t('Prix : Décroissant 📉', 'Price: High to Low', 'السعر: من الأعلى إلى الأقل')}</option>
                  <option value="rating">{t('Mieux notés ⭐', 'Top Rated first', 'الأعلى تقييماً')}</option>
                  <option value="sales">{t('Meilleures ventes 🔥', 'Best Sellers first', 'الأكثر مبيعاً')}</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center space-y-3.5">
                <span className="text-4xl block leading-none">🔍</span>
                <p className="text-slate-500 font-bold text-xs">{t('Aucun article ne correspond à vos critères.', 'No items match your query criteria.', 'عذرًا، لم يتم العثور على أي نتائج.')}</p>
                <button 
                  onClick={() => { setSearchQuery(''); handleNavigate('home'); }}
                  className="px-4 py-2 bg-slate-900 text-white font-extrabold text-[10px] uppercase rounded-lg hover:bg-orange-500 transition cursor-pointer"
                >
                  Voir tous les articles
                </button>
              </div>
            ) : (
              // Display products cards grid
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                {filteredProducts.map((p) => {
                  const hasDiscount = p.discountedPrice !== undefined;
                  const displayPrice = p.discountedPrice || p.price;
                  return (
                    <div 
                      key={p.id}
                      className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col justify-between hover:shadow-lg hover:border-orange-300 transition-all text-xs font-semibold text-slate-650 text-left"
                    >
                      <div 
                        onClick={() => handleNavigate('product-detail', { slug: p.slug })}
                        className="cursor-pointer space-y-2 group"
                      >
                        <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-50">
                          {hasDiscount && (
                            <span className="absolute top-2 left-2 z-10 bg-red-500 text-white font-black text-[9px] px-2 py-0.5 rounded uppercase leading-none">
                              -{Math.round(((p.price - p.discountedPrice!) / p.price) * 100)}%
                            </span>
                          )}
                          <img 
                            src={p.thumbnail} 
                            alt="" 
                            className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <h4 className="font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-orange-500 transition-colors">
                          {p.name.fr}
                        </h4>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-50">
                        <div className="flex flex-col">
                          {hasDiscount && (
                            <span className="text-[10px] line-through text-slate-400 font-mono">
                              {formatPrice(p.price)}
                            </span>
                          )}
                          <span className="font-black text-slate-900 font-mono text-sm leading-none">
                            {formatPrice(displayPrice)}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => toggleWishlist(p.id)}
                            className="p-1 px-1.5 bg-slate-50 hover:bg-red-50 text-slate-405 hover:text-red-500 border rounded transition"
                          >
                            <Heart className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              addToCart(p, 1, p.variants[0]?.colors[0], p.variants[0]?.sizes[0]);
                              alert('Ajouté au Panier !');
                            }}
                            className="p-1 px-2.5 bg-orange-500 hover:bg-orange-650 text-white hover:bg-orange-600 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer select-none active:scale-95 transition"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ACTIVE PRODUCT DETAIL VIEW */}
        {currentView === 'product-detail' && currentParams?.slug && (
          <ProductDetailView 
            slug={currentParams.slug} 
            onNavigate={handleNavigate}
          />
        )}

        {/* CART LISTING SESSIONS */}
        {currentView === 'cart' && (
          <CheckoutView 
            viewMode="cart"
            onNavigate={handleNavigate}
          />
        )}

        {/* STEPPER TUNNEL CHECKOUTS */}
        {currentView === 'checkout' && (
          <CheckoutView 
            viewMode="checkout"
            onNavigate={handleNavigate}
          />
        )}

        {/* PROFILE CHANNELS MANAGER */}
        {currentView === 'profile' && (
          <ProfileView 
            initialTab={currentParams?.tab || 'dashboard'}
            onNavigate={handleNavigate}
          />
        )}

        {/* DIRECT UNAUTHENTICATED PARCEL GEOTRACKER SCREEN */}
        {currentView === 'track-order' && (
          <ProfileView 
            initialTab="tracking"
            onNavigate={handleNavigate}
            trackingNumberParam={currentParams?.number}
            trackingEmailParam={currentParams?.email}
          />
        )}

        {/* MERCHANT BACKOFFICE PANEL */}
        {currentView === 'admin' && (
          <AdminPanel 
            onNavigate={handleNavigate}
          />
        )}

        {/* LOGIN CREDENTIAL FORM */}
        {currentView === 'login' && (
          <LoginView 
            onNavigate={handleNavigate}
          />
        )}

        {/* INFORMATIONAL & LEGAL PAGES */}
        {currentView === 'static-page' && (
          <div className="max-w-4xl mx-auto px-6 py-12 text-left animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl border border-slate-150 p-6 md:p-10 shadow-sm space-y-6">
              <button 
                onClick={() => handleNavigate('home')} 
                className="text-orange-550 text-orange-500 font-bold text-xs hover:underline flex items-center gap-1.5"
              >
                ← {t('Retour à l’accueil', 'Back to Home', 'العودة للرئيسية')}
              </button>
              
              {(() => {
                const slug = currentParams?.slug || '';
                const savedPages = localStorage.getItem('afrishop_cms_pages');
                const defaultCmsPages = [
                  { id: 'about', title: 'À propos de nous', contentFr: 'AfriShop est la plateforme leader qui achemine vos achats d\'Europe vers l\'Afrique en direct fret aérien.', contentEn: 'AfriShop leads transit cargo operations from Europe directly into Africa.', contentAr: 'أفري شوب هي المنصة الرائدة في نقل المنتجات من أوروبا à أفريقيا.', lastUpdated: '2026-05-18' },
                  { id: 'cgv', title: 'Conditions Générales de Vente (CGV)', contentFr: 'Toutes les commandes acheminées par AfriShop sont garanties et couvertes par notre politique de transit logistique.', contentEn: 'All products shipped are subject to logistics and customs conditions.', contentAr: 'تخضع جميع الشحنات لشروط وأحكام الخدمات الجمركية.', lastUpdated: '2026-05-15' },
                  { id: 'privacy', title: 'Politique de Confidentialité', contentFr: 'Nous stockons vos coordonnées de manière chiffrée afin de garantir votre confidentialité fiscale.', contentEn: 'We secure client checkout data under local encrypted key repositories.', contentAr: 'يتم تشفير كافة معلومات التوصيل لضمان خصوصيتكم.', lastUpdated: '2026-05-19' },
                  { id: 'refund', title: 'Politique de Retour & Remboursement', contentFr: 'En cas de dommage au transit CDG/NIM, nous remboursons 100% de la commande sur le wallet client direct ou en cash.', contentEn: 'We refund any transit damages inside the app wallet credits or cash.', contentAr: 'في حال تلف المنتج في الشحن، يرجع المبلغ كاملا لمحفظتكم.', lastUpdated: '2026-05-20' },
                  { id: 'faq', title: 'Faq Clients Multitâches', contentFr: 'Q: Quels sont les délais ? R: L\'acheminement express prend 24h à 48h seulement.', contentEn: 'Q: What are delivery timelines? A: Standard express takes 2 to 3 days.', contentAr: 'من 24 إلى 48 ساعة للتوصيل السريع للمنتجات بقسم أفري-إكسبريس.', lastUpdated: '2026-05-15' }
                ];
                const cmsPages = savedPages ? JSON.parse(savedPages) : defaultCmsPages;
                
                if (!savedPages) {
                  localStorage.setItem('afrishop_cms_pages', JSON.stringify(defaultCmsPages));
                }

                const lookupId = slug === 'about-us' ? 'about' : slug === 'privacy-policy' ? 'privacy' : slug === 'refund-policy' ? 'refund' : slug;
                const page = cmsPages.find((p: any) => p.id === lookupId || p.slug === slug);

                if (page) {
                  const icon = lookupId === 'about' ? '🛒' : lookupId === 'cgv' ? '📜' : lookupId === 'privacy' ? '🔒' : lookupId === 'refund' ? '🔁' : '📄';
                  return (
                    <div className="space-y-4">
                      <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <span>{icon}</span> {t(page.title, page.title, page.title)}
                      </h1>
                      <p className="text-xs text-slate-400 font-mono">Dernière mise à jour : {page.lastUpdated || 'Mai 2026'}</p>
                      <hr className="border-slate-100" />
                      <div className="text-sm text-slate-650 leading-relaxed space-y-4 font-normal whitespace-pre-line">
                        <p>{t(page.contentFr, page.contentEn, page.contentAr || page.contentFr)}</p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4 py-8 text-center text-slate-500">
                    <p className="text-lg">Désolé, cette page éditoriale n'est pas encore créée.</p>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

      </main>

      {/* 5. Fluid Responsive Footer with WhatsApp contacts */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
