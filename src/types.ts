export type Language = 'fr' | 'en' | 'ar';
export type Currency = 'MAD' | 'XOF' | 'EUR' | 'USD' | 'GBP';

export interface AppSettings {
  appName: string;
  phone: string;
  email: string;
  address: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  whatsappNumber: string;
  appStoreUrl: string;
  playStoreUrl: string;
  popupImage: string;
  popupActive: boolean;
  popupLink: string;
  facebookUrl?: string;
  instagramUrl?: string;
  twitterUrl?: string;
  telegramUrl?: string;
  tiktokUrl?: string;
  salesSections?: string[];
  maintenanceMode?: boolean;
  faviconUrl?: string;
  disableWebSearch?: boolean;
  receiptLogoUrl?: string;
  receiptHeader?: string;
  receiptSubheader?: string;
  receiptHub?: string;
  receiptSenderInfo?: string;
  receiptFooter?: string;
  headerBgColor?: string;
  subheaderBgColor?: string;
  buttonBgColor?: string;
  sectionBgColor?: string;
  notificationBgColor?: string;
  appInterfaceBgColor?: string;
  darkModeEnabled?: boolean;
}

export interface Category {
  id: string;
  name: { fr: string; en: string; ar: string };
  slug: string;
  icon?: string;
  parentId?: string | null;
  level: number;
  order: number;
  productCount: number;
  subcategories?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string;
  productCount: number;
}

export interface ProductVariant {
  id: string;
  type: 'color' | 'size';
  name: string;
  value: string; // "Rouge", "S", "L"
  colorCode?: string; // hex
  price: number;
  discountedPrice?: number;
  stock: number;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: { fr: string; en: string; ar: string };
  slug: string;
  shortDescription: { fr: string; en: string; ar: string };
  longDescription: { fr: string; en: string; ar: string };
  price: number;
  discountedPrice?: number;
  discountStartDate?: string;
  discountEndDate?: string;
  tax: number;
  images: string[];
  thumbnail: string;
  categoryId: string;
  subCategoryId?: string;
  brandId: string;
  sku: string;
  stock: number;
  weight: number;
  dimensions: { length: number; width: number; height: number };
  tags: string[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  salesCount: number;
  viewCount: number;
  isActive: boolean;
  isFeatured: boolean;
  isDealOfDay: boolean;
  productType: 'physical' | 'digital';
}

export interface CartItem {
  id: string;
  product: Product;
  selectedColor?: ProductVariant;
  selectedSize?: ProductVariant;
  quantity: number;
}

export interface Address {
  id: string;
  label: string; // Maison, Bureau
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  postalCode: string;
  address: string;
  isDefault: boolean;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderStatusHistoryItem {
  status: OrderStatus;
  date: string;
  note: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  guestEmail?: string;
  items: {
    productId: string;
    productName: string;
    thumbnail: string;
    color?: string;
    size?: string;
    quantity: number;
    price: number;
  }[];
  shippingAddress: Address;
  shippingMethod: {
    name: string;
    price: number;
    estimatedDays: number;
  };
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: OrderStatus;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  trackingNumber?: string;
  deliveryMan?: string;
  statusHistory: OrderStatusHistoryItem[];
  createdAt: string;
}

export interface Coupon {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  avatar?: string;
  walletBalance: number;
  loyaltyPoints: number;
  addresses: Address[];
  wishlist: string[]; // productIds
  orders: Order[];
}
