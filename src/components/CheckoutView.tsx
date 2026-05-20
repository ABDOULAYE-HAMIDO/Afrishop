import React, { useState } from 'react';
import { useAppState } from '../state';
import { Address } from '../types';
import { 
  Trash2, 
  MapPin, 
  ChevronRight, 
  Check, 
  CreditCard, 
  Truck, 
  Smartphone, 
  CheckCircle, 
  ArrowLeft, 
  FileText,
  Percent,
  BadgeAlert
} from 'lucide-react';

interface CheckoutViewProps {
  viewMode: 'cart' | 'checkout';
  onNavigate: (section: string, params?: Record<string, any>) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({ viewMode, onNavigate }) => {
  const {
    cart,
    updateCartItemQty,
    removeFromCart,
    formatPrice,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    currentUser,
    shippingOptions,
    selectedShippingId,
    setSelectedShippingId,
    checkoutOrder,
    t,
    settings
  } = useAppState();

  // Stepper Stage state: 1 = Address, 2 = Shipping, 3 = Payment, 4 = Success Receipt
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showReceiptPreview, setShowReceiptPreview] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Step 1: Address Form States
  const [useSavedAddressId, setUseSavedAddressId] = useState<string>(
    currentUser?.addresses.find(a => a.isDefault)?.id || currentUser?.addresses[0]?.id || ''
  );
  const [newAddress, setNewAddress] = useState<Omit<Address, 'id'>>({
    label: 'Maison',
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    country: 'Maroc',
    city: 'Casablanca',
    postalCode: '20000',
    address: '12 Boulevard Zerktouni',
    isDefault: true,
  });

