import React, { useState } from 'react';
import { useAppState } from '../state';
import { Product, ProductVariant, ProductReview } from '../types';
import { 
  Star, 
  ShoppingCart, 
  Heart, 
  AlertTriangle, 
  ShieldCheck, 
  Package, 
  Send,
  ArrowRight,
  ChevronLeft
} from 'lucide-react';

interface ProductDetailProps {
  slug: string;
  onNavigate: (section: string, params?: Record<string, any>) => void;
}

export const ProductDetailView: React.FC<ProductDetailProps> = ({ slug, onNavigate }) => {
  const { 
    products, 
    formatPrice, 
    t, 
    addToCart, 
    toggleWishlist, 
    currentUser 
  } = useAppState();

  const product = products.find(p => p.slug === slug);
  if (!product) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-slate-500 font-bold">{t('Produit introuvable.', 'Product not found.', 'لم يتم العثور على المنتج')}</p>
        <button 
          onClick={() => onNavigate('home')} 
          className="px-5 py-2.5 bg-orange-500 text-white font-bold rounded-xl"
        >
          {t('Retour à l’accueil', 'Back Home', 'العودة للرئيسية')}
        </button>
      </div>
    );
  }

  const [activeImage, setActiveImage] = useState(product.images[0] || product.thumbnail);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews' | 'policy'>('desc');
  
  // Reviews submit form states
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewsList, setReviewsList] = useState<ProductReview[]>(product.reviews);
  const [alertMsg, setAlertMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Variants sorting
  const colorsList = product.variants.filter(v => v.type === 'color');
  const sizesList = product.variants.filter(v => v.type === 'size');

  // Multi-variant reactive price resolution
  const getDynamicPrice = () => {
    let price = product.price;
    let disc = product.discountedPrice;

    // Apply color modification
    if (selectedColor) {
      const match = colorsList.find(c => c.value === selectedColor);
      if (match) {
        price = match.price;
        disc = match.discountedPrice;
      }
    }
    return { price, discountedPrice: disc };
  };

  const currentPriceObj = getDynamicPrice();
  const displayPrice = currentPriceObj.discountedPrice || currentPriceObj.price;
  const isDiscounted = !!currentPriceObj.discountedPrice;

  // Handle Cart Adding
  const handleAddToCart = (directBuy = false) => {
    // Validate variation selectors
    if (colorsList.length > 0 && !selectedColor) {
      setAlertMsg(t('Veuillez sélectionner une couleur.', 'Please select a color.', 'يرجى اختيار لون من فضلك.'));
      return;
    }
    if (sizesList.length > 0 && !selectedSize) {
      setAlertMsg(t('Veuillez choisir une taille.', 'Please select a size.', 'يرجى اختيار حجم/المقاس من فضلك.'));
      return;
    }

    setAlertMsg('');
    const errorMsg = addToCart(product, quantity, selectedColor || undefined, selectedSize || undefined);
    
    if (errorMsg) {
      setAlertMsg(errorMsg);
    } else {
      setSuccessMsg(t('✓ Article ajouté au panier !', '✓ Item successfully added to cart!', '✓ تم إضافة المنتج إلى سلتك بنجاح !'));
      setTimeout(() => setSuccessMsg(''), 3000);
      if (directBuy) {
        onNavigate('cart');
      }
    }
  };

  // Handle Review submission
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const review: ProductReview = {
      id: 'rev-' + Date.now(),
      userName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Anonyme Client',
      rating: newRating,
      comment: newComment,
      date: new Date().toISOString().split('T')[0],
    };

    setReviewsList([review, ...reviewsList]);
    setNewComment('');
  };

  // Find associated products in same parent category
  const relatedProducts = products.filter(p => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-12 select-none text-slate-800">
      
      {/* 1. Category Tree Breadcrumb directory list */}
      <div className="text-xs text-slate-400 flex items-center gap-1.5 text-left">
        <span className="hover:text-orange-500 cursor-pointer" onClick={() => onNavigate('home')}>{t('Accueil', 'Home', 'الرئيسية')}</span>
        <span>•</span>
        <span className="hover:text-orange-500 cursor-pointer">{t('Catalogue', 'Catalog', 'كتالوج')}</span>
        <span>•</span>
        <span className="font-semibold text-slate-700">{product.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}</span>
      </div>

      {/* 2. Dual Column Layout - Gallery vs Swatch details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Photo Gallery panels */}
        <div className="lg:col-span-5 space-y-4">
          <div className="w-full h-84 md:h-96 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden relative shadow-inner">
            <img src={activeImage} alt="" className="w-full h-full object-cover" />
            
            {product.discountedPrice && (
              <span className="absolute top-4 left-4 bg-orange-500 text-white font-black text-xs px-2.5 py-1 rounded-full shadow-lg shadow-orange-500/20">
                {t('Offre Spéciale', 'Special Offer', 'عرض خاص')}
              </span>
            )}
            <span className={`absolute bottom-4 left-4 font-mono text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded shadow-sm ${product.productType === 'digital' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
              Type: {product.productType}
            </span>
          </div>

          {/* Sub miniatures row lists */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto py-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-18 h-18 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${activeImage === img ? 'border-orange-500 scale-102 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Specs, pricing, swatches variations */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <div className="space-y-2">
            <h1 className="text-xl md:text-2xl font-black text-slate-900 leading-none">
              {product.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}
            </h1>
            
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 stroke-amber-400 text-amber-400" />
                <span className="font-bold text-slate-700">{product.rating}</span>
                <span className="text-slate-400">({reviewsList.length} reviews)</span>
              </div>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500 font-mono">SKU: {product.sku}</span>
            </div>
          </div>

          {/* Price display with discount calculation saving badges */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 flex justify-between items-center">
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{t('Prix du Produit direct', 'Direct Factory Price', 'السعر المباشر للمنتج')}</p>
              <div className="flex items-baseline gap-3 mt-1.5 flex-wrap">
                {isDiscounted && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatPrice(currentPriceObj.price)}
                  </span>
                )}
                <span className="text-2xl font-black text-slate-900 font-mono leading-none">
                  {formatPrice(displayPrice)}
                </span>
                
                {isDiscounted && (
                  <span className="bg-orange-100 text-orange-600 font-extrabold text-[10px] px-2 py-0.5 rounded leading-none">
                    {t('Économie', 'You Save', 'لقد وفرت')} {formatPrice(currentPriceObj.price - currentPriceObj.discountedPrice!)}
                  </span>
                )}
              </div>
            </div>

            {/* Stock State warnings */}
            <div className="text-right">
              {product.stock > 0 ? (
                product.stock < 10 ? (
                  <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100 animate-pulse text-xs font-bold leading-none">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{t('Derniers exemplaires !', 'Almost sold out!', 'القطع الأخيرة المتبقية !')} ({product.stock})</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 text-xs font-bold leading-none">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{t('En Stock', 'In Stock', 'متوفر')}</span>
                  </div>
                )
              ) : (
                <div className="flex items-center gap-1.5 text-red-600 bg-red-50 px-3 py-1.5 rounded-full border border-red-100 text-xs font-bold leading-none">
                  <Package className="w-4 h-4" />
                  <span>{t('Rupture', 'Sold Out', 'غير متوفر')}</span>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
            {product.shortDescription[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}
          </p>

          {/* Color swatches selector */}
          {colorsList.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest block">{t('Sélectionner la Couleur', 'Select Color', 'اختر اللون من فضلك')}</span>
              <div className="flex gap-3">
                {colorsList.map((color) => {
                  const isSelected = selectedColor === color.value;
                  return (
                    <button
                      key={color.id}
                      onClick={() => setSelectedColor(color.value)}
                      className={`flex items-center gap-2 p-1.5 rounded-full border-2 transition-all cursor-pointer ${isSelected ? 'border-orange-500 scale-102 bg-orange-50/20' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
                    >
                      <span 
                        className="w-5 h-5 rounded-full border border-slate-900/10 shadow-xs" 
                        style={{ backgroundColor: color.colorCode || '#ddd' }} 
                      />
                      <span className="text-xs font-semibold pr-2.5">{color.value}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sizes swatches button list */}
          {sizesList.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest block">{t('Choisir la Taille', 'Choose Size', 'اختر المقاس')}</span>
              <div className="flex gap-2">
                {sizesList.map((size) => {
                  const isSelected = selectedSize === size.value;
                  return (
                    <button
                      key={size.id}
                      onClick={() => setSelectedSize(size.value)}
                      className={`w-11 h-11 rounded-lg border-2 font-bold text-xs flex items-center justify-center transition-all ${isSelected ? 'border-orange-500 bg-orange-50 text-orange-600 scale-105' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}
                    >
                      {size.value}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Counts adjuster and primary actions buttons */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <div className="space-y-1 text-left">
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block">{t('Quantité', 'Quantity', 'الكمية')}</span>
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden h-10 w-28 bg-white shadow-xs">
                  <button
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    className="flex-1 hover:bg-slate-50 text-slate-500 font-extrabold flex items-center justify-center border-r border-slate-100"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-xs font-bold font-mono">{quantity}</span>
                  <button
                    onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                    className="flex-1 hover:bg-slate-50 text-slate-500 font-extrabold flex items-center justify-center border-l border-slate-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex-1 flex gap-3 h-11 items-end pt-3">
                <button
                  type="button"
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 bg-slate-950 hover:bg-slate-900 active:scale-95 text-white rounded-xl font-bold flex items-center justify-center gap-2 text-xs uppercase shadow transition-all cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 text-orange-400" />
                  <span>{t('Ajouter au Panier', 'Add To Cart', 'أضف للسلة')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-xl font-bold flex items-center justify-center text-xs uppercase shadow transition-all cursor-pointer"
                >
                  <span>{t('Acheter Maintenant', 'Buy Directly', 'شراء فوري')}</span>
                </button>
                
                {/* Wishlist adding */}
                <button
                  onClick={() => {
                    if (currentUser) {
                      toggleWishlist(product.id);
                    } else {
                      onNavigate('login');
                    }
                  }}
                  className={`h-11 w-11 border rounded-xl flex items-center justify-center transition-colors ${currentUser?.wishlist.includes(product.id) ? 'bg-red-50 text-red-500 border-red-100' : 'bg-slate-50 text-slate-400 border-slate-100 hover:text-orange-500 hover:bg-orange-50'}`}
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
              </div>
            </div>

            {/* Warning Message Alerts display */}
            {alertMsg && (
              <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{alertMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-semibold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Specifications/Descriptions detailed tabbed columns */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden text-left">
        <div className="flex bg-slate-50 border-b border-slate-150 h-11 text-xs uppercase tracking-wider font-extrabold text-slate-500 select-none">
          <button
            onClick={() => setActiveTab('desc')}
            className={`px-6 h-full border-b-2 flex items-center justify-center ${activeTab === 'desc' ? 'border-orange-500 text-slate-800 bg-white font-black' : 'border-transparent hover:text-orange-500'}`}
          >
            {t('Description', 'Description', 'الوصف')}
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={`px-6 h-full border-b-2 flex items-center justify-center ${activeTab === 'specs' ? 'border-orange-500 text-slate-800 bg-white font-black' : 'border-transparent hover:text-orange-500'}`}
          >
            {t('Spécifications', 'Specifications', 'المواصفات')}
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-6 h-full border-b-2 flex items-center justify-center ${activeTab === 'reviews' ? 'border-orange-500 text-slate-800 bg-white font-black' : 'border-transparent hover:text-orange-500'}`}
          >
            {t(`Avis (${reviewsList.length})`, `Reviews (${reviewsList.length})`, `الأراء`)}
          </button>
          <button
            onClick={() => setActiveTab('policy')}
            className={`px-6 h-full border-b-2 flex items-center justify-center ${activeTab === 'policy' ? 'border-orange-500 text-slate-800 bg-white font-black' : 'border-transparent hover:text-orange-500'}`}
          >
            {t('Politiques', 'Return Policy', 'السياسات والعودة')}
          </button>
        </div>

        <div className="p-6 text-sm text-slate-500 space-y-4 leading-relaxed font-medium">
          {activeTab === 'desc' && (
            <div className="space-y-3">
              <p>{product.longDescription[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}</p>
              <p className="text-xs text-slate-400">
                {t('* Tous nos colis subissent un étiquetage et un pesage rigoureux avant l’acheminement routier ou cargo aérien pour garantir l’exactitude de livraison.',
                    '* All shipments are systematically weighed and tracking barcodes are attached prior strictly to transit.',
                    '* يتم وزن جميع الشحنات ولصق الباركود الخاص بالتتبع قبل شحنها لضمان الدقة.')}
              </p>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="border border-slate-100 rounded-xl overflow-hidden max-w-lg">
              <table className="w-full text-xs">
                <tbody>
                  {product.specifications.map((spec, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                      <td className="px-4 py-2.5 font-bold text-slate-800 w-44 border-r border-slate-100">{spec.key}</td>
                      <td className="px-4 py-2.5 text-slate-600">{spec.value}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-slate-100">
                    <td className="px-4 py-2.5 font-bold text-slate-800 border-r border-slate-100">{t('Poids net', 'Net Weight', 'الوزن الصافي')}</td>
                    <td className="px-4 py-2.5 text-slate-600">{product.weight} g</td>
                  </tr>
                  <tr className="border-t border-slate-100">
                    <td className="px-4 py-2.5 font-bold text-slate-800 border-r border-slate-100">{t('Dimensions colis', 'Package Dimensions', 'أبعاد الشحنة')}</td>
                    <td className="px-4 py-2.5 text-slate-600">L: {product.dimensions.length} x l: {product.dimensions.width} x h: {product.dimensions.height} cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form Input Reviews */}
              <div className="lg:col-span-5 bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-widest text-slate-800">{t('Laisser une évaluation', 'Leave Customer Feedback', 'إبداء رأي')}</h4>
                
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Sélectionner les Étoiles', 'Select Stars Rating', 'اختر التقريب بالنجوم')}</label>
                    <div className="flex gap-1.5 pt-1">
                      {[1, 2, 3, 4, 5].map((str) => (
                        <button
                          key={str}
                          type="button"
                          onClick={() => setNewRating(str)}
                          className="hover:scale-110 active:scale-95 transition-transform"
                        >
                          <Star className={`w-6 h-6 ${str <= newRating ? 'fill-amber-400 stroke-amber-400 text-amber-400' : 'text-slate-350'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Commentaire', 'Comment Text', 'مضمون التعليق')}</label>
                    <textarea
                      placeholder={t('Votre expérience avec le produit...', 'Your experience with the product...', 'اكتب تجربتك الملموسة للمنتج...')}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={4}
                      className="w-full bg-white border border-slate-250 text-xs rounded-xl p-3 outline-none focus:border-orange-500 transition-colors placeholder:text-slate-400 text-slate-700 font-medium"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold text-xs uppercase flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t('Publier l’avis', 'Submit Review', 'نشر التقييم')}</span>
                  </button>
                </form>
              </div>

              {/* Reviews List */}
              <div className="lg:col-span-7 space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-widest text-slate-800">{t('Avis des clients', 'Verified Customers Reviews', 'أراء العملاء')}</h4>
                <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                  {reviewsList.map((rev) => (
                    <div key={rev.id} className="p-4 bg-white border border-slate-100 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900">{rev.userName}</span>
                        <span className="text-[10px] text-slate-450 font-mono">{rev.date}</span>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 stroke-amber-400 text-amber-400' : 'text-slate-200'}`} 
                          />
                        ))}
                      </div>
                      <p className="text-xs text-slate-600 font-medium">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'policy' && (
            <div className="space-y-4 max-w-2xl">
              <div className="space-y-1">
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-widest">{t('🛡️ Conditions de retour gratuit d’AfriShop', 'AfriShop Free Return Policies', 'شروط الاسترجاع السلعة')}</h4>
                <p className="text-xs text-slate-500">{t('Nous acceptons les retours dans un délai de 7 jours après la livraison uniquement si l’article est dans son emballage scellé d’origine ou comporte un défaut matériel de fabrication.', 
                                                      'We happily accept return operations within 7 days of package delivery given the parcel stays sealed or carries manufacturing defects.', 
                                                      'نقبل استرجاع البضائع في غضon ٧ أيام من التسليم بشرط أن تكون في حالتها الأصلية.')}</p>
              </div>
              <div className="space-y-1 pt-2">
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-widest">{t('✈️ Expéditions et transits terrestres', 'Shipments and Transits', 'الشحن والتأمين')}</h4>
                <p className="text-xs text-slate-500">{t('Tous nos transits vers Niamey font l’objet de passages en douane de transit groupé. Les délais standards sont de 10 à 14 jours par route.', 
                                                      'Our land transits heading to Sub-Saharan Africa undergo clean bulk customs clearing. Standard land shipping time is 10 to 14 days.', 
                                                      'تخضع شحناتنا لإجراءات جمركية ومؤمنة بالكامل.')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. Related Products category carousel */}
      {relatedProducts.length > 0 && (
        <div className="space-y-4 select-none text-slate-800">
          <div className="text-left">
            <h3 className="text-base font-extrabold text-slate-950 tracking-tight">{t('Vous devriez aussi aimer', 'Customers Also Bought', 'منتجات قد تعجبك')}</h3>
            <p className="text-[10px] text-slate-400">{t('Produits similaires dans le même rayon.', 'Alternate options in the same department.', 'خيارات مميزة بديلة في نفس الفئة')}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => {
                  setActiveImage(prod.images[0] || prod.thumbnail);
                  setSelectedColor('');
                  setSelectedSize('');
                  setQuantity(1);
                  setReviewsList(prod.reviews);
                  onNavigate('product-detail', { slug: prod.slug });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-white border border-slate-100 rounded-xl p-3 flex flex-col justify-between hover:shadow-lg hover:border-orange-300 transition-all cursor-pointer group text-left"
              >
                <div className="space-y-2.5">
                  <div className="relative w-full h-32 rounded-lg overflow-hidden bg-slate-50">
                    <img src={prod.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-2">{prod.name[t('fr', 'en', 'ar') as 'fr' | 'en' | 'ar']}</h4>
                </div>
                <div className="mt-2.5">
                  <span className="text-xs font-black text-slate-900 font-mono">{formatPrice(prod.discountedPrice || prod.price)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
