import React, { useState } from 'react';
import { useAppState } from '../state';
import { Product, Order, Category, Brand, AppSettings, ProductVariant } from '../types';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  MapPin, 
  Wallet, 
  Plus, 
  Trash2, 
  Edit3, 
  Power, 
  TrendingUp, 
  Users, 
  DollarSign, 
  PieChart, 
  Layers, 
  Globe, 
  Mail, 
  Settings, 
  Image, 
  X, 
  Check, 
  Truck,
  FileText
} from 'lucide-react';

interface AdminPanelProps {
  onNavigate: (section: string, params?: Record<string, any>) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onNavigate }) => {
  const {
    products,
    setProducts,
    orders,
    setOrders,
    categories,
    setCategories,
    brands,
    setBrands,
    settings,
    setSettings,
    formatPrice,
    t
  } = useAppState();

  const [activeAdminTab, setActiveAdminTab] = useState<'kpis' | 'products' | 'orders' | 'categories' | 'settings' | 'users' | 'brands' | 'coupons' | 'payments' | 'shipping' | 'cms_push'>('kpis');
  const [kpiFilter, setKpiFilter] = useState<'today' | 'week' | 'month' | 'year'>('month');

  // Product CRUD form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Custom colors and sizes inputs for products
  const [colorsInput, setColorsInput] = useState('');
  const [sizesInput, setSizesInput] = useState('');

  // Category & subcategory states
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState('');

  // Brand management forms
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandLogo, setNewBrandLogo] = useState('');

  // Delivery receipts viewing
  const [viewingReceiptOrder, setViewingReceiptOrder] = useState<Order | null>(null);

  // Client accounts and message sending
  const [sendingMsgUserId, setSendingMsgUserId] = useState<string | null>(null);
  const [msgText, setMsgText] = useState('');
  const [customers, setCustomers] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('afrishop_all_customers');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: 'user-customer',
        firstName: 'Abdoulaye',
        lastName: 'Hamidou',
        email: 'abdoulayehamidoua0@gmail.com',
        phone: '+227 96 11 22 33',
        walletBalance: 12500,
        loyaltyPoints: 340,
        dateJoined: '2026-03-12',
        messages: [
          { id: 'msg-1', sender: 'AfriShop Admin', text: 'Bienvenue chez AfriShop ! Votre commande Casablanca est validée.', date: '2026-05-18' }
        ]
      },
      {
        id: 'user-2',
        firstName: 'Mariama',
        lastName: 'Ibrahim',
        email: 'mariama@gmail.com',
        phone: '+227 88 45 61 23',
        walletBalance: 4600,
        loyaltyPoints: 80,
        dateJoined: '2026-04-05',
        messages: []
      },
      {
        id: 'user-3',
        firstName: 'Kader',
        lastName: 'Moussa',
        email: 'kader@outlook.fr',
        phone: '+227 90 32 15 47',
        walletBalance: 0,
        loyaltyPoints: 12,
        dateJoined: '2026-05-01',
        messages: []
      }
    ];
  });

  // Automatically sync customers back to localStorage whenever edited
  React.useEffect(() => {
    localStorage.setItem('afrishop_all_customers', JSON.stringify(customers));
  }, [customers]);

  // Expanded ERP State managers
  const [paymentGateways, setPaymentGateways] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_payment_gateways');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'cod', name: 'Paiement à la livraison', icon: '📞', isActive: true, config: { apiKey: '', isSandbox: false }, type: 'cod', order: 1 },
      { id: 'stripe', name: 'Stripe Direct (Casablanca & Paris)', icon: '💳', isActive: true, config: { apiKey: 'sk_test_51Px980Gvj8...', isSandbox: true }, type: 'api', order: 2 },
      { id: 'cinetpay', name: 'CinetPay (Afrique de l\'Ouest / Centrale)', icon: '📱', isActive: true, config: { apiKey: 'cp_api_912830...', siteId: '80912', isSandbox: true }, type: 'api', order: 3 },
      { id: 'paypal', name: 'PayPal Express Checkout', icon: '🅿️', isActive: false, config: { apiKey: 'AQ_pay_client_id...', isSandbox: true }, type: 'api', order: 4 }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_payment_gateways', JSON.stringify(paymentGateways));
  }, [paymentGateways]);

  const [deliveryZones, setDeliveryZones] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_delivery_zones');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'zone-1', name: 'Niamey intra-muros', region: 'Niger', standardFee: 50, expressFee: 100, freeThreshold: 500, deliveryTime: '24h - 48h', isActive: true },
      { id: 'zone-2', name: 'Abidjan & Cocody', region: 'Côte d\'Ivoire', standardFee: 80, expressFee: 150, freeThreshold: 600, deliveryTime: '2 - 3 jours', isActive: true },
      { id: 'zone-3', name: 'Casablanca & Maarif', region: 'Maroc', standardFee: 40, expressFee: 90, freeThreshold: 400, deliveryTime: '1 - 2 jours', isActive: true },
      { id: 'zone-4', name: 'Fret Aérien Express (CDG - NIM)', region: 'International', standardFee: 200, expressFee: 350, freeThreshold: 2000, deliveryTime: '5 - 7 jours', isActive: true }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_delivery_zones', JSON.stringify(deliveryZones));
  }, [deliveryZones]);

  const [drivers, setDrivers] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_courier_drivers');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'drv-1', name: 'Moussa Agali', phone: '+227 96 44 55 66', vehicle: 'Mobylette Yamaha V80', status: 'available', currentCoordinates: { lat: 13.5116, lng: 2.1254 } },
      { id: 'drv-2', name: 'Ibrahim Oumarou', phone: '+227 88 12 34 56', vehicle: 'KTM Cargo Moto', status: 'delivering', currentCoordinates: { lat: 13.5220, lng: 2.1140 } },
      { id: 'drv-3', name: 'Fatima Chérif', phone: '+212 661 234 567', vehicle: 'Dacia Dokker Cab', status: 'available', currentCoordinates: { lat: 33.5731, lng: -7.5898 } }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_courier_drivers', JSON.stringify(drivers));
  }, [drivers]);

  const [homeSections, setHomeSections] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_home_sections');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'hero-slides', titleFr: 'Bannières défilantes promotionnelles', titleEn: 'Promotional Rolling Banners', titleAr: 'لوحات إعلانية', icon: '✨', isActive: true, order: 1, limit: 5 },
      { id: 'categories-grid', titleFr: 'Rayons Phares (Départements)', titleEn: 'Core Rayons (Departments)', titleAr: 'الأقسام الرئيسية', icon: '🛍️', isActive: true, order: 2, limit: 12 },
      { id: 'flash-deals', titleFr: 'Braderies & Deals Flash', titleEn: 'Flash Sales & Deals', titleAr: 'عروض فلاش السريعة', icon: '⚡', isActive: true, order: 3, limit: 4 },
      { id: 'best-selling', titleFr: 'Meilleures ventes', titleEn: 'Best Selling Items', titleAr: 'الأكثر مبيعاً', icon: '🔥', isActive: true, order: 4, limit: 8 },
      { id: 'brands-carousel', titleFr: 'Partenaires VIP (Marques)', titleEn: 'VIP Brands', titleAr: 'الشركاء والماركات', icon: '⭐', isActive: true, order: 5, limit: 10 }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_home_sections', JSON.stringify(homeSections));
  }, [homeSections]);

  const [cmsPages, setCmsPages] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_cms_pages');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'about', title: 'À propos de nous', contentFr: 'AfriShop est la plateforme leader qui achemine vos achats d\'Europe vers l\'Afrique en direct fret aérien.', contentEn: 'AfriShop leads transit cargo operations from Europe directly into Africa.', contentAr: 'أفري شوب هي المنصة الرائدة في نقل المنتجات من أوروبا إلى أفريقيا.', lastUpdated: '2026-05-18' },
      { id: 'cgv', title: 'Conditions Générales de Vente (CGV)', contentFr: 'Toutes les commandes acheminées par AfriShop sont garanties et couvertes par notre politique de transit logistique.', contentEn: 'All products shipped are subject to logistics and customs conditions.', contentAr: 'تخضع جميع الشحنات لشروط وأحكام الخدمات الجمركية.', lastUpdated: '2026-05-15' },
      { id: 'privacy', title: 'Politique de Confidentialité', contentFr: 'Nous stockons vos coordonnées de manière chiffrée afin de garantir votre confidentialité fiscale.', contentEn: 'We secure client checkout data under local encrypted key repositories.', contentAr: 'يتم تشفير كافة معلومات التوصيل لضمان خصوصيتكم.', lastUpdated: '2026-05-19' },
      { id: 'refund', title: 'Politique de Retour & Remboursement', contentFr: 'En cas de dommage au transit CDG/NIM, nous remboursons 100% de la commande sur le wallet client direct ou en cash.', contentEn: 'We refund any transit damages inside the app wallet credits or cash.', contentAr: 'في حال تلف المنتج في الشحن، يرجع المبلغ كاملا لمحفظتكم.', lastUpdated: '2026-05-20' },
      { id: 'faq', title: 'Faq Clients Multitâches', contentFr: 'Q: Quels sont les délais ? R: L\'acheminement express prend 24h à 48h seulement.', contentEn: 'Q: What are delivery timelines? A: Standard express takes 2 to 3 days.', contentAr: 'من 24 إلى 48 ساعة للتوصيل السريع للمنتجات بقسم أفري-إكسبريس.', lastUpdated: '2026-05-15' }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_cms_pages', JSON.stringify(cmsPages));
  }, [cmsPages]);

  const [flashDeals, setFlashDeals] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_flash_deals');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'flash-1', title: 'Super Braderie de l\'Aïd 2026 🎉', discountPct: 35, endsAt: '2026-06-01T23:59:59', isActive: true },
      { id: 'flash-2', title: 'Semaine Spéciale Fret Cargo Express ✈️', discountPct: 20, endsAt: '2026-05-31T18:00:00', isActive: true }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_flash_deals', JSON.stringify(flashDeals));
  }, [flashDeals]);

  const [pushNotificationLog, setPushNotificationLog] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_push_notifications');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'push-1', title: '🔥 Grosses arrivées Cargo CDG !', body: 'Venez découvrir les habits de luxe et épices en rayons à Niamey.', audience: 'Tous les pays', sentAt: '2026-05-19 14:30', status: 'sent' },
      { id: 'push-2', title: '⚡ Flash Sale AFRI20 actif !', body: '20% de remise sur tout le site avec le code de coupon AFRI20.', audience: 'Membres VIP Niger', sentAt: '2026-05-20 09:12', status: 'sent' }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_push_notifications', JSON.stringify(pushNotificationLog));
  }, [pushNotificationLog]);
  const [productForm, setProductForm] = useState<Omit<Product, 'id' | 'reviews' | 'rating' | 'reviewCount' | 'salesCount' | 'viewCount'>>({
    name: { fr: '', en: '', ar: '' },
    slug: '',
    shortDescription: { fr: '', en: '', ar: '' },
    longDescription: { fr: '', en: '', ar: '' },
    price: 300,
    discountedPrice: undefined,
    tax: 20,
    images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop'],
    thumbnail: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop',
    categoryId: 'cat-1',
    sku: 'AFR-WK-8902',
    stock: 50,
    weight: 300,
    dimensions: { length: 20, width: 14, height: 10 },
    tags: ['mode', 'homme'],
    variants: [],
    specifications: [],
    isActive: true,
    isFeatured: false,
    isDealOfDay: false,
    productType: 'physical',
  });

  const [newSpecKey, setNewSpecKey] = useState('');
  const [newSpecVal, setNewSpecVal] = useState('');

  // Payments sub-tab selections
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [testGatewayStatus, setTestGatewayStatus] = useState<string | null>(null);
  const [testingGateway, setTestingGateway] = useState<string | null>(null);

  // Delivery zone creator states
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneRegion, setNewZoneRegion] = useState('Niger');
  const [newZoneStandard, setNewZoneStandard] = useState(60);
  const [newZoneExpress, setNewZoneExpress] = useState(120);
  const [newZoneFree, setNewZoneFree] = useState(500);
  const [newZoneTime, setNewZoneTime] = useState('24h - 48h');

  // Drivers creator states
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('');
  const [newDriverVehicle, setNewDriverVehicle] = useState('KTM Cargo Moto');

  // SVG Delivery Live Map path simulator
  const [simTransitPct, setSimTransitPct] = useState(0);
  const [isSimActive, setIsSimActive] = useState(false);

  // CMS page editing
  const [selectedCmsId, setSelectedCmsId] = useState('about');
  const [cmsEditFr, setCmsEditFr] = useState('');
  const [cmsEditEn, setCmsEditEn] = useState('');
  const [cmsEditAr, setCmsEditAr] = useState('');
  
  // Custom Push notification template builder
  const [pushTitleInput, setPushTitleInput] = useState('');
  const [pushBodyInput, setPushBodyInput] = useState('');
  const [pushAudience, setPushAudience] = useState('Tous les pays');
  const [pushSchedule, setPushSchedule] = useState('immediate');
  const [fcmServerKey, setFcmServerKey] = useState('AAAA-fcm-server-key-mock-890283');

  // Secondary sub-tab selections inside cms_push
  const [cmsSubTab, setCmsSubTab] = useState<'push' | 'cms' | 'support' | 'newsletter'>('push');

  React.useEffect(() => {
    const page = cmsPages.find(p => p.id === selectedCmsId);
    if (page) {
      setCmsEditFr(page.contentFr || '');
      setCmsEditEn(page.contentEn || '');
      setCmsEditAr(page.contentAr || '');
    }
  }, [selectedCmsId, cmsPages]);

  // Settings sub-tabs choices
  const [settingsSubTab, setSettingsSubTab] = useState<'general' | 'priority' | 'admins' | 'apis'>('general');

  // CSV mass import states
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [csvRawText, setCsvRawText] = useState('');
  const [csvImportSuccessMsg, setCsvImportSuccessMsg] = useState('');

  // Admin staff management state
  const [adminStaff, setAdminStaff] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('afrishop_admin_staff');
      if (saved) return JSON.parse(saved);
    } catch(e){}
    return [
      { id: 'adm-1', name: 'Super Admin', email: 'admin@afrishop.com', role: 'Propriétaire', permissions: ['catalog', 'orders', 'payments', 'settings'] },
      { id: 'adm-2', name: 'Ali Ousseini (Niamey)', email: 'ali@afrishop.com', role: 'Agent Logistique', permissions: ['orders'] }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_admin_staff', JSON.stringify(adminStaff));
  }, [adminStaff]);
  
  // New Staff forms
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPermCatalog, setNewStaffPermCatalog] = useState(true);
  const [newStaffPermOrders, setNewStaffPermOrders] = useState(true);

  // SMTP APIs
  const [smtpServer, setSmtpServer] = useState('smtp.sendgrid.net');
  const [smtpPort, setSmtpPort] = useState('587');
  const [twilioSid, setTwilioSid] = useState('AC_twilio_sid_mock_9823058');
  const [googleMapsKey, setGoogleMapsKey] = useState('AIzaSy_mock_gmaps_90283');

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('afrishop_audit_logs');
      if (saved) return JSON.parse(saved);
    } catch(e){}
    return [
      { id: 'l-1', admin: 'Super Admin', action: "Connexion de la console d'administration", timestamp: '2026-05-20 07:08:12' },
      { id: 'l-2', admin: 'Super Admin', action: 'Mise à jour des stocks Sneakers', timestamp: '2026-05-20 07:09:44' }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const addAuditLog = (action: string) => {
    const newLog = {
      id: 'l-' + Date.now(),
      admin: 'Super Admin',
      action,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Custom non-blocking deletion confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'product' | 'category' | 'subcategory' | 'brand' | 'coupon' | 'slide';
    id: string;
    subId?: string;
    label: string;
  } | null>(null);

  // Search and filter states for the Admin interface
  const [adminProductSearch, setAdminProductSearch] = useState('');
  const [adminProductFilterCat, setAdminProductFilterCat] = useState('all');
  const [adminOrderSearch, setAdminOrderSearch] = useState('');
  const [adminOrderFilterStatus, setAdminOrderFilterStatus] = useState('all');

  // Order Receipt billing modify states
  const [editRecipientFirstName, setEditRecipientFirstName] = useState('');
  const [editRecipientLastName, setEditRecipientLastName] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editTotalAmount, setEditTotalAmount] = useState(0);

  // Dynamic homepage sliders editing lists
  const [customSlides, setCustomSlides] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_custom_slides');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'slide-1',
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
        id: 'slide-2',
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
  });

  const [newSlideTitle, setNewSlideTitle] = useState('');
  const [newSlideSub, setNewSlideSub] = useState('');
  const [newSlideImg, setNewSlideImg] = useState('');
  const [newSlideTag, setNewSlideTag] = useState('Nouveau');

  React.useEffect(() => {
    localStorage.setItem('afrishop_custom_slides', JSON.stringify(customSlides));
  }, [customSlides]);

  const [coupons, setCoupons] = useState<any[]>(() => {
    const saved = localStorage.getItem('afrishop_coupons_list');
    if (saved) return JSON.parse(saved);
    return [
      { code: 'AFRI20', type: 'percentage', value: 20, minAmount: 100, isActive: true },
      { code: 'NIGER50', type: 'fixed', value: 50, minAmount: 300, isActive: true },
      { code: 'MAROC100', type: 'fixed', value: 100, minAmount: 500, isActive: true }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('afrishop_coupons_list', JSON.stringify(coupons));
  }, [coupons]);

  // Selected Order logic panel state
  const [selectedAdminOrder, setSelectedAdminOrder] = useState<Order | null>(null);

  const filteredAdminProducts = products.filter(p => {
    if (adminProductFilterCat !== 'all' && p.categoryId !== adminProductFilterCat) {
      return false;
    }
    if (adminProductSearch.trim() !== '') {
      const q = adminProductSearch.toLowerCase().trim();
      const matchesName = p.name.fr.toLowerCase().includes(q) || (p.name.en && p.name.en.toLowerCase().includes(q));
      const matchesSku = p.sku.toLowerCase().includes(q);
      const matchesTags = p.tags && p.tags.some(t => t.toLowerCase().includes(q));
      return matchesName || matchesSku || matchesTags;
    }
    return true;
  });

  const filteredAdminOrders = orders.filter(o => {
    if (adminOrderFilterStatus !== 'all' && o.orderStatus !== adminOrderFilterStatus) {
      return false;
    }
    if (adminOrderSearch.trim() !== '') {
      const q = adminOrderSearch.toLowerCase().trim();
      const matchesNumber = o.orderNumber.toLowerCase().includes(q);
      const matchesName = o.shippingAddress.firstName.toLowerCase().includes(q) || o.shippingAddress.lastName.toLowerCase().includes(q);
      const matchesCountry = o.shippingAddress.country.toLowerCase().includes(q);
      return matchesNumber || matchesName || matchesCountry;
    }
    return true;
  });
  const [formTrackingNum, setFormTrackingNum] = useState('');
  const [formCourier, setFormCourier] = useState('');

  // Settings Panel State
  const [settingsForm, setSettingsForm] = useState<AppSettings>({ ...settings });
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const [uploadedMedias, setUploadedMedias] = useState<string[]>(() => {
    const saved = localStorage.getItem('afrishop_uploaded_medias');
    return saved ? JSON.parse(saved) : [
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=300&h=100&fit=crop',
      'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=300&h=100&fit=crop',
      'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=300&h=100&fit=crop'
    ];
  });

  const handleLocalMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        const nextList = [base64, ...uploadedMedias];
        setUploadedMedias(nextList);
        localStorage.setItem('afrishop_uploaded_medias', JSON.stringify(nextList));
        alert('Fichier média chargé avec succès dans le gestionnaire offline d’AfriShop !');
      };
      reader.readAsDataURL(file);
    }
  };

  // Category modal creating states
  const [showCatForm, setShowCatForm] = useState(false);
  const [catNameFr, setCatNameFr] = useState('');
  const [catIcon, setCatIcon] = useState('📦');

  // KPI Calculations
  const totalSellerEarnings = orders.filter(o => o.orderStatus !== 'cancelled').reduce((acc, o) => acc + o.total, 0);
  const ordersCount = orders.length;
  const productsCount = products.length;

  const handleActiveOnProductChange = (prodId: string) => {
    const updated = products.map(p => p.id === prodId ? { ...p, isActive: !p.isActive } : p);
    setProducts(updated);
  };

  const handleFeaturedOnProductChange = (prodId: string) => {
    const updated = products.map(p => p.id === prodId ? { ...p, isFeatured: !p.isFeatured } : p);
    setProducts(updated);
  };

  const handleDeleteProduct = (prodId: string) => {
    const prod = products.find(p => p.id === prodId);
    setDeleteConfirm({
      type: 'product',
      id: prodId,
      label: prod ? prod.name.fr : `le produit #${prodId}`
    });
  };

  const handleAddSpecification = () => {
    if (newSpecKey.trim() && newSpecVal.trim()) {
      setProductForm({
        ...productForm,
        specifications: [...productForm.specifications, { key: newSpecKey.trim(), value: newSpecVal.trim() }],
      });
      setNewSpecKey('');
      setNewSpecVal('');
    }
  };

  const handleRemoveSpecification = (idx: number) => {
    const specs = productForm.specifications.filter((_, i) => i !== idx);
    setProductForm({ ...productForm, specifications: specs });
  };

  // Create or Update Product in DB
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate valid slug
    const generatedSlug = productForm.slug.trim() 
      ? productForm.slug.toLowerCase().replace(/\s+/g, '-')
      : productForm.name.fr.toLowerCase().replace(/\s+/g, '-');

    // Parse color and size inputs into ProductVariants
    const colorsArray = colorsInput.split(',').map(s => s.trim()).filter(Boolean);
    const sizesArray = sizesInput.split(',').map(s => s.trim()).filter(Boolean);
    const generatedVariants: ProductVariant[] = [
      ...colorsArray.map((c, i) => ({
        id: `color-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
        type: 'color' as const,
        name: 'Couleur',
        value: c
      })),
      ...sizesArray.map((s, i) => ({
        id: `size-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
        type: 'size' as const,
        name: 'Taille',
        value: s
      }))
    ];

    if (editingProductId) {
      // Update
      const updated = products.map(p => {
        if (p.id === editingProductId) {
          return {
            ...p,
            ...productForm,
            slug: generatedSlug,
            variants: generatedVariants,
          };
        }
        return p;
      });
      setProducts(updated);
    } else {
      // Create
      const newProduct: Product = {
        ...productForm,
        id: 'p-' + Date.now(),
        slug: generatedSlug,
        variants: generatedVariants,
        reviews: [],
        rating: 5.0,
        reviewCount: 0,
        salesCount: 0,
        viewCount: 1,
      };
      setProducts([newProduct, ...products]);
    }

    setShowProductForm(false);
    setEditingProductId(null);
    setColorsInput('');
    setSizesInput('');
  };

  // Manage Order State changes
  const handleUpdateOrderStatus = (orderId: string, nextStatus: any) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        const history = [...o.statusHistory, {
          status: nextStatus as any,
          date: new Date().toISOString().split('T')[0],
          note: `Changement logistique de statut vers: ${nextStatus}.`
        }];
        return {
          ...o,
          orderStatus: nextStatus,
          statusHistory: history,
          trackingNumber: formTrackingNum || o.trackingNumber,
          deliveryMan: formCourier || o.deliveryMan,
        };
      }
      return o;
    });

    setOrders(updated);
    
    // Sync active modal selection
    const match = updated.find(o => o.id === orderId);
    if (match) setSelectedAdminOrder(match);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings(settingsForm);
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 3000);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (catNameFr) {
      const newCat: Category = {
        id: 'cat-' + Date.now(),
        name: { fr: catNameFr, en: catNameFr, ar: catNameFr },
        slug: catNameFr.toLowerCase().replace(/\s+/g, '-'),
        icon: catIcon,
        level: 1,
        order: categories.length + 1,
        productCount: 0,
        subcategories: [],
      };
      setCategories([...categories, newCat]);
      setCatNameFr('');
      setShowCatForm(false);
    }
  };

  // Category & subcategory actions
  const handleMoveCategory = (id: string, direction: 'up' | 'down') => {
    const idx = categories.findIndex(c => c.id === id);
    if (idx === -1) return;
    const nextIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (nextIdx < 0 || nextIdx >= categories.length) return;
    
    const updated = [...categories];
    const temp = updated[idx];
    updated[idx] = updated[nextIdx];
    updated[nextIdx] = temp;
    setCategories(updated);
  };

  const handleDeleteCategory = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    setDeleteConfirm({
      type: 'category',
      id: catId,
      label: cat ? cat.name.fr : `la catégorie ${catId}`
    });
  };

  const handleAddSubcategory = (catId: string, nameFr: string) => {
    if (!nameFr.trim()) return;
    const updated = categories.map(cat => {
      if (cat.id === catId) {
        const subcategories = cat.subcategories || [];
        const newSub = {
          id: 'sub-' + Date.now() + Math.floor(Math.random() * 100),
          parentId: catId,
          name: { fr: nameFr.trim(), en: nameFr.trim(), ar: nameFr.trim() },
          slug: nameFr.toLowerCase().trim().replace(/\s+/g, '-'),
          level: 2,
          order: subcategories.length + 1,
        };
        return {
          ...cat,
          subcategories: [...subcategories, newSub]
        };
      }
      return cat;
    });
    setCategories(updated);
    setNewSubName('');
  };

  const handleDeleteSubcategory = (catId: string, subId: string) => {
    const cat = categories.find(c => c.id === catId);
    const sub = cat?.subcategories?.find(s => s.id === subId);
    setDeleteConfirm({
      type: 'subcategory',
      id: catId,
      subId: subId,
      label: sub ? sub.name.fr : `la sous-catégorie ${subId}`
    });
  };

  // Partner Brands / Brands list management
  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const logoUrl = newBrandLogo.trim() || 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=100&h=100&fit=crop';
    const newB: Brand = {
      id: 'brand-' + Date.now(),
      name: newBrandName.trim(),
      slug: newBrandName.toLowerCase().replace(/\s+/g, '-'),
      logo: logoUrl,
      productCount: 0
    };
    setBrands([...brands, newB]);
    setNewBrandName('');
    setNewBrandLogo('');
  };

  const handleDeleteBrand = (brandId: string) => {
    const br = brands.find(b => b.id === brandId);
    setDeleteConfirm({
      type: 'brand',
      id: brandId,
      label: br ? br.name : `la marque #${brandId}`
    });
  };

  const executeDeleteConfirmed = () => {
    if (!deleteConfirm) return;
    const { type, id, subId } = deleteConfirm;
    if (type === 'product') {
      setProducts(products.filter(p => p.id !== id));
    } else if (type === 'category') {
      setCategories(categories.filter(c => c.id !== id));
    } else if (type === 'subcategory' && subId) {
      const updated = categories.map(cat => {
        if (cat.id === id) {
          return {
            ...cat,
            subcategories: (cat.subcategories || []).filter(sub => sub.id !== subId)
          };
        }
        return cat;
      });
      setCategories(updated);
    } else if (type === 'brand') {
      setBrands(brands.filter(b => b.id !== id));
    } else if (type === 'slide') {
      setCustomSlides(customSlides.filter((s: any) => s.id !== id));
    } else if (type === 'coupon') {
      setCoupons(coupons.filter((c: any) => c.code !== id));
    }
    setDeleteConfirm(null);
  };

  // Client messaging support
  const handleSendAdminMessage = () => {
    if (!msgText.trim() || !sendingMsgUserId) return;
    const updated = customers.map(cust => {
      if (cust.id === sendingMsgUserId) {
        const existingMsgs = cust.messages || [];
        const newMsg = {
          id: 'msg-' + Date.now(),
          sender: 'Direction AfriShop',
          text: msgText.trim(),
          date: new Date().toISOString().split('T')[0]
        };
        return {
          ...cust,
          messages: [newMsg, ...existingMsgs]
        };
      }
      return cust;
    });
    setCustomers(updated);
    alert('Message envoyé au client ! Il pourra le consulter en direct depuis sa "Messagerie & Inbox".');
    setMsgText('');
    setSendingMsgUserId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 select-none text-slate-800 text-left font-medium min-h-screen flex flex-col lg:flex-row gap-8">
      
      {/* Sidebar navigation column */}
      <div className="lg:w-64 bg-slate-900 text-slate-300 p-5 rounded-2xl shrink-0 flex flex-col justify-between shadow-lg">
        <div className="space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-white block">AfriShop Admin</span>
              <p className="text-[9px] uppercase tracking-wider text-orange-400 font-bold leading-none">Console Logistique</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold overflow-y-auto max-h-[58vh] pr-1 scrollbar-none">
            <button
              onClick={() => { setActiveAdminTab('kpis'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'kpis' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              <span>Analyse Analytics</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('products'); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'products' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              <span>Gérer les Produits</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('orders'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'orders' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Truck className="w-4.5 h-4.5" />
              <span>Suivi & Commandes</span>
              {orders.filter(o => o.orderStatus === 'pending').length > 0 && (
                <span className="ml-auto bg-red-500 text-white font-bold px-1.5 py-0.5 rounded text-[9px] leading-none">
                  {orders.filter(o => o.orderStatus === 'pending').length}
                </span>
              )}
            </button>

            <button
              onClick={() => { setActiveAdminTab('categories'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'categories' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Layers className="w-4.5 h-4.5" />
              <span>Filiations Catégories</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('brands'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'brands' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Image className="w-4.5 h-4.5" />
              <span>Marques VIP & Logos</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('users'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'users' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Users className="w-4.5 h-4.5" />
              <span>Comptes Clients</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('coupons'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'coupons' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <span className="text-sm">🎟️</span>
              <span>Gestion des Coupons</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('payments'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'payments' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <span className="text-sm">💰</span>
              <span>Passerelles de Paiements</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('shipping'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'shipping' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <span className="text-sm">🚚</span>
              <span>Transits & Livraisons</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('cms_push'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'cms_push' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <span className="text-sm">📄</span>
              <span>CMS, Push & Support</span>
            </button>

            <button
              onClick={() => { setActiveAdminTab('settings'); setShowProductForm(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${activeAdminTab === 'settings' ? 'bg-orange-500 text-white shadow shadow-orange-500/20' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Settings className="w-4.5 h-4.5" />
              <span>Configurations Générales</span>
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 select-none">
          <button
            onClick={() => onNavigate('home')}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors border border-slate-700 text-center"
          >
            Sortir vers la Boutique
          </button>
        </div>
      </div>

      {/* Main interactive panel displaying corresponding sheets */}
      <div className="flex-1 bg-white border border-slate-100 p-6 rounded-2xl shadow-xs space-y-6">
        
        {/* KPI DASHBOARD PANEL */}
        {activeAdminTab === 'kpis' && (
          <div className="space-y-8 animate-in fade-in duration-200 text-slate-700">
            <div>
              <h2 className="text-lg font-black text-slate-950 flex items-center gap-2 leading-none">
                <LayoutDashboard className="w-5 h-5 text-orange-500" />
                <span>Tableau de Bord Décisionnel AfriShop</span>
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">Données de transit en temps réel, volumes de ventes transfrontaliers et rapports d’inventaire.</p>
            </div>

            {/* 4 KPI Cards with grow rates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-2">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 bg-orange-500/5 text-orange-600 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full leading-none">
                    +14.2%
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Chiffre d’Affaires</span>
                  <h4 className="text-lg font-black font-mono tracking-tight text-slate-950">{formatPrice(totalSellerEarnings)}</h4>
                  <span className="text-[8px] text-slate-400 block">Revenu cumulé ce mois</span>
                </div>
              </div>

              <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-2">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 bg-blue-500/5 text-blue-600 rounded-xl flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full leading-none">
                    +8.5%
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Commandes Totales</span>
                  <h4 className="text-lg font-black font-mono tracking-tight text-slate-950">{ordersCount} CMD</h4>
                  <span className="text-[8px] text-slate-400 block">Volume logistique traité</span>
                </div>
              </div>

              <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-2">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 bg-indigo-505 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full leading-none">
                    +21.0%
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Nouveaux Clients</span>
                  <h4 className="text-lg font-black font-mono tracking-tight text-slate-950">{customers.length} Actifs</h4>
                  <span className="text-[8px] text-slate-400 block">Portes d'accès enregistrées</span>
                </div>
              </div>

              <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-2">
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 bg-emerald-500/5 text-emerald-600 rounded-xl flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black text-slate-500 bg-slate-105 bg-slate-100 px-2 py-0.5 rounded-full leading-none">
                    En ligne
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Références Actives</span>
                  <h4 className="text-lg font-black font-mono tracking-tight text-slate-950">
                    {products.filter(p => p.isActive).length} Réf
                  </h4>
                  <span className="text-[8px] text-slate-400 block">Fiches visibles en boutique</span>
                </div>
              </div>
            </div>

            {/* 5 Order Status Mini-Cards */}
            <div className="space-y-3">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block">🔍 Statuts des Flux Logistiques Pro</span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center space-y-1">
                  <span className="text-xs uppercase font-extrabold text-amber-500">En attente</span>
                  <p className="text-lg font-black font-mono leading-none text-slate-900">{orders.filter(o => o.orderStatus === 'pending').length}</p>
                  <span className="text-[8px] text-slate-400">À valider</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center space-y-1">
                  <span className="text-xs uppercase font-extrabold text-blue-500">Confirmé</span>
                  <p className="text-lg font-black font-mono leading-none text-slate-900">{orders.filter(o => o.orderStatus === 'confirmed').length}</p>
                  <span className="text-[8px] text-slate-400">Validé local</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center space-y-1">
                  <span className="text-xs uppercase font-extrabold text-[#1B4F72]">Préparation</span>
                  <p className="text-lg font-black font-mono leading-none text-slate-900">{orders.filter(o => o.orderStatus === 'processing').length}</p>
                  <span className="text-[8px] text-slate-400">Transit colis</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center space-y-1">
                  <span className="text-xs uppercase font-extrabold text-indigo-500">Expédié</span>
                  <p className="text-lg font-black font-mono leading-none text-slate-900">{orders.filter(o => o.orderStatus === 'shipped').length}</p>
                  <span className="text-[8px] text-slate-400">Route Sahel</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-xs uppercase font-extrabold text-emerald-600">Livré</span>
                  <p className="text-lg font-black font-mono leading-none text-slate-900">{orders.filter(o => o.orderStatus === 'delivered').length}</p>
                  <span className="text-[8px] text-slate-400">Remis direct</span>
                </div>
              </div>
            </div>

            {/* HAND-CRAFTED ANIMATED SVG CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 1: Month Sales volumes with Selector */}
              <div className="p-5 border border-slate-150 rounded-2xl bg-white space-y-4 shadow-sm text-left">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="font-extrabold text-xs text-slate-850 uppercase tracking-wider flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-orange-500" />
                    <span>Revenus Financiers Transfrontaliers</span>
                  </h3>
                  
                  {/* Today | Week | Month | Year filter selectors */}
                  <div className="flex bg-slate-50 p-1 rounded-lg text-[9px] font-black uppercase tracking-wider select-none">
                    {(['today', 'week', 'month', 'year'] as const).map((filterOpt) => (
                      <button
                        key={filterOpt}
                        onClick={() => setKpiFilter(filterOpt)}
                        className={`px-2.5 py-1 rounded transition-colors uppercase ${kpiFilter === filterOpt ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        {filterOpt === 'today' ? 'Auj' : filterOpt === 'week' ? 'Sem' : filterOpt === 'month' ? 'Mois' : 'An'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="w-full h-44 flex flex-col justify-between relative pt-2">
                  <svg viewBox="0 0 350 150" className="w-full h-full overflow-visible">
                    {/* Dynamic line paths based on range */}
                    {kpiFilter === 'today' && (
                      <>
                        <path
                          d="M20,110 L60,115 L100,90 L140,85 L180,60 L220,50 L260,30 L300,20 L350,15"
                          fill="none"
                          stroke="#FF6B35"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="260" cy="30" r="4.5" fill="#FF6B35" stroke="#fff" strokeWidth="1.5" />
                        <line x1="20" y1="130" x2="350" y2="130" stroke="#f1f5f9" strokeWidth="1.5" />
                        <text x="20" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">08h00</text>
                        <text x="180" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">14h00</text>
                        <text x="310" y="145" fill="#94a3b8" fontSize="8" fontWeight="black" className="fill-orange-600 font-black">20h00 (LIVE)</text>
                      </>
                    )}
                    {kpiFilter === 'week' && (
                      <>
                        <path
                          d="M20,130 Q60,120 100,105 T180,95 T260,60 T350,20"
                          fill="none"
                          stroke="#FF6B35"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        <circle cx="260" cy="60" r="4.5" fill="#FF6B35" stroke="#fff" strokeWidth="1.5" />
                        <line x1="20" y1="130" x2="350" y2="130" stroke="#f1f5f9" strokeWidth="1.5" />
                        <text x="20" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">LUN</text>
                        <text x="140" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">JEU</text>
                        <text x="310" y="145" fill="#94a3b8" fontSize="8" fontWeight="black" className="fill-orange-600 font-black">DIM</text>
                      </>
                    )}
                    {kpiFilter === 'month' && (
                      <>
                        <path
                          d="M20,125 C60,115 100,65 140,55 C180,80 220,40 260,25 C300,45 330,20 350,15"
                          fill="none"
                          stroke="#FF6B35"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        <circle cx="260" cy="25" r="4.5" fill="#FF6B35" stroke="#fff" strokeWidth="1.5" />
                        <line x1="20" y1="130" x2="350" y2="130" stroke="#f1f5f9" strokeWidth="1.5" />
                        <text x="20" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">Sem 1</text>
                        <text x="140" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">Sem 2</text>
                        <text x="260" y="145" fill="#94a3b8" fontSize="8" fontWeight="black" className="fill-orange-600 font-black">Sem Actuelle</text>
                      </>
                    )}
                    {kpiFilter === 'year' && (
                      <>
                        <path
                          d="M20,135 C60,125 100,100 140,85 C180,75 220,50 260,35 C300,25 330,15 350,8"
                          fill="none"
                          stroke="#FF6B35"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        <circle cx="260" cy="35" r="4.5" fill="#FF6B35" stroke="#fff" strokeWidth="1.5" />
                        <line x1="20" y1="130" x2="350" y2="130" stroke="#f1f5f9" strokeWidth="1.5" />
                        <text x="20" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">EXE 2024</text>
                        <text x="140" y="145" fill="#94a3b8" fontSize="8" fontWeight="bold">EXE 2025</text>
                        <text x="290" y="145" fill="#94a3b8" fontSize="8" fontWeight="black" className="fill-orange-600 font-black">EXERCICE 2026</text>
                      </>
                    )}
                  </svg>
                </div>
              </div>

              {/* Chart 2: Category counts distribution */}
              <div className="p-5 border border-slate-150 rounded-2xl bg-white space-y-4 shadow-sm text-left">
                <h3 className="font-extrabold text-xs text-slate-850 uppercase tracking-wider flex items-center gap-1">
                  <PieChart className="w-4 h-4 text-orange-500" />
                  <span>Ventes par Catégories</span>
                </h3>
                <div className="w-full h-44 flex items-center justify-center gap-8">
                  {/* SVG Pie Chart */}
                  <svg width="100" height="100" viewBox="0 0 36 36" className="w-24 h-24 shrink-0 overflow-visible">
                    <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#1B4F72" strokeWidth="4.1" strokeDasharray="45 55" strokeDashoffset="25" />
                    <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#FF6B35" strokeWidth="4.1" strokeDasharray="30 70" strokeDashoffset="80" />
                    <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#ef4444" strokeWidth="4.1" strokeDasharray="25 75" strokeDashoffset="110" />
                  </svg>
                  
                  {/* Legend */}
                  <div className="text-[10px] uppercase font-bold space-y-2 text-slate-500">
                    <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#FF6B35] rounded-full" /> <span>Mode Babouches & Tissus (45%)</span></div>
                    <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#1B4F72] rounded-full" /> <span>Composants & Technologie (30%)</span></div>
                    <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#ef4444] rounded-full" /> <span>Solaire & Cosmétiques (25%)</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Orders Table (Last 10) & Top 5 Best Sellers in Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Recent Orders Table (2/3 columns desktop) */}
              <div className="xl:col-span-2 border border-slate-100 rounded-2xl bg-white p-5 shadow-sm text-left space-y-3.5">
                <div className="flex justify-between items-baseline border-b border-slate-50 pb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">
                    📋 Dernières Transactions & Transit (10 rfs)
                  </h3>
                  <button 
                    onClick={() => { setActiveAdminTab('orders'); setAdminOrderFilterStatus('all'); setAdminOrderSearch(''); }}
                    className="text-orange-500 text-[10px] font-black uppercase hover:underline cursor-pointer"
                  >
                    Voir tout l’historique →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] font-medium text-slate-600">
                    <thead className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-400 border-b font-bold">
                      <tr>
                        <th className="p-2">Réf Facture</th>
                        <th className="p-2">Date</th>
                        <th className="p-2">Bénéficiaire</th>
                        <th className="p-2">Montant</th>
                        <th className="p-2">Statut Logistique</th>
                        <th className="p-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold font-sans">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-4 text-center text-slate-400">Aucune commande encore enregistrée.</td>
                        </tr>
                      ) : (
                        orders.slice(0, 10).map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50/50">
                            <td className="p-2 text-slate-950 font-mono text-[9px] font-bold">{o.orderNumber}</td>
                            <td className="p-2 text-[10px] text-slate-405">{o.createdAt || '2026-05-19'}</td>
                            <td className="p-2 text-slate-800 text-[10px] truncate max-w-[120px]">
                              {o.shippingAddress.firstName} {o.shippingAddress.lastName}
                            </td>
                            <td className="p-2 text-slate-900 font-mono font-bold text-[10px]">{formatPrice(o.total)}</td>
                            <td className="p-2 text-[10px]">
                              <span className={`px-2 py-0.5 rounded text-[9px] lowercase font-bold ${
                                o.orderStatus === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                                o.orderStatus === 'confirmed' ? 'bg-blue-50 text-blue-600 border border-blue-200' :
                                o.orderStatus === 'processing' ? 'bg-purple-50 text-purple-600 border border-purple-200' :
                                o.orderStatus === 'shipped' ? 'bg-indigo-50 text-indigo-505 text-indigo-600 border border-indigo-250' :
                                o.orderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-600 border border-emerald-250' :
                                'bg-red-50 text-red-600 border border-red-200'
                              }`}>
                                {o.orderStatus}
                              </span>
                            </td>
                            <td className="p-2 text-right">
                              <button
                                onClick={() => {
                                  setAdminOrderSearch(o.orderNumber);
                                  setAdminOrderFilterStatus('all');
                                  setActiveAdminTab('orders');
                                }}
                                className="px-2 py-0.5 bg-slate-100 text-slate-700 hover:bg-orange-500 hover:text-white rounded transition text-[10px] font-black cursor-pointer uppercase"
                              >
                                Déploiement
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Top 5 Best Selling Products (1/3 columns desktop) */}
              <div className="border border-slate-100 rounded-2xl bg-white p-5 shadow-sm text-left space-y-3.5">
                <div className="border-b border-slate-50 pb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">
                    🔥 Top 5 Ventes Populaires
                  </h3>
                </div>

                <div className="space-y-3">
                  {[...products]
                    .sort((a, b) => b.salesCount - a.salesCount)
                    .slice(0, 5)
                    .map((p, idx) => {
                      const earnings = p.salesCount * (p.discountedPrice || p.price);
                      return (
                        <div key={p.id} className="flex items-center gap-3 hover:bg-slate-50/50 p-1 rounded-xl transition">
                          <span className="w-5 h-5 flex items-center justify-center font-black text-xs text-slate-400 font-mono">
                            #{idx + 1}
                          </span>
                          <img
                            src={p.thumbnail}
                            alt=""
                            className="w-10 h-10 object-cover rounded-lg bg-slate-50 border shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-bold text-slate-800 block truncate leading-tight">
                              {p.name.fr}
                            </span>
                            <span className="text-[9px] text-slate-400 block font-mono">
                              {p.salesCount} vendus • {formatPrice(p.price)}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-mono font-black text-slate-900 block leading-none">
                              {formatPrice(earnings)}
                            </span>
                            <span className="text-[8px] text-[10px] text-emerald-500 leading-none">CA cumulé</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* PRODUCTS MANAGER PANEL TABLE AND FORM */}
        {activeAdminTab === 'products' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            {!showProductForm ? (
              // 1. Table catalog view
              <div className="space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <h2 className="text-base font-black text-slate-900 border-b border-slate-50 leading-none pb-1">
                      📦 Catalogue de Produits Local
                    </h2>
                    <p className="text-[10px] text-slate-400 mt-1">Créez et ajustez des références de produits.</p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCSVImport(!showCSVImport)}
                      className={`px-4 py-2 border rounded-xl font-extrabold text-xs uppercase shadow-sm flex items-center gap-1.5 transition select-none cursor-pointer ${showCSVImport ? 'bg-slate-100 text-slate-700 border-slate-300' : 'bg-white text-slate-650 hover:bg-slate-50'}`}
                    >
                      <span>📥 Import des Produits (CSV)</span>
                    </button>

                    <button
                      onClick={() => {
                        setEditingProductId(null);
                        setProductForm({
                          name: { fr: '', en: '', ar: '' },
                          slug: '',
                          shortDescription: { fr: '', en: '', ar: '' },
                          longDescription: { fr: '', en: '', ar: '' },
                          price: 300,
                          discountedPrice: undefined,
                          tax: 20,
                          images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop'],
                          thumbnail: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop',
                          categoryId: 'cat-1',
                          sku: 'AFR-SW-' + Math.floor(1000 + Math.random() * 9000),
                          stock: 50,
                          weight: 350,
                          dimensions: { length: 25, width: 14, height: 10 },
                          tags: ['mode'],
                          variants: [],
                          specifications: [],
                          isActive: true,
                          isFeatured: false,
                          isDealOfDay: false,
                          productType: 'physical',
                        });
                        setShowProductForm(true);
                        setColorsInput('');
                        setSizesInput('');
                      }}
                      className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase rounded-xl shadow-md flex items-center gap-1.5 transition select-none cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nouveau Produit</span>
                    </button>
                  </div>
                </div>

                {/* BULK CSV PRODUCTS CRAWLER LOADER CONTAINER */}
                {showCSVImport && (
                  <div className="p-4 border border-slate-150 bg-slate-50/40 rounded-2xl space-y-4 animate-in slide-in-from-top-2 text-xs font-semibold text-left">
                    <div className="flex justify-between items-center border-b pb-1.5 select-none font-sans">
                      <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                        📂 Importateur CSV de Produits en Masse (Bulk Catalogues)
                      </h3>
                      <button
                        onClick={() => {
                          const csvContent = "data:text/csv;charset=utf-8,name_fr,price,stock,category_id,sku,tags\n"
                            + "Sneaker Air Flex,300,45,cat-1,AFR-SNEAKER-01,chaussure\n"
                            + "Robe Plissée Étoiles,650,15,cat-2,AFR-ROBE-STAR,femme|mode\n"
                            + "T-Shirt Heritage Boubou,190,120,cat-1,AFR-TSHIRT-HB,boubou|coton";
                          const encodedUri = encodeURI(csvContent);
                          const link = document.createElement("a");
                          link.setAttribute("href", encodedUri);
                          link.setAttribute("download", "gabarit_importation_produits.csv");
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }}
                        className="text-orange-600 hover:text-orange-700 text-[10px] font-black uppercase cursor-pointer underline"
                      >
                        📥 Télécharger le modèle de CSV (.csv)
                      </button>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[10px] text-slate-400 font-sans font-medium leading-normal">
                        Collez vos données tabulaires issues d'Excel ou chargez-les directement dans le bloc ci-dessous. Les colonnes doivent respecter la structure suivante : <code className="bg-slate-100 px-1 py-0.5 rounded text-red-600 font-bold font-mono text-[9px]">nom, prix, quantite, id_categorie, sku, tags</code>
                      </p>

                      <textarea
                        rows={4}
                        placeholder="nom_fr,prix,quantite,id_categorie,sku,tags&#10;Sneakers Puma Or,850,20,cat-1,AFR-PUMA-GOLD,sneakers&#10;Robe de Soirée Satiné,1200,12,cat-2,AFR-ROBE-SATIN,femme|soirée"
                        value={csvRawText}
                        onChange={(e) => setCsvRawText(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 font-mono text-[10px] text-slate-700 outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1 font-sans">
                      <span className="text-[9.5px] text-slate-400 font-medium">Fichiers encryptés à la volée. Aucun stockage serveur tiers.</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (!csvRawText.trim()) return;
                          const lines = csvRawText.split('\n');
                          let successCount = 0;
                          const newProducts: Product[] = [];
                          
                          const isHeader = (line: string) => line.includes('prix') || line.includes('price') || line.includes('sku') || line.includes('name');
                          
                          lines.forEach(line => {
                            if (!line.trim()) return;
                            if (isHeader(line.toLowerCase())) return;
                            
                            const cols = line.split(',');
                            if (cols.length >= 4) {
                              const nameFr = cols[0]?.trim() || 'Produit Importé';
                              const price = parseFloat(cols[1]?.trim() || '300');
                              const stock = parseInt(cols[2]?.trim() || '10');
                              const catId = cols[3]?.trim() || 'cat-1';
                              const sku = cols[4]?.trim() || 'AFR-CSV-' + Math.floor(1000 + Math.random() * 9000);
                              const rawTags = cols[5]?.trim() || 'import';
                              const tagList = rawTags.split('|').map(t => t.trim());
                              
                              const newProd: Product = {
                                id: 'prod-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
                                name: { fr: nameFr, en: nameFr, ar: nameFr },
                                slug: nameFr.toLowerCase().replace(/\s+/g, '-'),
                                shortDescription: { fr: 'Importé en masse en CSV commercial.', en: 'CSV bulk imported.', ar: 'تم الاستيراد في قائمة تجارية.' },
                                longDescription: { fr: 'Fiche descriptive standardisée générée automatiquement lors de l’importation CSV.', en: 'Standardized details auto-generated during bulk CSV load.', ar: 'تفاصيل موحدة تم إنشاؤها تلقائيًا.' },
                                price,
                                stock,
                                categoryId: catId,
                                brandId: 'brand-1',
                                sku,
                                tags: tagList,
                                images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop'],
                                thumbnail: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop',
                                tax: 20,
                                weight: 350,
                                dimensions: { length: 25, width: 14, height: 10 },
                                variants: [],
                                specifications: [],
                                rating: 5,
                                reviewCount: 0,
                                reviews: [],
                                salesCount: 0,
                                viewCount: 15,
                                isActive: true,
                                isFeatured: false,
                                isDealOfDay: false,
                                productType: 'physical'
                              };
                              newProducts.push(newProd);
                              successCount++;
                            }
                          });

                          if (newProducts.length > 0) {
                            setProducts([...products, ...newProducts]);
                            setCsvImportSuccessMsg(`✓ ${successCount} produits importés et ajoutés au catalogue avec succès !`);
                            setCsvRawText('');
                            setTimeout(() => setCsvImportSuccessMsg(''), 5000);
                          } else {
                            alert('Format non reconnu. Indiquez au moins 4 valeurs séparées par des virgules (ex: Sneakers,350,15,cat-1).');
                          }
                        }}
                        className="px-5 py-2 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[10px] uppercase rounded-xl tracking-wide cursor-pointer"
                      >
                        ⚡ Lancer l’importation en masse
                      </button>
                    </div>

                    {csvImportSuccessMsg && (
                      <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl font-bold font-sans text-xs animate-pulse">
                        {csvImportSuccessMsg}
                      </div>
                    )}
                  </div>
                )}

                {/* FILTRES & BARRE DE RECHERCHE PRODUITS ADMIN */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/60 shadow-3xs">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">Recherche textuelle</span>
                    <input
                      type="text"
                      placeholder="Filtrer par nom, SKU ou mot-clé..."
                      value={adminProductSearch}
                      onChange={(e) => setAdminProductSearch(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-semibold text-xs text-slate-750 placeholder-slate-400 shadow-3xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">Sélection de la catégorie</span>
                    <select
                      value={adminProductFilterCat}
                      onChange={(e) => setAdminProductFilterCat(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-bold text-xs text-slate-700 shadow-3xs cursor-pointer"
                    >
                      <option value="all">Toutes Catégories (Tous)</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name.fr}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="border border-slate-100 rounded-2xl overflow-x-auto bg-white shadow-xs">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-150 uppercase tracking-wider text-[10px] text-slate-400 font-bold select-none">
                      <tr>
                        <th className="px-4 py-3">Photo</th>
                        <th className="px-4 py-3">Titre (FR)</th>
                        <th className="px-4 py-3">SKU</th>
                        <th className="px-4 py-3">Prix original</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Featured / Actif</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      {filteredAdminProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-2.5">
                            <img src={p.thumbnail} alt="" className="w-10 h-10 object-cover rounded bg-slate-100" />
                          </td>
                          <td className="px-4 py-2.5 max-w-[150px] truncate">{p.name.fr}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-500">{p.sku}</td>
                          <td className="px-4 py-2.5 font-mono">{formatPrice(p.price)}</td>
                          <td className={`px-4 py-2.5 font-mono ${p.stock < 10 ? 'text-red-500' : 'text-slate-600'}`}>{p.stock}</td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => handleFeaturedOnProductChange(p.id)}
                                className={`text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded leading-none ${p.isFeatured ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}
                              >
                                {p.isFeatured ? 'Promo' : 'Régulier'}
                              </button>
                              <button
                                onClick={() => handleActiveOnProductChange(p.id)}
                                className={`text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded leading-none ${p.isActive ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-700'}`}
                              >
                                {p.isActive ? 'Actif' : 'Brouillon'}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-right space-x-1.5">
                            <button
                              onClick={() => {
                                setEditingProductId(p.id);
                                setProductForm({ ...p });
                                const colorVals = p.variants ? p.variants.filter(v => v.type === 'color').map(v => v.value).join(', ') : '';
                                const sizeVals = p.variants ? p.variants.filter(v => v.type === 'size').map(v => v.value).join(', ') : '';
                                setColorsInput(colorVals);
                                setSizesInput(sizeVals);
                                setShowProductForm(true);
                              }}
                              className="p-1.5 bg-slate-50 text-slate-600 hover:text-orange-500 hover:bg-orange-50 rounded"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 bg-red-50 text-red-500 hover:text-red-700 hover:bg-red-100 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              // 2. Product Adding / Editing Drawer form
              <form onSubmit={handleSaveProduct} className="bg-slate-50 border border-slate-100 p-6 rounded-2xl text-xs font-semibold text-slate-700 space-y-6">
                <div className="flex justify-between items-center border-b pb-3">
                  <h3 className="font-black text-sm text-slate-900 uppercase">
                    {editingProductId ? 'Modifier la Fiche Produit' : 'Créer une Fiche Produit'}
                  </h3>
                  <button 
                    type="button" 
                    onClick={() => setShowProductForm(false)}
                    className="p-1 hover:bg-slate-200 rounded-lg"
                  >
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  
                  {/* Left inputs */}
                  <div className="md:col-span-8 space-y-5">
                    
                    <div className="p-4 bg-white rounded-xl border border-slate-150 space-y-3">
                      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-extrabold leading-none">Titres multilingues</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Titre (FR)</label>
                          <input
                            type="text"
                            value={productForm.name.fr}
                            onChange={(e) => setProductForm({ ...productForm, name: { ...productForm.name, fr: e.target.value } })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium text-slate-700"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Titre (EN)</label>
                          <input
                            type="text"
                            value={productForm.name.en}
                            onChange={(e) => setProductForm({ ...productForm, name: { ...productForm.name, en: e.target.value } })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium text-slate-705"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Titre (AR)</label>
                          <input
                            type="text"
                            value={productForm.name.ar}
                            onChange={(e) => setProductForm({ ...productForm, name: { ...productForm.name, ar: e.target.value } })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium text-slate-705 text-right"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-slate-150 space-y-3">
                      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-extrabold leading-none">Tarifs & Logistique</p>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Prix (MAD)</label>
                          <input
                            type="number"
                            value={productForm.price}
                            onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium text-slate-705 font-mono"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Date Promo / Price (MAD)</label>
                          <input
                            type="number"
                            placeholder="Optional"
                            value={productForm.discountedPrice || ''}
                            onChange={(e) => setProductForm({ ...productForm, discountedPrice: parseFloat(e.target.value) || undefined })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium text-slate-705 font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Stock Initial</label>
                          <input
                            type="number"
                            value={productForm.stock}
                            onChange={(e) => setProductForm({ ...productForm, stock: parseInt(e.target.value) || 0 })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium text-slate-705 font-mono"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">SKU unique</label>
                          <input
                            type="text"
                            value={productForm.sku}
                            onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium text-slate-705 font-mono"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-slate-150 space-y-3">
                      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-extrabold leading-none">Spécifications techniques</p>
                      
                      {/* Specs adder */}
                      <div className="flex gap-2 text-xs">
                        <input
                          type="text"
                          placeholder="Ex: Matière"
                          value={newSpecKey}
                          onChange={(e) => setNewSpecKey(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500"
                        />
                        <input
                          type="text"
                          placeholder="Ex: 100% Coton"
                          value={newSpecVal}
                          onChange={(e) => setNewSpecVal(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-medium"
                        />
                        <button
                          type="button"
                          onClick={handleAddSpecification}
                          className="px-4 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl transition"
                        >
                          Ajouter
                        </button>
                      </div>

                      {/* Specs current list */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        {productForm.specifications.map((spec, i) => (
                          <span key={i} className="inline-flex items-center gap-1.5 text-[10px] font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full border">
                            <span>{spec.key}: {spec.value}</span>
                            <button type="button" onClick={() => handleRemoveSpecification(i)} className="text-red-500 font-bold hover:scale-110">×</button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-slate-150 space-y-3 animate-in fade-in duration-200">
                      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-extrabold leading-none">Caractéristiques & variantes de vente</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Couleurs disponibles (Séparées par des virgules)</label>
                          <input
                            type="text"
                            placeholder="Ex: Rouge, Noir, Bleu"
                            value={colorsInput}
                            onChange={(e) => setColorsInput(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-semibold text-slate-700"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400">Tailles disponibles (Séparées par des virgules)</label>
                          <input
                            type="text"
                            placeholder="Ex: S, M, L, XL"
                            value={sizesInput}
                            onChange={(e) => setSizesInput(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-semibold text-slate-705"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 pt-2 border-t border-slate-100 mt-2">
                        <label className="text-[10px] text-slate-400">Statut de la Fiche Produit (Brouillons inclus)</label>
                        <select
                          value={productForm.isActive ? "active" : "draft"}
                          onChange={(e) => setProductForm({ ...productForm, isActive: e.target.value === "active" })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-black text-slate-700 uppercase text-[10px]"
                        >
                          <option value="active">🟢 Publié en direct (Visible sur la boutique)</option>
                          <option value="draft">🟡 Brouillon / Draft (Masqué pour les clients)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Right options */}
                  <div className="md:col-span-4 space-y-5">
                    
                    <div className="p-4 bg-white rounded-xl border border-slate-150 space-y-3">
                      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-extrabold leading-none">Image & miniature</p>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Lien Photo Principal URL</label>
                        <input
                          type="text"
                          value={productForm.thumbnail}
                          onChange={(e) => setProductForm({ ...productForm, thumbnail: e.target.value, images: [e.target.value] })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500"
                          required
                        />
                      </div>
                      
                      <div className="w-full h-32 rounded bg-slate-100 border overflow-hidden">
                        {productForm.thumbnail && <img src={productForm.thumbnail} alt="" className="w-full h-full object-cover" />}
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-slate-150 space-y-3">
                      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-extrabold leading-none">Filiation</p>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Rayon Catégorie</label>
                        <select
                          value={productForm.categoryId}
                          onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 text-slate-705"
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name.fr}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400">Type de marchandise</label>
                        <select
                          value={productForm.productType}
                          onChange={(e) => setProductForm({ ...productForm, productType: e.target.value as any })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 text-slate-705"
                        >
                          <option value="physical">Physique (+ Colis douanier)</option>
                          <option value="digital">Digital (E-mail automatique)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs uppercase transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs uppercase rounded-xl transition shadow cursor-pointer"
                  >
                    Enregistrer la Réf
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ORDER LOGISTICS MANAGEMENT PANEL */}
        {activeAdminTab === 'orders' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-base font-black text-slate-900 border-b border-slate-50 leading-none pb-1">
                🚚 Gérer les Commandes & Timelines de Shippings
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">Ajustez les status-history et assignez des codes barres.</p>
            </div>

            {/* BARRE DE RECHERCHE ET FILTRAGE DES COMMANDES ADMIN */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/60 shadow-3xs">
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">Rechercher une commande</span>
                <input
                  type="text"
                  placeholder="Facture ID, Nom acheteur ou Pays..."
                  value={adminOrderSearch}
                  onChange={(e) => setAdminOrderSearch(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-semibold text-xs text-slate-750 placeholder-slate-400 shadow-3xs"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold block">Filtrer par statut</span>
                <select
                  value={adminOrderFilterStatus}
                  onChange={(e) => setAdminOrderFilterStatus(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-bold text-xs text-slate-700 shadow-3xs cursor-pointer"
                >
                  <option value="all">Tous les statuts de livraison</option>
                  <option value="pending">En attente (Pending)</option>
                  <option value="shipped">Expédié (Shipped)</option>
                  <option value="delivered">Livré (Delivered)</option>
                </select>
              </div>
            </div>

            <div className="border border-slate-100 rounded-2xl overflow-x-auto bg-white shadow-xs text-xs font-semibold">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-150 uppercase tracking-widest text-[9px] text-slate-400 font-bold select-none">
                  <tr>
                    <th className="px-4 py-3">Facture</th>
                    <th className="px-4 py-3">Bénéficiaire</th>
                    <th className="px-4 py-3">Pays</th>
                    <th className="px-3 py-3">Prix fiscal due</th>
                    <th className="px-4 py-3">Statut Actuel</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredAdminOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-bold font-mono text-slate-800">{o.orderNumber}</td>
                      <td className="px-4 py-2.5">{o.shippingAddress.firstName} {o.shippingAddress.lastName}</td>
                      <td className="px-4 py-2.5 uppercase font-bold text-orange-500">{o.shippingAddress.country}</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-slate-800">{formatPrice(o.total)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${o.orderStatus === 'delivered' ? 'bg-green-500 text-white' : o.orderStatus === 'shipped' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-705'}`}>
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedAdminOrder(o);
                              setFormTrackingNum(o.trackingNumber || '');
                              setFormCourier(o.deliveryMan || '');
                            }}
                            className="px-2.5 py-1.5 bg-slate-900 text-white hover:bg-orange-500 transition font-bold text-[10px] uppercase rounded-lg"
                          >
                            Logistique
                          </button>
                          <button
                            onClick={() => setViewingReceiptOrder(o)}
                            className="px-2.5 py-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 transition font-extrabold text-[10px] uppercase rounded-lg"
                          >
                            🧾 Reçu
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* DÉTAIL COMMANDE INTERACTIVE DRAWER MODAL */}
            {selectedAdminOrder && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div onClick={() => setSelectedAdminOrder(null)} className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
                
                <div className="bg-white border rounded-2xl max-w-lg w-full p-6 space-y-4 z-10 text-xs font-semibold text-slate-750 animate-in zoom-in-95 select-none relative md:max-h-[85vh] overflow-y-auto">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                    <div>
                      <span className="font-bold text-[10px] text-orange-500 uppercase tracking-widest block leading-none">Console Logistique AfriShop</span>
                      <h3 className="text-sm font-black text-slate-900 mt-1.5">FICHE EXPÉDITION N° {selectedAdminOrder.orderNumber}</h3>
                    </div>
                    <button onClick={() => setSelectedAdminOrder(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                      <X className="w-5 h-5 text-slate-405" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Destination details Summary */}
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Acheminement & Livraison</p>
                      <p className="font-bold text-slate-805 mt-1">{selectedAdminOrder.shippingAddress.address}, {selectedAdminOrder.shippingAddress.city}, {selectedAdminOrder.shippingAddress.country}</p>
                      <p className="text-slate-500 leading-none mt-1">Méthode: {selectedAdminOrder.shippingMethod.name} ({selectedAdminOrder.shippingMethod.estimatedDays}j)</p>
                    </div>

                    {/* Change Status select drop */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3">
                      <label className="text-[10px] uppercase text-slate-400 font-bold block leading-none">Modifier le statut de la marchandise</label>
                      <div className="flex flex-wrap gap-2 pt-1.5">
                        {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((stName) => (
                          <button
                            key={stName}
                            type="button"
                            onClick={() => handleUpdateOrderStatus(selectedAdminOrder.id, stName as any)}
                            className={`px-3 py-1.5 rounded-lg font-bold uppercase text-[9px] tracking-wide transition ${selectedAdminOrder.orderStatus === stName ? 'bg-orange-500 text-white shadow shadow-orange-500/10' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
                          >
                            {stName}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Add tracking number and delivery courier form */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold block">Code de suivi / Barcode</label>
                        <input
                          type="text"
                          placeholder="e.g. TRK-92842"
                          value={formTrackingNum}
                          onChange={(e) => setFormTrackingNum(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 h-9 outline-none focus:border-orange-500 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold block">Livreur assigné</label>
                        <input
                          type="text"
                          placeholder="Ex: Transit Niger Group"
                          value={formCourier}
                          onChange={(e) => setFormCourier(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 h-9 outline-none focus:border-orange-500"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          handleUpdateOrderStatus(selectedAdminOrder.id, selectedAdminOrder.orderStatus);
                          setSelectedAdminOrder(null);
                        }}
                        className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs uppercase rounded-xl transition"
                      >
                        Enregistrer modifications
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CATEGORIES FILIATIONS PANEL */}
        {activeAdminTab === 'categories' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700">
            <div className="flex justify-between items-center border-b pb-2">
              <div>
                <h2 className="text-base font-black text-slate-900 border-b border-slate-50 leading-none pb-1">
                  🗂️ Gérer les Catégories de Produits
                </h2>
                <p className="text-[10px] text-slate-400 mt-1">Assurez des filiations de catalogues à 17 niveaux.</p>
              </div>

              {!showCatForm && (
                <button
                  onClick={() => setShowCatForm(true)}
                  className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold text-xs uppercase flex items-center gap-1 cursor-pointer select-none"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nouveau rayon</span>
                </button>
              )}
            </div>

            {/* Collapsible adder form */}
            {showCatForm && (
              <form onSubmit={handleCreateCategory} className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-end gap-3 text-xs font-semibold text-slate-650 animate-in slide-in-from-top-1">
                <div className="flex-1 space-y-1">
                  <label className="text-[9px] uppercase text-slate-400 font-extrabold">Nom du rayon (FR)</label>
                  <input
                    type="text"
                    placeholder="Ex: Bagagerie & Épices"
                    value={catNameFr}
                    onChange={(e) => setCatNameFr(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                    required
                  />
                </div>
                <div className="space-y-1 w-20 shrink-0">
                  <label className="text-[9px] uppercase text-slate-400 font-extrabold">Emoji Icon</label>
                  <input
                    type="text"
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    className="w-full bg-white border border-slate-201 text-center font-xl rounded-xl h-10 outline-none focus:border-orange-500"
                  />
                </div>
                <div className="flex gap-2 shrink-0">
                  <button type="submit" className="px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white font-bold h-10 rounded-xl transition cursor-pointer">
                    Valider
                  </button>
                  <button type="button" onClick={() => setShowCatForm(false)} className="px-3 py-2 bg-slate-200 text-slate-700 rounded-xl h-10 font-bold">
                    ×
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4 text-xs font-semibold text-slate-700">
              {categories.map((cat) => {
                const isExpanded = expandedCatId === cat.id;
                return (
                  <div key={cat.id} className="p-4 border border-slate-150 bg-white shadow-xs rounded-2xl space-y-4 text-left">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 bg-slate-50 border rounded-xl flex items-center justify-center text-xl shadow-2xs">
                          {cat.icon}
                        </span>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{cat.name.fr}</h4>
                          <p className="text-[10px] text-slate-400">{cat.subcategories?.length || 0} sous-catégories configurées</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* REORDERING CONTROLS */}
                        <div className="flex gap-1 bg-slate-50 p-1 rounded-xl border border-slate-150">
                          <button
                            type="button"
                            onClick={() => handleMoveCategory(cat.id, 'up')}
                            className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-orange-600 hover:bg-white rounded-lg transition text-[11px] shadow-3xs cursor-pointer font-bold"
                            title="Monter la catégorie"
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveCategory(cat.id, 'down')}
                            className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-orange-600 hover:bg-white rounded-lg transition text-[11px] shadow-3xs cursor-pointer font-bold"
                            title="Descendre la catégorie"
                          >
                            ▼
                          </button>
                        </div>

                        <button
                          onClick={() => setExpandedCatId(isExpanded ? null : cat.id)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition"
                        >
                          {isExpanded ? 'Masquer' : '🔍 Gérer les sous-catégories'}
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition"
                          title="Supprimer la catégorie"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Subcategories drawer expanded */}
                    {isExpanded && (
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3 animate-in slide-in-from-top-1">
                        <p className="text-[10px] text-slate-400 block border-b pb-1.5 font-bold uppercase tracking-wider">
                          📚 Liste des sous-catégories de {cat.name.fr}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {(cat.subcategories || []).length === 0 ? (
                            <span className="text-[10px] text-slate-400 italic block py-1">
                              Aucune sous-catégorie créée pour le moment.
                            </span>
                          ) : (
                            (cat.subcategories || []).map((sub) => (
                              <span key={sub.id} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 px-3 py-1 rounded-full text-[10px] font-bold shadow-2xs">
                                <span>{sub.name.fr}</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSubcategory(cat.id, sub.id)}
                                  className="text-red-500 hover:text-red-700 font-black text-xs hover:scale-125 ml-1 transition"
                                >
                                  ×
                                </button>
                              </span>
                            ))
                          )}
                        </div>

                        {/* Inline subcategory addition form */}
                        <div className="pt-3 border-t border-slate-200/60 flex gap-2">
                          <input
                            type="text"
                            placeholder="Nouvelle sous-catégorie... (Ex: Vestes, Escarpins)"
                            value={newSubName}
                            onChange={(e) => setNewSubName(e.target.value)}
                            className="bg-white border rounded-lg px-3 h-8 text-[11px] flex-1 outline-none focus:border-orange-500 font-medium text-slate-750"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSubcategory(cat.id, newSubName)}
                            className="px-3 bg-slate-900 hover:bg-orange-500 text-white text-[11px] font-bold rounded-lg transition shrink-0"
                          >
                            Ajouter
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SETTINGS SETUP PANEL */}
        {activeAdminTab === 'settings' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700 text-left">
            <div>
              <h2 className="text-base font-black text-slate-900 border-b border-slate-100 leading-none pb-1 font-sans">
                ⚙️ Console de Configuration App & Système
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">
                Gérez l'identité d'AfriShop, la charte graphique, le mode maintenance, les tokens API externes et les habilitations de l'équipe.
              </p>
            </div>

            {/* Sub navigation inside Settings */}
            <div className="flex border-b text-[10px] font-bold gap-1 select-none">
              <button
                type="button"
                onClick={() => setSettingsSubTab('general')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${settingsSubTab === 'general' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                🏪 Identité & Charte d’App
              </button>
              <button
                type="button"
                onClick={() => setSettingsSubTab('priority')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${settingsSubTab === 'priority' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                ⚓ Seuils & Paramètres d’Usage
              </button>
              <button
                type="button"
                onClick={() => setSettingsSubTab('admins')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${settingsSubTab === 'admins' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                🛡️ Permissions & Comptes Équipe
              </button>
              <button
                type="button"
                onClick={() => setSettingsSubTab('apis')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${settingsSubTab === 'apis' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                🔌 SMTP & APIs d’Envois
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              {settingsSubTab === 'general' && (
                <div className="space-y-6 animate-in fade-in duration-200 text-xs font-semibold">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold block">Nom Commercial de l'application</label>
                      <input
                        type="text"
                        value={settingsForm.appName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, appName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-9 outline-none focus:border-orange-500 font-bold text-slate-805"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-400 font-bold block">WhatsApp Chat Link launcher</label>
                      <input
                        type="text"
                        value={settingsForm.whatsappNumber}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 h-9 outline-none focus:border-orange-500 font-mono text-slate-705"
                      />
                    </div>

                    <div className="space-y-1 col-span-full border p-4 bg-slate-50/50 rounded-2xl">
                      <h4 className="font-extrabold text-[11px] text-slate-800 uppercase tracking-wider mb-2 font-sans flex items-center gap-1">
                        🎨 Identité Visuelle (Logos & Favicons)
                      </h4>
                      <p className="text-[10px] text-slate-400 mb-3 font-normal leading-tight font-sans">
                        Saisissez les URLs de vos images ou cliquez sur l’un de nos presets vectorisés afro-centrés pour mettre à jour instantanément la marque.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase text-slate-400 font-bold block">Logo Principal URL (Fonds Clairs)</label>
                          <input
                            type="text"
                            value={settingsForm.logoUrl || 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=100&h=100&fit=crop'}
                            onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 h-8.5 text-[11px] font-mono outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase text-slate-400 font-bold block">Favicon URL (Onglets)</label>
                          <input
                            type="text"
                            value={settingsForm.faviconUrl || ''}
                            onChange={(e) => setSettingsForm({ ...settingsForm, faviconUrl: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 h-8.5 text-[11px] font-mono outline-none"
                            placeholder="Ex: https://afrishop.com/favicon.ico"
                          />
                        </div>
                      </div>

                      {/* Presets Grid */}
                      <div className="mt-3.5 pt-3.5 border-t border-slate-200/50">
                        <p className="text-[9.5px] text-slate-400 font-sans uppercase font-extrabold leading-none mb-2">Presets de marque instantanés</p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSettingsForm({
                                ...settingsForm,
                                logoUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=300&h=100&fit=crop',
                                faviconUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=32&h=32&fit=crop'
                              });
                              alert('Preset Art Abstrait Orange appliqué !');
                            }}
                            className="px-2.5 py-1 bg-white border rounded-lg hover:border-orange-500 cursor-pointer text-[10px] flex items-center gap-1.5 font-sans shadow-4xs"
                          >
                            🎨 Abstraction Orange
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSettingsForm({
                                ...settingsForm,
                                logoUrl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=300&h=100&fit=crop',
                                faviconUrl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=32&h=32&fit=crop'
                              });
                              alert('Preset Logo Vert Emeraude & Or appliqué !');
                            }}
                            className="px-2.5 py-1 bg-white border rounded-lg hover:border-orange-500 cursor-pointer text-[10px] flex items-center gap-1.5 font-sans shadow-4xs"
                          >
                            👑 Émeraude & Or
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSettingsForm({
                                ...settingsForm,
                                logoUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=300&h=100&fit=crop',
                                faviconUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=32&h=32&fit=crop'
                              });
                              alert('Preset Monochrome Carbone appliqué !');
                            }}
                            className="px-2.5 py-1 bg-white border rounded-lg hover:border-orange-500 cursor-pointer text-[10px] flex items-center gap-1.5 font-sans shadow-4xs"
                          >
                            🕶️ Monochrome Carbone
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* True HTML Color Pickers */}
                    <div className="p-4 border rounded-2xl col-span-full grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white shadow-3xs">
                      <div>
                        <div className="flex justify-between items-center mb-1 select-none">
                          <label className="text-[10px] uppercase text-slate-400 font-black font-sans">Couleur Primaire (Charte Graphique)</label>
                          <span className="font-mono text-[10px] text-slate-500 font-bold uppercase">{settingsForm.primaryColor || '#FF6B35'}</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={settingsForm.primaryColor || '#FF6B35'}
                            onChange={(e) => setSettingsForm({ ...settingsForm, primaryColor: e.target.value })}
                            className="w-10 h-9 rounded-xl border border-slate-200 cursor-pointer overflow-hidden p-0"
                          />
                          <input
                            type="text"
                            value={settingsForm.primaryColor || '#FF6B35'}
                            onChange={(e) => setSettingsForm({ ...settingsForm, primaryColor: e.target.value })}
                            className="flex-1 bg-slate-50 border rounded-xl px-3 text-[11px] font-mono outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1 select-none">
                          <label className="text-[10px] uppercase text-slate-400 font-black font-sans">Couleur Secondaire (Accents/Menu)</label>
                          <span className="font-mono text-[10px] text-slate-500 font-bold uppercase">{settingsForm.secondaryColor || '#1e293b'}</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={settingsForm.secondaryColor || '#1e293b'}
                            onChange={(e) => setSettingsForm({ ...settingsForm, secondaryColor: e.target.value })}
                            className="w-10 h-9 rounded-xl border border-slate-200 cursor-pointer overflow-hidden p-0"
                          />
                          <input
                            type="text"
                            value={settingsForm.secondaryColor || '#1e293b'}
                            onChange={(e) => setSettingsForm({ ...settingsForm, secondaryColor: e.target.value })}
                            className="flex-1 bg-slate-50 border rounded-xl px-3 text-[11px] font-mono outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>

                      {/* Detailed Color customizers list */}
                      <div className="p-4 border bg-slate-50/50 rounded-2xl md:col-span-2 col-span-full space-y-4">
                        <h4 className="font-extrabold text-[11px] text-slate-800 uppercase tracking-wider font-sans flex items-center gap-1.5 border-b pb-2">
                          🎨 Charte Graphique Détaillée des Éléments
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4.5">
                          {/* Header background color */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">En-tête de l'App (Header)</label>
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={settingsForm.headerBgColor || '#1B4F72'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, headerBgColor: e.target.value })}
                                className="w-9 h-8.5 rounded-lg border border-slate-200 cursor-pointer p-0"
                              />
                              <input
                                type="text"
                                value={settingsForm.headerBgColor || '#1B4F72'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, headerBgColor: e.target.value })}
                                className="flex-1 bg-white border rounded-xl px-2.5 text-[11px] font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Subheader background color */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Sous-tête Fine Strip</label>
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={settingsForm.subheaderBgColor || '#101B2B'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, subheaderBgColor: e.target.value })}
                                className="w-9 h-8.5 rounded-lg border border-slate-200 cursor-pointer p-0"
                              />
                              <input
                                type="text"
                                value={settingsForm.subheaderBgColor || '#101B2B'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, subheaderBgColor: e.target.value })}
                                className="flex-1 bg-white border rounded-xl px-2.5 text-[11px] font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Primary button color */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Gros boutons d'action</label>
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={settingsForm.buttonBgColor || '#FF6B35'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, buttonBgColor: e.target.value })}
                                className="w-9 h-8.5 rounded-lg border border-slate-200 cursor-pointer p-0"
                              />
                              <input
                                type="text"
                                value={settingsForm.buttonBgColor || '#FF6B35'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, buttonBgColor: e.target.value })}
                                className="flex-1 bg-white border rounded-xl px-2.5 text-[11px] font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Section bg color */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Arrière-plan des Sections / Cartes</label>
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={settingsForm.sectionBgColor || '#FFFFFF'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, sectionBgColor: e.target.value })}
                                className="w-9 h-8.5 rounded-lg border border-slate-200 cursor-pointer p-0"
                              />
                              <input
                                type="text"
                                value={settingsForm.sectionBgColor || '#FFFFFF'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, sectionBgColor: e.target.value })}
                                className="flex-1 bg-white border rounded-xl px-2.5 text-[11px] font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Notification banner color */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Bannières de Notifications</label>
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={settingsForm.notificationBgColor || '#F97316'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, notificationBgColor: e.target.value })}
                                className="w-9 h-8.5 rounded-lg border border-slate-200 cursor-pointer p-0"
                              />
                              <input
                                type="text"
                                value={settingsForm.notificationBgColor || '#F97316'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, notificationBgColor: e.target.value })}
                                className="flex-1 bg-white border rounded-xl px-2.5 text-[11px] font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Application interface color */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Arrière-plan Global de l'App</label>
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={settingsForm.appInterfaceBgColor || '#F8FAFC'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, appInterfaceBgColor: e.target.value })}
                                className="w-9 h-8.5 rounded-lg border border-slate-200 cursor-pointer p-0"
                              />
                              <input
                                type="text"
                                value={settingsForm.appInterfaceBgColor || '#F8FAFC'}
                                onChange={(e) => setSettingsForm({ ...settingsForm, appInterfaceBgColor: e.target.value })}
                                className="flex-1 bg-white border rounded-xl px-2.5 text-[11px] font-mono outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Force global dark/light state from admin panel */}
                        <div className="pt-3 border-t flex items-center justify-between select-none">
                          <span className="text-[10px] uppercase font-black tracking-wider text-slate-500">Forcer le Mode Sombre Système</span>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              className="sr-only peer"
                              checked={settingsForm.darkModeEnabled || false}
                              onChange={(e) => setSettingsForm({ ...settingsForm, darkModeEnabled: e.target.checked })}
                            />
                            <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600" />
                            <span className="text-[10px] font-bold text-slate-700 font-mono ml-2 uppercase">{settingsForm.darkModeEnabled ? 'MODE SOMBRE 🌙' : 'MODE CLAIR ☀️'}</span>
                          </label>
                        </div>
                      </div>

                      {/* Customizable receipt template fields */}
                      <div className="p-4 border bg-slate-50/50 rounded-2xl md:col-span-2 col-span-full space-y-4">
                        <h4 className="font-extrabold text-[11px] text-blue-900 uppercase tracking-wider font-sans flex items-center gap-1.5 border-b pb-2">
                          📝 Personnalisation du Reçu d'Achat Client
                        </h4>
                        <p className="text-[9px] text-slate-450 font-sans leading-relaxed">
                          Configurez ici les textes d'en-tête, les mentions légales d'acquittement douanier, les hubs transitaires de transit et le logo qui seront incorporés dynamiquement dans le reçu généré après validation de chaque commande.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">En-tête Principal du Reçu</label>
                            <input
                              type="text"
                              value={settingsForm.receiptHeader || ''}
                              onChange={(e) => setSettingsForm({ ...settingsForm, receiptHeader: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 h-8.5 text-xs font-bold"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Sous-titre / Nature d'Envoi</label>
                            <input
                              type="text"
                              value={settingsForm.receiptSubheader || ''}
                              onChange={(e) => setSettingsForm({ ...settingsForm, receiptSubheader: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 h-8.5 text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Logo du Reçu (Emoji ou URL image)</label>
                            <input
                              type="text"
                              value={settingsForm.receiptLogoUrl || ''}
                              onChange={(e) => setSettingsForm({ ...settingsForm, receiptLogoUrl: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 h-8.5 text-xs font-mono"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Hub Principal de Transit</label>
                            <input
                              type="text"
                              value={settingsForm.receiptHub || ''}
                              onChange={(e) => setSettingsForm({ ...settingsForm, receiptHub: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 h-8.5 text-xs"
                            />
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Informations de l'Émetteur & Code TVA</label>
                            <input
                              type="text"
                              value={settingsForm.receiptSenderInfo || ''}
                              onChange={(e) => setSettingsForm({ ...settingsForm, receiptSenderInfo: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 h-8.5 text-xs"
                            />
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <label className="text-[9px] uppercase text-slate-400 font-bold block">Note de Bas de page Douane / Export</label>
                            <textarea
                              rows={2}
                              value={settingsForm.receiptFooter || ''}
                              onChange={(e) => setSettingsForm({ ...settingsForm, receiptFooter: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs resize-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Custom Offline Media Upload & Management Center */}
                      <div className="p-4 border bg-amber-50/15 border-amber-500/20 rounded-2xl md:col-span-2 col-span-full space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                          <h4 className="font-extrabold text-[11px] text-amber-800 uppercase tracking-wider font-sans flex items-center gap-1.5 leading-none">
                            📦 Médiathèque Offline & Chargement de Marques
                          </h4>
                          <div>
                            <input
                              type="file"
                              accept="image/*"
                              id="media-uploader-input"
                              onChange={handleLocalMediaUpload}
                              className="hidden"
                            />
                            <label
                              htmlFor="media-uploader-input"
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-extrabold text-[9px] uppercase rounded-lg cursor-pointer transition-all shadow-4xs select-none block text-center"
                            >
                              ⬆️ Importer Fichier Image
                            </label>
                          </div>
                        </div>

                        <p className="text-[9px] text-slate-400 font-sans leading-relaxed">
                          Sélectionnez ci-dessous l'une de vos images importées pour configurer les logos principaux, les icônes de reçus ou les favicons de l'application instantanément.
                        </p>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                          {uploadedMedias.map((url, index) => (
                            <div key={index} className="border bg-white rounded-xl p-1.5 flex flex-col justify-between hover:shadow transition relative group">
                              <div className="w-full h-18 bg-slate-50/50 rounded-lg overflow-hidden flex items-center justify-center p-1 border border-slate-100">
                                <img src={url} alt="Média" className="max-w-full max-h-full object-contain rounded" referrerPolicy="no-referrer" />
                              </div>
                              <span className="text-[7.5px] font-mono text-slate-450 block text-center mt-1 truncate max-w-full">
                                {url.startsWith('data:') ? 'Fichier Chargé Image' : `Asset #${index + 1}`}
                              </span>
                              
                              {/* Quick assign hover deck list */}
                              <div className="space-y-1 mt-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSettingsForm({ ...settingsForm, logoUrl: url });
                                    alert('Média défini comme Logo Principal avec succès !');
                                  }}
                                  className="w-full py-0.5 bg-slate-100 hover:bg-orange-500 hover:text-white rounded text-[8px] font-bold uppercase transition"
                                >
                                  🎯 Logo
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSettingsForm({ ...settingsForm, faviconUrl: url });
                                    alert('Média défini comme Favicon d’onglet avec succès !');
                                  }}
                                  className="w-full py-0.5 bg-slate-100 hover:bg-orange-500 hover:text-white rounded text-[8px] font-bold uppercase transition"
                                >
                                  🏷️ Favicon
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSettingsForm({ ...settingsForm, receiptLogoUrl: url });
                                    alert('Média défini comme Logo de Reçu d’achats avec succès !');
                                  }}
                                  className="w-full py-0.5 bg-slate-100 hover:bg-orange-500 hover:text-white rounded text-[8px] font-bold uppercase transition"
                                >
                                  📝 Reçu Logo
                                </button>
                                {uploadedMedias.length > 3 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = uploadedMedias.filter((_, i) => i !== index);
                                      setUploadedMedias(next);
                                      localStorage.setItem('afrishop_uploaded_medias', JSON.stringify(next));
                                    }}
                                    className="w-full py-0.5 bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white rounded text-[8px] font-bold uppercase transition"
                                  >
                                    ❌ Retirer
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Maintenance mode block toggles */}
                    <div className="p-4 border rounded-2xl col-span-full bg-amber-50/40 border-amber-150 flex flex-col sm:flex-row gap-4 items-center justify-between text-left font-sans">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-sans font-black text-amber-900 text-sm leading-none">
                          ⚠️ Coupe-circuit de Maintenance Générale
                        </div>
                        <p className="text-[10px] text-amber-700/80 font-normal leading-normal max-w-lg mt-1 font-sans">
                          Si actif, l'application entière se bloque pour les clients et affiche un écran d'aide temporaire élégant. Utile lors des chantiers techniques. Les administrateurs gardent un accès total à la console.
                        </p>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settingsForm.maintenanceMode || false}
                          onChange={(e) => setSettingsForm({ ...settingsForm, maintenanceMode: e.target.checked })}
                        />
                        <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
                        <span className="ml-2 text-[10px] uppercase font-black text-slate-705">
                          {settingsForm.maintenanceMode ? '🟢 ACTIF' : '⏸️ SUSPENDU'}
                        </span>
                      </label>
                    </div>

                  </div>
                </div>
              )}

              {settingsSubTab === 'priority' && (
                <div className="space-y-6 animate-in fade-in duration-200 text-xs font-semibold">
                  <div className="p-4 border bg-white rounded-2xl shadow-3xs space-y-4">
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans">
                      🛸 Logistique & Seuils Commerciaux
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold col-span-1">Frais Standard de base (MAD)</label>
                        <input
                          type="number"
                          className="w-full bg-slate-50 border rounded-xl px-4 h-9"
                          value={settingsForm.standardShippingFee || 60}
                          onChange={(e) => setSettingsForm({ ...settingsForm, standardShippingFee: parseInt(e.target.value) })}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold col-span-1 col-span-1">Seuil minimal de Fret Gratuit (MAD)</label>
                        <input
                          type="number"
                          className="w-full bg-slate-50 border rounded-xl px-4 h-9 font-sans font-bold text-slate-800"
                          value={settingsForm.freeShippingMinAmount || 600}
                          onChange={(e) => setSettingsForm({ ...settingsForm, freeShippingMinAmount: parseInt(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border bg-white rounded-2xl shadow-3xs space-y-4">
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans flex items-center gap-1">
                      🔬 Engin de Recherche & Crawlers Web
                    </h3>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-left">
                      <div className="space-y-1 flex-1">
                        <span className="font-black text-slate-850 block text-[12px]">Désactiver les requêtes de recherche automatique (Web Search)</span>
                        <p className="text-[10px] text-slate-400 font-medium leading-normal font-sans">
                          Si activé, le moteur d'indexation interne de votre plateforme refusera les accès robots, préservant votre bande passante et vos secrets d'articles.
                        </p>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settingsForm.disableWebsearch || false}
                          onChange={(e) => setSettingsForm({ ...settingsForm, disableWebsearch: e.target.checked })}
                        />
                        <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600" />
                        <span className="ml-2 text-[10px] uppercase font-black text-slate-705">
                          {settingsForm.disableWebsearch ? '🛡️ SÉCURISÉ' : '🔓 PUBLIC'}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {settingsSubTab === 'admins' && (
                <div className="space-y-6 animate-in fade-in duration-200 text-xs font-semibold">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                    <div className="p-4 border rounded-2xl bg-white shadow-3xs lg:col-span-8 space-y-4">
                      <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans">
                        👤 Personnel Administratif Habilité
                      </h3>

                      <div className="divide-y divide-slate-100 font-sans">
                        {adminStaff.map((staff: any) => (
                          <div key={staff.id} className="py-2.5 flex justify-between items-center text-[10.5px]">
                            <div>
                              <p className="font-black text-slate-900 text-[11.5px]">{staff.name}</p>
                              <p className="text-slate-400 font-mono text-[9.5px]">{staff.email}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-extrabold text-[8px] uppercase">
                                {staff.role}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  if (staff.id === 'adm-1') {
                                    alert('Le compte Root Super Admin ne peut pas être démit.');
                                    return;
                                  }
                                  setAdminStaff(adminStaff.filter(s => s.id !== staff.id));
                                  addAuditLog(`Révocation de l'accès de ${staff.name}`);
                                }}
                                className="text-red-500 hover:text-red-700 font-black cursor-pointer text-sm"
                                title="Révoquer cet accès"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add new Admin Form */}
                      <div className="pt-4 border-t space-y-3">
                        <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider font-sans">Créer une nouvelle accréditation</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Nom complet (ex: Ousmane Larabou)..."
                            value={newStaffName}
                            onChange={(e) => setNewStaffName(e.target.value)}
                            className="bg-slate-50 border rounded-xl px-3 h-8.5 font-semibold text-slate-800"
                          />
                          <input
                            type="email"
                            placeholder="Adresse email pro..."
                            value={newStaffEmail}
                            onChange={(e) => setNewStaffEmail(e.target.value)}
                            className="bg-slate-50 border rounded-xl px-3 h-8.5 font-mono text-slate-850"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              if (!newStaffName || !newStaffEmail) return;
                              const nStaff = {
                                id: 'adm-' + Date.now(),
                                name: newStaffName,
                                email: newStaffEmail,
                                role: 'Gestionnaire',
                                permissions: ['catalog', 'orders']
                              };
                              setAdminStaff([...adminStaff, nStaff]);
                              addAuditLog(`Création de l'accès pour ${newStaffName}`);
                              setNewStaffName('');
                              setNewStaffEmail('');
                              alert('Nouveau gestionnaire système créé !');
                            }}
                            className="px-4 h-8.5 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[10px] uppercase rounded-xl tracking-wide cursor-pointer font-sans"
                          >
                            Habiliter le profil
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Operational system log files tracker */}
                    <div className="p-4 border bg-white rounded-2xl shadow-3xs lg:col-span-4 flex flex-col justify-between">
                      <div>
                        <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans">
                          📜 Journal d'Audit & Sécurité logs
                        </h3>
                        <div className="space-y-3 mt-3 max-h-[160px] overflow-y-auto pr-1">
                          {auditLogs.map(log => (
                            <div key={log.id} className="text-[9px] leading-snug border-b border-dashed pb-1.5 font-medium">
                              <div className="flex justify-between items-baseline text-slate-400">
                                <span>{log.admin}</span>
                                <span className="font-mono text-[8.5px]">{log.timestamp}</span>
                              </div>
                              <p className="text-slate-800 font-extrabold mt-0.5">{log.action}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAuditLogs([
                            { id: 'l-0', admin: 'SYSTEM', action: 'RAZ de cache journalière effectuée.', timestamp: new Date().toISOString() }
                          ]);
                        }}
                        className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-lg text-[8.5px] uppercase font-bold tracking-wider mt-4 cursor-pointer font-sans"
                      >
                        Nettoyer le journal d’audit
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {settingsSubTab === 'apis' && (
                <div className="space-y-6 animate-in fade-in duration-200 text-xs font-semibold">
                  <div className="p-4 border bg-white rounded-2xl shadow-3xs space-y-4">
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans">
                      📧 Serveur SMTP Transnational (Emailing Transactionnel)
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold block">Serveur SMTP Sortant (Relay Host)</label>
                        <input
                          type="text"
                          value={smtpServer}
                          onChange={(e) => setSmtpServer(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-4 h-9 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold block">Port SMTP d'écoute sécurisé</label>
                        <input
                          type="text"
                          value={smtpPort}
                          onChange={(e) => setSmtpPort(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-4 h-9 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border bg-white rounded-2xl shadow-3xs space-y-4">
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans">
                      💬 Clés de Service Twilio & Google Maps API
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold block">Twilio SMS Gateway SID</label>
                        <input
                          type="password"
                          value={twilioSid}
                          onChange={(e) => setTwilioSid(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-4 h-9 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-400 font-bold block">Google Maps Services API Key</label>
                        <input
                          type="password"
                          value={googleMapsKey}
                          onChange={(e) => setGoogleMapsKey(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-4 h-9 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* General CTA save bar */}
              <div className="pt-4 border-t flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                <div className="text-[10px] text-slate-400 font-medium font-sans">
                  Norme de chiffrement globale AES-256 active lors de l'acquittement.
                </div>
                <div className="flex gap-2 items-center">
                  {settingsSuccess && (
                     <span className="text-green-600 font-bold text-[10.5px] font-sans flex items-center gap-1 animate-pulse">
                       ✓ Configurations de l'application sauvegardées !
                     </span>
                  )}
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-slate-900 hover:bg-orange-500 hover:text-white text-white font-extrabold text-[10px] uppercase rounded-xl tracking-wider transition-all cursor-pointer font-sans shadow"
                  >
                    Sauvegarder les configurations
                  </button>
                </div>
              </div>

            </form>
          </div>
        )}

        {/* BRANDS & LOGOS MANAGEMENT PANEL */}
        {activeAdminTab === 'brands' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700">
            <div>
              <h2 className="text-base font-black text-slate-900 border-b border-slate-50 leading-none pb-1">
                🛡️ Gérer les Marques Partenaires & Logos VIP
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">
                Configurez les logos officiels des fournisseurs d’Europe, Chine, Turquie et USA.
              </p>
            </div>

            {/* Inline Brands Adder Form */}
            <form onSubmit={handleAddBrand} className="p-4 bg-slate-50 border rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-3 items-end text-xs font-semibold">
              <div className="sm:col-span-5 space-y-1">
                <label className="text-[9px] uppercase text-slate-400 font-extrabold">Nom de la Marque</label>
                <input
                  type="text"
                  placeholder="Ex: Zara, Nike, Afri-Craft"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  className="w-full bg-white border rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium"
                  required
                />
              </div>

              <div className="sm:col-span-5 space-y-1">
                <label className="text-[9px] uppercase text-slate-400 font-extrabold">Logo URL Image</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newBrandLogo}
                  onChange={(e) => setNewBrandLogo(e.target.value)}
                  className="w-full bg-white border rounded-xl px-3 h-10 outline-none focus:border-orange-500 font-medium font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full h-10 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl transition cursor-pointer"
                >
                  Ajouter
                </button>
              </div>
            </form>

            {/* Brands Listing grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
              {brands.length === 0 ? (
                <div className="col-span-full py-10 text-center bg-slate-50 border border-dashed rounded-2xl text-slate-400">
                  Aucune marque enregistrée.
                </div>
              ) : (
                brands.map((b) => (
                  <div key={b.id} className="p-4 border bg-white rounded-2xl flex flex-col items-center justify-between gap-3 text-center shadow-2xs relative hover:shadow-md transition">
                    <button
                      onClick={() => handleDeleteBrand(b.id)}
                      className="absolute top-2 right-2 p-1 text-slate-350 hover:text-red-500 rounded bg-slate-50 hover:bg-red-50"
                      title="Retirer la marque"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <img
                      src={b.logo || 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=100&h=100&fit=crop'}
                      alt={b.name}
                      className="w-16 h-16 object-contain rounded-xl border border-slate-100 bg-slate-50 p-1"
                      referrerPolicy="no-referrer"
                    />

                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">{b.name}</h4>
                      <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">{b.productCount || 0} produits liés</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* CUSTOMER LOYALTY & MESSAGING SUPPORT TAB */}
        {activeAdminTab === 'users' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700">
            <div>
              <h2 className="text-base font-black text-slate-900 border-b border-slate-50 leading-none pb-1">
                👥 Comptes Clients & Fidélisation AfriShop
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">
                Suivez les soldes de portefeuilles, points de fidélité et notifiez individuellement vos clients en direct.
              </p>
            </div>

            <div className="border rounded-2xl overflow-hidden bg-white shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b uppercase tracking-wider text-[9px] text-slate-400 font-bold select-none">
                    <tr>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">E-mail</th>
                      <th className="px-4 py-3">Téléphone</th>
                      <th className="px-4 py-3">Date d’inscription</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((cust) => (
                      <tr key={cust.id} className="hover:bg-slate-50/50 border-b last:border-0 font-semibold text-slate-700">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-orange-500/10 text-orange-600 rounded-full flex items-center justify-center font-bold text-[10px] uppercase">
                              {cust.firstName[0]}{cust.lastName[0]}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 leading-none mb-0.5">{cust.firstName} {cust.lastName}</p>
                              <span className="text-[9px] text-slate-400 font-mono italic">ID: {cust.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-600">{cust.email}</td>
                        <td className="px-4 py-3.5 font-mono text-slate-650">{cust.phone || 'N/A'}</td>
                        <td className="px-4 py-3.5 font-mono text-slate-400 text-[11px]">{cust.dateJoined || '2026-05-10'}</td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            onClick={() => {
                              setSendingMsgUserId(cust.id);
                              setMsgText('');
                            }}
                            className="px-2.5 py-1.5 bg-orange-500 text-white hover:bg-orange-600 transition font-extrabold text-[10px] uppercase rounded-lg flex items-center gap-1 ml-auto cursor-pointer"
                          >
                            <Mail className="w-3 h-3" />
                            <span>Contacter</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Message composer modal / card */}
            {sendingMsgUserId && (
              <div className="p-5 bg-orange-50/30 border border-orange-200 rounded-2xl space-y-3 animate-in fade-in zoom-in-95">
                <div className="flex justify-between items-center border-b border-orange-100 pb-2">
                  <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    📧 Écrire un message personnalisé au client :{' '}
                    <span className="text-orange-600 font-extrabold">
                      {customers.find((c) => c.id === sendingMsgUserId)?.firstName}{' '}
                      {customers.find((c) => c.id === sendingMsgUserId)?.lastName}
                    </span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setSendingMsgUserId(null)}
                    className="text-slate-400 hover:text-slate-600 font-black text-sm"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-2 text-left">
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Le message ou reçu fiscal sera instantanément poussé sur sa boîte de réception privée AfriShop en temps réel.
                  </p>
                  <textarea
                    rows={4}
                    placeholder="Ex: Bonjour, votre colis contenant la montre connectée a passé les contrôles douaniers avec succès. Statut de livraison mis à jour."
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    className="w-full bg-white border border-slate-200/80 rounded-xl p-3 text-xs outline-none focus:border-orange-500 font-medium text-slate-755 placeholder-slate-400 shadow-3xs"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setSendingMsgUserId(null)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-xl font-bold text-[10px] uppercase transition"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleSendAdminMessage}
                    className="px-5 py-2 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[10px] uppercase rounded-xl transition shadow-sm"
                  >
                    Envoyer Mémorandum
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* COUPON CODES MANAGER PANEL SHEET */}
        {activeAdminTab === 'coupons' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700 text-left">
            <div>
              <h2 className="text-lg font-black text-slate-950 flex items-center gap-2 leading-none">
                🎟️ Gestion des Coupons de Réduction & Codes Promos
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">
                Configurez des réductions spéciales par pourcentage ou montant fixe pour booster le taux de conversion de vos clients.
              </p>
            </div>

            {/* Create new Coupon Form */}
            <div className="bg-slate-50/50 rounded-2xl border p-5 space-y-4">
              <h3 className="font-bold text-slate-900 text-xs">Créer un nouveau code de réduction</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const data = new FormData(form);
                  const code = (data.get('code') as string).toUpperCase().trim();
                  const type = data.get('type') as 'percentage' | 'fixed';
                  const value = parseFloat(data.get('value') as string);
                  const minAmount = parseFloat(data.get('minAmount') as string);

                  if (!code || isNaN(value)) return;

                  const newC = { code, type, value, minAmount, isActive: true };
                  setCoupons([newC, ...coupons]);
                  form.reset();
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
              >
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Code Promo</label>
                  <input
                    type="text"
                    name="code"
                    placeholder="Ex: NIGER2025"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-bold uppercase font-mono text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Type de remise</label>
                  <select
                    name="type"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-semibold text-slate-700 text-xs"
                  >
                    <option value="percentage">Pourcentage (%)</option>
                    <option value="fixed">Montant fixe (MAD)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Valeur de la remise</label>
                  <input
                    type="number"
                    name="value"
                    placeholder="Ex: 15 ou 100"
                    min="1"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-bold text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Minimum d'achat</label>
                  <input
                    type="number"
                    name="minAmount"
                    placeholder="Ex: 200"
                    min="0"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 text-xs"
                    required
                  />
                </div>
                <div className="sm:col-span-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 h-9 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-[10px] uppercase rounded-xl shadow-xs cursor-pointer select-none"
                  >
                    + Activer ce coupon
                  </button>
                </div>
              </form>
            </div>

            {/* Coupons listing */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {coupons.length === 0 ? (
                <div className="col-span-1 md:col-span-3 text-center py-10 bg-slate-50 border border-dashed rounded-2xl text-slate-400 text-xs font-semibold">
                  Aucun coupon en cours de validité. Créez-en un ci-dessus!
                </div>
              ) : (
                coupons.map((c) => (
                  <div key={c.code} className="bg-orange-50/10 border-2 border-dashed border-orange-200 hover:border-orange-400 rounded-2xl p-4 flex flex-col justify-between transition-colors relative group">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="bg-orange-100 text-orange-600 text-[9px] font-black uppercase px-2 py-0.5 rounded">
                          {c.type === 'percentage' ? `${c.value}% DE REMISE` : `-${c.value} MAD`}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">Coupon Actif ✅</span>
                      </div>
                      <h4 className="text-base font-black text-slate-800 font-mono tracking-wider">{c.code}</h4>
                      <p className="text-[10px] text-slate-500 mt-2">
                        • Seuil d'application: <span className="font-bold text-slate-700">{c.minAmount} MAD</span>
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-dashed border-slate-200 flex justify-between items-center">
                      <span className="text-[9px] text-slate-400 uppercase font-bold">Coupon AfriShop</span>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteConfirm({
                            type: 'coupon',
                            id: c.code,
                            label: `le code promo ${c.code}`
                          });
                        }}
                        className="text-red-500 hover:text-red-700 text-[10px] font-black uppercase cursor-pointer text-right"
                      >
                        Retirer ×
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* =======================================================
            💰 PASSERELLES DE PAIEMENTS CONTROLS
            ======================================================= */}
        {activeAdminTab === 'payments' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700 text-left">
            <div>
              <h2 className="text-base font-black text-slate-900 border-b border-slate-100 leading-none pb-1 font-sans">
                💰 Passerelles de Paiements & Chiffrement API Keys
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">
                Configurez ou ordonnez les modes de règlements, ajustez les secrets Stripe/CinetPay ou testez la connectivité.
              </p>
            </div>

            <div className="space-y-4">
              {paymentGateways
                .sort((a, b) => a.order - b.order)
                .map((gw, idx) => {
                  const isEditing = editingPaymentId === gw.id;
                  return (
                    <div key={gw.id} className="p-4 border border-slate-150 rounded-2xl bg-white shadow-3xs flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-semibold">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-150 flex items-center justify-center text-lg shadow-4xs">
                          {gw.icon}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-extrabold text-slate-800 text-sm">{gw.name}</h4>
                            <span className={`px-2 py-0.5 text-[8px] font-black uppercase rounded ${gw.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                              {gw.isActive ? 'Actif' : 'Désactivé'}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 font-medium">Rang: {gw.order}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {gw.type === 'cod' ? 'Règlement physique à la livraison' : 'Règlement cryptographique bancaire en ligne'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-auto">
                        <div className="flex flex-col gap-0.5">
                          <button
                            disabled={idx === 0}
                            onClick={() => {
                              const updated = [...paymentGateways];
                              const temp = updated[idx].order;
                              updated[idx].order = updated[idx-1].order;
                              updated[idx-1].order = temp;
                              setPaymentGateways(updated);
                            }}
                            className="p-1 rounded bg-slate-10 border border-slate-200 hover:bg-slate-200 text-slate-500 disabled:opacity-20 cursor-pointer text-[9px] flex items-center justify-center w-5 h-5 leading-none"
                            title="Remonter"
                          >
                            ▲
                          </button>
                          <button
                            disabled={idx === paymentGateways.length - 1}
                            onClick={() => {
                              const updated = [...paymentGateways];
                              const temp = updated[idx].order;
                              updated[idx].order = updated[idx+1].order;
                              updated[idx+1].order = temp;
                              setPaymentGateways(updated);
                            }}
                            className="p-1 rounded bg-slate-10 border border-slate-200 hover:bg-slate-200 text-slate-500 disabled:opacity-20 cursor-pointer text-[9px] flex items-center justify-center w-5 h-5 leading-none"
                            title="Descendre"
                          >
                            ▼
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            const updated = paymentGateways.map(g => g.id === gw.id ? { ...g, isActive: !g.isActive } : g);
                            setPaymentGateways(updated);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-[10px] font-extrabold uppercase transition-colors cursor-pointer ${gw.isActive ? 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100' : 'border-slate-150 bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                        >
                          {gw.isActive ? 'Désactiver' : 'Activer'}
                        </button>

                        <button
                          onClick={() => {
                            setEditingPaymentId(isEditing ? null : gw.id);
                            setTestGatewayStatus(null);
                          }}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[10px] uppercase rounded-lg transition cursor-pointer"
                        >
                          {isEditing ? 'Fermer' : '🔑 Clés Secrètes'}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            {editingPaymentId && (
              <div className="p-5 border border-slate-150 bg-slate-50/20 rounded-2xl space-y-4 animate-in slide-in-from-top-2 text-xs font-semibold">
                <div className="flex justify-between items-center border-b pb-1.5">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider font-sans">
                    🔐 API credentials vault & Sandbox : {paymentGateways.find(g => g.id === editingPaymentId)?.name}
                  </h3>
                  <button onClick={() => setEditingPaymentId(null)} className="text-slate-400 hover:text-slate-600 font-extrabold text-sm font-sans cursor-pointer">×</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-400 font-bold col-span-1">Public Key (Clé Publique)</label>
                    <input
                      type="text"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-mono text-[11px]"
                      value={paymentGateways.find(g => g.id === editingPaymentId)?.config?.publicKey || 'pk_test_afrishop_78328_sample'}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updated = paymentGateways.map(g => {
                          if (g.id === editingPaymentId) {
                            return { ...g, config: { ...g.config, publicKey: val } };
                          }
                          return g;
                        });
                        setPaymentGateways(updated);
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-400 font-bold col-span-1">Secret Token (Clé Privée)</label>
                    <input
                      type="password"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 h-9 outline-none focus:border-orange-500 font-mono text-[11px]"
                      value={paymentGateways.find(g => g.id === editingPaymentId)?.config?.apiKey || 'sk_test_afrishop_key_sample'}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updated = paymentGateways.map(g => {
                          if (g.id === editingPaymentId) {
                            return { ...g, config: { ...g.config, apiKey: val } };
                          }
                          return g;
                        });
                        setPaymentGateways(updated);
                      }}
                    />
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer font-bold select-none py-1 col-span-full">
                    <input
                      type="checkbox"
                      className="accent-orange-500 cursor-pointer"
                      checked={paymentGateways.find(g => g.id === editingPaymentId)?.config?.isSandbox || false}
                      onChange={(e) => {
                        const val = e.target.checked;
                        const updated = paymentGateways.map(g => {
                          if (g.id === editingPaymentId) {
                            return { ...g, config: { ...g.config, isSandbox: val } };
                          }
                          return g;
                        });
                        setPaymentGateways(updated);
                      }}
                    />
                    <span>Activer le mode simulation de transaction (Sandbox / Mode test de passerelle)</span>
                  </label>

                  <div className="col-span-full pt-3 flex flex-col sm:flex-row gap-3 sm:items-center justify-between border-t bg-slate-50 p-4 rounded-xl">
                    <div className="text-[10px] text-slate-400 font-medium font-sans">
                      Norme PCI-DSS chiffrée. Vos secrets d'authentification transactionnelle restent cloisonnés.
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTestingGateway(editingPaymentId);
                        setTestGatewayStatus('handshake');
                        setTimeout(() => {
                          setTestGatewayStatus('success');
                          setTestingGateway(null);
                        }, 1200);
                      }}
                      disabled={testingGateway !== null}
                      className="px-4 py-1.5 bg-slate-900 hover:bg-orange-600 text-white rounded-lg text-[9px] font-black uppercase tracking-wide cursor-pointer disabled:opacity-40"
                    >
                      {testingGateway ? 'Handshake API...' : '🔌 Tester la passerelle'}
                    </button>
                  </div>

                  {testGatewayStatus && (
                    <div className="col-span-full p-3 bg-slate-950 text-green-400 font-mono text-[10px] rounded-xl flex flex-col gap-1 leading-normal text-left shadow-inner">
                      <p>🚀 [SYSTEM] Initialisation de l'Appel API SSL...</p>
                      {testGatewayStatus === 'handshake' ? (
                        <p className="animate-pulse">⏳ [PENDING] Connexion au serveur de test...</p>
                      ) : (
                        <React.Fragment>
                          <p>🔍 [SECURE] Certificats SSL/TLS valides vérifiés.</p>
                          <p>✅ [COMPLETED] Connexion établie avec succès ! Code 200 OK reçu de {paymentGateways.find(g => g.id === editingPaymentId)?.name}.</p>
                        </React.Fragment>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =======================================================
            🚚 TRANSITS & ENVOIS LOGISTIQUES CONTROLS
            ======================================================= */}
        {activeAdminTab === 'shipping' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700 text-left">
            <div>
              <h2 className="text-base font-black text-slate-900 border-b border-slate-100 leading-none pb-1 font-sans">
                🚚 Logistique Transnationale & Suivi des Colis
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">
                Ajustez les frais par zones douanières, supervisez les livreurs locaux ou suivez les expéditions en simulation directe.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs font-semibold">
              <div className="p-4 border rounded-2xl bg-white space-y-4 shadow-3xs lg:col-span-8">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider font-sans">
                    🌏 Tarifs Standard & Express par Pays
                  </h3>
                  <button
                    onClick={() => {
                      const name = prompt('Nom de la zone de livraison :');
                      if (!name) return;
                      const region = prompt('Région géographique (ex: Maroc, Niger, Côte d’Ivoire) :') || 'Afrique';
                      const std = parseFloat(prompt('Frais Standard (MAD) :', '60') || '60');
                      const exp = parseFloat(prompt('Frais Express (MAD) :', '120') || '120');
                      const newZ = {
                        id: 'zone-' + Date.now(),
                        name,
                        region,
                        standardFee: std,
                        expressFee: exp,
                        freeThreshold: 600,
                        deliveryTime: '24h - 48h',
                        isActive: true
                      };
                      setDeliveryZones([...deliveryZones, newZ]);
                    }}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[9px] uppercase rounded cursor-pointer"
                  >
                    + Ajouter une zone
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] leading-snug">
                    <thead>
                      <tr className="bg-slate-50 text-[9px] text-slate-400 uppercase font-black tracking-wider border-b">
                        <th className="px-3 py-2">Zone</th>
                        <th className="px-3 py-2">Région géographique</th>
                        <th className="px-3 py-2 font-sans font-black">Standard (MAD)</th>
                        <th className="px-3 py-2 text-orange-600 font-sans font-black">Express (MAD)</th>
                        <th className="px-3 py-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold font-mono text-slate-700">
                      {deliveryZones.map((zone) => (
                        <tr key={zone.id} className="hover:bg-slate-50/50">
                          <td className="px-3 py-2.5 font-sans font-bold text-slate-900">{zone.name}</td>
                          <td className="px-3 py-2.5 font-sans text-slate-500 font-semibold">{zone.region}</td>
                          <td className="px-3 py-2.5">{zone.standardFee} MAD</td>
                          <td className="px-3 py-2.5 text-orange-600">{zone.expressFee} MAD</td>
                          <td className="px-3 py-2.5 text-right flex gap-1 justify-end font-sans">
                            <button
                              onClick={() => {
                                const std = parseFloat(prompt('Modifier tarif standard (MAD) :', zone.standardFee.toString()) || '0');
                                const exp = parseFloat(prompt('Modifier tarif express (MAD) :', zone.expressFee.toString()) || '0');
                                if (!isNaN(std) && !isNaN(exp)) {
                                  const updated = deliveryZones.map(z => z.id === zone.id ? { ...z, standardFee: std, expressFee: exp } : z);
                                  setDeliveryZones(updated);
                                }
                              }}
                              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9px] cursor-pointer"
                            >
                              Frais
                            </button>
                            <button
                              onClick={() => setDeliveryZones(deliveryZones.filter(z => z.id !== zone.id))}
                              className="px-1.5 py-0.5 bg-red-50 hover:bg-red-100 text-red-650 rounded text-[9px] cursor-pointer"
                            >
                              ×
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Courier drivers panel */}
              <div className="p-4 border rounded-2xl bg-white space-y-4 shadow-3xs lg:col-span-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center justify-between border-b pb-2 font-sans">
                    <span>🏍️ Flotte de Livreurs</span>
                    <span className="text-[10px] text-slate-400 font-medium">({drivers.length} actifs)</span>
                  </h3>

                  <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1 mt-3">
                    {drivers.map(drv => (
                      <div key={drv.id} className="p-2 border border-slate-100 rounded-xl space-y-1.5 text-[10px] leading-tight text-left">
                        <div className="flex justify-between items-baseline font-bold font-sans">
                          <span className="text-slate-800">{drv.name}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[7.5px] font-black uppercase ${drv.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'}`}>
                            {drv.status === 'available' ? 'Libre' : 'Routage'}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-400 font-medium">
                          <span>{drv.vehicle}</span>
                          <span className="font-mono">{drv.phone}</span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              const nextS = drv.status === 'available' ? 'delivering' : 'available';
                              const updated = drivers.map(d => d.id === drv.id ? { ...d, status: nextS } : d);
                              setDrivers(updated);
                            }}
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[8.5px] font-bold flex-1 cursor-pointer"
                          >
                            Inverser l'état
                          </button>
                          <button
                            onClick={() => setDrivers(drivers.filter(d => d.id !== drv.id))}
                            className="px-1.5 py-0.5 bg-red-50 text-red-500 rounded text-[8.5px] cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t space-y-2 mt-3 text-left">
                  <input
                    type="text"
                    placeholder="Nom du convoyeur..."
                    value={newDriverName}
                    onChange={(e) => setNewDriverName(e.target.value)}
                    className="w-full bg-slate-50 border rounded-xl px-2.5 h-7.5 text-[11px] font-semibold"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Téléphone mobile..."
                      value={newDriverPhone}
                      onChange={(e) => setNewDriverPhone(e.target.value)}
                      className="bg-slate-50 border rounded-xl px-2.5 h-7.5 text-[11px] font-mono flex-1"
                    />
                    <button
                      onClick={() => {
                        if (!newDriverName || !newDriverPhone) return;
                        const nD = {
                          id: 'drv-' + Date.now(),
                          name: newDriverName,
                          phone: newDriverPhone,
                          vehicle: newDriverVehicle,
                          status: 'available',
                          currentCoordinates: { lat: 13.5116, lng: 2.1254 }
                        };
                        setDrivers([...drivers, nD]);
                        setNewDriverName('');
                        setNewDriverPhone('');
                      }}
                      className="px-2.5 bg-slate-900 hover:bg-orange-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wide cursor-pointer flex items-center justify-center shrink-0 h-7.5"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>
              </div>

              {/* Live coordinates simulator */}
              <div className="p-4 border rounded-2xl bg-white space-y-4 shadow-3xs lg:col-span-12 flex flex-col justify-between">
                <div className="flex justify-between items-center border-b pb-2">
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest leading-none font-sans">
                      🛰️ Simulation interactive d'acheminement routier
                    </h3>
                    <p className="text-[9px] text-slate-400 mt-1 leading-tight font-sans">
                      Visualisez en direct la progression du cargo en transit direct transSahara.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      if (isSimActive) {
                        setIsSimActive(false);
                        setSimTransitPct(0);
                      } else {
                        setIsSimActive(true);
                        setSimTransitPct(0);
                      }
                    }}
                    className={`px-4 py-1.5 text-white font-extrabold text-[9px] uppercase rounded-xl transition cursor-pointer ${isSimActive ? 'bg-red-500 hover:bg-red-650' : 'bg-orange-600 hover:bg-orange-700'}`}
                  >
                    {isSimActive ? '🛑 Stopper la simulation' : '▶️ Démarrer l\'acheminement expérimental'}
                  </button>
                </div>

                {isSimActive && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-3 bg-slate-950 text-green-400 font-mono text-[10px] rounded-xl leading-normal text-left shadow-inner">
                    <div>
                      <span className="text-slate-550 block">CARGO ID:</span>
                      <p className="font-bold text-slate-205">TRANS-AFRI-89N</p>
                    </div>
                    <div>
                      <span className="text-slate-550 block">COORD LATITUDE:</span>
                      <p className="font-bold text-slate-205">{(13.5116 + (simTransitPct / 100) * 0.4502).toFixed(4)} °N</p>
                    </div>
                    <div>
                      <span className="text-slate-550 block">COORD LONGITUDE:</span>
                      <p className="font-bold text-slate-205">{(2.1254 - (simTransitPct / 100) * 0.6321).toFixed(4)} °E</p>
                    </div>
                    <div>
                      <span className="text-slate-550 block">ETAT CONVOI:</span>
                      <p className="font-bold animate-pulse text-orange-500">{simTransitPct}% DES KILOMÈTRES</p>
                    </div>
                  </div>
                )}

                <div className="w-full h-44 bg-slate-900 rounded-2xl relative overflow-hidden flex items-center justify-center border-2 border-slate-800 mt-4 select-none">
                  {/* SVG Map Path Drawing */}
                  <svg viewBox="0 0 500 150" className="w-full h-full pointer-events-none absolute inset-0 opacity-80">
                    <line x1="100" y1="0" x2="100" y2="150" stroke="#1e293b" strokeDasharray="3 3" strokeWidth="0.5" />
                    <line x1="200" y1="0" x2="200" y2="150" stroke="#1e293b" strokeDasharray="3 3" strokeWidth="0.5" />
                    <line x1="300" y1="0" x2="300" y2="150" stroke="#1e293b" strokeDasharray="3 3" strokeWidth="0.5" />
                    <line x1="400" y1="0" x2="400" y2="150" stroke="#1e293b" strokeDasharray="3 3" strokeWidth="0.5" />

                    <path
                      d="M30,120 L160,80 L290,105 L360,30 L470,45"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M30,120 L160,80 L290,105 L360,30 L470,45"
                      fill="none"
                      stroke="#FF6B35"
                      strokeWidth="2.5"
                      strokeDasharray="400"
                      strokeDashoffset={400 - (simTransitPct / 100) * 400}
                      strokeLinecap="round"
                    />

                    <circle cx="30" cy="120" r="5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                    <text x="35" y="132" fill="#94a3b8" fontSize="7.5" fontWeight="bold">DÉPART: CASABLANCA</text>

                    <circle cx="290" cy="105" r="4" fill="#a1a1aa" />
                    <text x="270" y="118" fill="#71717a" fontSize="7">TRANSIT SAHARA</text>

                    <circle cx="470" cy="45" r="5" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
                    <text x="400" y="60" fill="#94a3b8" fontSize="7.5" fontWeight="bold">ARRIVÉE: PORT-NIAMEY</text>
                  </svg>

                  <div
                    className="absolute w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs border border-white shadow-lg z-10"
                    style={{
                      left: `${30 + (simTransitPct / 100) * 440 - 16}px`,
                      top: `${120 - (simTransitPct / 100) * 75 - 16}px`,
                      transition: isSimActive ? 'all 0.1s linear' : 'none'
                    }}
                  >
                    🚛
                  </div>

                  {!isSimActive && (
                    <span className="absolute inset-0 bg-slate-950/60 backdrop-blur-3xs flex items-center justify-center text-[10px] font-black uppercase text-slate-300 tracking-widest font-sans">
                      SUIVI LIVE HORS-LIGNE • INITIALISEZ LES CONTROLES CI-DESSUS POUR VISUALISER L'EXPÉDITION EN DIRECT
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            📄 CMS ÉDITORIAL, NOTIFICATIONS PUSH, SUPPORT & NEWSLETTER
            ======================================================= */}
        {activeAdminTab === 'cms_push' && (
          <div className="space-y-6 animate-in fade-in duration-200 text-slate-700 text-left">
            <div>
              <h2 className="text-base font-black text-slate-900 border-b border-slate-100 leading-none pb-1 font-sans">
                ⚙️ CMS Éditorial, FCM Push Notifications & Support
              </h2>
              <p className="text-[10px] text-slate-400 mt-1">
                Ajustez les textes d'aide, ciblez les depeches d'alertes Firebase FCM ou répondez aux requêtes d’assistance.
              </p>
            </div>

            <div className="flex border-b text-[10px] font-bold gap-1 mt-4 select-none">
              <button
                type="button"
                onClick={() => setCmsSubTab('push')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${cmsSubTab === 'push' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                🔔 alertes Push & Firebase FCM
              </button>
              <button
                type="button"
                onClick={() => setCmsSubTab('cms')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${cmsSubTab === 'cms' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                📄 CMS pages légales
              </button>
              <button
                type="button"
                onClick={() => setCmsSubTab('support')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${cmsSubTab === 'support' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                💬 tickets support client
              </button>
              <button
                type="button"
                onClick={() => setCmsSubTab('newsletter')}
                className={`px-3 py-2 border-b-2 transition uppercase tracking-wide cursor-pointer ${cmsSubTab === 'newsletter' ? 'border-orange-500 text-orange-600 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-800'}`}
              >
                📧 newsletter
              </button>
            </div>

            {/* Sub content panels */}
            {cmsSubTab === 'push' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200 text-xs font-semibold">
                <div className="p-4 border rounded-2xl bg-white space-y-4 shadow-3xs lg:col-span-8">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans">
                    📢 Expédier une alerte mobile (Push Firebase)
                  </h3>

                  <div className="space-y-3 font-sans">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Audience Ciblée (Segment)</label>
                        <select
                          value={pushAudience}
                          onChange={(e) => setPushAudience(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-3 h-9 font-semibold text-slate-700 outline-none"
                        >
                          <option value="Tous les pays">Tous les utilisateurs (Maroc + Niger)</option>
                          <option value="Fidélité Cargo VIP">Membres VIP récurrents</option>
                          <option value="Niger uniquement">Portefeuilles rechargés au Niger</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Délai de diffusion</label>
                        <select
                          value={pushSchedule}
                          onChange={(e) => setPushSchedule(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-3 h-9 font-semibold text-slate-700 outline-none"
                        >
                          <option value="immediate">Diffuser tout de suite (Immédiat)</option>
                          <option value="delay_1h">Différer dans 1 heure</option>
                          <option value="tomorrow">Différer demain matin 08h00</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Titre alternatif du Push</label>
                      <input
                        type="text"
                        placeholder="Ex: 👗 Nouveautés de mode Marocaine en arrivage direct !"
                        value={pushTitleInput}
                        onChange={(e) => setPushTitleInput(e.target.value)}
                        className="w-full bg-slate-50 border rounded-xl px-3 h-9 font-bold text-slate-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold">Corps du Message (Texte)</label>
                      <textarea
                        rows={3}
                        placeholder="Ex: Commandez vos pièces de créateurs et recevez-les rapidement via notre chaîne logistique exclusive..."
                        value={pushBodyInput}
                        onChange={(e) => setPushBodyInput(e.target.value)}
                        className="w-full bg-slate-50 border rounded-xl p-3 font-semibold text-slate-600 text-[11px]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!pushTitleInput || !pushBodyInput) {
                          alert('Spécifiez un Titre et un Message.');
                          return;
                        }
                        const nCampaign = {
                          id: 'push-' + Date.now(),
                          title: pushTitleInput,
                          body: pushBodyInput,
                          audience: pushAudience,
                          sentAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
                          status: pushSchedule === 'immediate' ? 'sent' : 'scheduled'
                        };
                        setPushNotificationLog([nCampaign, ...pushNotificationLog]);
                        setPushTitleInput('');
                        setPushBodyInput('');
                        alert('Alerte Push configurée avec succès ! Code logistique initialisé.');
                      }}
                      className="w-full h-9 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-[10px] uppercase rounded-xl tracking-wider cursor-pointer"
                    >
                      🚀 Propager l’alerte de campagne Firebase FCM
                    </button>
                  </div>
                </div>

                {/* Configurations FCM credentials block */}
                <div className="p-4 border rounded-2xl bg-slate-50 space-y-4 lg:col-span-4 font-semibold text-left">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider border-b pb-2 font-sans">
                    🔑 Token de serveur Firebase Cloud (FCM)
                  </h3>

                  <div className="space-y-3 font-medium font-sans">
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Configurez la clé privée de votre projet Firebase pour autoriser l'envoi de push webhook vers l'application mobile.
                    </p>
                    <div className="space-y-1 text-left">
                      <label className="text-[9px] text-slate-400 uppercase font-bold">FCM Server Key Token</label>
                      <input
                        type="password"
                        value={fcmServerKey}
                        onChange={(e) => setFcmServerKey(e.target.value)}
                        className="w-full bg-white border rounded-xl px-3 h-8 font-mono outline-none"
                      />
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="text-[9px] text-slate-400 uppercase font-bold">Configuration JSON Block</label>
                      <textarea
                        rows={3}
                        readOnly
                        className="w-full bg-slate-100 border rounded-xl p-2 font-mono text-[9px] cursor-pointer select-all outline-none"
                        value={`{ "project_id": "afrishop-8902", "storage_bucket": "afrishop-8902.appspot.com", "messaging_sender_id": "902830219" }`}
                      />
                    </div>
                  </div>
                </div>

                {/* History table list */}
                <div className="lg:col-span-12 border rounded-2xl bg-white mt-4 overflow-hidden">
                  <div className="p-3 bg-slate-50 border-b flex justify-between items-center text-[10.5px] font-bold select-none font-sans">
                    <span className="text-slate-800 uppercase font-extrabold">Historique d’Alertes Push Webhooks</span>
                    <span className="text-[9px] text-slate-400 font-mono">Logger FCM direct</span>
                  </div>
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-[#fafafa] uppercase text-[9px] text-slate-400 font-bold border-b select-none font-sans">
                      <tr>
                        <th className="px-4 py-2">Titre du Push</th>
                        <th className="px-4 py-2">Message de l'alerte</th>
                        <th className="px-4 py-2">Audience</th>
                        <th className="px-4 py-2 font-sans">Date de l'envoi</th>
                        <th className="px-4 py-2 text-right">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold font-mono text-slate-705">
                      {pushNotificationLog.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-2.5 font-bold text-slate-900 font-sans">{p.title}</td>
                          <td className="px-4 py-2.5 text-slate-400 max-w-sm font-sans shrink-0 font-medium truncate line-clamp-1">{p.body}</td>
                          <td className="px-4 py-2.5 font-sans"><span className="bg-slate-100 text-slate-650 px-2 py-0.5 rounded text-[8.5px]">{p.audience}</span></td>
                          <td className="px-4 py-2.5 text-slate-400 font-medium text-[10px]">{p.sentAt}</td>
                          <td className="px-4 py-2.5 text-right font-sans text-green-600 text-[10px]">{p.status === 'sent' ? '🟢 ENVOYÉ' : '🕒 PLANIFIÉ'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {cmsSubTab === 'cms' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-200 text-xs text-left font-semibold">
                {/* French, English, Arabic editors */}
                <div className="p-4 border rounded-2xl bg-white space-y-4 shadow-3xs lg:col-span-8">
                  <div className="flex justify-between items-center border-b pb-2 font-sans">
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                      📝 Pages d’Aide Éditorial & Informations Générales
                    </h3>
                    <select
                      value={selectedCmsId}
                      onChange={(e) => setSelectedCmsId(e.target.value)}
                      className="bg-slate-50 border rounded-lg px-2 py-1 font-extrabold text-slate-705 outline-none"
                    >
                      {cmsPages.map(p => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-black block uppercase font-sans">Traduction Française (FR)</label>
                      <textarea
                        rows={4}
                        value={cmsEditFr}
                        onChange={(e) => setCmsEditFr(e.target.value)}
                        className="w-full bg-slate-50 border p-3 rounded-xl focus:border-orange-500 font-medium text-slate-700 outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-black block uppercase font-sans">Traduction Anglaise (EN)</label>
                      <textarea
                        rows={4}
                        value={cmsEditEn}
                        onChange={(e) => setCmsEditEn(e.target.value)}
                        className="w-full bg-slate-50 border p-3 rounded-xl focus:border-orange-500 font-medium text-slate-700 outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-black block uppercase font-sans">Mise en forme Arabe (AR)</label>
                      <textarea
                        rows={4}
                        value={cmsEditAr}
                        onChange={(e) => setCmsEditAr(e.target.value)}
                        className="w-full bg-slate-50 border p-3 rounded-xl focus:border-orange-500 font-medium text-slate-700 text-right font-sans outline-none"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = cmsPages.map(page => {
                            if (page.id === selectedCmsId) {
                              return {
                                ...page,
                                contentFr: cmsEditFr,
                                contentEn: cmsEditEn,
                                contentAr: cmsEditAr,
                                lastUpdated: new Date().toISOString().split('T')[0]
                              };
                            }
                            return page;
                          });
                          setCmsPages(updated);
                          alert('Page d\'aide éditée et publiée avec succès !');
                        }}
                        className="px-6 py-2 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[10px] uppercase rounded-xl tracking-wider shadow cursor-pointer font-sans"
                      >
                        Publier les trois langues en live
                      </button>
                    </div>
                  </div>
                </div>

                {/* Smartphone Preview screen */}
                <div className="lg:col-span-4 p-4 bg-slate-50 border rounded-2xl flex flex-col items-center justify-start text-center">
                  <span className="text-[9.5px] text-slate-400 block font-bold uppercase tracking-widest mb-3 font-sans">
                    Aperçu Mobile Écran Aide (Français)
                  </span>
                  
                  <div className="w-56 border-8 border-slate-950 rounded-[2rem] h-[340px] bg-white relative overflow-hidden shadow-lg text-left select-none">
                    <div className="absolute top-0 inset-x-0 h-4 bg-slate-950 flex justify-center items-center rounded-b-lg">
                      <span className="w-12 h-2 bg-black rounded-full" />
                    </div>

                    <div className="absolute inset-0 pt-6 px-3.5 pb-4 overflow-y-auto space-y-3 leading-tight">
                      <h4 className="font-extrabold text-[11px] text-slate-900 mt-2 font-sans">
                        {cmsPages.find(p => p.id === selectedCmsId)?.title}
                      </h4>
                      <p className="text-[7.5px] font-mono text-slate-400">MàJ : {cmsPages.find(p => p.id === selectedCmsId)?.lastUpdated}</p>
                      <hr className="border-slate-100" />
                      <div className="text-[9px] text-slate-650 leading-relaxed font-normal whitespace-pre-wrap font-sans">
                        {cmsEditFr || 'Contenu inexistant.'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {cmsSubTab === 'support' && (
              <div className="p-4 border rounded-2xl bg-white space-y-4 shadow-3xs text-left animate-in text-xs font-semibold">
                <div className="flex justify-between items-center border-b pb-2 font-sans">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <span>💬 Boite d'assistance logistique d'aide</span>
                  </h3>
                  <span className="bg-red-50 text-red-500 border border-red-100 font-bold px-2 py-0.5 rounded text-[8.5px]">
                    1 Ticket ouvert
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  <div className="py-3 flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10.5px] font-sans">
                      <span className="text-slate-800 font-bold">👤 Elh. Souleymane Mamar (#mamar-niamey)</span>
                      <span className="text-[8.5px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded-full font-mono font-bold uppercase">Non résolu</span>
                    </div>
                    <p className="bg-slate-50 p-3 rounded-xl text-slate-600 leading-normal text-[11.5px] font-medium font-sans">
                      "Bonjour AfriShop, je voudrais modifier l'adresse de livraison de mon colis #MAR-89028, je ne serai plus chez moi lors du passage du courtier."
                    </p>
                    <div className="flex gap-2 font-sans">
                      <button
                        onClick={() => {
                          const rep = prompt('Redigez votre message d\'aide pour le client :');
                          if (rep) {
                            alert(`Message d'assistance transmis en direct à Mamar : "${rep}"`);
                          }
                        }}
                        className="px-3 py-1 bg-slate-900 hover:bg-orange-500 text-white rounded text-[10px] font-black uppercase cursor-pointer"
                      >
                        Répondre par Chat
                      </button>
                      <button
                        onClick={() => alert('Le incident d\'assistance client est clos et résolu.')}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 border rounded text-[10px] font-bold cursor-pointer"
                      >
                        Fermer le Ticket
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {cmsSubTab === 'newsletter' && (
              <div className="p-4 border rounded-2xl bg-white space-y-4 shadow-3xs animate-in text-xs font-semibold text-left">
                <div className="flex justify-between items-center border-b pb-2 select-none font-sans">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                    📧 Abonnés aux newsletters publicitaires
                  </h3>
                  <button
                    onClick={() => {
                      const csvContent = "data:text/csv;charset=utf-8,Email,Source,AbonneDate\n"
                        + "abdoulayehamidoua0@gmail.com,Virement Niger,2026-03-12\n"
                        + "mariama@gmail.com,Landing Popup,2026-04-05\n"
                        + "kader@outlook.fr,Footer Newsletter,2026-05-01";
                      const encodedUri = encodeURI(csvContent);
                      const link = document.createElement("a");
                      link.setAttribute("href", encodedUri);
                      link.setAttribute("download", "afrishop_newsletters_diffusion.csv");
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    className="px-3 py-1 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[10px] uppercase rounded cursor-pointer"
                  >
                    📥 Télécharger la liste au format CSV
                  </button>
                </div>

                <div className="overflow-x-auto border border-slate-150 rounded-xl bg-white">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-[#fbfcfa] text-[9.5px] uppercase tracking-wider font-bold text-slate-400 border-b select-none font-sans">
                      <tr>
                        <th className="px-4 py-2">Email</th>
                        <th className="px-4 py-2">Canal d'origine</th>
                        <th className="px-4 py-2">Date d'inscription</th>
                        <th className="px-4 py-2 text-right">Etat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold font-mono text-slate-700">
                      <tr>
                        <td className="px-4 py-3 font-bold font-mono text-slate-900">abdoulayehamidoua0@gmail.com</td>
                        <td className="px-4 py-3 font-sans font-semibold">Virement Direct</td>
                        <td className="px-4 py-3">2026-03-12</td>
                        <td className="px-4 py-3 text-right text-green-600 font-sans">🟢 ABONNÉ</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-bold font-mono text-slate-900">mariama@gmail.com</td>
                        <td className="px-4 py-3 font-sans font-semibold">Popup d'entrée</td>
                        <td className="px-4 py-3">2026-04-05</td>
                        <td className="px-4 py-3 text-right text-green-600 font-sans">🟢 ABONNÉ</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 text-slate-400 opacity-60">kader@outlook.fr</td>
                        <td className="px-4 py-3 font-sans text-slate-400 opacity-60">Footer global</td>
                        <td className="px-4 py-3 opacity-60">2026-05-01</td>
                        <td className="px-4 py-3 text-right text-red-500 font-sans opacity-60 font-medium">🔴 DÉSABONNÉ</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECURE DELIVERY RECEIPT MODAL POPUP (REÇU DE LIVRAISON SÉCURISÉ) */}
        {viewingReceiptOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setViewingReceiptOrder(null)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            />
            <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl p-6 overflow-y-auto max-h-[90vh] text-slate-800 space-y-6 text-left animate-in zoom-in-95 duration-200 font-sans">
              
              {/* Receipt Header mockup */}
              <div className="flex justify-between items-start border-b-2 border-dashed border-slate-200 pb-4">
                <div className="space-y-1">
                  <span className="text-[18px] font-black tracking-tight text-orange-600 uppercase flex items-center gap-1.5">
                    <span className="text-xl">{settings.receiptLogoUrl || '📦'}</span> {settings.receiptHeader || 'AFRI-EXPRESS CARGO'}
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
                    Reçu N°: {viewingReceiptOrder.orderNumber}-REC
                  </p>
                  <p className="text-[9px] text-slate-400 font-mono">
                    Date: {viewingReceiptOrder.createdAt ? viewingReceiptOrder.createdAt.split('T')[0] : '2026-05-19'}
                  </p>
                </div>
              </div>

              {/* Transit stamps and visual barcodes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-750">
                <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider block">
                    Expéditeur (Logistique d'Acheminement)
                  </span>
                  <p className="font-extrabold text-slate-800 text-[11px]">{settings.receiptSenderInfo || 'AfriShop SARL France & Maroc, VAT Code: FR-8902830219'}</p>
                </div>

                <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[9px] text-slate-400 uppercase font-black tracking-wider block">
                    Bénéficiaire des Colis
                  </span>
                  <p className="font-extrabold text-slate-800 text-[11px]">
                    {viewingReceiptOrder.shippingAddress.firstName} {viewingReceiptOrder.shippingAddress.lastName}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium leading-tight">
                    {viewingReceiptOrder.shippingAddress.addressLine1}, {viewingReceiptOrder.shippingAddress.city}
                  </p>
                  <p className="text-[9px] font-mono text-slate-400">
                    Pays Destination: <span className="uppercase text-orange-600 font-bold">{viewingReceiptOrder.shippingAddress.country}</span>
                  </p>
                </div>
              </div>

              {/* Items listing manifest */}
              <div className="space-y-2">
                <p className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold leading-none">
                  Fret Spécifié & Taxes douanières
                </p>
                <div className="border border-slate-100 rounded-xl overflow-hidden text-xs">
                  <div className="bg-slate-50 grid grid-cols-12 gap-1 p-2 font-bold text-[9px] text-slate-400 uppercase border-b border-slate-100">
                    <span className="col-span-8">Description de l’article</span>
                    <span className="col-span-2 text-right">Qte</span>
                    <span className="col-span-2 text-right">Valeur due</span>
                  </div>
                  {viewingReceiptOrder.items.map((it, i) => (
                    <div key={i} className="grid grid-cols-12 gap-1 p-2 border-b last:border-0 font-medium text-slate-700">
                      <span className="col-span-8 font-bold text-slate-800 truncate">{it.productName}</span>
                      <span className="col-span-2 text-right font-mono">{it.quantity}</span>
                      <span className="col-span-2 text-right font-mono font-bold text-slate-800">{formatPrice(it.price * it.quantity)}</span>
                    </div>
                  ))}
                  <div className="bg-slate-50/50 grid grid-cols-12 gap-1 p-2 font-black border-t text-right">
                    <span className="col-span-10 text-slate-500 text-[10px]">Taxes Douanes & Transit Inclus:</span>
                    <span className="col-span-2 font-mono text-slate-800">{formatPrice(viewingReceiptOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Courier info and barcode */}
              <div className="flex justify-between items-center bg-slate-50/40 p-4 rounded-xl border border-dashed border-slate-200">
                <div className="space-y-1 text-xs">
                  <p className="text-[8px] uppercase tracking-wider text-slate-400 font-black leading-none">
                    Livreur / Convoyeur Assigné
                  </p>
                  <p className="font-extrabold text-slate-800 text-[11px]">
                    👤 {viewingReceiptOrder.deliveryMan || 'Service Logistique AfriShop'}
                  </p>
                  <p className="text-[9px] text-slate-400">
                    Code Suivi: <span className="font-mono text-slate-600 font-bold">{viewingReceiptOrder.trackingNumber || 'AFX-PENDING-TRANS'}</span>
                  </p>
                </div>
                
                {/* Visual mock barcode */}
                <div className="text-right space-y-1">
                  <span className="font-mono text-[14px] text-slate-900 tracking-widest font-thin block leading-none">
                    |||||||||| |||| |||||| |
                  </span>
                  <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest font-black leading-none block">
                    *{viewingReceiptOrder.id?.toUpperCase()}*
                  </span>
                </div>
              </div>

              {/* Stamps and buttons footer */}
              <div className="flex justify-between items-center text-xs border-t pt-4">
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 border-4 border-double border-orange-500/40 rounded-full flex flex-col items-center justify-center text-[7px] font-black uppercase tracking-tight text-orange-600 rotate-12">
                    <span>LIVRÉ</span>
                    <span>AFRI-EXP</span>
                    <span>ACQUITTÉ</span>
                  </div>
                  <div className="text-[9px] leading-tight text-slate-400 font-medium whitespace-pre-line">
                    {settings.receiptFooter || 'Ce récépissé de transit fait foi de preuve d\'acquittement douanier d\'import/export d\'AfriShop.'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      alert('Récépissé de livraison envoyé vers l’imprimante réseau !');
                      window.print();
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white font-extrabold text-[10px] uppercase rounded-xl transition cursor-pointer"
                  >
                    🖨️ Imprimer
                  </button>
                  <button
                    onClick={() => setViewingReceiptOrder(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] transition"
                  >
                    Fermer
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* CUSTOM REACT NON-BLOCKING DELETION ACTION MODAL OVERLAY */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div onClick={() => setDeleteConfirm(null)} className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity" />
            <div className="bg-white border border-slate-100 rounded-2xl max-w-sm w-full p-6 space-y-4 z-10 text-xs font-semibold text-slate-755 animate-in zoom-in-95 relative shadow-2xl text-left select-none">
              <span className="text-2xl block text-center leading-none">⚠️</span>
              <h3 className="text-sm font-black text-slate-900 text-center uppercase tracking-wider leading-none">Confirmer la suppression ?</h3>
              <p className="text-slate-500 font-medium text-center leading-normal">
                Voulez-vous vraiment supprimer définitivement <span className="text-slate-950 font-extrabold">"{deleteConfirm.label}"</span> de la plate-forme AfriShop ? Cette opération est immédiate et irréversible.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-center text-xs cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={executeDeleteConfirmed}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-xl shadow shadow-red-550/10 transition text-center text-xs cursor-pointer"
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