  // Step 3: Payment details
  const [availableGateways, setAvailableGateways] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_payment_gateways');
    if (saved) return JSON.parse(saved).filter((g: any) => g.isActive);
    return [
      { id: 'cod', name: 'Paiement à la livraison', icon: '📞', isActive: true, config: { apiKey: '', isSandbox: false }, type: 'cod', order: 1 },
      { id: 'stripe', name: 'Stripe Direct (Casablanca & Paris)', icon: '💳', isActive: true, config: { apiKey: 'sk_test_51Px980Gvj8...', isSandbox: true }, type: 'api', order: 2 },
      { id: 'cinetpay', name: 'CinetPay (Afrique de l\'Ouest / Centrale)', icon: '📱', isActive: true, config: { apiKey: 'cp_api_912830...', siteId: '80912', isSandbox: true }, type: 'api', order: 3 },
    ];
  });

  const [paymentMethod, setPaymentMethod] = useState<string>(() => {
    const saved = localStorage.getItem('afrishop_payment_gateways');
    if (saved) {
      const active = JSON.parse(saved).filter((g: any) => g.isActive);
      if (active.length > 0) return active[0].id;
    }
    return 'stripe';
  });
  
  const [stripeCard, setStripeCard] = useState({ number: '', expiry: '', cvv: '' });
  const [mobileOperator, setMobileOperator] = useState<'orange' | 'wave' | 'moov'>('wave');
  const [mobilePhone, setMobilePhone] = useState('');

  // Finished receipt state
  const [completedOrder, setCompletedOrder] = useState<any>(null);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  // Cart pricing sum
  const cartSubtotal = cart.reduce((acc, item) => {
    const price = item.product.discountedPrice || item.product.price;
    return acc + (price * item.quantity);
  }, 0);

  const selectedShippingFee = shippingOptions.find(o => o.id === selectedShippingId)?.price || 0;
  const isFreeShipping = cartSubtotal >= (shippingOptions.find(o => o.id === selectedShippingId)?.freeShippingThreshold || 9999);
  const finalShippingCost = isFreeShipping ? 0 : selectedShippingFee;

  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      couponDiscount = cartSubtotal * (appliedCoupon.value / 100);
    } else {
      couponDiscount = appliedCoupon.value;
    }
  }

  const orderTotal = cartSubtotal + finalShippingCost - couponDiscount;

  // Coupon application handler
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    
    if (!couponCode.trim()) return;

    const res = applyCoupon(couponCode.trim());
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponCode('');
    } else {
      setCouponError(res.message);
    }
  };

  // Step 1 check
  const handleGoToShipping = () => {
    // Basic validation
    let validationTarget = newAddress;
    if (currentUser && useSavedAddressId) {
      const match = currentUser.addresses.find(a => a.id === useSavedAddressId);
      if (match) validationTarget = match;
    }

    if (!validationTarget.firstName || !validationTarget.lastName || !validationTarget.email || !validationTarget.phone || !validationTarget.address) {
      alert(t('Veuillez remplir toutes les informations d’adresse.', 'Please complete all address entries.', 'يرجى إدخال جميع معلومات العنوان من فضلك.'));
      return;
    }
    setStep(2);
  };

  // Stepper Checkout processing
  const handleProcessCheckout = async () => {
    setIsSubmitLoading(true);
    try {
      let finalAddressObj: Address = {
        id: 'addr-quick',
        ...newAddress,
      };

      if (currentUser && useSavedAddressId) {
        const match = currentUser.addresses.find(a => a.id === useSavedAddressId);
        if (match) finalAddressObj = match;
      }

      const generatedOrder = await checkoutOrder(
        finalAddressObj,
        paymentMethod,
        paymentMethod === 'stripe' ? stripeCard : { mobileOperator, mobilePhone }
      );

      setCompletedOrder(generatedOrder);
      setStep(4);
    } catch (e: any) {
      alert(e.message || 'Error processing checkout.');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  // Mode 1: Shopping list
  if (viewMode === 'cart') {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 select-none text-slate-800 text-left">
        <h1 className="text-xl md:text-2xl font-black text-slate-900 border-b border-slate-100 pb-3">
          🛒 {t('Votre Panier d’Achats', 'Your Shopping Cart', 'سلة مشترياتك')}
        </h1>

        {cart.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-slate-500 font-bold">{t('Votre panier est actuellement vide.', 'Your cart is currently empty.', 'سلتك فارغة حالياً')}</p>
            <p className="text-xs text-slate-400">{t('Parcourez nos superbes collections et dénichez de superbes affaires.', 'Explore collections to find hot deals.', 'تصفح الفئات لاكتشاف أفضل المنتجات')}</p>
            <button 
              onClick={() => onNavigate('home')}
              className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow transition-all active:scale-95"
            >
              {t('Continuer mes achats', 'Continue Shopping', 'مواصلة التسوق')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6 items-start">
            
            {/* Products lines */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const price = item.product.discountedPrice || item.product.price;
                return (
                  <div 
                    key={item.id}
                    className="p-4 bg-white border border-slate-100 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs"
                  >
                    <div 
                      onClick={() => onNavigate('product-detail', { slug: item.product.slug })}
                      className="flex items-center gap-3.5 flex-1 min-w-0 cursor-pointer"
                    >
                      <img 
                        src={item.product.thumbnail} 
                        alt="" 
                        className="w-16 h-16 rounded-lg object-cover bg-slate-50"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <h3 className="font-bold text-xs text-slate-800 truncate">{item.product.name.fr}</h3>
                        {(item.selectedColor || item.selectedSize) && (
                          <div className="flex flex-wrap gap-2 pt-0.5">
                            {item.selectedColor && (
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                                <span className="w-2.5 h-2.5 rounded-full border border-slate-350" style={{ backgroundColor: item.selectedColor.colorCode }} />
                                {item.selectedColor.value}
                              </span>
                            )}
                            {item.selectedSize && (
                              <span className="inline-block text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                                Size: {item.selectedSize.value}
                              </span>
                            )}
                          </div>
                        )}
                        <span className="text-xs font-mono font-bold text-orange-500 block">
                          {formatPrice(price)} x {item.quantity}
                        </span>
                      </div>
                    </div>

                    {/* Adjust counts and remove triggers */}
                    <div className="flex items-center gap-4 w-full md:w-auto shrink-0 justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0">
                      <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden h-9 w-24 bg-white">
                        <button
                          onClick={() => updateCartItemQty(item.id, item.quantity - 1)}
                          className="flex-1 hover:bg-slate-50 text-slate-500 font-extrabold flex items-center justify-center border-r border-slate-100 h-full"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold font-mono">{item.quantity}</span>
                        <button
                          onClick={() => updateCartItemQty(item.id, item.quantity + 1)}
                          className="flex-1 hover:bg-slate-50 text-slate-500 font-extrabold flex items-center justify-center border-l border-slate-100 h-full"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition-colors border border-red-100"
                        title={t('Supprimer de la ligne', 'Remove line', 'حذف من السلة')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Calculations totals column */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Promo code form */}
              <div className="p-5 bg-slate-50 border border-slate-150 rounded-2xl text-left space-y-3">
                <p className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400">{t('Code de parrainage / Coupon', 'Promo Codes / Coupons Claim', 'أدخل كود خصم')}</p>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Code (e.g. PROMO10)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 bg-white border border-slate-200 text-xs rounded-xl px-3 outline-none focus:border-orange-500 h-10 font-bold placeholder:font-medium text-slate-700"
                  />
                  <button
                    type="submit"
                    className="px-4 bg-slate-900 hover:bg-orange-500 hover:text-white rounded-xl text-xs font-bold transition-all transition-colors cursor-pointer"
                  >
                    Valider
                  </button>
                </form>

                {couponError && (
                  <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                    <BadgeAlert className="w-4 h-4" /> <span>{couponError}</span>
                  </p>
                )}
                {couponSuccess && (
                  <p className="text-xs text-green-600 font-bold flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> <span>{couponSuccess}</span>
                  </p>
                )}

                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs bg-orange-100/40 p-2.5 rounded-lg border border-orange-200/50">
                    <span className="font-bold text-orange-600">Active Code: {appliedCoupon.code}</span>
                    <button 
                      onClick={removeCoupon}
                      className="text-[10px] font-black underline text-red-500 uppercase hover:text-red-700 transition"
                    >
                      {t('Retirer', 'Remove', 'حذف')}
                    </button>
                  </div>
                )}
              </div>

              {/* pricing details */}
              <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-xs space-y-4">
                <p className="text-xs font-extrabold text-slate-450 uppercase tracking-widest border-b border-slate-50 pb-2">
                  {t('Résumé de commande', 'Invoice bill summary', 'ملخص الفاتورة')}
                </p>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-500">
                    <span>{t('Sous-total marchandises', 'Merchandise subtotal', 'مجموع السلع')}</span>
                    <span className="font-bold font-mono text-slate-700">{formatPrice(cartSubtotal)}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between items-center text-orange-600">
                      <span>{t('Remise promo', 'Promotional Discount', 'الخصم الكوبون')}</span>
                      <span className="font-bold font-mono">-{formatPrice(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-slate-500">
                    <span>{t('Frais de transit', 'International Transit fee', 'مصاريف الشحن الدولي')}</span>
                    <span className="text-slate-400 italic">Calculé à l’étape suivante</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline">
                  <span className="text-xs font-extrabold text-slate-900">{t('TOTAL PROVISOIRE', 'PROVISIONAL TOTAL', 'المجموع النهائي المؤقت')}</span>
                  <span className="text-lg font-black text-orange-500 font-mono">
                    {formatPrice(cartSubtotal - couponDiscount)}
                  </span>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => onNavigate('checkout')}
                    className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase rounded-xl shadow-md active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{t('Passer au Tunnel d’Achat', 'Proceed To Checkout', 'إتمام المشتريات')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Mode 2: STEPPER TUNNEL CHECKOUT
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 select-none text-slate-800 text-left space-y-8">
      
      {/* 1. Header with back link */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            if (step === 1) onNavigate('cart');
            else if (step === 2) setStep(1);
            else if (step === 3) setStep(2);
          }}
          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600"
          disabled={step === 4}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg md:text-xl font-black text-slate-900 leading-none">
            {t('Finaliser votre Commande', 'Complete Checkout Stepper', 'تأكيد ودفع طلبيتك')}
          </h1>
          <p className="text-[10px] text-slate-400 mt-1">{t('Veuillez compléter les étapes sécurisées.', 'Complete the security stages verified.', 'يرجى إتمام المراحل لتأكيد السلعة.')}</p>
        </div>
      </div>

      {/* 2. visual progress steppers indicator */}
      <div className="w-full max-w-xl mx-auto bg-white border border-slate-100 p-4 rounded-xl flex items-center justify-between text-xs sm:text-xs">
        {[
          { label: t('Adresse', 'Address', 'العنوان'), s: 1 },
          { label: t('Transit', 'Transit Option', 'الشحن والمدة'), s: 2 },
          { label: t('Paiement', 'Payment gateway', 'الدفع والتأمين'), s: 3 },
          { label: t('Confirmation', 'Receipt success', 'تأكيد'), s: 4 },
        ].map((it) => {
          const isDone = step > it.s;
          const isActive = step === it.s;
          return (
            <React.Fragment key={it.s}>
              <div className="flex flex-col items-center gap-1 select-none">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold font-mono transition-all text-sm ${isDone ? 'bg-green-500 text-white shadow shadow-green-500/15' : isActive ? 'bg-orange-500 text-white shadow shadow-orange-500/15' : 'bg-slate-100 text-slate-400'}`}>
                  {isDone ? <Check className="w-4 h-4 stroke-[2.5]" /> : it.s}
                </div>
                <span className={`font-semibold ${isActive ? 'text-orange-500' : isDone ? 'text-green-500' : 'text-slate-400'}`}>{it.label}</span>
              </div>
              {it.s < 4 && <div className={`flex-1 h-0.5 mx-2 rounded ${step > it.s ? 'bg-green-500' : 'bg-slate-200'}`} />}
            </React.Fragment>
          );
        })}
      </div>

      {/* Primary content grids according to steps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4 items-start pb-10">
        
        {/* Left detail area according to steps */}
        <div className="lg:col-span-8 bg-white border border-slate-100 p-6 rounded-2xl shadow-xs space-y-6">
          
          {/* STEP 1: ADDRESS */}
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-2.5">
                <MapPin className="w-4.5 h-4.5 text-orange-500" />
                <span>1. {t('Adresse de Livraison', 'Shipping Information Form', 'معلومات التوصيل والعنوان')}</span>
              </h3>

              {currentUser && currentUser.addresses.length > 0 ? (
                // Saved addresses cards
                <div className="space-y-3">
                  <p className="text-xs text-slate-400">{t('Sélectionner l’une de vos adresses sauvegardées :', 'Select one of your saved address options:', 'اختر عنوان من عناويني المحفوظة :')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentUser.addresses.map((a) => (
                      <div
                        key={a.id}
                        onClick={() => setUseSavedAddressId(a.id)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${useSavedAddressId === a.id ? 'border-orange-500 bg-orange-50/20' : 'border-slate-150 hover:border-slate-200 bg-white'}`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-black text-xs text-slate-800 leading-none py-1 px-2 rounded bg-slate-100">{a.label}</span>
                          {a.isDefault && <span className="text-[9px] text-green-600 font-extrabold tracking-widest leading-none">Default</span>}
                        </div>
                        <p className="font-bold text-xs text-slate-700 mt-2">{a.firstName} {a.lastName}</p>
                        <p className="text-xs text-slate-500 mt-1 truncate">{a.address}</p>
                        <p className="text-xs text-slate-405 mt-0.5">{a.city}, {a.country}</p>
                        <p className="text-xs text-slate-405 font-mono">{a.phone}</p>
                      </div>
                    ))}
                    
                    {/* Add new button trigger */}
                    <div
                      onClick={() => setUseSavedAddressId('')}
                      className={`p-4 rounded-xl border-2 border-dashed flex flex-col justify-center items-center gap-1 cursor-pointer hover:border-orange-500 hover:bg-slate-50 transition-all ${!useSavedAddressId ? 'border-orange-500 bg-orange-50/15' : 'border-slate-200'}`}
                    >
                      <PlusIcon className="w-5 h-5 text-slate-400" />
                      <span className="text-xs font-bold text-slate-600">{t('Ajouter une nouvelle adresse', 'Specify new address', 'إدخال عنوان شحن جديد')}</span>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Fresh Form entry */}
              {(!currentUser || !useSavedAddressId) && (
                <div className="grid grid-cols-1 sm:grid-grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Type d’adresse', 'Address Label', 'نوع العنوان')}</label>
                    <select
                      value={newAddress.label}
                      onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 text-slate-700 font-medium"
                    >
                      <option value="Maison">Maison / Foyer</option>
                      <option value="Bureau">Bureau / Transit</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Prénom', 'First Name', 'الاسم الشخصي')}</label>
                    <input
                      type="text"
                      value={newAddress.firstName}
                      onChange={(e) => setNewAddress({ ...newAddress, firstName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 text-slate-700 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Nom de famille', 'Last Name', 'الاسم العائلي')}</label>
                    <input
                      type="text"
                      value={newAddress.lastName}
                      onChange={(e) => setNewAddress({ ...newAddress, lastName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 text-slate-700 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('E-mail pour factures-colis', 'Email for tracking Updates', 'البريد الإلكتروني للطلبية')}</label>
                    <input
                      type="email"
                      value={newAddress.email}
                      onChange={(e) => setNewAddress({ ...newAddress, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 text-slate-705 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Téléphone (obligatoire pour douane)', 'Phone (Customs requirement)', 'رقم الهاتف للتفتيش')}</label>
                    <input
                      type="tel"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      placeholder="+227 90 00 00 00"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 text-slate-705 font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Pays d’élection', 'Country', 'البلد')}</label>
                    <select
                      value={newAddress.country}
                      onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 text-slate-705 font-medium"
                    >
                      <option value="Maroc">Maroc (MA)</option>
                      <option value="Niger">Niger (NE)</option>
                      <option value="Sénégal">Sénégal (SN)</option>
                      <option value="Côte d’Ivoire">Côte d’Ivoire (CI)</option>
                      <option value="Mali">Mali (ML)</option>
                      <option value="Burkina Faso">Burkina Faso (BF)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Ville', 'City', 'المدينة')}</label>
                    <input
                      type="text"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 text-slate-705 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="text-[10px] uppercase font-bold text-slate-400">{t('Quartier et adresse précise de destination', 'Complete Street address Details', 'العنوان الكامل والشقة والحي')}</label>
                    <textarea
                      value={newAddress.address}
                      onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-orange-500 text-slate-705 font-medium"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleGoToShipping}
                  className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase rounded-xl shadow flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                >
                  <span>{t('Continuer vers Transit', 'Specify Shipping tier', 'الذهاب لخيارات الشحن')}</span>
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: TRANSIT OPTION */}
          {step === 2 && (
            <div className="space-y-6">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-2.5">
                <Truck className="w-4.5 h-4.5 text-orange-500" />
                <span>2. {t('Méthode d’Acheminement', 'Cross-Border Shipping Tiers', 'طريقة الشحن والأسعار المعتمدة')}</span>
              </h3>

              <div className="space-y-3.5">
                {shippingOptions.map((opt) => {
                  const isChecked = selectedShippingId === opt.id;
                  const qualifiesFree = cartSubtotal >= opt.freeShippingThreshold;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setSelectedShippingId(opt.id)}
                      className={`p-4 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${isChecked ? 'border-orange-500 bg-orange-50/15' : 'border-slate-150 hover:border-slate-200 bg-white'}`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="shipping_option"
                          checked={isChecked}
                          onChange={() => setSelectedShippingId(opt.id)}
                          className="mt-1 accent-orange-500 shrink-0 cursor-pointer"
                        />
                        <div>
                          <p className="font-bold text-xs text-slate-800 leading-none">{opt.name}</p>
                          <p className="text-[10px] text-slate-400 mt-1">Est. {opt.estimatedDays} {t('jours de transit international', 'days of international transit', 'أيام الشحن والتوصيل')}</p>
                          <span className="inline-block mt-1.5 text-[9px] font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded leading-none">
                            {t('Livraison gratuite dès', 'Free shipping threshold from', 'شحن مجاني عند الطلب بأكثر من')} {opt.freeShippingThreshold} MAD
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        {qualifiesFree ? (
                          <span className="text-sm font-extrabold text-green-600 uppercase">{t('Gratuit', 'Free', 'مجانًا')}</span>
                        ) : (
                          <span className="text-sm font-extrabold font-mono text-slate-800">{formatPrice(opt.price)}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-xs uppercase rounded-xl transition-all active:scale-95"
                >
                  {t('Précédent', 'Back', 'سابق')}
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase rounded-xl shadow flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                >
                  <span>{t('Continuer vers le Paiement', 'Select Payment gateway', 'الذهاب للاختيار')}</span>
                  <ChevronRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT METHOD */}
          {step === 3 && (
            <div className="space-y-6">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-2.5">
                <CreditCard className="w-4.5 h-4.5 text-orange-500" />
                <span>3. {t('Méthode de Paiement', 'Select Payment and Security', 'طريقة الدفع والتأمين')}</span>
              </h3>

              {/* Methods options list */}
              <div className="space-y-3.5 text-xs font-semibold text-slate-700">
                {availableGateways.map((gw) => {
                  const isSelected = paymentMethod === gw.id;
                  const isStripe = gw.id === 'stripe' || gw.type === 'card' || gw.type === 'api' && gw.name.toLowerCase().includes('stripe');
                  const isCinetpay = gw.id === 'cinetpay' || gw.type === 'mobile' || gw.name.toLowerCase().includes('cinet');
                  
                  return (
                    <div
                      key={gw.id}
                      onClick={() => setPaymentMethod(gw.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected ? 'border-orange-500 bg-orange-50/15' : 'border-slate-150 hover:border-slate-200 bg-white'}`}
                    >
                      <label className="flex items-center gap-3 font-bold text-slate-850 cursor-pointer">
                        <input
                          type="radio"
                          checked={isSelected}
                          onChange={() => setPaymentMethod(gw.id)}
                          className="accent-orange-500 shrink-0 cursor-pointer"
                        />
                        <span className="flex items-center gap-2">
                          <span className="text-base">{gw.icon || '💳'}</span>
                          <span>{gw.name}</span>
                          {gw.config?.isSandbox && (
                            <span className="px-1.5 py-0.5 text-[8px] bg-slate-150 text-slate-500 rounded font-mono font-bold">Sandbox</span>
                          )}
                        </span>
                      </label>

                      {isSelected && isStripe && (
                        <div className="mt-4 pl-6 grid grid-cols-3 gap-3 animate-in slide-in-from-top-2 duration-150 text-slate-650">
                          <div className="col-span-3 space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-extrabold">Numéro de Carte</label>
                            <input
                              type="text"
                              placeholder="4242 •••• •••• 4242"
                              value={stripeCard.number}
                              onChange={(e) => setStripeCard({ ...stripeCard, number: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-3 h-9 outline-none focus:border-orange-500 font-mono text-sm leading-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-extrabold">Expiration</label>
                            <input
                              type="text"
                              placeholder="MM/YY"
                              value={stripeCard.expiry}
                              onChange={(e) => setStripeCard({ ...stripeCard, expiry: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-3 h-9 outline-none focus:border-orange-500 font-mono text-center"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-extrabold">CVV</label>
                            <input
                              type="password"
                              placeholder="•••"
                              value={stripeCard.cvv}
                              onChange={(e) => setStripeCard({ ...stripeCard, cvv: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-3 h-9 outline-none focus:border-orange-500 font-mono text-center"
                            />
                          </div>
                        </div>
                      )}

                      {isSelected && isCinetpay && (
                        <div className="mt-4 pl-6 space-y-4 animate-in slide-in-from-top-2 duration-150 text-slate-650">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-extrabold block">Sélectionner l’opérateur</label>
                            <div className="flex gap-2.5">
                              {['wave', 'orange', 'moov'].map((op) => (
                                <button
                                  key={op}
                                  type="button"
                                  onClick={() => setMobileOperator(op as any)}
                                  className={`px-4 py-2 border rounded-xl font-bold uppercase transition flex items-center gap-2 ${mobileOperator === op ? 'border-orange-500 bg-orange-500 text-white' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
                                >
                                  <Smartphone className="w-4 h-4" />
                                  <span className="capitalize">{op}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1 max-w-xs">
                            <label className="text-[9px] uppercase text-slate-400 font-extrabold">Numéro de téléphone lié</label>
                            <input
                              type="tel"
                              placeholder="+227 90 12 34 56"
                              value={mobilePhone}
                              onChange={(e) => setMobilePhone(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-lg px-3 h-9 outline-none focus:border-orange-500 font-mono text-sm leading-none"
                            />
                          </div>
                        </div>
                      )}

                      {isSelected && !isStripe && !isCinetpay && (
                        <div className="mt-3 pl-6 text-[10px] text-slate-400 font-medium">
                          {gw.type === 'cod' 
                            ? t('Réglez en espèces à la réception de votre commande.', 'Pay with cash upon package receipt.', 'الدفع نقداً عند الاستلام.') 
                            : t('Passerelle sécurisée active.', 'Secure transmission active.', 'التأمين نشet active.')}
                          {gw.config?.receiverKey && (
                            <div className="font-mono text-[9px] mt-1 text-slate-450">Receiver App Key: {gw.config.receiverKey}</div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-xs uppercase rounded-xl transition-all active:scale-95"
                >
                  {t('Précédent', 'Back', 'سابق')}
                </button>
                <button
                  onClick={handleProcessCheckout}
                  disabled={isSubmitLoading}
                  className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase rounded-xl shadow flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all disabled:opacity-50"
                >
                  {isSubmitLoading ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{t('Confirmer & Payer la Commande', 'Submit & Pay Order', 'تأكيد ودفع الطلب النهائي')}</span>
                      <Check className="w-4.5 h-4.5 stroke-[2.5]" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: RECEIPT SUCCESS SCREEN */}
          {step === 4 && completedOrder && (
            <div className="text-center py-8 space-y-6 animate-in zoom-in-95 duration-250">
              <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-green-500/10">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="inline-block bg-green-50 text-green-600 font-extrabold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded">
                  {t('Commande Enregistrée !', 'Direct Sale Logged!', 'تم تسجيل طلبيتك بنجاح !')}
                </span>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  {t('Merci pour votre confiance !', 'Thank you for your order!', 'نشكركم على ثقتكم')}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {t('Votre commande a été transmise à notre équipe logistique cross-border. Un e-mail de confirmation contenant votre facture a été envoyé.', 
                      'Your order has been safely forwarded to our cross-border logistics cell. A confirmation mail carrying the receipt invoice was sent.', 
                      'تم إرسال طلبيتك إلى قسم اللوجستيات مع باركود تتبع مباشر للفاتورة.')}
                </p>
              </div>

              {/* Order visual bill card */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl max-w-sm mx-auto text-left space-y-3 font-medium text-xs text-slate-650">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <span>N° {completedOrder.orderNumber}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{completedOrder.createdAt}</span>
                </div>

                <div className="space-y-1 bg-white p-2.5 rounded-xl border border-slate-100 text-[11px]">
                  {completedOrder.items.map((line: any, k: number) => (
                    <div key={k} className="flex justify-between text-slate-700">
                      <span className="truncate max-w-[180px]">{line.productName} {line.color ? `(${line.color})` : ''}</span>
                      <span className="font-bold shrink-0">{formatPrice(line.price)} x {line.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 text-slate-500 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span>{t('Acheminement', 'Transit via', 'طريقة الشحن')}</span>
                    <span className="font-bold text-slate-700">{completedOrder.shippingMethod.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('Destination', 'Shipping Destination', 'الجهة')}</span>
                    <span className="font-bold text-slate-700">{completedOrder.shippingAddress.city}, {completedOrder.shippingAddress.country}</span>
                  </div>
                </div>

                <div className="border-t border-slate-150 pt-2 flex justify-between items-baseline">
                  <span className="font-black text-slate-800">{t('MONTANT PAYÉ', 'AMOUNT PAID', 'المبلغ الإجمالي المدفوع')}</span>
                  <span className="text-sm font-black text-orange-500 font-mono">
                    {formatPrice(completedOrder.total)}
                  </span>
                </div>
              </div>

              {/* Quick actions for tracking */}
              <div className="pt-3 flex justify-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowReceiptPreview(true)}
                  className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer font-sans"
                >
                  <FileText className="w-4.5 h-4.5" />
                  <span>{t("Afficher mon Reçu d'Achat", "View Purchase Receipt", "عرض الفاتورة الرسمية")}</span>
                </button>
                <button
                  onClick={() => onNavigate('track-order', { number: completedOrder.orderNumber, email: completedOrder.shippingAddress.email })}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-orange-505 hover:bg-orange-500 hover:text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-4 h-4" />
                  <span>{t('Suivre ma livraison', 'Track package timeline', 'تتبع خط سير طلبيتي')}</span>
                </button>
                <button
                  onClick={() => onNavigate('home')}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-250 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                >
                  {t('Continuer mes achats', 'Continue Shopping', 'مواصلة التسوق')}
                </button>
              </div>

              {/* Success Screen Receipt Modal Overlay */}
              {showReceiptPreview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  <div
                    onClick={() => setShowReceiptPreview(false)}
                    className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
                  />
                  <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl p-6 overflow-y-auto max-h-[90vh] text-slate-800 space-y-6 text-left animate-in zoom-in-95 duration-200 font-sans">
                    {/* Header */}
                    <div className="flex justify-between items-start border-b-2 border-dashed border-slate-200 pb-4">
                      <div className="space-y-1">
                        <span className="text-[17px] font-black tracking-tight text-orange-600 uppercase flex items-center gap-1.5">
                          <span className="text-xl">{settings.receiptLogoUrl || '📦'}</span> 
                          <span>{settings.receiptHeader || 'AFRI-EXPRESS CARGO'}</span>
                        </span>
                        <div className="text-[8px] uppercase tracking-wider text-slate-400 font-bold leading-none font-mono">
                          {settings.receiptSubheader || 'Official Transit Delivery & Receipt Manifest'}
                        </div>
                        <div className="text-[9px] text-slate-500 font-medium">
                          {settings.receiptHub || 'Hub principal: Niamey Air Cargo / Abidjan Port'}
                        </div>
                      </div>

                      <div className="text-right space-y-1">
                        <span className="inline-flex items-center gap-1 text-[8px] font-black uppercase text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                          🟢 Transit Acquitté
                        </span>
                        <p className="text-[9px] text-slate-400 font-mono">
                          Reçu N°: {completedOrder.orderNumber}-REC
                        </p>
                        <p className="text-[9px] text-slate-400 font-mono">
                          Date: {completedOrder.createdAt ? completedOrder.createdAt.split('T')[0] : '2026-05-19'}
                        </p>
                      </div>
                    </div>

                    {/* Parties info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-755">
                      <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <span className="text-[8.5px] text-slate-400 uppercase font-black tracking-wider block">
                          Expéditeur (Logistique d'Acheminement)
                        </span>
                        <p className="font-extrabold text-slate-800 text-[11px]">{settings.receiptSenderInfo || 'AfriShop SARL France & Maroc, VAT Code: FR-8902830219'}</p>
                      </div>

                      <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <span className="text-[8.5px] text-slate-400 uppercase font-black tracking-wider block">
                          Bénéficiaire des Colis
                        </span>
                        <p className="font-extrabold text-slate-800 text-[11px]">
                          {completedOrder.shippingAddress.firstName} {completedOrder.shippingAddress.lastName}
                        </p>
                        <p className="text-[10px] text-slate-500 font-medium leading-tight">
                          {completedOrder.shippingAddress.addressLine1 || completedOrder.shippingAddress.address}, {completedOrder.shippingAddress.city}
                        </p>
                        <p className="text-[9px] font-mono text-slate-400">
                          Pays: <span className="uppercase text-orange-600 font-bold">{completedOrder.shippingAddress.country}</span>
                        </p>
                      </div>
                    </div>

                    {/* Items table */}
                    <div className="space-y-2">
                      <p className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold leading-none">
                        Fret Spécifié & Taxes douanières
                      </p>
                      <div className="border border-slate-100 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 grid grid-cols-12 gap-1 p-2 font-bold text-[9px] text-slate-400 uppercase border-b border-slate-100">
                          <span className="col-span-6">Désignation Transit</span>
                          <span className="col-span-2 text-center">Qté</span>
                          <span className="col-span-4 text-right">Montant</span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {completedOrder.items.map((line: any, idx: number) => (
                            <div key={idx} className="grid grid-cols-12 gap-1 p-2.5 text-slate-650 font-medium font-sans">
                              <span className="col-span-6 truncate text-slate-800 font-bold">{line.productName} {line.color ? `(${line.color})` : ''}</span>
                              <span className="col-span-2 text-center font-mono font-bold">{line.quantity}</span>
                              <span className="col-span-4 text-right font-mono font-bold text-slate-800">{formatPrice(line.price * line.quantity)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer legal text customized by admin */}
                    <div className="pt-4 border-t border-slate-100 space-y-3.5 text-center">
                      <p className="text-[10px] text-slate-400 leading-normal max-w-md mx-auto italic">
                        {settings.receiptFooter || "Ce récépissé de transit fait foi de preuve d'acquittement douanier d'import/export d'AfriShop."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          window.print();
                        }}
                        className="px-4 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-orange-500 hover:text-white transition active:scale-95 mx-auto block"
                      >
                        🖨️ Télécharger / Imprimer Ticket PDF
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right billing pricing summary column (Only is step is < 4) */}
        {step < 4 && (
          <div className="lg:col-span-4 bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-4 text-xs font-semibold">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              {t('Aperçu de Facturation', 'Estimated Invoice breakdown', 'تفاصيل الحساب')}
            </p>

            <div className="space-y-2 text-slate-500 border-b border-slate-50 pb-3">
              {cart.map((line) => (
                <div key={line.id} className="flex justify-between gap-2">
                  <div className="truncate flex-1">
                    <span className="font-bold text-slate-700">{line.product.name.fr}</span>
                    <span className="text-[9px] text-slate-400 block -mt-0.5">Qty: {line.quantity}</span>
                  </div>
                  <span className="font-mono text-slate-800 shrink-0">
                    {formatPrice((line.product.discountedPrice || line.product.price) * line.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-slate-500">
              <div className="flex justify-between">
                <span>{t('Sous-total marchandises', 'Items total', 'الملخص المؤقت')}</span>
                <span className="font-mono text-slate-850">{formatPrice(cartSubtotal)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-orange-600">
                  <span>{t('Code promo appliqué', 'Promo Coupon Discount', 'تخفيض الكود')}</span>
                  <span className="font-mono">-{formatPrice(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{t('Frais d’acheminement', 'Cross-border Transit', 'مصاريف الشحن')}</span>
                {isFreeShipping ? (
                  <span className="text-green-600 font-bold uppercase">{t('Gratuit', 'Free', 'مجانا')}</span>
                ) : (
                  <span className="font-mono text-slate-850">{formatPrice(finalShippingCost)}</span>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline">
              <span className="text-xs font-extrabold text-slate-900">{t('TOTAL FINAL A PAYER', 'FINAL BILL DUE', 'المجموع النهائي المطلوب')}</span>
              <span className="text-base font-black text-orange-500 font-mono">
                {formatPrice(orderTotal)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Quick helper icon definitions
import { PlusIcon } from 'lucide-react';
import { useAppState as stateHook } from '../state';
import { X } from 'lucide-react';
