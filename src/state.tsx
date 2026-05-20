import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Language, 
  Currency, 
  AppSettings, 
  Category, 
  Brand, 
  Product, 
  CartItem, 
  Address, 
  Order, 
  Coupon, 
  WalletTransaction, 
  User,
  OrderStatus
} from './types';
import { 
  INITIAL_SETTINGS, 
  EXCHANGE_RATES, 
  CURRENCY_SYMBOLS, 
  INITIAL_CATEGORIES, 
  INITIAL_BRANDS, 
  INITIAL_PRODUCTS, 
  INITIAL_COUPONS, 
  SHIPPING_OPTIONS 
} from './data';

export const getAvatarFallback = (firstName: string, lastName: string, id: string = '') => {
  const init = `${firstName ? firstName[0] : ''}${lastName ? lastName[0] : ''}`.toUpperCase() || 'AS';
  const colors = [
    { bg: '#FF6B35', fg: '#FFFFFF' },
    { bg: '#2C5E8A', fg: '#FFFFFF' },
    { bg: '#10B981', fg: '#FFFFFF' },
    { bg: '#8B5CF6', fg: '#FFFFFF' },
    { bg: '#EC4899', fg: '#FFFFFF' },
    { bg: '#F59E0B', fg: '#FFFFFF' },
    { bg: '#3B82F6', fg: '#FFFFFF' }
  ];
  let hash = 0;
  const str = (firstName + lastName + id) || 'AS';
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  const pair = colors[index];
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <circle cx="50" cy="50" r="50" fill="${pair.bg}" />
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="'Inter', system-ui, sans-serif" font-weight="900" font-size="34" fill="${pair.fg}">${init}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

interface AppContextType {
  currentView: string;
  currentParams: Record<string, any> | null;
  navigate: (view: string, params?: Record<string, any>) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (cur: Currency) => void;
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
  categories: Category[];
  setCategories: (cats: Category[]) => void;
  brands: Brand[];
  setBrands: (brands: Brand[]) => void;
  products: Product[];
  setProducts: (prods: Product[]) => void;
  coupons: Coupon[];
  
  // Auth & User States
  currentUser: User | null;
  login: (email: string, pass: string) => Promise<{ success: boolean; message: string }>;
  registerUser: (data: { firstName: string; lastName: string; email: string; phone: string; password?: string; avatar?: string }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateProfile: (firstName: string, lastName: string, phone: string, avatar?: string, email?: string) => void;
  addAddress: (addr: Omit<Address, 'id'>) => void;
  editAddress: (id: string, addr: Omit<Address, 'id'>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  toggleWishlist: (productId: string) => void;
  addWalletFunds: (amount: number, desc?: string) => void;
  loyaltyPointsToWallet: () => void;

  // Cart States
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, color?: string, size?: string) => string;
  updateCartItemQty: (itemId: string, qty: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;

  // Checkout & Orders
  shippingOptions: typeof SHIPPING_OPTIONS;
  selectedShippingId: string;
  setSelectedShippingId: (id: string) => void;
  checkoutOrder: (shippingAddress: Address, paymentMethod: string, paymentDetails?: any) => Promise<Order>;
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  trackOrder: (orderNum: string, email: string) => Order | null;

  // Helpers
  formatPrice: (amountInMAD: number) => string;
  convertPrice: (amountInMAD: number) => number;
  t: (keyFr: string, keyEn: string, keyAr: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation States
  const [currentView, setCurrentView] = useState<string>('home');
  const [currentParams, setCurrentParams] = useState<Record<string, any> | null>(null);

  const navigate = (view: string, params: Record<string, any> | null = null) => {
    setCurrentView(view);
    setCurrentParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Local Settings & Localization
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('afrishop_lang') as Language) || 'fr';
  });
  const [currency, setCurrencyState] = useState<Currency>(() => {
    return (localStorage.getItem('afrishop_currency') as Currency) || 'MAD';
  });
  const [settings, setSettingsState] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('afrishop_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  // DB States
  const [categories, setCategoriesState] = useState<Category[]>(() => {
    const saved = localStorage.getItem('afrishop_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });
  const [brands, setBrandsState] = useState<Brand[]>(() => {
    const saved = localStorage.getItem('afrishop_brands');
    return saved ? JSON.parse(saved) : INITIAL_BRANDS;
  });
  const [products, setProductsState] = useState<Product[]>(() => {
    const saved = localStorage.getItem('afrishop_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [orders, setOrdersState] = useState<Order[]>(() => {
    const saved = localStorage.getItem('afrishop_orders');
    return saved ? JSON.parse(saved) : [];
  });

  // Seed default admin accounts if not existing
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('afrishop_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('afrishop_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Dynamic Shipping Options loaded from Admin delivery zones
  const [shippingOptions, setShippingOptions] = useState<any[]>(() => {
    const savedZones = localStorage.getItem('afrishop_delivery_zones');
    if (savedZones) {
      const zones = JSON.parse(savedZones);
      if (zones.length > 0) {
        const list: any[] = [];
        zones.forEach((z: any) => {
          if (!z.isActive) return;
          list.push({
            id: `${z.id}-std`,
            name: `Transit Standard - ${z.name}`,
            price: z.standardFee,
            estimatedDays: z.deliveryTime?.toLowerCase()?.includes('24') ? 2 : 10,
            freeShippingThreshold: z.freeThreshold || 600
          });
          if (z.expressFee) {
            list.push({
              id: `${z.id}-exp`,
              name: `Aérien Express - ${z.name}`,
              price: z.expressFee,
              estimatedDays: z.deliveryTime?.toLowerCase()?.includes('24') ? 1 : 4,
              freeShippingThreshold: z.freeThreshold ? z.freeThreshold * 1.5 : 1200
            });
          }
        });
        if (list.length > 0) return list;
      }
    }
    return SHIPPING_OPTIONS;
  });

  const [selectedShippingId, setSelectedShippingId] = useState<string>(() => {
    return shippingOptions[0]?.id || SHIPPING_OPTIONS[0].id;
  });

  // Dynamic coupons list
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('afrishop_coupons_list');
    return saved ? JSON.parse(saved) : INITIAL_COUPONS;
  });

  // Keep shippingOptions and coupons synchronized on administrative mutations
  useEffect(() => {
    const savedZones = localStorage.getItem('afrishop_delivery_zones');
    if (savedZones) {
      const zones = JSON.parse(savedZones);
      if (zones.length > 0) {
        const list: any[] = [];
        zones.forEach((z: any) => {
          if (!z.isActive) return;
          list.push({
            id: `${z.id}-std`,
            name: `Transit Standard - ${z.name}`,
            price: z.standardFee,
            estimatedDays: z.deliveryTime?.toLowerCase()?.includes('24') ? 2 : 10,
            freeShippingThreshold: z.freeThreshold || 600
          });
          if (z.expressFee) {
            list.push({
              id: `${z.id}-exp`,
              name: `Aérien Express - ${z.name}`,
              price: z.expressFee,
              estimatedDays: z.deliveryTime?.toLowerCase()?.includes('24') ? 1 : 4,
              freeShippingThreshold: z.freeThreshold ? z.freeThreshold * 1.5 : 1200
            });
          }
        });
        if (list.length > 0) {
          setShippingOptions(list);
        }
      }
    }

    const savedCoupons = localStorage.getItem('afrishop_coupons_list');
    if (savedCoupons) {
      setCoupons(JSON.parse(savedCoupons));
    }
  }, [currentView]);

  // Sync states to localstorage
  useEffect(() => {
    localStorage.setItem('afrishop_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('afrishop_currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('afrishop_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('afrishop_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('afrishop_brands', JSON.stringify(brands));
  }, [brands]);

  useEffect(() => {
    localStorage.setItem('afrishop_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('afrishop_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('afrishop_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('afrishop_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('afrishop_cart', JSON.stringify(cart));
  }, [cart]);

  // Translation Helper
  const t = (keyFr: string, keyEn: string, keyAr: string): string => {
    if (language === 'en') return keyEn || keyFr;
    if (language === 'ar') return keyAr || keyFr;
    return keyFr;
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const setCurrency = (cur: Currency) => {
    setCurrencyState(cur);
  };

  const setSettings = (set: AppSettings) => {
    setSettingsState(set);
  };

  const setCategories = (cats: Category[]) => {
    setCategoriesState(cats);
  };

  const setBrands = (brs: Brand[]) => {
    setBrandsState(brs);
  };

  const setProducts = (prods: Product[]) => {
    setProductsState(prods);
  };

  const setOrders = (ords: Order[]) => {
    setOrdersState(ords);
  };

  // Auth Operations
  const login = async (email: string, pass: string): Promise<{ success: boolean; message: string }> => {
    // If Admin email - accept Admin@123456, Admin@123 or password123 as credentials
    if (email.toLowerCase() === 'admin@afrishop.com' && (pass === 'Admin@123456' || pass === 'Admin@123' || pass === 'password123')) {
      const adminUser: User = {
        id: 'user-admin',
        firstName: 'Super',
        lastName: 'Admin',
        email: 'admin@afrishop.com',
        role: 'admin',
        phone: '+21260000000',
        walletBalance: 25000,
        loyaltyPoints: 1200,
        addresses: [],
        wishlist: [],
        orders: [],
        avatar: getAvatarFallback('Super', 'Admin', 'user-admin'),
      };
      setCurrentUser(adminUser);
      return { success: true, message: 'Connexion Marchand Réussie !' };
    }

    // Default Customer Mock Email/Pass Login
    if (email && pass.length >= 5) {
      const customerUser: User = {
        id: 'user-customer',
        firstName: email.split('@')[0],
        lastName: 'Client',
        email: email,
        role: 'customer',
        phone: '+21261234567',
        walletBalance: 1500,
        loyaltyPoints: 340,
        addresses: [
          {
            id: 'addr-default',
            label: 'Maison',
            firstName: email.split('@')[0],
            lastName: 'Client',
            email: email,
            phone: '+21261234567',
            country: 'Maroc',
            city: 'Casablanca',
            postalCode: '20150',
            address: '12 Rue des Almohades, Quartier Gauthier',
            isDefault: true,
          },
        ],
        wishlist: ['p-1', 'p-4'],
        orders: [],
        avatar: getAvatarFallback(email.split('@')[0], 'Client', 'user-customer'),
      };
      // Load user's previous mock orders
      const userOrders = orders.filter(o => o.userId === customerUser.id);
      customerUser.orders = userOrders;
      setCurrentUser(customerUser);
      return { success: true, message: 'Connexion Client Réussie !' };
    }

    return { success: false, message: 'Identifiants invalides (le mot de passe doit contenir au moins 5 caractères).' };
  };

  const registerUser = async (data: { firstName: string; lastName: string; email: string; phone: string; password?: string; avatar?: string }): Promise<{ success: boolean; message: string }> => {
    const userId = 'user-' + Math.random().toString(36).substr(2, 9);
    const newUser: User = {
      id: userId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      role: 'customer',
      walletBalance: 100, // Gift registration bonus
      loyaltyPoints: 20,
      addresses: [],
      wishlist: [],
      orders: [],
      avatar: data.avatar || getAvatarFallback(data.firstName, data.lastName, userId),
    };
    setCurrentUser(newUser);
    return { success: true, message: 'Inscription Réussie !' };
  };

  const logout = () => {
    setCurrentUser(null);
    setCart([]);
    setAppliedCoupon(null);
  };

  const updateProfile = (firstName: string, lastName: string, phone: string, avatar?: string, email?: string) => {
    if (!currentUser) return;
    setCurrentUser({
      ...currentUser,
      firstName,
      lastName,
      phone,
      avatar: avatar || currentUser.avatar,
      email: email || currentUser.email,
    });
  };

  // Addresses CRUD
  const addAddress = (addr: Omit<Address, 'id'>) => {
    if (!currentUser) return;
    const newAddr: Address = {
      ...addr,
      id: 'addr-' + Date.now().toString(),
    };

    let addresses = [...currentUser.addresses];
    if (newAddr.isDefault) {
      addresses = addresses.map(a => ({ ...a, isDefault: false }));
    }
    addresses.push(newAddr);

    setCurrentUser({
      ...currentUser,
      addresses,
    });
  };

  const editAddress = (id: string, addr: Omit<Address, 'id'>) => {
    if (!currentUser) return;
    let addresses = currentUser.addresses.map(a => {
      if (a.id === id) {
        return { ...addr, id };
      }
      return a;
    });

    if (addr.isDefault) {
      addresses = addresses.map(a => {
        if (a.id !== id) return { ...a, isDefault: false };
        return a;
      });
    }

    setCurrentUser({
      ...currentUser,
      addresses,
    });
  };

  const deleteAddress = (id: string) => {
    if (!currentUser) return;
    const addresses = currentUser.addresses.filter(a => a.id !== id);
    setCurrentUser({ ...currentUser, addresses });
  };

  const setDefaultAddress = (id: string) => {
    if (!currentUser) return;
    const addresses = currentUser.addresses.map(a => ({
      ...a,
      isDefault: a.id === id,
    }));
    setCurrentUser({ ...currentUser, addresses });
  };

  // Wishlist Toggle
  const toggleWishlist = (productId: string) => {
    if (!currentUser) return;
    const isFav = currentUser.wishlist.includes(productId);
    const wishlist = isFav 
      ? currentUser.wishlist.filter(id => id !== productId)
      : [...currentUser.wishlist, productId];
    
    setCurrentUser({ ...currentUser, wishlist });
  };

  // Wallet and Rewards
  const addWalletFunds = (amount: number, desc = 'Recharge de compte') => {
    if (!currentUser) return;
    const newBalance = currentUser.walletBalance + amount;
    
    // Save transaction in memory / logs for simulated history
    const transactionId = 'tx-' + Date.now().toString();
    const newTx: WalletTransaction = {
      id: transactionId,
      type: 'credit',
      amount,
      description: desc,
      date: new Date().toISOString().split('T')[0],
    };
    
    // Quick local storage tx logs list
    const savedTxs = localStorage.getItem(`afrishop_transactions_${currentUser.id}`);
    const txsList = savedTxs ? JSON.parse(savedTxs) : [];
    txsList.unshift(newTx);
    localStorage.setItem(`afrishop_transactions_${currentUser.id}`, JSON.stringify(txsList));

    setCurrentUser({
      ...currentUser,
      walletBalance: newBalance,
    });
  };

  const loyaltyPointsToWallet = () => {
    if (!currentUser || currentUser.loyaltyPoints <= 0) return;
    // 10 loyalty points = 1 MAD
    const value = Math.floor(currentUser.loyaltyPoints / 10);
    if (value <= 0) return;

    setCurrentUser({
      ...currentUser,
      walletBalance: currentUser.walletBalance + value,
      loyaltyPoints: currentUser.loyaltyPoints % 10,
    });
    
    addWalletFunds(value, 'Conversion de points fidélité');
  };

  // Cart Functions
  const addToCart = (product: Product, quantity: number, color?: string, size?: string) => {
    // Check variant stock bounds if variant selected
    let targetVariant = null;
    if (color || size) {
      targetVariant = product.variants.find(v => 
        (color ? v.value === color : true) && (size ? v.value === size : true)
      );
    }
    const availableStock = targetVariant ? targetVariant.stock : product.stock;
    if (availableStock <= 0) {
      return 'Rupture de stock pour ce modèle.';
    }

    // Generate unique composite ID for item line to distinguish same product with different variations
    const itemId = `${product.id}-${color || ''}-${size || ''}`;
    
    const existing = cart.find(it => it.id === itemId);
    if (existing) {
      const newQty = existing.quantity + quantity;
      if (newQty > availableStock) {
        return `Impossible d'ajouter plus d'articles. Stock maximum d'épargne: ${availableStock}`;
      }
      setCart(cart.map(it => it.id === itemId ? { ...it, quantity: newQty } : it));
    } else {
      if (quantity > availableStock) {
        return `Impossible d'ajouter plus. Stock libre: ${availableStock}`;
      }
      const cartLine: CartItem = {
        id: itemId,
        product,
        selectedColor: color ? product.variants.find(v => v.type === 'color' && v.value === color) : undefined,
        selectedSize: size ? product.variants.find(v => v.type === 'size' && v.value === size) : undefined,
        quantity,
      };
      setCart([...cart, cartLine]);
    }
    return '';
  };

  const updateCartItemQty = (itemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(cart.map(it => it.id === itemId ? { ...it, quantity: qty } : it));
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(it => it.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Promo Coupon application
  const applyCoupon = (code: string) => {
    const coupon = INITIAL_COUPONS.find(c => c.code.toUpperCase() === code.toUpperCase());
    if (!coupon) {
      return { success: false, message: 'Code promo invalide.' };
    }
    
    const subtotal = cart.reduce((sum, line) => {
      const price = line.product.discountedPrice || line.product.price;
      return sum + (price * line.quantity);
    }, 0);

    if (subtotal < coupon.minOrderAmount) {
      return { 
        success: false, 
        message: `Le montant minimum du panier pour ce code est de ${coupon.minOrderAmount} MAD.` 
      };
    }

    setAppliedCoupon(coupon);
    return { success: true, message: 'Code promo appliqué avec succès !' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Convert & Format Prices dynamically
  const formatPrice = (amountInMAD: number): string => {
    const rate = EXCHANGE_RATES.rates[currency] || 1;
    const converted = amountInMAD * rate;
    const symbol = CURRENCY_SYMBOLS[currency] || 'MAD';

    const formatter = new Intl.NumberFormat(language === 'ar' ? 'ar-MA' : 'fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

    return `${formatter.format(converted)} ${symbol}`;
  };

  const convertPrice = (amountInMAD: number): number => {
    const rate = EXCHANGE_RATES.rates[currency] || 1;
    return amountInMAD * rate;
  };

  // Order Operations
  const checkoutOrder = async (shippingAddress: Address, paymentMethod: string, paymentDetails?: any): Promise<Order> => {
    const subtotal = cart.reduce((sum, line) => {
      const price = line.product.discountedPrice || line.product.price;
      return sum + (price * line.quantity);
    }, 0);

    const shipOption = shippingOptions.find(s => s.id === selectedShippingId) || shippingOptions[0] || SHIPPING_OPTIONS[0];
    
    // Free shipping check
    const shippingCost = subtotal >= shipOption.freeShippingThreshold ? 0 : shipOption.price;

    let discount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.type === 'percentage') {
        discount = subtotal * (appliedCoupon.value / 100);
      } else {
        discount = appliedCoupon.value;
      }
    }

    const total = subtotal + shippingCost - discount;

    const orderNumber = 'AFR-' + Math.floor(100000 + Math.random() * 900000);
    const newOrder: Order = {
      id: 'ord-' + Date.now().toString(),
      orderNumber,
      userId: currentUser?.id,
      guestEmail: currentUser ? undefined : shippingAddress.email,
      items: cart.map(it => ({
        productId: it.product.id,
        productName: it.product.name.fr,
        thumbnail: it.product.thumbnail,
        color: it.selectedColor?.value,
        size: it.selectedSize?.value,
        quantity: it.quantity,
        price: it.product.discountedPrice || it.product.price,
      })),
      shippingAddress,
      shippingMethod: {
        name: shipOption.name,
        price: shippingCost,
        estimatedDays: shipOption.estimatedDays,
      },
      paymentMethod,
      paymentStatus: paymentMethod === 'cash' ? 'pending' : 'paid',
      orderStatus: 'pending',
      subtotal,
      shippingCost,
      discount,
      total,
      statusHistory: [
        { status: 'pending', date: new Date().toISOString().split('T')[0], note: 'Commande reçue avec succès.' }
      ],
      createdAt: new Date().toISOString().split('T')[0],
    };

    // Deduct stock levels of products/variants
    const updatedProducts = products.map(p => {
      const orderLines = cart.filter(it => it.product.id === p.id);
      if (orderLines.length === 0) return p;

      let newGeneralStock = p.stock;
      const newVariants = p.variants.map(v => {
        const matchingLine = orderLines.find(line => 
          (line.selectedColor?.id === v.id) || (line.selectedSize?.id === v.id)
        );
        if (matchingLine) {
          return { ...v, stock: Math.max(0, v.stock - matchingLine.quantity) };
        }
        return v;
      });

      orderLines.forEach(line => {
        newGeneralStock = Math.max(0, newGeneralStock - line.quantity);
      });

      return {
        ...p,
        stock: newGeneralStock,
        variants: newVariants,
        salesCount: p.salesCount + orderLines.reduce((acc, l) => acc + l.quantity, 0),
      };
    });

    setProductsState(updatedProducts);
    
    // Add order to orders pool
    const newOrdersList = [newOrder, ...orders];
    setOrdersState(newOrdersList);

    // Dynamic receipt sync to customer text-inbox messages for high-end tracking
    const receiptMessageText = `🧾 REÇU AUTOMATIQUE DE COMMANDE N° ${newOrder.orderNumber}
- Bénéficiaire: ${shippingAddress.firstName} ${shippingAddress.lastName}
- Destination: ${shippingAddress.address || shippingAddress.city}, ${shippingAddress.city} (${shippingAddress.country.toUpperCase()})
- Contact: ${shippingAddress.phone || 'N/A'}
- Articles commandés:
${newOrder.items.map(it => `  • ${it.productName} (x${it.quantity}) - ${it.price} MAD`).join('\n')}
-----------------------------
• Sous-total: ${subtotal} MAD
• Frais de livraison: ${shippingCost} MAD
• Réductions Coupon: ${discount} MAD
• TOTAL REÇU ACQUITTÉ: ${total} MAD
-----------------------------
Fait à Casablanca, le ${new Date().toISOString().split('T')[0]}. Ce document est une preuve d'achat officielle.`;

    try {
      const savedCusts = localStorage.getItem('afrishop_all_customers');
      const emailToMatch = currentUser?.email || shippingAddress.email;
      let allCusts = savedCusts ? JSON.parse(savedCusts) : [];
      let found = false;

      allCusts = allCusts.map((c: any) => {
        if (c.email.toLowerCase() === emailToMatch.toLowerCase()) {
          found = true;
          return {
            ...c,
            messages: [
              {
                id: 'msg-rec-' + Date.now(),
                sender: 'Direction AfriShop (Reçu Officiel)',
                text: receiptMessageText,
                date: new Date().toISOString().split('T')[0]
              },
              ...(c.messages || [])
            ]
          };
        }
        return c;
      });

      if (!found && emailToMatch) {
        allCusts.push({
          id: 'cust-' + Date.now().toString().substr(4, 8),
          firstName: shippingAddress.firstName,
          lastName: shippingAddress.lastName,
          email: emailToMatch,
          phone: shippingAddress.phone || '',
          role: 'customer',
          walletBalance: 0,
          loyaltyPoints: 0,
          dateJoined: new Date().toISOString().split('T')[0],
          messages: [
            {
              id: 'msg-rec-' + Date.now(),
              sender: 'Direction AfriShop (Reçu Officiel)',
              text: receiptMessageText,
              date: new Date().toISOString().split('T')[0]
            }
          ]
        });
      }

      localStorage.setItem('afrishop_all_customers', JSON.stringify(allCusts));
    } catch (e) {
      console.error('Error syncing receipt to customer inbox', e);
    }

    // If customer logged UI
    if (currentUser) {
      // Award loyalty points: 1 point per 50 MAD spent
      const gainedPoints = Math.floor(total / 50);
      
      const updatedUser: User = {
        ...currentUser,
        walletBalance: paymentMethod === 'wallet' ? currentUser.walletBalance - total : currentUser.walletBalance,
        loyaltyPoints: currentUser.loyaltyPoints + gainedPoints,
        orders: [newOrder, ...(currentUser.orders || [])],
      };
      setCurrentUser(updatedUser);
    }

    // Clear cart
    clearCart();

    return newOrder;
  };

  const trackOrder = (orderNum: string, email: string): Order | null => {
    const normalizedNum = orderNum.toUpperCase().trim();
    const normalizedEmail = email.toLowerCase().trim();
    
    const found = orders.find(o => 
      o.orderNumber === normalizedNum && 
      (o.shippingAddress.email.toLowerCase().trim() === normalizedEmail || 
       (currentUser && currentUser.email.toLowerCase() === normalizedEmail))
    );
    
    return found || null;
  };

  return (
    <AppContext.Provider value={{
      currentView,
      currentParams,
      navigate,
      language,
      setLanguage,
      currency,
      setCurrency,
      settings,
      setSettings,
      categories,
      setCategories,
      brands,
      setBrands,
      products,
      setProducts,
      coupons,
      
      currentUser,
      login,
      registerUser,
      logout,
      updateProfile,
      addAddress,
      editAddress,
      deleteAddress,
      setDefaultAddress,
      toggleWishlist,
      addWalletFunds,
      loyaltyPointsToWallet,

      cart,
      addToCart,
      updateCartItemQty,
      removeFromCart,
      clearCart,
      appliedCoupon,
      applyCoupon,
      removeCoupon,

      shippingOptions,
      selectedShippingId,
      setSelectedShippingId,
      checkoutOrder,
      orders,
      setOrders,
      trackOrder,

      formatPrice,
      convertPrice,
      t,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
};
