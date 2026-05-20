import React, { useState, useEffect } from 'react';
import { useAppState, getAvatarFallback } from '../state';
import { Order, Address, WalletTransaction } from '../types';
import { 
  User, 
  ShoppingBag, 
  MapPin, 
  Wallet, 
  Heart, 
  Star, 
  Truck, 
  Award, 
  Clock, 
  ShieldAlert, 
  Check, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Calendar,
  DollarSign,
  Mail,
  Settings,
  Camera
} from 'lucide-react';

interface ProfileViewProps {
  initialTab?: string;
  onNavigate: (section: string, params?: Record<string, any>) => void;
  // If query parameters are carried
  trackingNumberParam?: string;
  trackingEmailParam?: string;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ 
  initialTab = 'dashboard', 
  onNavigate,
  trackingNumberParam,
  trackingEmailParam
}) => {
  const {
    currentUser,
    logout,
    orders,
    formatPrice,
    addAddress,
    editAddress,
    deleteAddress,
    setDefaultAddress,
    toggleWishlist,
    products,
    addWalletFunds,
    loyaltyPointsToWallet,
    trackOrder,
    updateProfile,
    t
  } = useAppState();

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  
  // Addresses panel form states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<Omit<Address, 'id'>>({
    label: 'Maison',
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    country: 'Niger',
    city: 'Niamey',
    postalCode: '8000',
    address: 'Avenue de l’Afrique',
    isDefault: false,
  });

  // Profile editing form states
  const [profileFirst, setProfileFirst] = useState(currentUser?.firstName || '');
  const [profileLast, setProfileLast] = useState(currentUser?.lastName || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || '');
  const [profileAvatar, setProfileAvatar] = useState(currentUser?.avatar || '');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  useEffect(() => {
    if (currentUser) {
      setProfileFirst(currentUser.firstName);
      setProfileLast(currentUser.lastName);
      setProfilePhone(currentUser.phone || '');
      setProfileEmail(currentUser.email);
      setProfileAvatar(currentUser.avatar || '');
    }
  }, [currentUser]);

  const handleProfileAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!profileFirst.trim() || !profileLast.trim() || !profileEmail.trim()) {
      setProfileError('Prénom, Nom et Email sont requis.');
      return;
    }

    try {
      updateProfile(profileFirst.trim(), profileLast.trim(), profilePhone.trim(), profileAvatar || undefined, profileEmail.trim());
      setProfileSuccess('Votre profil a été mis à jour avec succès !');
      setTimeout(() => setProfileSuccess(''), 3000);
    } catch (err: any) {
      setProfileError("Une erreur est survenue lors de la mise à jour.");
    }
  };

  // Wallet top-up states
  const [rechargeAmt, setRechargeAmt] = useState('');
  const [rechargeSuccess, setRechargeSuccess] = useState(false);

  // Manual Tracking search form states
  const [trackNum, setTrackNum] = useState(trackingNumberParam || '');
  const [trackEmail, setTrackEmail] = useState(trackingEmailParam || '');
  const [trackResult, setTrackResult] = useState<Order | null>(() => {
    if (trackingNumberParam && trackingEmailParam) {
      return trackOrder(trackingNumberParam, trackingEmailParam);
    }
    return null;
  });
  const [trackError, setTrackError] = useState('');

  // Selected Order detail modal state
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);

  // Load messages from localStorage, matching on currentUser email
  const [userMessages, setUserMessages] = useState<any[]>(() => {
    if (!currentUser) return [];
    try {
      const saved = localStorage.getItem('afrishop_all_customers');
      if (saved) {
        const all: any[] = JSON.parse(saved);
        const match = all.find(c => c.email.toLowerCase() === currentUser.email.toLowerCase());
        if (match && match.messages) {
          return match.messages;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'default-1', sender: 'AfriShop Admin', text: 'Bienvenue sur AfriShop ! Votre espace personnel est actif. Vous pouvez suivre vos commandes et créditer votre portefeuille.', date: '2026-05-19' }
    ];
  });

  if (!currentUser && activeTab !== 'tracking') {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-slate-500 font-bold">{t('Connectez-vous pour voir votre profil.', 'Please log in to view your profile dashboard.', 'يرجى تسجيل الدخول للوصول لحسابكم.')}</p>
        <button 
          onClick={() => onNavigate('login')}
          className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow transition"
        >
          {t('Se connecter', 'Log In', 'تسجيل الدخول')}
        </button>
      </div>
    );
  }

  // Simulated transaction logs
  const getWalletTransactions = (): WalletTransaction[] => {
    if (!currentUser) return [];
    const saved = localStorage.getItem(`afrishop_transactions_${currentUser.id}`);
    if (saved) return JSON.parse(saved);
    
    // Default fallback logs list
    return [
      { id: 'tx-default-1', type: 'credit', amount: 100, description: 'Bonus d’inscription AfriShop', date: '2026-05-10' }
    ];
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAddressId) {
      editAddress(editingAddressId, addressForm);
    } else {
      addAddress(addressForm);
    }
    setShowAddressForm(false);
    setEditingAddressId(null);
  };

  const handleWalletRecharge = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(rechargeAmt);
    if (!isNaN(amt) && amt > 0) {
      addWalletFunds(amt, 'Recharge via Carte Bancaire');
      setRechargeAmt('');
      setRechargeSuccess(true);
      setTimeout(() => setRechargeSuccess(false), 3000);
    }
  };

  const handlePerformTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTrackResult(null);

    const match = trackOrder(trackNum.trim(), trackEmail.trim());
    if (match) {
      setTrackResult(match);
    } else {
      setTrackError(t('Aucune commande trouvée correspondante.', 'No matching orders found.', 'لم يتم العثور على أي طلبيات مطابقة.'));
    }
  };

  const userOrders = orders.filter(o => o.userId === currentUser?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 select-none text-slate-800 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar Actions directories */}
        <div className="lg:col-span-3 bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-4">
          
          {currentUser && (
            <div className="text-center space-y-2 border-b border-slate-100 pb-4">
              <img 
                src={currentUser.avatar || getAvatarFallback(currentUser.firstName, currentUser.lastName, currentUser.id)} 
                alt="" 
                className="w-16 h-16 rounded-full object-cover mx-auto border border-slate-200"
              />
              <div>
                <h3 className="font-extrabold text-sm text-slate-900 leading-none">{currentUser.firstName} {currentUser.lastName}</h3>
                <span className="text-[10px] text-slate-400 font-mono block mt-1">{currentUser.email}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1 text-xs font-semibold text-slate-650">
            {currentUser && (
              <>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'dashboard' ? 'bg-orange-50 text-orange-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{t('Général Tableau', 'My Dashboard', 'لوحة التحكم والمحفظة')}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'orders' ? 'bg-orange-50 text-orange-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4" />
                    <span>{t('Suivi de Commandes', 'My Orders', 'الطلبيات والتوصيل')}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'addresses' ? 'bg-orange-50 text-orange-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{t('Mes Adresses', 'My Addresses', 'عناويني للشحن')}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'wishlist' ? 'bg-orange-50 text-orange-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    <span>{t('Favoris & Wishlist', 'My Wishlist', 'المفضلة')}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setActiveTab('wallet')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'wallet' ? 'bg-orange-50 text-orange-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4" />
                    <span>{t('Portefeuille / Wallet', 'Wallet Account', 'شحن رصيد المحفظة')}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setActiveTab('messages')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'messages' ? 'bg-orange-50 text-orange-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span>{t('Messagerie & Inbox', 'Messages & Inbox', 'الرسائل والردود')}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setActiveTab('edit-profile')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'edit-profile' ? 'bg-orange-50 text-orange-500' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-orange-500" />
                    <span>{t('Editer mon Profil / Compte', 'Edit Profile & Picture', 'تعديل الحساب والصورة')}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <button
              onClick={() => setActiveTab('tracking')}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${activeTab === 'tracking' ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'}`}
            >
              <div className="flex items-center gap-2 font-extrabold text-slate-800 tracking-tight">
                <Truck className="w-4 h-4" />
                <span>✈️ {t('Suivre un Colis Express', 'Track Package express', 'تتبع خط شحنة')}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Tabbed panels rendering area */}
        <div className="lg:col-span-9 bg-white border border-slate-100 p-6 rounded-2xl shadow-xs space-y-6">
          
          {/* TAB 1: GENERAL DASHBOARD */}
          {activeTab === 'dashboard' && currentUser && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight border-b border-slate-50 pb-2 flex items-center gap-2">
                <User className="w-4.5 h-4.5 text-orange-500" />
                <span>{t('Espace Personnel', 'Dashboard overview', 'مساحتك الشخصية')}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Wallet Balance box */}
                <div className="p-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl text-white text-left space-y-2 shadow-lg shadow-orange-500/10">
                  <p className="text-[9px] uppercase font-bold tracking-widest text-orange-100 block">{t('Solde disponible', 'Wallet Balance Available', 'المحفظة الصالحة للاستخدام')}</p>
                  <h4 className="text-xl font-black font-mono leading-none">{formatPrice(currentUser.walletBalance)}</h4>
                  <div className="pt-1 select-none">
                    <button 
                      onClick={() => setActiveTab('wallet')}
                      className="px-2.5 py-1 bg-white/25 rounded-md text-[9px] font-black uppercase hover:bg-white/35 transition"
                    >
                      + Recharge
                    </button>
                  </div>
                </div>

                {/* Loyalty points card */}
                <div className="p-4 bg-slate-900 text-white rounded-2xl text-left space-y-2 shadow-lg shadow-slate-900/10">
                  <div className="flex justify-between">
                    <p className="text-[9px] uppercase font-bold tracking-widest text-slate-400 block">{t('Points de fidélité', 'Accumulated loyalty stars', 'نقاط الوفاء والمبيعات')}</p>
                    <Award className="w-4.5 h-4.5 text-orange-500" />
                  </div>
                  <h4 className="text-xl font-black font-mono leading-none">{currentUser.loyaltyPoints} PTS</h4>
                  {currentUser.loyaltyPoints >= 10 && (
                    <div className="pt-1 select-none">
                      <button 
                        onClick={loyaltyPointsToWallet}
                        className="px-2.5 py-1 bg-orange-500 text-white rounded-md text-[9px] font-black uppercase hover:bg-orange-600 transition"
                      >
                        Convertir en Cash
                      </button>
                    </div>
                  )}
                </div>

                {/* Orders quantity */}
                <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl text-slate-800 text-left space-y-2 flex flex-col justify-between">
                  <p className="text-[9px] uppercase font-bold tracking-widest text-slate-400 block">{t('Mes acquisitions', 'My completed purchases', 'طلباتي التي تمت')}</p>
                  <h4 className="text-xl font-black font-mono leading-none text-slate-900">{userOrders.length} {t('Commandes', 'Orders list', 'الطلبيات')}</h4>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className="text-[9px] font-black underline text-orange-500 block text-left"
                  >
                    Voir l’historique
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY ORDERS LIST AND DETAIL */}
          {activeTab === 'orders' && currentUser && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight border-b border-slate-50 pb-2 flex items-center gap-2">
                <ShoppingBag className="w-4.5 h-4.5 text-orange-500" />
                <span>{t('Historique des Commande', 'Completed purchase list', 'سجل مشترياتك وتاريخ الشحن')}</span>
              </h2>

              {userOrders.length === 0 ? (
                <div className="py-12 text-center text-slate-400 italic text-xs">
                  {t('Vous n’avez pas encore passé de commande.', 'You have not submitted any checkout orders yet.', 'لم تقم بطلب أي منتجات بعد.')}
                </div>
              ) : (
                <div className="space-y-4">
                  {userOrders.map((ord) => {
                    const latestHist = ord.statusHistory[ord.statusHistory.length - 1];
                    return (
                      <div
                        key={ord.id}
                        className="border border-slate-100 bg-white rounded-2xl p-4 space-y-4 shadow-xs"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-50 pb-3">
                          <div className="space-y-1">
                            <span className="font-extrabold text-xs text-slate-900 flex items-center gap-1">
                              <span>Order: {ord.orderNumber}</span>
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono block leading-none">{ord.createdAt}</span>
                          </div>

                          <div className="flex flex-wrap gap-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${ord.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-500 border border-red-100'}`}>
                              {ord.paymentStatus}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${ord.orderStatus === 'delivered' ? 'bg-green-500 text-white' : ord.orderStatus === 'shipped' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-700'}`}>
                              {ord.orderStatus}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          {ord.items.map((line, k) => (
                            <p key={k} className="text-xs font-semibold text-slate-700">
                              • {line.productName} {line.color ? `(${line.color})` : ''} - x{line.quantity}
                            </p>
                          ))}
                        </div>

                        <div className="flex justify-between items-baseline pt-2 border-t border-slate-50">
                          <span className="text-[11px] text-slate-400 italic">Latest: {latestHist?.note || 'Transit update'}</span>
                          <div className="flex gap-2.5">
                            <button
                              onClick={() => {
                                setTrackNum(ord.orderNumber);
                                setTrackEmail(currentUser.email);
                                setTrackResult(ord);
                                setActiveTab('tracking');
                              }}
                              className="px-3 py-1.5 bg-orange-50 text-orange-500 font-bold hover:bg-orange-100 transition rounded-lg text-[10px]"
                            >
                              Timeline
                            </button>
                            <button
                              onClick={() => setSelectedOrderDetail(ord)}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold transition rounded-lg text-[10px]"
                            >
                              Facture PDF
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* FACTURE MODAL popup details and pricing breakdowns */}
              {selectedOrderDetail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  <div onClick={() => setSelectedOrderDetail(null)} className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />
                  
                  <div className="bg-white border rounded-2xl max-w-lg w-full p-6 space-y-4 z-10 text-xs font-semibold text-slate-650 animate-in zoom-in-95 select-none md:max-h-[85vh] overflow-y-auto">
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                      <div>
                        <span className="inline-block bg-orange-100 text-orange-600 font-extrabold text-[9px] uppercase tracking-widest px-2 py-0.5 rounded leading-none">
                          Facture d’Achat Africaine
                        </span>
                        <h3 className="text-base font-black text-slate-900 tracking-tight mt-1.5">
                          FACTURE N° {selectedOrderDetail.orderNumber}
                        </h3>
                      </div>
                      <button onClick={() => setSelectedOrderDetail(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                        <XIcon className="w-5 h-5 text-slate-400" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-semibold pb-3 border-b border-slate-100">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Facturé à :</p>
                        <p className="font-bold text-slate-850 mt-1">{selectedOrderDetail.shippingAddress.firstName} {selectedOrderDetail.shippingAddress.lastName}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{selectedOrderDetail.shippingAddress.address}, {selectedOrderDetail.shippingAddress.city}</p>
                        <p className="text-[11px] text-slate-505 font-mono">{selectedOrderDetail.shippingAddress.phone}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Date Commande :</p>
                        <p className="font-semibold text-slate-700 mt-1">{selectedOrderDetail.createdAt}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Transit sélectionné :</p>
                        <p className="font-semibold text-slate-700">{selectedOrderDetail.shippingMethod.name}</p>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Articles facturés :</p>
                    <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-700">
                      {selectedOrderDetail.items.map((it, k) => (
                        <div key={k} className="flex justify-between items-center text-[11px] border-b border-slate-100 last:border-0 pb-1.5 last:pb-0">
                          <span>{it.productName} {it.color ? `(${it.color})` : ''} - x{it.quantity}</span>
                          <span className="font-bold font-mono">{formatPrice(it.price * it.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1 px-1 border-b border-slate-100 pb-3 text-slate-500 text-[11px]">
                      <div className="flex justify-between">
                        <span>Sous-total marchandise</span>
                        <span className="font-mono text-slate-700">{formatPrice(selectedOrderDetail.subtotal)}</span>
                      </div>
                      {selectedOrderDetail.discount > 0 && (
                        <div className="flex justify-between text-orange-600">
                          <span>Coupon discount</span>
                          <span className="font-mono">-{formatPrice(selectedOrderDetail.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Frais d’expédition douaniers</span>
                        <span className="font-mono text-slate-705">{formatPrice(selectedOrderDetail.shippingCost)}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-baseline pt-2">
                      <span className="text-sm font-black text-slate-900">SOMME EN TIERS FACTURÉ</span>
                      <span className="text-lg font-black text-orange-500 font-mono">
                        {formatPrice(selectedOrderDetail.total)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADDRESSES CRUD PANEL */}
          {activeTab === 'addresses' && currentUser && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <MapPin className="w-4.5 h-4.5 text-orange-500" />
                  <span>{t('Mes Carnets d’Adresses', 'My Shipping Addresses directory', 'عناوين الشحن المعتمدة للتفتيش')}</span>
                </h2>
                
                {!showAddressForm && (
                  <button
                    onClick={() => {
                      setEditingAddressId(null);
                      setAddressForm({
                        label: 'Maison',
                        firstName: currentUser.firstName,
                        lastName: currentUser.lastName,
                        email: currentUser.email,
                        phone: currentUser.phone || '',
                        country: 'Niger',
                        city: 'Niamey',
                        postalCode: '8000',
                        address: '',
                        isDefault: false,
                      });
                      setShowAddressForm(true);
                    }}
                    className="px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold text-xs uppercase flex items-center gap-1 transition select-none cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Nouveau</span>
                  </button>
                )}
              </div>

              {/* Form address block */}
              {showAddressForm && (
                <form onSubmit={handleSaveAddress} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4 animate-in slide-in-from-top-2 duration-150 text-xs font-semibold text-slate-700">
                  <h4 className="font-extrabold text-xs text-slate-805 uppercase tracking-widest">{editingAddressId ? 'Modifier l’Adresse' : 'Ajouter une Adresse'}</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Label</label>
                      <select
                        value={addressForm.label}
                        onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                      >
                        <option value="Maison">Maison / Foyer</option>
                        <option value="Bureau">Bureau / Transit</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Prénom</label>
                      <input
                        type="text"
                        value={addressForm.firstName}
                        onChange={(e) => setAddressForm({ ...addressForm, firstName: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Nom</label>
                      <input
                        type="text"
                        value={addressForm.lastName}
                        onChange={(e) => setAddressForm({ ...addressForm, lastName: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Email</label>
                      <input
                        type="email"
                        value={addressForm.email}
                        onChange={(e) => setAddressForm({ ...addressForm, email: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Téléphone</label>
                      <input
                        type="tel"
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Pays</label>
                      <input
                        type="text"
                        value={addressForm.country}
                        onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Ville</label>
                      <input
                        type="text"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Quartier / Adresse Précise</label>
                      <input
                        type="text"
                        value={addressForm.address}
                        onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                        required
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 font-bold cursor-pointer max-w-sm pt-2">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                      className="accent-orange-500"
                    />
                    <span>Définir cette adresse par défaut pour le transit cross-border</span>
                  </label>

                  <div className="pt-2 flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-slate-900 hover:bg-orange-500 hover:text-white rounded-lg text-xs font-bold transition cursor-pointer"
                    >
                      Sauvegarder
                    </button>
                  </div>
                </form>
              )}

              {/* Addresses list cards grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentUser.addresses.map((a) => (
                  <div key={a.id} className="p-4 border border-slate-100 rounded-2xl bg-white space-y-4 hover:border-orange-300 transition shadow-xs text-xs font-semibold text-slate-650 flex flex-col justify-between">
                    <div className="space-y-1 text-slate-500">
                      <div className="flex justify-between items-baseline">
                        <span className="font-extrabold text-xs text-slate-900 bg-slate-100 py-1 px-2 rounded">{a.label}</span>
                        {a.isDefault && <span className="text-[9px] text-green-600 font-extrabold tracking-wider uppercase leading-none">Default</span>}
                      </div>
                      <p className="font-bold text-slate-800 text-xs pt-2">{a.firstName} {a.lastName}</p>
                      <p className="text-slate-600 pt-0.5">{a.address}</p>
                      <p className="text-slate-500">{a.city}, {a.country}</p>
                      <span className="font-mono text-slate-450 block">{a.phone}</span>
                    </div>

                    <div className="flex gap-2 justify-end pt-3 border-t border-slate-50">
                      {!a.isDefault && (
                        <button
                          onClick={() => setDefaultAddress(a.id)}
                          className="px-2.5 py-1 hover:bg-slate-50 text-[10px] text-slate-500 font-bold border rounded"
                        >
                          Rendre Défaut
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditingAddressId(a.id);
                          setAddressForm({ ...a });
                          setShowAddressForm(true);
                        }}
                        className="px-2.5 py-0.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px]"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteAddress(a.id)}
                        className="p-1 px-2 bg-red-50 hover:bg-red-100 text-red-500 border border-red-100 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: FAVORITES (WISHLIST) */}
          {activeTab === 'wishlist' && currentUser && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight border-b border-slate-50 pb-2 flex items-center gap-2">
                <Heart className="w-4.5 h-4.5 text-orange-500" />
                <span>{t('Mes Favoris coup de cœur', 'My Wishlist Liked Products', 'المنتجات المفضلة لديم')}</span>
              </h2>

              {currentUser.wishlist.length === 0 ? (
                <div className="py-12 text-center text-slate-400 italic text-xs">
                  {t('Votre liste de favoris est vide.', 'Your wishlist is empty.', 'قائمتك للمفضلة فارغة.')}
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {currentUser.wishlist.map((id) => {
                    const match = products.find(p => p.id === id);
                    if (!match) return null;
                    return (
                      <div
                        key={match.id}
                        className="bg-white border border-slate-100 rounded-2xl p-3 flex flex-col justify-between hover:shadow-lg hover:border-orange-300 transition-all text-xs font-semibold text-slate-650"
                      >
                        <div 
                          onClick={() => onNavigate('product-detail', { slug: match.slug })}
                          className="cursor-pointer space-y-2"
                        >
                          <div className="relative w-full h-28 rounded-lg overflow-hidden bg-slate-50">
                            <img src={match.thumbnail} alt="" className="w-full h-full object-cover" />
                          </div>
                          <h4 className="font-bold text-slate-800 line-clamp-2 leading-tight">{match.name.fr}</h4>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-50">
                          <span className="font-bold text-slate-900 font-mono text-xs">{formatPrice(match.price)}</span>
                          <button
                            onClick={() => toggleWishlist(match.id)}
                            className="p-1 px-1.5 bg-red-50 hover:bg-red-100 text-red-500 border border-red-50 rounded"
                            title="Retirer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: WALLET LEDGER ACCOUNT */}
          {activeTab === 'wallet' && currentUser && (
            <div className="space-y-6 animate-in fade-in duration-200 text-slate-700">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight border-b border-slate-50 pb-2 flex items-center gap-2">
                <Wallet className="w-4.5 h-4.5 text-orange-500" />
                <span>{t('Portefeuille Électronique AfriShop', 'Interactive ledgers and wallets', 'شحن المحفظة وحركة الأموال')}</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Visual Premium Card */}
                <div className="md:col-span-5 bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-950 p-6 rounded-2xl text-white space-y-6 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[160px]">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[8px] uppercase tracking-widest text-slate-400 font-bold block leading-none">Credit Card Wallet</span>
                      <p className="font-bold text-slate-200 mt-1.5">AfriShop Member Card</p>
                    </div>
                    <span className="text-xl font-bold font-mono text-orange-500 tracking-tight leading-none">VVIP</span>
                  </div>

                  <div className="space-y-1 text-left">
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 block leading-none">Solde Disponible</span>
                    <h3 className="text-2xl font-black font-mono tracking-tight text-white leading-none">
                      {formatPrice(currentUser.walletBalance)}
                    </h3>
                  </div>
                </div>

                {/* Simulated credit card recharging form */}
                <div className="md:col-span-7 bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-widest text-slate-800">{t('Créditer mon compte', 'Charge Ledger Funds', 'تعبئة رصيد المحفظة')}</h4>
                  
                  <form onSubmit={handleWalletRecharge} className="space-y-4 text-xs font-semibold">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Montant en Monnaie de Base (MAD)</label>
                      <input
                        type="number"
                        placeholder="e.g. 500"
                        value={rechargeAmt}
                        onChange={(e) => setRechargeAmt(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-xl px-4 h-10 outline-none focus:border-orange-500 text-sm font-mono text-slate-800"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5"
                    >
                      <DollarSign className="w-4.5 h-4.5" />
                      <span>Recharger Immédiatement</span>
                    </button>
                  </form>

                  {rechargeSuccess && (
                    <p className="text-xs text-green-600 font-bold flex items-center gap-1">
                      <Check className="w-4 h-4 stroke-[2.5]" /> <span>Compte crédité avec succès !</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Transactions list */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-xs uppercase tracking-widest text-slate-800">{t('Historique des Transactions', 'Ledger balances details', 'حركة الحساب المالي')}</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {getWalletTransactions().map((tx) => (
                    <div key={tx.id} className="p-3 bg-white border border-slate-100 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-650">
                      <div className="space-y-0.5 text-left">
                        <p className="font-bold text-slate-800 text-xs">{tx.description}</p>
                        <span className="text-[9px] text-slate-400 font-mono display-block">{tx.date}</span>
                      </div>
                      <span className={`font-mono font-black text-sm shrink-0 ${tx.type === 'credit' ? 'text-green-600' : 'text-red-500'}`}>
                        {tx.type === 'credit' ? '+' : '-'}{formatPrice(tx.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: MESSAGES & NOTIFICATIONS INBOX FROM ADMIN */}
          {activeTab === 'messages' && currentUser && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight border-b border-slate-50 pb-2 flex items-center gap-2">
                <Mail className="w-4.5 h-4.5 text-orange-500" />
                <span>{t('Boîte de Réception & Support', 'Inbox & Support Messages', 'صندوق الرسائل والاشعارات')}</span>
              </h2>

              <p className="text-[11px] text-slate-400 leading-normal">
                {t(
                  'Voici les messages et notifications officiels envoyés par la direction de la logistique AfriShop concernant vos colis, remboursements et statuts.',
                  'Here are the official logs and support memos routed by AfriShop logistics concerning your parcels, refunds, and statuses.',
                  'هنا تجد الاشعارات والرسائل الرسمية من ادارة افري شوب بخصوص شحناتك ومحفظتك.'
                )}
              </p>

              <div className="space-y-3">
                {userMessages.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 border border-dashed rounded-2xl text-slate-400 text-xs font-semibold">
                    {t('Aucun message reçu pour le moment.', 'No messages received yet.', 'لا توجد رسائل حاليا.')}
                  </div>
                ) : (
                  userMessages.map((msg, i) => (
                    <div key={msg.id || i} className="p-4 bg-slate-50 hover:bg-slate-100 transition border border-slate-100 rounded-xl space-y-2 text-left">
                      <div className="flex justify-between items-center flex-wrap gap-2 border-b border-slate-200 pb-1.5">
                        <span className="text-[10px] font-black uppercase text-orange-500 tracking-wider">
                          📢 {msg.sender || 'Directeur AfriShop'}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {msg.date}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {msg.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 7: EDIT DETAILED USER PROFILE & CUSTOM PICTURE AVATAR */}
          {activeTab === 'edit-profile' && currentUser && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <User className="w-4.5 h-4.5 text-orange-500" />
                  <span>{t('Informations Personnelles & Photo', 'Edit Personal Profile & Photo', 'تعديل الحساب والصورة')}</span>
                </h2>
                <span className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-500 font-bold uppercase tracking-wide">
                  {currentUser.role === 'admin' ? '🛡️ Super Administrateur' : '👥 Client Privé'}
                </span>
              </div>

              {profileError && (
                <div className="p-3 bg-red-50 border border-red-150 rounded-xl text-red-600 text-xs font-semibold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" />
                  <span>{profileError}</span>
                </div>
              )}

              {profileSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-700 text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-6">
                
                {/* Profile Picture Management Card section */}
                <div className="p-6 bg-slate-50 border border-slate-150/60 rounded-2xl">
                  <h3 className="text-xs font-extrabold uppercase text-slate-500 tracking-wider mb-4 block">
                    {t('Gestion de la Photo de Profil', 'Profile Picture Setup', 'التحكم بالصورة الشخصية')}
                  </h3>

                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative">
                      {profileAvatar ? (
                        <img 
                          src={profileAvatar} 
                          alt="Avatar Preview" 
                          className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-slate-200 flex items-center justify-center text-slate-500 font-extrabold text-2xl">
                          {profileFirst[0]?.toUpperCase() || ''}{profileLast[0]?.toUpperCase() || ''}
                        </div>
                      )}
                      
                      {profileAvatar && (
                        <button
                          type="button"
                          onClick={() => setProfileAvatar('')}
                          className="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white font-extrabold text-xs rounded-full w-5 h-5 flex items-center justify-center shadow active:scale-90 transition"
                          title={t('Supprimer la photo', 'Remove Photo', 'حذف الصورة')}
                        >
                          ×
                        </button>
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                        <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm">
                          <Camera className="w-4 h-4" />
                          <span>{t('Choisir ma photo de profil', 'Upload Profile Photo', 'تغيير الصورة')}</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleProfileAvatarChange}
                            className="hidden" 
                          />
                        </label>

                        {!profileAvatar && (
                          <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded">
                            ✨ {t('Initiales Vectorielles Actives', 'Deterministic Vector Initials Enabled', 'حروف كود متجاوبة')}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans">
                        {t(
                          'Importez un fichier JPG, PNG ou SVG. Si vous supprimez ou n’importez pas de photo, le système génère instantanément un avatar vectoriel unique en fonction de vos initiales et identifiants.',
                          'Upload a JPG, PNG or SVG. If empty, a beautiful custom initials vector avatar will be dynamic and uniquely generated instantly.',
                          'قم برفع ملف صورة مناسبة. وإذا قمت بحذفها، فسيتم تلقائياً إنشاء صورة رمزية دائرية جذابة بناءً على اسمك بالكامل.'
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Account Details Forms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-slate-700">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-400 font-bold">Prénom (First name)</label>
                    <input
                      type="text"
                      value={profileFirst}
                      onChange={(e) => setProfileFirst(e.target.value)}
                      className="w-full bg-slate-55 bg-slate-50 border border-slate-200 rounded-xl px-4.5 h-11 outline-none focus:border-orange-500 text-slate-800 font-bold"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-400 font-bold">Nom de Famille (Last name)</label>
                    <input
                      type="text"
                      value={profileLast}
                      onChange={(e) => setProfileLast(e.target.value)}
                      className="w-full bg-slate-55 bg-slate-50 border border-slate-200 rounded-xl px-4.5 h-11 outline-none focus:border-orange-500 text-slate-800 font-bold"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-400 font-bold">Adresse Email (Email account)</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full bg-slate-55 bg-slate-50 border border-slate-200 rounded-xl px-4.5 h-11 outline-none focus:border-orange-500 text-slate-800 font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-400 font-bold">N° Téléphone de contact (Phone/WhatsApp)</label>
                    <input
                      type="text"
                      placeholder="+21261234567"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full bg-slate-55 bg-slate-50 border border-slate-200 rounded-xl px-4.5 h-11 outline-none focus:border-orange-500 text-slate-800 font-mono"
                    />
                  </div>
                </div>

                {/* Save actions buttons */}
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold rounded-xl transition shadow active:scale-95 cursor-pointer text-xs uppercase tracking-wider"
                  >
                    {t('Enregistrer les modifications', 'Save Changes Now', 'حفظ التغييرات')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (currentUser) {
                        setProfileFirst(currentUser.firstName);
                        setProfileLast(currentUser.lastName);
                        setProfilePhone(currentUser.phone || '');
                        setProfileEmail(currentUser.email);
                        setProfileAvatar(currentUser.avatar || '');
                        setProfileError('');
                        setProfileSuccess('');
                      }
                    }}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold rounded-xl transition text-xs uppercase"
                  >
                    {t('Annuler', 'Cancel & Reset', 'إعادة ضبط')}
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* TAB 6: DYNAMIC VERIFIED PARCEL TRACKING STEPS TIMELINE (WITHOUT GUEST BLOCKERS) */}
          {activeTab === 'tracking' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight border-b border-slate-50 pb-2 flex items-center gap-2">
                <Truck className="w-4.5 h-4.5 text-orange-500" />
                <span>{t('Géo-Suivi de Colis Cross-Border', 'Cross-Border Real-time parcel tracking', 'تتبع خط شحناتك المباشر')}</span>
              </h2>

              {/* tracking Search form */}
              <form onSubmit={handlePerformTrack} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs font-semibold text-slate-700">
                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[10px] uppercase text-slate-400 font-bold">N° Facture / Code Suivi</label>
                  <input
                    type="text"
                    placeholder="AFR-XXXXXX"
                    value={trackNum}
                    onChange={(e) => setTrackNum(e.target.value.toUpperCase())}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-bold placeholder:font-medium text-slate-800 font-mono"
                    required
                  />
                </div>
                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[10px] uppercase text-slate-400 font-bold">E-mail de facturation</label>
                  <input
                    type="email"
                    placeholder="client@e-mail.com"
                    value={trackEmail}
                    onChange={(e) => setTrackEmail(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium text-slate-705"
                    required
                  />
                </div>
                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl text-xs uppercase transition cursor-pointer"
                  >
                    Suivre
                  </button>
                </div>
              </form>

              {trackError && (
                <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                  <ShieldAlert className="w-4 h-4 shrink-0" /> <span>{trackError}</span>
                </p>
              )}

              {/* TIMELINE VIEW WITH COLOR CODINGS */}
              {trackResult && (
                <div className="p-5 border border-slate-200 rounded-2xl bg-white space-y-6 text-slate-700 font-medium text-xs text-left animate-in slide-in-from-top-2">
                  
                  {/* Bill title */}
                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 flex-wrap gap-2">
                    <div className="space-y-1">
                      <span className="font-extrabold text-xs text-slate-900 block leading-none">N° {trackResult.orderNumber}</span>
                      <p className="text-[10px] text-slate-400 leading-none mt-1">Estim. livraison: {trackResult.shippingMethod.estimatedDays} {t('jours', 'days', 'أيام')}</p>
                    </div>

                    <div className="flex gap-2 text-[10px] font-extrabold font-mono border-l pl-3">
                      <span>DESTINATION:</span>
                      <span className="text-orange-500">{trackResult.shippingAddress.city}, {trackResult.shippingAddress.country}</span>
                    </div>
                  </div>

                  {/* Vertical Timelines with distinct step colorations */}
                  <div className="space-y-4 max-w-md mx-auto pt-3 relative pl-10 select-none">
                    
                    {/* Vertical background joining line */}
                    <div className="absolute left-[20px] top-4 bottom-4 w-0.5 bg-slate-200" />

                    {[
                      { s: 'pending', title: t('Commande reçue', 'Order Submitted', 'تم استلام الطلبية'), note: t('Commande enregistrée en transit groupé', 'Bulk land order verified', 'تم التدقيق والتسجيل في الحاويات') },
                      { s: 'confirmed', title: t('Confirmée & validée', 'Confirmed & Verified', 'تأكيد السلعة وتجهيزها'), note: t('Le vendeur valide la disponibilité du stock', 'Merchant verified stock allocations', 'تجهيز بضائعكم لتسليم الشاحنة') },
                      { s: 'processing', title: t('En cours de chargement', 'Packaging & Container Charging', 'تحميل البضائع بالحاوية'), note: t('Marchandise chargée dans le conteneur scellé', 'Merchandise safely packed in main sealed container', 'إحكام غلق الحاويات للشحن بالبر') },
                      { s: 'shipped', title: t('En transit routier', 'In Transit Routing', 'في خط سير الشحن البري'), note: t('Acheminement douanier Maroc → Frontière → Niger', 'Cross-Border custom checking in progress', 'تجاوز حدود الجمارك والتحرك للمستودع') },
                      { s: 'delivered', title: t('Livrée à destination', 'Package Delivered', 'تم تسليم السلعة بنجاح'), note: t('Remise en main propre contre signature certifiée', 'Package handoff complete', 'استلام العميل للشحنة وتوقيع الفاتورة') },
                    ].map((step, idx) => {
                      const historyMatch = trackResult.statusHistory.find(h => h.status === step.s);
                      
                      // Resolve step state coloration
                      const isCompleted = historyMatch !== undefined;
                      const isActiveStep = trackResult.orderStatus === step.s;

                      let dotBg = 'bg-slate-100 border-slate-200 text-slate-400';
                      if (isCompleted) {
                        dotBg = 'bg-green-500 border-green-500 text-white shadow shadow-green-500/15';
                      }
                      if (isActiveStep) {
                        dotBg = 'bg-orange-500 border-orange-500 text-white shadow scale-110 border-4 border-orange-200 animate-pulse';
                      }

                      return (
                        <div key={idx} className="relative flex flex-col gap-1 text-left pb-4 select-none">
                          
                          {/* Left bullet circle */}
                          <div className={`absolute -left-8.5 top-0 w-6 h-6 rounded-full border-2 flex items-center justify-center font-bold text-xs ${dotBg} z-10 transition-all`}>
                            {isCompleted && !isActiveStep ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                          </div>

                          <div className="space-y-0.5">
                            <h4 className={`font-bold text-xs ${isActiveStep ? 'text-orange-500 text-sm font-black' : isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                              {step.title}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-medium">{historyMatch?.note || step.note}</p>
                            {historyMatch && <span className="text-[9px] text-slate-400 block font-mono font-medium">{historyMatch.date}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Quick icons helper definition
import { X as XIcon } from 'lucide-react';
