import { useEffect, useMemo, useState, type ReactNode } from 'react';
import bloxFruitArt from './assets/blox-fruits.svg';
import logoArt from './assets/logo.svg';

type Role = 'buyer' | 'seller';
type OrderStatus = 'paid' | 'packing' | 'shipping' | 'completed' | 'cancelled';
type CheckoutStage = 'payment' | 'otp';

interface PricingTier {
  packs: number;
  price: number;
}

interface Product {
  id: string;
  name: string;
  image: string;
  description: string;
  tagline: string;
  accent: string;
  visible: boolean;
  inStock: boolean;
  limited: boolean;
  pricingTiers: PricingTier[];
  discount: number;
}

interface CartItem {
  id: string;
  product: Product;
  packCount: number;
  bundlePrice: number;
  bundleCount: number;
}

interface Order {
  id: string;
  buyerName: string;
  items: CartItem[];
  total: number;
  paymentRef: string;
  status: OrderStatus;
  date: string;
  cancelReason?: string;
  refundAmount?: number;
}

interface User {
  id: string;
  name: string;
  role: Role;
}

interface Checkout {
  source: 'cart' | 'buyNow';
  items: CartItem[];
  total: number;
  stage: CheckoutStage;
  hasPaid: boolean;
  paymentRef: string;
  otp: string;
  otpInput: string;
}

interface ComplaintReply {
  message: string;
  date: string;
}

interface Complaint {
  id: string;
  customerName: string;
  message: string;
  status: 'open' | 'resolved';
  date: string;
  replies: ComplaintReply[];
}

interface CardWish {
  id: string;
  customerName: string;
  cardName: string;
  note: string;
  date: string;
}

interface Announcement {
  id: string;
  message: string;
  date: string;
}

interface PollOption {
  id: string;
  label: string;
  votes: string[];
}

interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  createdAt: string;
  active: boolean;
}

interface RarityTier {
  name: string;
  color: string;
  bg: string;
  text: string;
  rate: string;
  examples: string[];
}

const rarityInfo: Record<string, RarityTier[]> = {
  'demon-slayer': [
    {
      name: 'Mythic / Legendary',
      color: 'from-yellow-400 to-orange-500',
      bg: 'bg-yellow-400/10 border-yellow-400/30',
      text: 'text-yellow-200',
      rate: '~5% - 8% (1 in 8 packs)',
      examples: ['Yoriichi', 'Muzan', 'Demon King Tanjiro'],
    },
    {
      name: 'Upper Rank / High-Hashira',
      color: 'from-purple-400 to-pink-500',
      bg: 'bg-purple-400/10 border-purple-400/30',
      text: 'text-purple-200',
      rate: '~15% - 20% (1 in 1 slot)',
      examples: [
        'Kokushibo', 'Doma', 'Akaza', 'Gyomei', 'Hantengu', 'Nakime', 'Gyokko',
        'Sanemi', 'Giyu', 'Obanai', 'Rengoku', 'Muichiro', 'Kaigaku', 'Daki & Gyutaro',
        'Tanjiro (End)', 'Kanao', 'Genya', 'Mitsuri', 'Tengen', 'Shinobu',
      ],
    },
    {
      name: 'Lower Rank / Mid-Tier',
      color: 'from-blue-400 to-cyan-500',
      bg: 'bg-blue-400/10 border-blue-400/30',
      text: 'text-blue-200',
      rate: '~30% (3 per pack)',
      examples: [
        'Enmu', 'Rokuro', 'Wakuraba', 'Mukago', 'Rui', 'Kamanue', 'Ubume',
        'Hairo', 'Kyogai', 'Susamaru', 'Yahaba', 'Inosuke', 'Zenitsu',
        'Nezuko', 'Tamayo', 'Yushiro',
      ],
    },
    {
      name: 'Common',
      color: 'from-green-400 to-emerald-500',
      bg: 'bg-green-400/10 border-green-400/30',
      text: 'text-green-200',
      rate: '~45% - 50% (6–8 per pack)',
      examples: [
        'Murata', 'Aoi Kanzaki', 'The Hand Demon', 'Spider Mother', 'Spider Father',
        'Spider Brother', 'Spider Sister', 'Sumi Nakadera', 'Kiyo Terauchi',
        'Naho Takada', 'Sakonji Urokodaki', 'Jigoro Kuwajima', 'Shinjuro Rengoku',
      ],
    },
  ],
  'dragon-ball-z': [
    {
      name: 'Mythic / Legendary',
      color: 'from-yellow-400 to-orange-500',
      bg: 'bg-yellow-400/10 border-yellow-400/30',
      text: 'text-yellow-200',
      rate: '~5% - 8% (1 in 8 packs)',
      examples: ['Zeno', 'Grand Priest', 'Whis / Vados', 'Beerus / Champa', 'UI Goku', 'UE Vegeta', 'Gogeta / Vegito', 'Broly (LSSJ)', 'Frieza (Black)'],
    },
    {
      name: 'Upper Rank / Rare',
      color: 'from-purple-400 to-pink-500',
      bg: 'bg-purple-400/10 border-purple-400/30',
      text: 'text-purple-200',
      rate: '~15% - 20% (1 per pack)',
      examples: [
        'Goku (SSJ/3/God)', 'Vegeta (SSJ/Blue)', 'Gohan (Beast/Ult)', 'Piccolo (Orange)',
        'Frieza (Final/Golden)', 'Cell (Perfect)', 'Kid Buu', 'Hit', 'Jiren',
        'Trunks (SSJ/Sword)', 'Goku Black (Rosé)',
      ],
    },
    {
      name: 'Lower Rank / Uncommon',
      color: 'from-blue-400 to-cyan-500',
      bg: 'bg-blue-400/10 border-blue-400/30',
      text: 'text-blue-200',
      rate: '~30% (3 per pack)',
      examples: [
        'Krillin', 'Tien Shinhan', 'Yamcha', 'Android 17 & 18', 'Captain Ginyu',
        'Zarbon & Dodoria', 'Goten & Trunks (Kids)', 'Raditz', 'Nappa',
        'Cabba / Caulifla / Kale', 'Dr. Gero',
      ],
    },
    {
      name: 'Common',
      color: 'from-green-400 to-emerald-500',
      bg: 'bg-green-400/10 border-green-400/30',
      text: 'text-green-200',
      rate: '~45% - 50% (6–8 per pack)',
      examples: [
        'Saibamen', 'Cell Juniors', 'Frieza Force Soldiers', 'Master Roshi',
        'Mr. Satan (Hercule)', 'Videl', 'Bulma', 'Chi-Chi', 'Yajirobe',
        'Puar & Oolong', 'Korin',
      ],
    },
  ],
  'blox-fruits': [
    {
      name: 'Mythic / Legendary',
      color: 'from-yellow-400 to-orange-500',
      bg: 'bg-yellow-400/10 border-yellow-400/30',
      text: 'text-yellow-200',
      rate: '~5% (1 in 20 packs)',
      examples: ['Kitsune', 'Leopard', 'Dragon', 'Spirit', 'Control', 'Venom', 'Dough', 'Mammoth', 'T-Rex'],
    },
    {
      name: 'Upper Rank / Rare',
      color: 'from-purple-400 to-pink-500',
      bg: 'bg-purple-400/10 border-purple-400/30',
      text: 'text-purple-200',
      rate: '~15% (1-2 per pack)',
      examples: ['Buddha', 'Portal', 'Blizzard', 'Rumble', 'Sound', 'Shadow', 'Gravity', 'Pain', 'Phoenix'],
    },
    {
      name: 'Lower Rank / Uncommon',
      color: 'from-blue-400 to-cyan-500',
      bg: 'bg-blue-400/10 border-blue-400/30',
      text: 'text-blue-200',
      rate: '~30% (3-4 per pack)',
      examples: ['Magma', 'Light', 'Ice', 'Dark', 'Ghost', 'Quake', 'Love', 'Spider', 'Barrier', 'Rubber'],
    },
    {
      name: 'Common',
      color: 'from-green-400 to-emerald-500',
      bg: 'bg-green-400/10 border-green-400/30',
      text: 'text-green-200',
      rate: '~50% (6 per pack)',
      examples: ['Rocket', 'Spin', 'Chop', 'Spring', 'Bomb', 'Spike', 'Flame', 'Falcon', 'Diamond', 'Sand'],
    },
  ],
};

const SELLER_ID = ['0', '6', '9'].join('');
const UPI_ID = '8828251796@fam';
const UPI_NAME = 'Saamarth Sharma';

const cardImageSources = {
  bloxFruits: bloxFruitArt,
  dragonBall: 'https://wallpapers.com/images/hd/goku-super-saiyan-dragon-ball-super-gb8jhwnnhsbvz3vu.jpg',
  demonSlayer: 'https://images7.alphacoders.com/140/1401162.jpg',
};

const defaultPricing: PricingTier[] = [
  { packs: 1, price: 50 },
  { packs: 2, price: 70 },
  { packs: 3, price: 80 },
  { packs: 4, price: 90 },
  { packs: 5, price: 100 },
];

const productsSeed: Product[] = [
  {
    id: 'demon-slayer',
    name: 'Demon Slayer',
    image: cardImageSources.demonSlayer,
    description: 'Sword forms, hashira pulls, and high-rarity character art.',
    tagline: 'All-out war edition',
    accent: 'from-emerald-300 to-lime-500',
    visible: true,
    inStock: true,
    limited: false,
    pricingTiers: [...defaultPricing],
    discount: 0,
  },
  {
    id: 'dragon-ball-z',
    name: 'Dragon Ball Z',
    image: cardImageSources.dragonBall,
    description: 'Power-up packs with Saiyan energy, rivals, and legendary battles.',
    tagline: 'Limit break pulls',
    accent: 'from-lime-300 to-yellow-400',
    visible: true,
    inStock: true,
    limited: false,
    pricingTiers: [...defaultPricing],
    discount: 0,
  },
  {
    id: 'blox-fruits',
    name: 'Blox Fruit',
    image: cardImageSources.bloxFruits,
    description: 'Fruit, sword, and sea adventure card packs for collectors.',
    tagline: 'Fruit hunter series',
    accent: 'from-green-300 to-cyan-300',
    visible: true,
    inStock: true,
    limited: false,
    pricingTiers: [...defaultPricing],
    discount: 0,
  },
];

const emptyNewCard = {
  name: '',
  description: '',
  tagline: '',
  image: '',
  limited: false,
  pricingTiers: [...defaultPricing] as PricingTier[],
  discount: 0,
};

const loadStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const makeId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

const loadProducts = () => {
  const stored = loadStorage<Product[]>('manga-munch-products', productsSeed);
  const seeded = productsSeed.map((seed) => ({
    ...seed,
    visible: stored.find((product) => product.id === seed.id)?.visible ?? seed.visible,
    inStock: stored.find((product) => product.id === seed.id)?.inStock ?? seed.inStock,
    limited: stored.find((product) => product.id === seed.id)?.limited ?? seed.limited,
    pricingTiers: stored.find((product) => product.id === seed.id)?.pricingTiers ?? [...seed.pricingTiers],
    discount: stored.find((product) => product.id === seed.id)?.discount ?? seed.discount,
  }));
    const customProducts = stored.filter((product) => !productsSeed.some((seed) => seed.id === product.id)).map(p => ({
      ...p,
      discount: p.discount ?? 0,
      pricingTiers: p.pricingTiers ?? [...defaultPricing],
    }));
    return [...seeded, ...customProducts];
};

const resolveProductImage = (product: Product) => productsSeed.find((seed) => seed.id === product.id)?.image ?? product.image;

export default function App() {
  const [products, setProducts] = useState<Product[]>(loadProducts);
  const [orders, setOrders] = useState<Order[]>(() => loadStorage('manga-munch-orders', []));
  const [complaints, setComplaints] = useState<Complaint[]>(() => loadStorage('manga-munch-complaints', []));
  const [wishes, setWishes] = useState<CardWish[]>(() => loadStorage('manga-munch-wishes', []));
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => loadStorage('manga-munch-announcements', []));
  const [deletedProducts, setDeletedProducts] = useState<Product[]>(() => loadStorage('manga-munch-deleted-items', []));
  const [customImages, setCustomImages] = useState<Record<string, string>>(() => loadStorage('manga-munch-card-images', {}));
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loginData, setLoginData] = useState({ id: '', name: '' });
  const [loginMode, setLoginMode] = useState<Role>('buyer');
  const [showLogin, setShowLogin] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showSellerPanel, setShowSellerPanel] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedTier, setSelectedTier] = useState<number | null>(null);
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [cancelReasons, setCancelReasons] = useState<Record<string, string>>({});
  const [complaintText, setComplaintText] = useState('');
  const [wishForm, setWishForm] = useState({ cardName: '', note: '' });
  const [announcementText, setAnnouncementText] = useState('');
  const [newCard, setNewCard] = useState(emptyNewCard);
  const [showSalesDb, setShowSalesDb] = useState(false);
  const [showWishStats, setShowWishStats] = useState(false);
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'all'>('all');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [complaintReplies, setComplaintReplies] = useState<Record<string, string>>({});
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [polls, setPolls] = useState<Poll[]>(() => loadStorage<Poll[]>('manga-munch-polls', []));
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [newPollOptions, setNewPollOptions] = useState(['', '', '']);
  const [showPolls, setShowPolls] = useState(false);
  const [nerfedCards, setNerfedCards] = useState<string[]>(() => loadStorage<string[]>('manga-munch-nerfs', []));
  const [buffedCards, setBuffedCards] = useState<string[]>(() => loadStorage<string[]>('manga-munch-buffs', []));
  const [rarityChanges, setRarityChanges] = useState<Record<string, string>>(() => loadStorage<Record<string, string>>('manga-munch-rarity-changes', {}));
  const [showNerfPanel, setShowNerfPanel] = useState(false);
  const [showBuffPanel, setShowBuffPanel] = useState(false);
  const [showRarityPanel, setShowRarityPanel] = useState(false);
  const [nerfInput, setNerfInput] = useState('');
  const [buffInput, setBuffInput] = useState('');
  const [rarityCardInput, setRarityCardInput] = useState('');
  const [rarityTargetInput, setRarityTargetInput] = useState('Common');

  const particles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, index) => ({
        id: index,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 5}s`,
        duration: `${5 + Math.random() * 7}s`,
      })),
    [],
  );

  useEffect(() => {
    localStorage.setItem('manga-munch-products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('manga-munch-orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('manga-munch-complaints', JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    localStorage.setItem('manga-munch-wishes', JSON.stringify(wishes));
  }, [wishes]);

  useEffect(() => {
    localStorage.setItem('manga-munch-announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('manga-munch-deleted-items', JSON.stringify(deletedProducts));
  }, [deletedProducts]);

  useEffect(() => {
    localStorage.setItem('manga-munch-card-images', JSON.stringify(customImages));
  }, [customImages]);

  useEffect(() => {
    localStorage.setItem('manga-munch-polls', JSON.stringify(polls));
  }, [polls]);

  useEffect(() => {
    localStorage.setItem('manga-munch-nerfs', JSON.stringify(nerfedCards));
  }, [nerfedCards]);

  useEffect(() => {
    localStorage.setItem('manga-munch-buffs', JSON.stringify(buffedCards));
  }, [buffedCards]);

  useEffect(() => {
    localStorage.setItem('manga-munch-rarity-changes', JSON.stringify(rarityChanges));
  }, [rarityChanges]);

  const isNerfed = (cardName: string) =>
    nerfedCards.some((n) => n.toLowerCase() === cardName.toLowerCase());

  const isBuffed = (cardName: string) =>
    buffedCards.some((b) => b.toLowerCase() === cardName.toLowerCase());

  const addNerf = () => {
    const trimmed = nerfInput.trim();
    if (!trimmed) {
      notify('Enter a card name to nerf.', 'error');
      return;
    }
    if (isNerfed(trimmed)) {
      notify(`${trimmed} is already nerfed.`, 'error');
      return;
    }
    setNerfedCards((current) => [...current, trimmed]);
    setBuffedCards((current) => current.filter((b) => b.toLowerCase() !== trimmed.toLowerCase()));
    setNerfInput('');
    notify(`${trimmed} marked as NERFED.`);
  };

  const removeNerf = (name: string) => {
    setNerfedCards((current) => current.filter((n) => n !== name));
    notify(`Nerf removed from ${name}.`);
  };

  const addBuff = () => {
    const trimmed = buffInput.trim();
    if (!trimmed) {
      notify('Enter a card name to buff.', 'error');
      return;
    }
    if (isBuffed(trimmed)) {
      notify(`${trimmed} is already buffed.`, 'error');
      return;
    }
    setBuffedCards((current) => [...current, trimmed]);
    setNerfedCards((current) => current.filter((n) => n.toLowerCase() !== trimmed.toLowerCase()));
    setBuffInput('');
    notify(`${trimmed} marked as BUFFED.`);
  };

  const removeBuff = (name: string) => {
    setBuffedCards((current) => current.filter((b) => b !== name));
    notify(`Buff removed from ${name}.`);
  };

  const rarityTierNames = ['Mythic / Legendary', 'Upper Rank / Rare', 'Lower Rank / Uncommon', 'Common'];

  const changeCardRarity = () => {
    const trimmed = rarityCardInput.trim();
    if (!trimmed) {
      notify('Enter a card name.', 'error');
      return;
    }
    setRarityChanges((current) => ({ ...current, [trimmed.toLowerCase()]: rarityTargetInput }));
    setRarityCardInput('');
    notify(`${trimmed} rarity changed to ${rarityTargetInput}.`);
  };

  const removeRarityChange = (name: string) => {
    setRarityChanges((current) => {
      const copy = { ...current };
      delete copy[name];
      return copy;
    });
    notify(`Rarity restored for ${name}.`);
  };

  const getCardRarityChange = (cardName: string) =>
    rarityChanges[cardName.toLowerCase()] ?? null;

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const getProductDiscountedPrice = (product: Product, originalPrice: number) => {
    const disc = product.discount ?? 0;
    if (disc <= 0) return originalPrice;
    return Math.round(originalPrice * (1 - disc / 100));
  };

  const visibleProducts = products.filter((product) => product.visible);
  const cartTotal = cart.reduce((sum, item) => sum + getProductDiscountedPrice(item.product, item.bundlePrice) * item.bundleCount, 0);
  const cartPackCount = cart.reduce((sum, item) => sum + item.packCount * item.bundleCount, 0);
  const revenue = orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0);
  const completedRevenue = orders.filter((order) => order.status === 'completed').reduce((sum, order) => sum + order.total, 0);
  const latestAnnouncement = announcements[0];
  const getProductImage = (product: Product) => customImages[product.id] ?? resolveProductImage(product);
  const getProductImageClass = (product: Product, base: string) =>
    `${base} ${product.id === 'blox-fruits' ? 'bg-white object-contain p-5' : 'object-cover'}`;
  const getCurrentProduct = (productId: string) => products.find((product) => product.id === productId);
  const isProductPurchasable = (productId: string) => {
    const product = getCurrentProduct(productId);
    return Boolean(product?.visible && product.inStock);
  };
  const areItemsPurchasable = (items: CartItem[]) => items.every((item) => isProductPurchasable(item.product.id));

  const upiPayload = checkout
    ? `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${checkout.total}&cu=INR&tn=${encodeURIComponent(
        'Vytera card pack order',
      )}`
    : '';
  const qrUrl = checkout
    ? `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(upiPayload)}`
    : '';

  const notify = (message: string, type: 'success' | 'error' = 'success') => setNotification({ message, type });

  const openLogin = (mode: Role = 'buyer') => {
    setLoginMode(mode);
    setLoginData({ id: '', name: '' });
    setShowLogin(true);
  };

  const handleLogin = () => {
    const trimmedId = loginData.id.trim();
    if (loginMode === 'seller') {
      if (trimmedId !== SELLER_ID) {
        notify('Invalid seller access code.', 'error');
        return;
      }

      setUser({ id: SELLER_ID, name: 'Seller', role: 'seller' });
      setShowLogin(false);
      setShowSellerPanel(true);
      setLoginData({ id: '', name: '' });
      notify('Seller access unlocked.');
      return;
    }

    const buyerName = loginData.name.trim();
    if (!buyerName) {
      notify('Enter your name to continue.', 'error');
      return;
    }

    setUser({ id: makeId('BUYER'), name: buyerName, role: 'buyer' });
    setShowLogin(false);
    setLoginData({ id: '', name: '' });
    notify('Buyer login complete.');
  };

  const logout = () => {
    setUser(null);
    setShowSellerPanel(false);
    setCheckout(null);
    notify('Logged out.');
  };

  const requireBuyer = () => {
    if (!user) {
      openLogin('buyer');
      notify('Login first, then payment and OTP will unlock checkout.', 'error');
      return false;
    }
    if (user.role === 'seller') {
      notify('Seller account is for management. Login as buyer to purchase.', 'error');
      return false;
    }
    return true;
  };

  const selectedTierData = selectedTier === null || !selectedProduct ? null : selectedProduct.pricingTiers?.[selectedTier] ?? null;

  const addToCart = () => {
    if (!selectedProduct || !selectedTierData) {
      notify('Choose a pack amount first.', 'error');
      return;
    }

    if (!isProductPurchasable(selectedProduct.id)) {
      notify(`${selectedProduct.name} is out of stock right now.`, 'error');
      return;
    }

    const itemId = `${selectedProduct.id}-${selectedTierData.packs}`;
    setCart((current) => {
      const existing = current.find((item) => item.id === itemId);
      if (existing) {
        return current.map((item) => (item.id === itemId ? { ...item, bundleCount: item.bundleCount + 1 } : item));
      }
      return [
        ...current,
        {
          id: itemId,
          product: selectedProduct,
          packCount: selectedTierData.packs,
          bundlePrice: selectedTierData.price,
          bundleCount: 1,
        },
      ];
    });

    notify(`${selectedProduct.name} ${selectedTierData.packs}-pack added to cart.`);
    setSelectedProduct(null);
    setSelectedTier(null);
  };

  const startCheckout = (items: CartItem[], source: 'cart' | 'buyNow') => {
    if (!requireBuyer()) return;
    if (!items.length) {
      notify('Your cart is empty.', 'error');
      return;
    }
    if (!areItemsPurchasable(items)) {
      notify('One or more packs are hidden or out of stock. Remove them before checkout.', 'error');
      return;
    }

    setCheckout({
      source,
      items,
      total: items.reduce((sum, item) => sum + getProductDiscountedPrice(item.product, item.bundlePrice) * item.bundleCount, 0),
      stage: 'payment',
      hasPaid: false,
      paymentRef: '',
      otp: '',
      otpInput: '',
    });
    setShowCart(false);
    setSelectedProduct(null);
    setSelectedTier(null);
  };

  const buyNow = () => {
    if (!selectedProduct || !selectedTierData) {
      notify('Choose a pack amount first.', 'error');
      return;
    }

    if (!isProductPurchasable(selectedProduct.id)) {
      notify(`${selectedProduct.name} is out of stock right now.`, 'error');
      return;
    }

    startCheckout(
      [
        {
          id: `${selectedProduct.id}-${selectedTierData.packs}`,
          product: selectedProduct,
          packCount: selectedTierData.packs,
          bundlePrice: selectedTierData.price,
          bundleCount: 1,
        },
      ],
      'buyNow',
    );
  };

  const continueToOtp = () => {
    if (!checkout) return;
    if (!checkout.hasPaid) {
      notify('Confirm that you have paid before continuing.', 'error');
      return;
    }
    if (checkout.paymentRef.trim().length < 6) {
      notify('Enter a valid payment or UPI reference ID.', 'error');
      return;
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setCheckout({ ...checkout, stage: 'otp', otp, otpInput: '' });
    notify(`Demo OTP sent: ${otp}`);
  };

  const placeOrder = () => {
    if (!checkout || !user || user.role !== 'buyer') return;
    if (checkout.otpInput.trim() !== checkout.otp) {
      notify('Wrong OTP. Order is still locked.', 'error');
      return;
    }

    const newOrder: Order = {
      id: makeId('MM'),
      buyerName: user.name,
      items: checkout.items,
      total: checkout.total,
      paymentRef: checkout.paymentRef.trim(),
      status: 'paid',
      date: new Date().toLocaleString(),
    };

    setOrders((current) => [newOrder, ...current]);
    if (checkout.source === 'cart') setCart([]);
    setCheckout(null);
    notify(`Order ${newOrder.id} placed after payment and OTP.`);
  };

  const removeFromCart = (itemId: string) => {
    setCart((current) => current.filter((item) => item.id !== itemId));
    notify('Cart item removed.');
  };

  const changeBundleCount = (itemId: string, direction: 1 | -1) => {
    setCart((current) =>
      current.map((item) => (item.id === itemId ? { ...item, bundleCount: Math.max(1, item.bundleCount + direction) } : item)),
    );
  };

  const toggleProductVisibility = (productId: string) => {
    setProducts((current) =>
      current.map((product) => (product.id === productId ? { ...product, visible: !product.visible } : product)),
    );
    notify('Pack visibility updated.');
  };

  const toggleProductStock = (productId: string) => {
    setProducts((current) =>
      current.map((product) => (product.id === productId ? { ...product, inStock: !product.inStock } : product)),
    );
    notify('Stock status updated.');
  };

  const toggleProductLimited = (productId: string) => {
    setProducts((current) =>
      current.map((product) => (product.id === productId ? { ...product, limited: !product.limited } : product)),
    );
    notify('Limited status updated.');
  };

  const deleteProductFromDatabase = (productId: string) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    setDeletedProducts((current) => (current.some((p) => p.id === productId) ? current : [...current, product]));
    setProducts((current) => current.filter((item) => item.id !== productId));
    setCart((current) => current.filter((item) => item.product.id !== productId));
    setCustomImages((current) => {
      const next = { ...current };
      delete next[productId];
      return next;
    });
    if (selectedProduct?.id === productId) {
      setSelectedProduct(null);
      setSelectedTier(null);
    }
    notify(`${product.name} deleted from database.`);
  };

  const restoreProduct = (productId: string) => {
    const product = deletedProducts.find((item) => item.id === productId);
    if (!product) return;

    setDeletedProducts((current) => current.filter((item) => item.id !== productId));
    setProducts((current) => [...current, product]);
    notify(`${product.name} restored.`);
  };

  const permanentDeleteProduct = (productId: string) => {
    setDeletedProducts((current) => current.filter((item) => item.id !== productId));
    notify('Item permanently removed.');
  };

  const setProductDiscount = (productId: string, percent: number) => {
    const clamped = Math.max(0, Math.min(90, percent));
    setProducts((current) =>
      current.map((product) => (product.id === productId ? { ...product, discount: clamped } : product)),
    );
    if (clamped > 0) notify(`${clamped}% discount applied.`);
    else notify('Discount removed.');
  };

  const updateProductPricingTier = (productId: string, index: number, price: number) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === productId
          ? {
              ...product,
              pricingTiers: product.pricingTiers.map((tier, i) => (i === index ? { ...tier, price: Math.max(1, price) } : tier)),
            }
          : product,
      ),
    );
  };

  const resetProductPricing = (productId: string) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === productId ? { ...product, pricingTiers: [...defaultPricing], discount: 0 } : product,
      ),
    );
    notify('Pricing reset to defaults.');
  };

  const addPoll = () => {
    if (!newPollQuestion.trim() || newPollOptions.filter((o) => o.trim()).length < 2) {
      notify('Add a question and at least 2 options.', 'error');
      return;
    }
    const poll: Poll = {
      id: makeId('POLL'),
      question: newPollQuestion.trim(),
      options: newPollOptions
        .filter((o) => o.trim())
        .map((o) => ({ id: makeId('OPT'), label: o.trim(), votes: [] })),
      createdAt: new Date().toLocaleString(),
      active: true,
    };
    setPolls((current) => [poll, ...current]);
    setNewPollQuestion('');
    setNewPollOptions(['', '', '']);
    notify('Poll created.');
  };

  const voteOnPoll = (pollId: string, optionId: string) => {
    if (!user || user.role === 'seller') {
      openLogin('buyer');
      notify('Login as buyer to vote.', 'error');
      return;
    }
    setPolls((current) =>
      current.map((poll) =>
        poll.id === pollId
          ? {
              ...poll,
              options: poll.options.map((opt) =>
                opt.id === optionId && !opt.votes.includes(user.id)
                  ? { ...opt, votes: [...opt.votes, user.id] }
                  : opt,
              ),
            }
          : poll,
      ),
    );
    notify('Vote recorded.');
  };

  const togglePoll = (pollId: string) => {
    setPolls((current) =>
      current.map((poll) => (poll.id === pollId ? { ...poll, active: !poll.active } : poll)),
    );
    notify('Poll status updated.');
  };

  const deletePoll = (pollId: string) => {
    setPolls((current) => current.filter((poll) => poll.id !== pollId));
    notify('Poll deleted.');
  };

  const addNewCard = () => {
    if (!newCard.name.trim() || !newCard.description.trim()) {
      notify('Add a card name and description first.', 'error');
      return;
    }

    const id = newCard.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || makeId('CARD');
    const uniqueId = products.some((product) => product.id === id) || deletedProducts.some((p) => p.id === id) ? makeId(id) : id;
    const product: Product = {
      id: uniqueId,
      name: newCard.name.trim(),
      image: newCard.image || cardImageSources.bloxFruits,
      description: newCard.description.trim(),
      tagline: newCard.tagline.trim() || 'New drop',
      accent: 'from-lime-300 to-emerald-400',
      visible: true,
      inStock: true,
      limited: newCard.limited,
      pricingTiers: [...(newCard.pricingTiers || defaultPricing)],
      discount: newCard.discount || 0,
    };

    setProducts((current) => [product, ...current]);
    setNewCard(emptyNewCard);
    notify('New card added to the store.');
  };

  const uploadNewCardImage = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      setNewCard((current) => ({ ...current, image: reader.result as string }));
      notify('New card image ready.');
    };
    reader.readAsDataURL(file);
  };

  const submitComplaint = () => {
    if (!user || user.role !== 'buyer') {
      openLogin('buyer');
      notify('Login as buyer to submit a complaint.', 'error');
      return;
    }
    if (!complaintText.trim()) {
      notify('Write your complaint first.', 'error');
      return;
    }

    setComplaints((current) => [
      { id: makeId('CMP'), customerName: user.name, message: complaintText.trim(), status: 'open', date: new Date().toLocaleString(), replies: [] },
      ...current,
    ]);
    setComplaintText('');
    notify('Complaint sent to seller.');
  };

  const replyToComplaint = (complaintId: string, replyMessage: string) => {
    if (!replyMessage.trim()) return;
    setComplaints((current) =>
      current.map((complaint) =>
        complaint.id === complaintId
          ? {
              ...complaint,
              replies: [...complaint.replies, { message: replyMessage.trim(), date: new Date().toLocaleString() }],
              status: 'open' as const,
            }
          : complaint,
      ),
    );
    notify('Reply sent.');
  };

  const submitWish = () => {
    if (!user || user.role !== 'buyer') {
      openLogin('buyer');
      notify('Login as buyer to wish for a new card.', 'error');
      return;
    }
    if (!wishForm.cardName.trim()) {
      notify('Tell us which card you want.', 'error');
      return;
    }

    setWishes((current) => [
      { id: makeId('WISH'), customerName: user.name, cardName: wishForm.cardName.trim(), note: wishForm.note.trim(), date: new Date().toLocaleString() },
      ...current,
    ]);
    setWishForm({ cardName: '', note: '' });
    notify('Wish sent to seller.');
  };

  const addAnnouncement = () => {
    if (!announcementText.trim()) {
      notify('Write an announcement first.', 'error');
      return;
    }
    setAnnouncements((current) => [{ id: makeId('ANN'), message: announcementText.trim(), date: new Date().toLocaleString() }, ...current]);
    setAnnouncementText('');
    notify('Announcement posted.');
  };

  const uploadCardImage = (productId: string, file?: File) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      setCustomImages((current) => ({ ...current, [productId]: reader.result as string }));
      notify('Card image updated.');
    };
    reader.readAsDataURL(file);
  };

  const deleteOrder = (orderId: string) => {
    setOrders((current) => current.filter((order) => order.id !== orderId));
    notify('Order deleted.');
  };

  const completeOrder = (orderId: string) => {
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status: 'completed' } : order)));
    notify('Order marked completed.');
  };

  const updateOrderStatus = (orderId: string, newStatus: 'packing' | 'shipping') => {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)),
    );
    notify(`Order status updated to ${newStatus}.`);
  };

  const cancelOrder = (orderId: string) => {
    const reason = cancelReasons[orderId]?.trim();
    if (!reason) {
      notify('Seller must enter a cancellation reason.', 'error');
      return;
    }
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? { ...order, status: 'cancelled', cancelReason: reason, refundAmount: order.total }
          : order,
      ),
    );
    setCancelReasons((current) => ({ ...current, [orderId]: '' }));
    notify('Order cancelled. Full cash refund of Rs ' + reason + ' processed.');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#020906] text-white selection:bg-lime-300 selection:text-green-950">
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(circle_at_15%_20%,rgba(34,197,94,0.2),transparent_30%),radial-gradient(circle_at_80%_5%,rgba(132,204,22,0.18),transparent_28%),linear-gradient(135deg,#020906,#052014_45%,#010302)]" />
      <div className="fixed inset-0 -z-10 overflow-hidden opacity-70">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="absolute h-1 w-1 rounded-full bg-lime-300 shadow-[0_0_22px_rgba(190,242,100,0.9)] animate-drift"
            style={{ left: particle.left, top: particle.top, animationDelay: particle.delay, animationDuration: particle.duration }}
          />
        ))}
      </div>

      {notification && (
        <div
          className={`fixed right-4 top-4 z-[70] max-w-sm rounded-2xl border px-5 py-4 shadow-2xl backdrop-blur-xl animate-toastIn ${
            notification.type === 'success'
              ? 'border-lime-300/40 bg-green-950/90 text-lime-100'
              : 'border-red-300/40 bg-red-950/90 text-red-100'
          }`}
        >
          {notification.message}
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-lime-300/10 bg-[#020906]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <button className="group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <img src={logoArt} alt="Hollow" className="h-12 w-auto sm:h-14" />
          </button>
          <div className="flex items-center gap-2 sm:gap-3">
            {user?.role === 'seller' && (
              <button
                onClick={() => setShowSellerPanel(true)}
                className="rounded-full border border-yellow-300/40 px-4 py-2 text-sm font-bold text-yellow-100 transition hover:bg-yellow-300/10"
              >
                Seller Panel
              </button>
            )}
            <button
              onClick={() => setShowCart(true)}
              className="rounded-full border border-lime-300/20 px-4 py-2 text-sm font-bold text-lime-100 transition hover:border-lime-200 hover:bg-lime-300/10"
            >
              Cart {cartPackCount ? `(${cartPackCount})` : ''}
            </button>
            {user ? (
              <button onClick={logout} className="rounded-full bg-lime-200 px-4 py-2 text-sm font-black text-green-950 transition hover:bg-white">
                Logout
              </button>
            ) : (
              <button
                onClick={() => openLogin('buyer')}
                className="rounded-full bg-lime-200 px-4 py-2 text-sm font-black text-green-950 transition hover:bg-white"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {latestAnnouncement && (
        <div className="relative z-30 border-b border-lime-300/10 bg-lime-200 px-5 py-3 text-center font-black text-green-950">
          Announcement: {latestAnnouncement.message}
        </div>
      )}

      <main>
        <section className="relative isolate min-h-[88vh] overflow-hidden px-5 py-16 sm:py-20">
          <div className="absolute inset-0 -z-10 opacity-45">
            <div className="grid h-full grid-cols-3 blur-[1px]">
              {productsSeed.map((product, index) => (
                <img
                  key={product.id}
                  src={getProductImage(product)}
                  alt=""
                  className={getProductImageClass(product, `h-full w-full opacity-70 ${index === 1 ? 'scale-110' : ''}`)}
                />
              ))}
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#020906] via-[#020906]/80 to-[#020906]/70" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_45%_45%,transparent,rgba(2,9,6,0.92)_70%)]" />
          </div>

          <div className="mx-auto grid min-h-[72vh] max-w-7xl items-center gap-10 lg:grid-cols-[1.02fr_0.98fr]">
            <div className="animate-riseUp">
              <img src={logoArt} alt="Vytera" className="h-24 w-auto sm:h-32 md:h-40" />
              <p className="mt-7 max-w-2xl text-lg leading-8 text-lime-50/75 sm:text-xl">
                Buy Demon Slayer, Dragon Ball Z, and Blox Fruit packs with a locked checkout: login, UPI payment proof,
                and OTP verification are required before any order is created.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#packs"
                  className="rounded-full bg-lime-200 px-7 py-4 text-center font-black text-green-950 shadow-[0_0_42px_rgba(190,242,100,0.35)] transition hover:-translate-y-1 hover:bg-white"
                >
                  Choose Packs
                </a>
                {!user ? (
                  <button
                    onClick={() => openLogin('buyer')}
                    className="rounded-full border border-lime-100/25 px-7 py-4 font-black text-lime-50 transition hover:-translate-y-1 hover:bg-white/10"
                  >
                    Login / Seller Access
                  </button>
                ) : user.role === 'seller' ? (
                  <button
                    onClick={() => setShowSellerPanel(true)}
                    className="rounded-full border border-yellow-300/40 px-7 py-4 font-black text-yellow-100 transition hover:-translate-y-1 hover:bg-yellow-300/10"
                  >
                    Open Seller Panel
                  </button>
                ) : (
                  <span className="rounded-full border border-lime-100/25 px-7 py-4 font-black text-lime-50">
                    Shopping as {user.name}
                  </span>
                )}
              </div>
            </div>

            <div className="relative hidden min-h-[620px] lg:block animate-slowFloat">
              <div className="absolute left-12 top-8 h-[520px] w-[330px] rotate-[-10deg] overflow-hidden rounded-[2rem] border border-lime-200/20 shadow-[0_35px_100px_rgba(0,0,0,0.7)]">
                <img src={cardImageSources.demonSlayer} alt="Demon Slayer pack" className="h-full w-full object-cover" />
              </div>
              <div className="absolute right-8 top-0 h-[560px] w-[350px] rotate-[7deg] overflow-hidden rounded-[2rem] border border-lime-200/20 shadow-[0_35px_120px_rgba(132,204,22,0.15)]">
                <img src={cardImageSources.dragonBall} alt="Dragon Ball Z pack" className="h-full w-full object-cover" />
              </div>
              <div className="absolute bottom-6 left-36 h-[300px] w-[390px] rotate-[2deg] overflow-hidden rounded-[2rem] border border-lime-200/20 bg-green-950 shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
                <img src={cardImageSources.bloxFruits} alt="Blox Fruit pack" className="h-full w-full bg-white object-contain p-8" />
              </div>
            </div>
          </div>
        </section>

        <section id="packs" className="mx-auto max-w-7xl px-5 py-16 sm:py-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.45em] text-lime-200/60">Pack vault</p>
              <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-6xl">Select a universe</h2>
            </div>
            <p className="max-w-xl text-lime-50/65">
              Each visible pack is controlled privately by the seller. If a pack is removed, buyers will not see it here.
            </p>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="border-y border-lime-300/15 py-16 text-center text-lime-100/70">
              All packs are currently hidden by the seller.
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {visibleProducts.map((product, index) => (
                <article
                  key={product.id}
                  className="group relative min-h-[560px] overflow-hidden rounded-[2rem] border border-lime-300/10 bg-green-950/25 shadow-[0_35px_110px_rgba(0,0,0,0.35)] transition duration-500 hover:-translate-y-2 hover:border-lime-200/35"
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  <img src={getProductImage(product)} alt={`${product.name} pack art`} className={getProductImageClass(product, 'absolute inset-0 h-full w-full transition duration-700 group-hover:scale-110')} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020906] via-[#020906]/58 to-transparent" />
                  <div className={`absolute left-5 top-5 rounded-full px-4 py-2 text-xs font-black uppercase tracking-[0.22em] ${product.inStock ? 'bg-lime-200 text-green-950' : 'bg-red-500 text-white'}`}>
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </div>
                  {product.limited && (
                    <div className="absolute right-5 top-5 rounded-full bg-yellow-300 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-green-950">
                      Limited
                    </div>
                  )}
                  {product.discount > 0 && product.inStock && (
                    <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 -rotate-12 pointer-events-none">
                      <div className="flex flex-col items-center rounded-full border-4 border-dashed border-red-500 bg-black/40 px-6 py-4 backdrop-blur-sm shadow-[0_0_30px_rgba(239,68,68,0.3)] animate-riseUp">
                        <span className="text-3xl font-black text-red-500 tracking-tighter">{product.discount}% OFF</span>
                        <span className="text-[10px] mt-1 font-bold uppercase tracking-[0.4em] text-red-400/80">Sale Stamp</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                    <p className={`mb-3 bg-gradient-to-r ${product.accent} bg-clip-text text-sm font-black uppercase tracking-[0.32em] text-transparent`}>
                      {product.tagline}
                    </p>
                    <h3 className="text-4xl font-black tracking-tight text-white">{product.name}</h3>
                    <p className="mt-3 min-h-16 text-lime-50/72">{product.description}</p>
                    <button
                      onClick={() => {
                        if (!product.inStock) {
                          notify(`${product.name} is out of stock right now.`, 'error');
                          return;
                        }
                        setSelectedProduct(product);
                        setSelectedTier(null);
                      }}
                      disabled={!product.inStock}
                      className={`mt-6 w-full rounded-full px-5 py-4 font-black transition ${product.inStock ? 'bg-lime-200 text-green-950 hover:bg-white' : 'cursor-not-allowed bg-white/15 text-white/45'}`}
                    >
                      {product.inStock ? 'Choose Pack Size' : 'Out of Stock'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-20">
          <div className="grid gap-6 border-y border-lime-300/10 py-10 md:grid-cols-3">
            <div>
              <p className="text-3xl font-black text-lime-100">Payment gate</p>
              <p className="mt-2 text-lime-50/60">UPI payment proof is required before OTP.</p>
            </div>
            <div>
              <p className="text-3xl font-black text-lime-100">OTP locked</p>
              <p className="mt-2 text-lime-50/60">Orders are created only after the correct OTP is entered.</p>
            </div>
            <div>
              <p className="text-3xl font-black text-lime-100">Seller control</p>
              <p className="mt-2 text-lime-50/60">Private seller access can hide packs, cancel with reason, and delete old orders.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-20">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.45em] text-lime-200/60">Customer desk</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Complaints and card wishes</h2>
            <p className="mt-3 max-w-2xl text-lime-50/60">Buyers can ask for a new card or send a complaint directly to the seller panel.</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
              <h3 className="text-2xl font-black text-white">Customer complaint</h3>
              <textarea
                value={complaintText}
                onChange={(event) => setComplaintText(event.target.value)}
                placeholder="Tell the seller what went wrong..."
                className="mt-4 min-h-32 w-full rounded-3xl border border-lime-300/15 bg-green-950/70 px-5 py-4 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70"
              />
              <button onClick={submitComplaint} className="mt-4 w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">
                Send Complaint
              </button>
            </div>
            <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
              <h3 className="text-2xl font-black text-white">Wish for a new card</h3>
              <div className="mt-4 space-y-4">
                <Field label="Card name" value={wishForm.cardName} onChange={(value) => setWishForm({ ...wishForm, cardName: value })} placeholder="Example: One Piece, Naruto, Pokemon" />
                <textarea
                  value={wishForm.note}
                  onChange={(event) => setWishForm({ ...wishForm, note: event.target.value })}
                  placeholder="Optional note for seller..."
                  className="min-h-24 w-full rounded-3xl border border-lime-300/15 bg-green-950/70 px-5 py-4 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70"
                />
                <button onClick={submitWish} className="w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">
                  Send Wish
                </button>
              </div>
            </div>
          </div>
        </section>

        {user?.role === 'buyer' && (
          <section className="mx-auto max-w-7xl px-5 pb-20">
            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-[0.45em] text-lime-200/60">Order tracking</p>
              <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Your orders</h2>
              <p className="mt-3 max-w-2xl text-lime-50/60">Track the status of your orders from payment to delivery.</p>
            </div>
            {orders.filter((order) => order.buyerName === user.name).length === 0 ? (
              <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-8 text-center">
                <p className="text-2xl font-black text-lime-100">No orders yet</p>
                <p className="mt-2 text-lime-50/55">Once you place an order, it will appear here with tracking status.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders
                  .filter((order) => order.buyerName === user.name)
                  .map((order) => (
                    <div key={order.id} className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-xl font-black text-white">Order {order.id}</p>
                          <p className="text-sm text-lime-50/45">{order.date}</p>
                        </div>
                        <span
                          className={`w-fit rounded-full px-4 py-2 text-sm font-black ${
                            order.status === 'paid'
                              ? 'bg-yellow-300/15 text-yellow-100'
                              : order.status === 'packing'
                                ? 'bg-orange-400/25 text-orange-100'
                                : order.status === 'shipping'
                                  ? 'bg-blue-400/25 text-blue-100'
                                  : order.status === 'completed'
                                    ? 'bg-lime-200 text-green-950'
                                    : 'bg-red-500/20 text-red-100'
                          }`}
                        >
                          {order.status === 'paid' ? '⏳ Pending' : order.status === 'packing' ? '📦 Packing' : order.status === 'shipping' ? '🚚 Shipped' : order.status === 'completed' ? '✅ Delivered' : '❌ Cancelled'}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex gap-3 rounded-2xl bg-black/20 p-3">
                            <img src={getProductImage(item.product)} alt="" className={getProductImageClass(item.product, 'h-14 w-14 rounded-xl')} />
                            <div>
                              <p className="font-black text-white">{item.product.name}</p>
                              <p className="text-sm text-lime-50/60">{item.packCount} packs x {item.bundleCount} = Rs {item.bundlePrice * item.bundleCount}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 text-xl font-black text-lime-100">Total: Rs {order.total}</div>
                      {order.cancelReason && <p className="mt-2 text-red-100">Cancel reason: {order.cancelReason}</p>}
                      {order.status === 'cancelled' && order.refundAmount && (
                        <p className="mt-2 font-black text-green-300">
                          💰 Refunded: Rs {order.refundAmount}
                        </p>
                      )}
                      {order.status !== 'cancelled' && (
                        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-black">
                          <div className="flex items-center gap-2">
                            <span className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] text-black ${order.status === 'paid' ? 'bg-yellow-400 animate-pulse' : 'bg-yellow-400'}`} />
                            <span>Pending</span>
                          </div>
                          <span className="text-lime-50/30">→</span>
                          <div className="flex items-center gap-2">
                            <span className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] text-black ${order.status === 'packing' ? 'bg-orange-400 animate-pulse' : order.status === 'shipping' || order.status === 'completed' ? 'bg-orange-400' : 'bg-lime-300/20'}`} />
                            <span>Packing</span>
                          </div>
                          <span className="text-lime-50/30">→</span>
                          <div className="flex items-center gap-2">
                            <span className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] text-black ${order.status === 'shipping' ? 'bg-blue-400 animate-pulse' : order.status === 'completed' ? 'bg-blue-400' : 'bg-lime-300/20'}`} />
                            <span>Shipped</span>
                          </div>
                          <span className="text-lime-50/30">→</span>
                          <div className="flex items-center gap-2">
                            <span className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] text-black ${order.status === 'completed' ? 'bg-lime-200 animate-pulse' : 'bg-lime-300/20'}`} />
                            <span>Delivered</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        {/* Poll Voting Section for Buyers */}
        {polls.some((p) => p.active) && (
          <section className="mx-auto max-w-7xl px-5 pb-20">
            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-[0.45em] text-lime-200/60">Community</p>
              <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Vote on upcoming cards</h2>
              <p className="mt-3 max-w-2xl text-lime-50/60">Tell us what you want next. The most voted anime will be our next card universe.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {polls
                .filter((poll) => poll.active)
                .map((poll) => {
                  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes.length, 0);
                  return (
                    <div key={poll.id} className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                      <p className="text-lg font-black text-white">{poll.question}</p>
                      <p className="text-xs text-lime-50/45 mt-1 mb-4">{totalVotes} total votes</p>
                      <div className="space-y-3">
                        {poll.options.map((opt) => {
                          const pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                          const hasVoted = Boolean(user && opt.votes.includes(user.id));
                          return (
                            <button
                              key={opt.id}
                              onClick={() => voteOnPoll(poll.id, opt.id)}
                              disabled={hasVoted}
                              className={`w-full text-left rounded-2xl border p-3 transition ${
                                hasVoted ? 'border-lime-200/30 bg-lime-200/5' : 'border-lime-300/10 hover:border-lime-200/40 hover:bg-lime-200/5'
                              }`}
                            >
                              <div className="flex justify-between text-sm mb-1">
                                <span className={`font-bold ${hasVoted ? 'text-lime-200' : 'text-white'}`}>{opt.label}</span>
                                <span className="text-lime-200 font-bold">{opt.votes.length} ({pct}%)</span>
                              </div>
                              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                <div className="h-full rounded-full bg-gradient-to-r from-lime-300 to-emerald-400 transition-all" style={{ width: `${pct}%` }} />
                              </div>
                              {hasVoted && <span className="text-[10px] mt-1 font-black text-lime-200">You voted for this</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-lime-300/10 px-5 py-8 text-center">
        <img src={logoArt} alt="Vytera" className="mx-auto mb-4 h-16 w-auto opacity-60" />
        <p className="text-lime-50/40">Dark green collectible card packs. Orders stored in this browser demo.</p>
      </footer>

      {selectedProduct && (
        <Modal onClose={() => setSelectedProduct(null)} maxWidth="max-w-3xl">
          <div className="grid gap-6 md:grid-cols-[0.82fr_1.18fr]">
            <div className="overflow-hidden rounded-[1.5rem] border border-lime-300/15 bg-green-950/40">
              <img src={getProductImage(selectedProduct)} alt={selectedProduct.name} className={getProductImageClass(selectedProduct, 'h-full min-h-[320px] w-full')} />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.4em] text-lime-200/60">Choose pack quantity</p>
              <h3 className="mt-3 text-4xl font-black text-white">{selectedProduct.name}</h3>
              <p className="mt-3 text-lime-50/65">{selectedProduct.description}</p>
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {selectedProduct.pricingTiers.map((tier, index) => (
                  <button
                    key={tier.packs}
                    onClick={() => setSelectedTier(index)}
                    className={`relative rounded-2xl border p-4 text-left transition ${
                      selectedTier === index
                        ? 'border-lime-200 bg-lime-200 text-green-950 shadow-[0_0_38px_rgba(190,242,100,0.28)]'
                        : 'border-lime-300/15 bg-white/[0.03] text-lime-50 hover:border-lime-200/60 hover:bg-lime-200/10'
                    }`}
                  >
                    {selectedProduct.discount > 0 && (
                      <span className="absolute -right-2 -top-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-black text-white shadow-lg rotate-12">
                        {selectedProduct.discount}% OFF
                      </span>
                    )}
                    <span className="block text-3xl font-black">{tier.packs}</span>
                    <span className="block text-xs uppercase tracking-widest opacity-70">packs</span>
                    <span className="mt-2 block font-black">
                      {selectedProduct.discount > 0 ? (
                        <>
                          <span className="text-sm line-through opacity-50">Rs {tier.price}</span>{' '}
                          <span className="text-lime-200">Rs {getProductDiscountedPrice(selectedProduct, tier.price)}</span>
                        </>
                      ) : (
                        `Rs ${tier.price}`
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <button onClick={() => { setSelectedProduct(null); setSelectedTier(null); }} className="rounded-full border border-red-300/20 px-5 py-4 font-black text-red-100 transition hover:bg-red-500/10">
                  Close
                </button>
                <button onClick={addToCart} className="rounded-full border border-lime-200/25 px-5 py-4 font-black text-lime-50 transition hover:bg-lime-200/10">
                  Add to Cart
                </button>
                <button onClick={buyNow} className="rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">
                  Buy Right Now
                </button>
              </div>
            </div>
          </div>
          
          {/* Rarity Info Section */}
          {rarityInfo[selectedProduct.id] && (
            <div className="mt-8 border-t border-lime-300/10 pt-6">
              <p className="text-sm font-bold uppercase tracking-[0.4em] text-lime-200/60 mb-6">Pack Rarity Distribution</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {rarityInfo[selectedProduct.id].map((tier) => (
                  <div key={tier.name} className={`rounded-2xl border p-4 ${tier.bg}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className={`font-black text-lg bg-gradient-to-r ${tier.color} bg-clip-text text-transparent`}>{tier.name}</p>
                      <span className="text-xs font-black text-lime-100/60 uppercase">{tier.rate}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {tier.examples.map((example) => {
                        const nerfed = isNerfed(example);
                        const buffed = isBuffed(example);
                        const rarityChange = getCardRarityChange(example);
                        return (
                          <span
                            key={example}
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold inline-flex items-center gap-1 ${
                              nerfed
                                ? 'text-red-200 bg-red-500/20 border border-red-400/40 line-through opacity-80'
                                : buffed
                                  ? 'text-lime-100 bg-lime-400/20 border border-lime-400/40'
                                  : rarityChange
                                    ? 'text-orange-200 bg-orange-500/15 border border-orange-400/40'
                                    : `${tier.text} bg-white/10 border border-white/5`
                            }`}
                          >
                            {example}
                            {nerfed && (
                              <span className="rounded-sm bg-red-500 px-1 py-[1px] text-[8px] font-black text-white no-underline">
                                NERF
                              </span>
                            )}
                            {buffed && (
                              <span className="rounded-sm bg-lime-500 px-1 py-[1px] text-[8px] font-black text-green-950 no-underline">
                                BUFF
                              </span>
                            )}
                            {rarityChange && (
                              <span className="rounded-sm bg-orange-500 px-1 py-[1px] text-[8px] font-black text-white no-underline">
                                → {rarityChange.split(' ')[0]}
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal>
      )}

      {showLogin && (
        <Modal onClose={() => setShowLogin(false)} maxWidth="max-w-md">
          <p className="text-sm font-bold uppercase tracking-[0.4em] text-lime-200/60">Secure login</p>
          <h3 className="mt-3 text-4xl font-black text-white">Enter Vytera</h3>
          <p className="mt-3 text-lime-50/60">Buyers only need a name. Seller access stays private and hidden from visitors.</p>
          <div className="mt-7 space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-full border border-lime-300/15 p-1">
              <button
                onClick={() => {
                  setLoginMode('buyer');
                  setLoginData({ id: '', name: '' });
                }}
                className={`rounded-full px-4 py-3 font-black transition ${loginMode === 'buyer' ? 'bg-lime-200 text-green-950' : 'text-lime-50 hover:bg-lime-200/10'}`}
              >
                Buyer
              </button>
              <button
                onClick={() => {
                  setLoginMode('seller');
                  setLoginData({ id: '', name: '' });
                }}
                className={`rounded-full px-4 py-3 font-black transition ${loginMode === 'seller' ? 'bg-lime-200 text-green-950' : 'text-lime-50 hover:bg-lime-200/10'}`}
              >
                Seller
              </button>
            </div>
            {loginMode === 'seller' && (
              <Field
                label="Private seller access code"
                type="password"
                value={loginData.id}
                onChange={(value) => setLoginData({ ...loginData, id: value })}
                placeholder="Enter private code"
              />
            )}
            {loginMode === 'buyer' && (
              <Field
                label="Name"
                value={loginData.name}
                onChange={(value) => setLoginData({ ...loginData, name: value })}
                placeholder="Your name"
              />
            )}
            <button onClick={handleLogin} className="w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">
              {loginMode === 'seller' ? 'Open Seller Panel' : 'Login as Buyer'}
            </button>
          </div>
        </Modal>
      )}

      {showCart && (
        <Modal onClose={() => setShowCart(false)} maxWidth="max-w-2xl">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.4em] text-lime-200/60">Cart</p>
              <h3 className="mt-3 text-4xl font-black text-white">Your pack stack</h3>
            </div>
            <p className="rounded-full border border-lime-300/15 px-4 py-2 text-sm font-black text-lime-100">Rs {cartTotal}</p>
          </div>
          {cart.length === 0 ? (
            <p className="mt-10 border-y border-lime-300/10 py-10 text-center text-lime-50/60">Cart is empty.</p>
          ) : (
            <div className="mt-7 space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="grid gap-4 border-b border-lime-300/10 pb-4 sm:grid-cols-[84px_1fr_auto] sm:items-center">
                  <img src={getProductImage(item.product)} alt="" className={getProductImageClass(item.product, 'h-24 w-24 rounded-2xl sm:h-20 sm:w-20')} />
                  <div>
                    <p className="text-xl font-black text-white">{item.product.name}</p>
                    <p className="text-lime-50/60">
                      {item.packCount} packs x {item.bundleCount} bundle(s) = Rs {getProductDiscountedPrice(item.product, item.bundlePrice) * item.bundleCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => changeBundleCount(item.id, -1)} className="h-10 w-10 rounded-full border border-lime-300/20 font-black hover:bg-lime-200/10">-</button>
                    <button onClick={() => changeBundleCount(item.id, 1)} className="h-10 w-10 rounded-full border border-lime-300/20 font-black hover:bg-lime-200/10">+</button>
                    <button onClick={() => removeFromCart(item.id)} className="rounded-full bg-red-500/15 px-4 py-2 font-bold text-red-100 hover:bg-red-500/25">Remove</button>
                  </div>
                </div>
              ))}
              <button onClick={() => startCheckout(cart, 'cart')} className="w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">
                Continue to Payment and OTP
              </button>
            </div>
          )}
        </Modal>
      )}

      {checkout && (
        <Modal onClose={() => setCheckout(null)} maxWidth="max-w-4xl">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.4em] text-lime-200/60">Locked checkout</p>
              <h3 className="mt-3 text-4xl font-black text-white">Payment plus OTP required</h3>
            </div>
            <div className="rounded-2xl border border-lime-300/15 px-5 py-3 text-right">
              <p className="text-sm text-lime-50/55">Order total</p>
              <p className="text-3xl font-black text-lime-100">Rs {checkout.total}</p>
            </div>
          </div>

          <div className="mb-7 grid grid-cols-2 overflow-hidden rounded-full border border-lime-300/15 p-1 text-sm font-black">
            <div className={`rounded-full py-3 text-center ${checkout.stage === 'payment' ? 'bg-lime-200 text-green-950' : 'text-lime-100'}`}>1. Payment</div>
            <div className={`rounded-full py-3 text-center ${checkout.stage === 'otp' ? 'bg-lime-200 text-green-950' : 'text-lime-100'}`}>2. OTP</div>
          </div>

          {checkout.stage === 'payment' ? (
            <div className="grid gap-7 lg:grid-cols-[320px_1fr]">
              <div className="rounded-[2rem] border border-lime-300/15 bg-white p-5 text-green-950">
                <img src={qrUrl} alt="UPI QR code for Vytera payment" className="mx-auto h-[280px] w-[280px]" />
                <p className="mt-4 text-center text-sm font-black">Scan with any UPI app</p>
                <p className="text-center text-xs">{UPI_NAME} | {UPI_ID}</p>
              </div>
              <div>
                <div className="mb-5">
                  <p className="font-black text-yellow-100">Step 1: Pay via UPI</p>
                  <p className="text-lime-50/65">
                    Scan the QR code or send Rs {checkout.total} to {UPI_ID}. After payment, save your reference ID.
                  </p>
                  <details className="mt-4 rounded-2xl border border-lime-300/15 bg-white/[0.03]">
                    <summary className="cursor-pointer px-5 py-4 font-black text-lime-100 transition hover:bg-lime-200/10">
                      How to find your UPI Reference ID
                    </summary>
                    <div className="space-y-3 border-t border-lime-300/10 px-5 py-4 text-sm text-lime-50/75">
                      <div className="rounded-xl bg-green-950/50 p-4"><p className="font-black text-lime-100">PhonePe</p><p>History → Tap transaction → View Details → Copy Reference ID</p></div>
                      <div className="rounded-xl bg-green-950/50 p-4"><p className="font-black text-lime-100">Google Pay</p><p>Payments → Tap transaction → Transaction details → Copy Reference number</p></div>
                      <div className="rounded-xl bg-green-950/50 p-4"><p className="font-black text-lime-100">Paytm</p><p>Passbook → Tap transaction → Copy Transaction ID / Reference ID</p></div>
                    </div>
                  </details>
                </div>
                <div className="space-y-4">
                  <label className="flex items-center gap-3 rounded-2xl border border-lime-300/15 bg-white/[0.03] p-4 text-lime-50/80">
                    <input type="checkbox" checked={checkout.hasPaid} onChange={(event) => setCheckout({ ...checkout, hasPaid: event.target.checked })} className="h-5 w-5 accent-lime-300" />
                    I have paid Rs {checkout.total} using the QR / UPI ID above.
                  </label>
                  <Field
                    label="Payment / UPI reference ID"
                    value={checkout.paymentRef}
                    onChange={(value) => setCheckout({ ...checkout, paymentRef: value })}
                    placeholder="Paste your UPI reference ID here"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button onClick={() => setCheckout(null)} className="rounded-full border border-red-300/20 px-5 py-4 font-black text-red-100 transition hover:bg-red-500/10">Cancel</button>
                    <button onClick={continueToOtp} className="w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">Unlock OTP Step</button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-xl">
              <p className="text-lime-50/65">A demo OTP has been generated for this frontend build. Enter it exactly to create the order.</p>
              <div className="mt-5 rounded-2xl border border-lime-300/15 bg-lime-200/10 p-5 text-center">
                <p className="text-sm uppercase tracking-[0.35em] text-lime-200/60">Demo OTP</p>
                <p className="mt-2 text-4xl font-black tracking-[0.25em] text-lime-100">{checkout.otp}</p>
              </div>
              <div className="mt-6 space-y-4">
                <Field label="Enter OTP" value={checkout.otpInput} onChange={(value) => setCheckout({ ...checkout, otpInput: value })} placeholder="6 digit OTP" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <button onClick={() => setCheckout(null)} className="rounded-full border border-red-300/20 px-5 py-4 font-black text-red-100 transition hover:bg-red-500/10">Cancel</button>
                  <button onClick={placeOrder} className="w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">Place Order</button>
                </div>
              </div>
            </div>
          )}
        </Modal>
      )}

      {showSellerPanel && user?.role === 'seller' && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#020906]/95 p-5 backdrop-blur-xl">
          <div className="mx-auto max-w-6xl py-6">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.45em] text-yellow-200/70">Private seller access</p>
                <h2 className="mt-3 text-5xl font-black tracking-tight text-white">Control room</h2>
                <p className="mt-3 text-lime-50/60">Manage products, complaints, wishes, polls, pricing, orders and analytics.</p>
              </div>
              <button onClick={() => setShowSellerPanel(false)} className="rounded-full bg-lime-200 px-5 py-3 font-black text-green-950 hover:bg-white">Close</button>
            </div>

            <section className="grid gap-4 border-y border-lime-300/10 py-8 md:grid-cols-4">
              <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5"><p className="text-sm uppercase tracking-[0.3em] text-lime-200/55">Revenue</p><p className="mt-2 text-4xl font-black text-lime-100">Rs {revenue}</p></div>
              <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5"><p className="text-sm uppercase tracking-[0.3em] text-lime-200/55">Completed</p><p className="mt-2 text-4xl font-black text-lime-100">Rs {completedRevenue}</p></div>
              <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5"><p className="text-sm uppercase tracking-[0.3em] text-lime-200/55">Complaints</p><p className="mt-2 text-4xl font-black text-lime-100">{complaints.filter((item) => item.status === 'open').length}</p></div>
              <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5"><p className="text-sm uppercase tracking-[0.3em] text-lime-200/55">Wishes</p><p className="mt-2 text-4xl font-black text-lime-100">{wishes.length}</p></div>
            </section>

            <RevenueChartSection orders={orders} />

            <div className="flex justify-center py-4">
              <button onClick={() => setShowSalesDb(true)} className="rounded-full bg-lime-200 px-8 py-4 font-black text-green-950 transition hover:bg-white">Open Sales Database</button>
            </div>

            <section className="grid gap-5 border-b border-lime-300/10 py-8 lg:grid-cols-2">
              <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Announcements</p>
                <h3 className="mt-2 text-3xl font-black text-white">Post store news</h3>
                <textarea value={announcementText} onChange={(event) => setAnnouncementText(event.target.value)} placeholder="Example: New limited cards dropping tonight." className="mt-4 min-h-28 w-full rounded-3xl border border-lime-300/15 bg-green-950/70 px-5 py-4 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70" />
                <button onClick={addAnnouncement} className="mt-4 w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">Post Announcement</button>
                {announcements.length > 0 && <div className="mt-5 space-y-3">{announcements.slice(0, 3).map((announcement) => <div key={announcement.id} className="rounded-2xl bg-black/20 p-4"><p className="text-lime-50/80">{announcement.message}</p><div className="mt-2 flex items-center justify-between gap-3 text-sm text-lime-50/45"><span>{announcement.date}</span><button onClick={() => setAnnouncements((current) => current.filter((item) => item.id !== announcement.id))} className="font-bold text-red-100 hover:text-red-200">Delete</button></div></div>)}</div>}
              </div>

              <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">New cards</p>
                <h3 className="mt-2 text-3xl font-black text-white">Add a new card</h3>
                <div className="mt-4 space-y-4">
                  <Field label="Card name" value={newCard.name} onChange={(value) => setNewCard({ ...newCard, name: value })} placeholder="Example: Naruto" />
                  <Field label="Tagline" value={newCard.tagline} onChange={(value) => setNewCard({ ...newCard, tagline: value })} placeholder="Example: Limited ninja drop" />
                  <textarea value={newCard.description} onChange={(event) => setNewCard({ ...newCard, description: event.target.value })} placeholder="Card description..." className="min-h-24 w-full rounded-3xl border border-lime-300/15 bg-green-950/70 px-5 py-4 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70" />
                  <label className="block cursor-pointer rounded-full border border-lime-300/20 px-5 py-3 text-center font-black text-lime-50 transition hover:bg-lime-200/10">Upload New Card Image<input type="file" accept="image/*" className="hidden" onChange={(event) => uploadNewCardImage(event.target.files?.[0])} /></label>
                  <label className="flex items-center gap-3 rounded-2xl border border-lime-300/15 bg-black/20 p-4 text-lime-50/80"><input type="checkbox" checked={newCard.limited} onChange={(event) => setNewCard({ ...newCard, limited: event.target.checked })} className="h-5 w-5 accent-lime-300" />Mark this card as limited</label>
                  <button onClick={addNewCard} className="w-full rounded-full bg-lime-200 px-5 py-4 font-black text-green-950 transition hover:bg-white">Add Card To Store</button>
                </div>
              </div>
            </section>

            {deletedProducts.length > 0 && (
              <section className="border-y border-lime-300/10 py-8">
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Old cards</p>
                    <h3 className="text-3xl font-black text-white">Deleted items</h3>
                    <p className="mt-1 text-lime-50/55">Cards removed from the database. Restore them to bring them back to the store.</p>
                  </div>
                  <p className="text-lime-50/55">{deletedProducts.length} deleted</p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  {deletedProducts.map((product) => (
                    <div key={product.id} className="overflow-hidden rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-4">
                      <img src={getProductImage(product)} alt="" className={getProductImageClass(product, 'h-40 w-full rounded-2xl')} />
                      <div className="mt-4">
                        <p className="text-lg font-black text-white">{product.name}</p>
                        <button onClick={() => restoreProduct(product.id)} className="mt-3 w-full rounded-full bg-lime-200 px-4 py-3 font-black text-green-950 transition hover:bg-white">Restore to Store</button>
                        <button onClick={() => permanentDeleteProduct(product.id)} className="mt-2 w-full rounded-full bg-red-600 px-4 py-2 text-sm font-black text-white transition hover:bg-red-500">Permanently Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="border-y border-lime-300/10 py-8">
              <div className="mb-5">
                <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Pricing & Discounts</p>
                <h3 className="text-3xl font-black text-white">Manage pack specific prices</h3>
              </div>
              <div className="mb-6 flex flex-wrap gap-2">
                {products.map((p) => (
                  <button key={p.id} onClick={() => setEditingProductId(p.id)} className={`rounded-full px-5 py-2 text-sm font-black transition ${editingProductId === p.id ? 'bg-lime-200 text-green-950 shadow-[0_0_20px_rgba(190,242,100,0.3)]' : 'border border-lime-300/20 text-lime-50 hover:bg-lime-300/10'}`}>
                    {p.name} {p.discount > 0 ? `(${p.discount}%)` : ''}
                  </button>
                ))}
              </div>
              {editingProductId && products.find((p) => p.id === editingProductId) && (() => {
                const p = products.find((x) => x.id === editingProductId)!;
                return (
                  <div className="grid gap-6 animate-riseUp lg:grid-cols-2">
                    <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                      <div className="mb-4 flex items-center justify-between"><p className="text-sm font-black text-lime-100">{p.name} - Pack prices (Rs)</p><button onClick={() => resetProductPricing(p.id)} className="text-xs font-bold text-lime-200 hover:underline">Reset Defaults</button></div>
                      <div className="space-y-3">
                        {p.pricingTiers.map((tier, index) => (
                          <div key={index} className="flex items-center gap-3 rounded-2xl border border-lime-300/10 bg-black/20 p-3">
                            <span className="w-16 text-center font-black text-lime-100">{tier.packs} pack{tier.packs > 1 ? 's' : ''}</span>
                            <input type="number" value={tier.price} onChange={(event) => updateProductPricingTier(p.id, index, parseInt(event.target.value) || 0)} className="flex-1 rounded-full border border-lime-300/15 bg-green-950/70 px-4 py-2 text-lime-50 outline-none transition focus:border-lime-200/70" />
                            {p.discount > 0 && <span className="text-sm font-black text-lime-200">→ Rs {getProductDiscountedPrice(p, tier.price)}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                      <p className="mb-4 text-sm font-black text-lime-100">{p.name} - Specific discount</p>
                      <p className="mb-4 text-sm text-lime-50/65">Give {p.name} a special discount. This only affects this specific card universe.</p>
                      <div className="flex items-center gap-3">
                        <input type="number" min="0" max="90" value={p.discount} onChange={(event) => setProductDiscount(p.id, parseInt(event.target.value) || 0)} className="w-24 rounded-full border border-lime-300/15 bg-green-950/70 px-4 py-3 text-center text-lg font-black text-lime-50 outline-none transition focus:border-lime-200/70" />
                        <span className="text-2xl font-black text-lime-100">%</span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {[0, 5, 10, 15, 20, 25, 50].map((pct) => (
                          <button key={pct} onClick={() => setProductDiscount(p.id, pct)} className={`flex-1 rounded-full px-4 py-2 text-xs font-black transition ${p.discount === pct ? 'bg-lime-200 text-green-950' : 'border border-lime-300/15 text-lime-50 hover:bg-lime-200/10'}`}>{pct === 0 ? 'No Discount' : `${pct}% OFF`}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>

            <section className="border-y border-lime-300/10 py-8">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Packs</p>
                  <h3 className="text-3xl font-black text-white">Visibility and stock</h3>
                </div>
                <p className="text-lime-50/55">{visibleProducts.length} visible</p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {products.map((product) => (
                  <div key={product.id} className="overflow-hidden rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03]">
                    <img src={getProductImage(product)} alt="" className={getProductImageClass(product, 'h-48 w-full')} />
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xl font-black text-white">{product.name}</p>
                        <div className="flex flex-col gap-2 text-right">
                          <span className={`rounded-full px-3 py-1 text-xs font-black ${product.visible ? 'bg-lime-200 text-green-950' : 'bg-red-500/20 text-red-100'}`}>{product.visible ? 'Visible' : 'Hidden'}</span>
                          <span className={`rounded-full px-3 py-1 text-xs font-black ${product.inStock ? 'bg-emerald-300 text-green-950' : 'bg-orange-500/25 text-orange-100'}`}>{product.inStock ? 'In Stock' : 'Out of Stock'}</span>
                          {product.limited && <span className="rounded-full bg-yellow-300 px-3 py-1 text-xs font-black text-green-950">Limited</span>}
                        </div>
                      </div>
                      <button onClick={() => toggleProductVisibility(product.id)} className="mt-4 w-full rounded-full border border-lime-300/20 px-4 py-3 font-black text-lime-50 hover:bg-lime-200/10">{product.visible ? 'Remove From Store' : 'Show In Store'}</button>
                      <button onClick={() => toggleProductStock(product.id)} className={`mt-3 w-full rounded-full px-4 py-3 font-black transition ${product.inStock ? 'bg-orange-500/20 text-orange-100 hover:bg-orange-500/30' : 'bg-emerald-300 text-green-950 hover:bg-white'}`}>{product.inStock ? 'Mark Out of Stock' : 'Mark In Stock'}</button>
                      <button onClick={() => toggleProductLimited(product.id)} className={`mt-3 w-full rounded-full px-4 py-3 font-black transition ${product.limited ? 'bg-yellow-300 text-green-950 hover:bg-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>{product.limited ? 'Remove Limited Tag' : 'Mark Limited'}</button>
                      <label className="mt-3 block cursor-pointer rounded-full bg-lime-200 px-4 py-3 text-center font-black text-green-950 transition hover:bg-white">Upload Card Image<input type="file" accept="image/*" className="hidden" onChange={(event) => uploadCardImage(product.id, event.target.files?.[0])} /></label>
                      {customImages[product.id] && <button onClick={() => { setCustomImages((current) => { const next = { ...current }; delete next[product.id]; return next; }); notify('Card image reset.'); }} className="mt-3 w-full rounded-full bg-white/10 px-4 py-3 font-black text-white transition hover:bg-white/20">Reset Image</button>}
                      <button onClick={() => deleteProductFromDatabase(product.id)} className="mt-3 w-full rounded-full bg-red-600 px-4 py-3 font-black text-white transition hover:bg-red-500">Delete From Database</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-5 border-b border-lime-300/10 py-8 lg:grid-cols-2">
              <div>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Customers</p>
                    <h3 className="text-3xl font-black text-white">Complaints</h3>
                  </div>
                  <p className="text-lime-50/55">{complaints.length} total</p>
                </div>
                {complaints.length === 0 ? (
                  <p className="rounded-[1.5rem] border border-lime-300/10 p-6 text-center text-lime-50/55">No complaints.</p>
                ) : (
                  <div className="space-y-3">
                    {complaints.map((complaint) => (
                      <div key={complaint.id} className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div><p className="font-black text-white">{complaint.customerName}</p><p className="text-sm text-lime-50/45">{complaint.date}</p></div>
                          <span className={`rounded-full px-3 py-1 text-xs font-black ${complaint.status === 'open' ? 'bg-orange-500/25 text-orange-100' : 'bg-lime-200 text-green-950'}`}>{complaint.status}</span>
                        </div>
                        <p className="mt-3 text-lime-50/75">{complaint.message}</p>
                        {complaint.replies.length > 0 && <div className="mt-3 space-y-2">{complaint.replies.map((reply, idx) => <div key={idx} className="rounded-xl bg-lime-200/10 p-3"><p className="text-xs font-black text-lime-200">Seller reply · {reply.date}</p><p className="mt-1 text-sm text-lime-50/80">{reply.message}</p></div>)}</div>}
                        <div className="mt-4">
                          <input value={complaintReplies[complaint.id] ?? ''} onChange={(event) => setComplaintReplies({ ...complaintReplies, [complaint.id]: event.target.value })} placeholder="Type your reply..." className="w-full rounded-full border border-lime-300/15 bg-green-950/70 px-4 py-3 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70" />
                          <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            <button onClick={() => { replyToComplaint(complaint.id, complaintReplies[complaint.id] ?? ''); setComplaintReplies((current) => ({ ...current, [complaint.id]: '' })); }} className="rounded-full bg-lime-200 px-4 py-2 font-black text-green-950 hover:bg-white">Send Reply</button>
                            <button onClick={() => setComplaints((current) => current.map((item) => (item.id === complaint.id ? { ...item, status: 'resolved' } : item)))} className="rounded-full border border-lime-300/20 px-4 py-2 font-black text-lime-50 hover:bg-lime-200/10">Mark Resolved</button>
                            <button onClick={() => setComplaints((current) => current.filter((item) => item.id !== complaint.id))} className="rounded-full bg-red-500/20 px-4 py-2 font-black text-red-100 hover:bg-red-500/30">Delete</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Requests</p>
                    <h3 className="text-3xl font-black text-white">Card wishes</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-lime-50/55">{wishes.length} total</p>
                    <button onClick={() => setShowWishStats(!showWishStats)} className="rounded-full bg-lime-200/10 border border-lime-300/20 px-4 py-2 text-sm font-black text-lime-200 hover:bg-lime-200/20 transition">📊 {showWishStats ? 'Hide Stats' : 'Show Wish Stats'}</button>
                  </div>
                </div>
                {showWishStats && wishes.length > 0 && (() => {
                  const countMap: Record<string, number> = {};
                  wishes.forEach((w) => { countMap[w.cardName] = (countMap[w.cardName] || 0) + 1; });
                  const sorted = Object.entries(countMap).sort((a, b) => b[1] - a[1]);
                  const highest = sorted[0];
                  const lowest = sorted[sorted.length - 1];
                  const total = wishes.length;
                  return (
                    <div className="mb-6 rounded-[1.5rem] border border-lime-300/15 bg-white/[0.03] p-6 space-y-5">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-2xl bg-lime-200/10 border border-lime-300/20 p-4 text-center"><p className="text-xs font-bold text-lime-300 uppercase tracking-widest mb-1">🏆 Most Wished</p><p className="text-2xl font-black text-white">{highest[0]}</p><p className="text-lime-200 font-bold mt-1">{highest[1]} wishes</p></div>
                        <div className="rounded-2xl bg-red-500/10 border border-red-300/20 p-4 text-center"><p className="text-xs font-bold text-red-300 uppercase tracking-widest mb-1">📉 Least Wished</p><p className="text-2xl font-black text-white">{lowest[0]}</p><p className="text-red-300 font-bold mt-1">{lowest[1]} wishes</p></div>
                      </div>
                      <div className="space-y-2">
                        {sorted.map(([name, count]) => {
                          const pct = Math.round((count / total) * 100);
                          return <div key={name}><div className="flex justify-between text-sm mb-1"><span className="font-bold text-white">{name}</span><span className="text-lime-200 font-bold">{count} ({pct}%)</span></div><div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-lime-400" style={{ width: `${pct}%` }} /></div></div>;
                        })}
                      </div>
                    </div>
                  );
                })()}
                {wishes.length === 0 ? (
                  <p className="rounded-[1.5rem] border border-lime-300/10 p-6 text-center text-lime-50/55">No card wishes yet.</p>
                ) : (
                  <div className="space-y-3">
                    {wishes.map((wish) => (
                      <div key={wish.id} className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div><p className="text-xl font-black text-white">{wish.cardName}</p><p className="text-sm text-lime-50/45">{wish.customerName} | {wish.date}</p></div>
                          <button onClick={() => setWishes((current) => current.filter((item) => item.id !== wish.id))} className="rounded-full bg-white/10 px-3 py-1 text-sm font-black text-white hover:bg-white/20">Delete</button>
                        </div>
                        {wish.note && <p className="mt-3 text-lime-50/75">{wish.note}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="border-y border-lime-300/10 py-8">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.35em] text-red-300/70">Card Balance</p>
                  <h3 className="text-3xl font-black text-white">Nerf Specific Cards</h3>
                  <p className="mt-1 text-sm text-lime-50/55">Mark specific cards as nerfed.</p>
                </div>
                <button onClick={() => setShowNerfPanel(!showNerfPanel)} className="rounded-full bg-red-500/20 border border-red-400/30 px-5 py-3 font-black text-red-100 hover:bg-red-500/30">⚖️ {showNerfPanel ? 'Hide' : 'Manage Nerfs'}</button>
              </div>
              {showNerfPanel && (
                <div className="rounded-[1.5rem] border border-red-400/20 bg-red-500/5 p-5 space-y-4 animate-riseUp">
                  <div className="flex gap-2">
                    <input value={nerfInput} onChange={(e) => setNerfInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNerf()} placeholder="Card name" className="flex-1 rounded-full border border-red-400/20 bg-green-950/70 px-5 py-3 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-red-400/60" />
                    <button onClick={addNerf} className="rounded-full bg-red-500 px-6 py-3 font-black text-white hover:bg-red-400">Apply Nerf</button>
                  </div>
                  {nerfedCards.length > 0 ? <div className="flex flex-wrap gap-2">{nerfedCards.map((card) => <span key={card} className="inline-flex items-center gap-2 rounded-full bg-red-500/20 border border-red-400/40 px-3 py-1.5 text-sm font-bold text-red-100"><span className="line-through">{card}</span><span className="rounded-sm bg-red-500 px-1.5 py-0.5 text-[9px] font-black text-white">NERF</span><button onClick={() => removeNerf(card)} className="ml-1 text-red-200 hover:text-white text-lg leading-none">×</button></span>)}</div> : <p className="text-center text-sm text-lime-50/45 py-4">No nerfed cards yet.</p>}
                </div>
              )}
            </section>

            <section className="border-y border-lime-300/10 py-8">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-400/70">Card Balance</p>
                  <h3 className="text-3xl font-black text-white">Buff Specific Cards</h3>
                  <p className="mt-1 text-sm text-lime-50/55">Mark specific cards as buffed.</p>
                </div>
                <button onClick={() => setShowBuffPanel(!showBuffPanel)} className="rounded-full bg-lime-400/20 border border-lime-400/30 px-5 py-3 font-black text-lime-100 hover:bg-lime-400/30">💪 {showBuffPanel ? 'Hide' : 'Manage Buffs'}</button>
              </div>
              {showBuffPanel && (
                <div className="rounded-[1.5rem] border border-lime-400/20 bg-lime-500/5 p-5 space-y-4 animate-riseUp">
                  <div className="flex gap-2">
                    <input value={buffInput} onChange={(e) => setBuffInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addBuff()} placeholder="Card name" className="flex-1 rounded-full border border-lime-400/20 bg-green-950/70 px-5 py-3 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-400/60" />
                    <button onClick={addBuff} className="rounded-full bg-lime-500 px-6 py-3 font-black text-green-950 hover:bg-lime-400">Apply Buff</button>
                  </div>
                  {buffedCards.length > 0 ? <div className="flex flex-wrap gap-2">{buffedCards.map((card) => <span key={card} className="inline-flex items-center gap-2 rounded-full bg-lime-400/20 border border-lime-400/40 px-3 py-1.5 text-sm font-bold text-lime-100">{card}<span className="rounded-sm bg-lime-500 px-1.5 py-0.5 text-[9px] font-black text-green-950">BUFF</span><button onClick={() => removeBuff(card)} className="ml-1 text-lime-200 hover:text-white text-lg leading-none">×</button></span>)}</div> : <p className="text-center text-sm text-lime-50/45 py-4">No buffed cards yet.</p>}
                </div>
              )}
            </section>

            <section className="border-y border-lime-300/10 py-8">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.35em] text-orange-300/70">Card Balance</p>
                  <h3 className="text-3xl font-black text-white">Change Card Rarity</h3>
                  <p className="mt-1 text-sm text-lime-50/55">Move a card to a different rarity tier.</p>
                </div>
                <button onClick={() => setShowRarityPanel(!showRarityPanel)} className="rounded-full bg-orange-500/20 border border-orange-400/30 px-5 py-3 font-black text-orange-100 hover:bg-orange-500/30">🔄 {showRarityPanel ? 'Hide' : 'Manage Rarity'}</button>
              </div>
              {showRarityPanel && (
                <div className="rounded-[1.5rem] border border-orange-400/20 bg-orange-500/5 p-5 space-y-4 animate-riseUp">
                  <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                    <input value={rarityCardInput} onChange={(e) => setRarityCardInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && changeCardRarity()} placeholder="Card name" className="rounded-full border border-orange-400/20 bg-green-950/70 px-5 py-3 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-orange-400/60" />
                    <select value={rarityTargetInput} onChange={(e) => setRarityTargetInput(e.target.value)} className="rounded-full border border-orange-400/20 bg-green-950/70 px-5 py-3 text-lime-50 outline-none transition focus:border-orange-400/60 appearance-none cursor-pointer">
                      {rarityTierNames.map((name) => <option key={name} value={name}>{name}</option>)}
                    </select>
                    <button onClick={changeCardRarity} className="rounded-full bg-orange-500 px-6 py-3 font-black text-white hover:bg-orange-400">Change Rarity</button>
                  </div>
                  {Object.keys(rarityChanges).length > 0 ? <div className="flex flex-wrap gap-2">{Object.entries(rarityChanges).map(([card, newRarity]) => <span key={card} className="inline-flex items-center gap-2 rounded-full bg-orange-500/20 border border-orange-400/40 px-3 py-1.5 text-sm font-bold text-orange-100"><span className="capitalize">{card}</span><span className="rounded-sm bg-orange-500 px-1.5 py-0.5 text-[9px] font-black text-white">→ {newRarity.split(' / ')[0]}</span><button onClick={() => removeRarityChange(card)} className="ml-1 text-orange-200 hover:text-white text-lg leading-none">×</button></span>)}</div> : <p className="text-center text-sm text-lime-50/45 py-4">No rarity changes yet.</p>}
                </div>
              )}
            </section>

            <section className="border-y border-lime-300/10 py-8">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Community</p>
                  <h3 className="text-3xl font-black text-white">Polls & Votes</h3>
                </div>
                <button onClick={() => setShowPolls(!showPolls)} className="rounded-full bg-lime-200 px-5 py-3 font-black text-green-950 hover:bg-white">{showPolls ? 'Hide' : 'Show'} Polls</button>
              </div>
              {showPolls && (
                <div className="space-y-6 animate-riseUp">
                  <div className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                    <p className="mb-4 text-sm font-black text-lime-100">Create New Poll</p>
                    <div className="space-y-4">
                      <Field label="Question" value={newPollQuestion} onChange={setNewPollQuestion} placeholder="Which anime card should we add next?" />
                      <div>
                        <label className="mb-2 block text-sm font-bold uppercase tracking-[0.22em] text-lime-200/60">Options</label>
                        <div className="space-y-2">
                          {newPollOptions.map((opt, idx) => (
                            <div key={idx} className="flex gap-2">
                              <input value={opt} onChange={(e) => setNewPollOptions((current) => current.map((o, i) => (i === idx ? e.target.value : o)))} placeholder={`Option ${idx + 1}`} className="flex-1 rounded-full border border-lime-300/15 bg-green-950/70 px-4 py-2 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70" />
                            </div>
                          ))}
                        </div>
                        <button onClick={() => setNewPollOptions((current) => [...current, ''])} className="mt-2 text-xs font-bold text-lime-200 hover:underline">+ Add Option</button>
                      </div>
                      <button onClick={addPoll} className="w-full rounded-full bg-lime-200 px-5 py-3 font-black text-green-950 hover:bg-white">Create Poll</button>
                    </div>
                  </div>
                  {polls.map((poll) => {
                    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes.length, 0);
                    return (
                      <div key={poll.id} className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div>
                            <div className="flex items-center gap-3"><p className="text-xl font-black text-white">{poll.question}</p><span className={`rounded-full px-3 py-1 text-xs font-black ${poll.active ? 'bg-lime-200 text-green-950' : 'bg-red-500/20 text-red-100'}`}>{poll.active ? 'Active' : 'Closed'}</span></div>
                            <p className="mt-1 text-sm text-lime-50/45">{poll.createdAt} · {totalVotes} votes</p>
                          </div>
                          <div className="flex gap-2"><button onClick={() => togglePoll(poll.id)} className="rounded-full border border-lime-300/20 px-4 py-2 text-sm font-black text-lime-50 hover:bg-lime-200/10">{poll.active ? 'Close' : 'Reopen'}</button><button onClick={() => deletePoll(poll.id)} className="rounded-full bg-red-500/20 px-4 py-2 text-sm font-black text-red-100 hover:bg-red-500/30">Delete</button></div>
                        </div>
                        <div className="mt-4 space-y-3">
                          {poll.options.map((opt) => {
                            const pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                            return <div key={opt.id}><div className="mb-1 flex justify-between text-sm"><span className="font-bold text-white">{opt.label}</span><span className="font-bold text-lime-200">{opt.votes.length} votes ({pct}%)</span></div><div className="h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-lime-300 to-emerald-400 transition-all" style={{ width: `${pct}%` }} /></div></div>;
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="py-8">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Orders</p>
                  <h3 className="text-3xl font-black text-white">Manage orders</h3>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-lime-50/55">{orders.filter((o) => orderFilter === 'all' || o.status === orderFilter).length} shown</p>
                  <button onClick={() => setOrderFilter('all')} className={`rounded-full px-4 py-2 text-sm font-black transition ${orderFilter === 'all' ? 'bg-lime-200 text-green-950' : 'border border-lime-300/20 text-lime-50 hover:bg-lime-300/10'}`}>All</button>
                  <button onClick={() => setOrderFilter('paid')} className={`rounded-full px-4 py-2 text-sm font-black transition ${orderFilter === 'paid' ? 'bg-yellow-300/20 text-yellow-100' : 'border border-yellow-300/20 text-yellow-100 hover:bg-yellow-300/10'}`}>Pending</button>
                  <button onClick={() => setOrderFilter('packing')} className={`rounded-full px-4 py-2 text-sm font-black transition ${orderFilter === 'packing' ? 'bg-orange-400/20 text-orange-100' : 'border border-orange-400/20 text-orange-100 hover:bg-orange-400/10'}`}>Packing</button>
                  <button onClick={() => setOrderFilter('shipping')} className={`rounded-full px-4 py-2 text-sm font-black transition ${orderFilter === 'shipping' ? 'bg-blue-400/20 text-blue-100' : 'border border-blue-400/20 text-blue-100 hover:bg-blue-400/10'}`}>Shipped</button>
                  <button onClick={() => setOrderFilter('completed')} className={`rounded-full px-4 py-2 text-sm font-black transition ${orderFilter === 'completed' ? 'bg-lime-200/20 text-green-950' : 'border border-lime-300/20 text-lime-50 hover:bg-lime-300/10'}`}>Delivered</button>
                  <button onClick={() => setOrderFilter('cancelled')} className={`rounded-full px-4 py-2 text-sm font-black transition ${orderFilter === 'cancelled' ? 'bg-red-500/20 text-red-100' : 'border border-red-500/20 text-red-100 hover:bg-red-500/10'}`}>Cancelled</button>
                </div>
              </div>
              {orders.filter((o) => orderFilter === 'all' || o.status === orderFilter).length === 0 ? (
                <p className="border-y border-lime-300/10 py-12 text-center text-lime-50/55">{orderFilter === 'all' ? 'No orders yet.' : `No ${orderFilter} orders found.`}</p>
              ) : (
                <div className="space-y-5">
                  {orders.filter((order) => orderFilter === 'all' || order.status === orderFilter).map((order) => (
                    <div key={order.id} className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-2xl font-black text-white">{order.id}</p>
                          <p className="text-lime-50/55">{order.date} | Buyer: {order.buyerName}</p>
                          <p className="text-lime-50/55">Payment ref: {order.paymentRef}</p>
                        </div>
                        <span className={`w-fit rounded-full px-4 py-2 text-sm font-black ${order.status === 'paid' ? 'bg-yellow-300/15 text-yellow-100' : order.status === 'packing' ? 'bg-orange-400/25 text-orange-100' : order.status === 'shipping' ? 'bg-blue-400/25 text-blue-100' : order.status === 'completed' ? 'bg-lime-200 text-green-950' : 'bg-red-500/20 text-red-100'}`}>
                          {order.status === 'paid' ? '⏳ Pending' : order.status === 'packing' ? '📦 Packing' : order.status === 'shipping' ? '🚚 Shipped' : order.status === 'completed' ? '✅ Delivered' : '❌ Cancelled'}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex gap-3 rounded-2xl bg-black/20 p-3">
                            <img src={getProductImage(item.product)} alt="" className={getProductImageClass(item.product, 'h-16 w-16 rounded-xl')} />
                            <div>
                              <p className="font-black text-white">{item.product.name}</p>
                              <p className="text-sm text-lime-50/60">{item.packCount} packs x {item.bundleCount} = Rs {item.bundlePrice * item.bundleCount}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 text-2xl font-black text-lime-100">Total: Rs {order.total}</div>
                      {order.cancelReason && <p className="mt-2 text-red-100">Cancel reason: {order.cancelReason}</p>}
                      {order.status === 'cancelled' && order.refundAmount && (
                        <p className="mt-2 font-black text-green-300">
                          💰 Refunded: Rs {order.refundAmount}
                        </p>
                      )}
                      <div className="mt-5 grid gap-2 lg:grid-cols-[1fr_auto_auto_auto_auto_auto]">
                        <input value={cancelReasons[order.id] ?? ''} onChange={(event) => setCancelReasons({ ...cancelReasons, [order.id]: event.target.value })} placeholder="Reason required before seller can cancel" className="rounded-full border border-lime-300/15 bg-green-950/70 px-5 py-3 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70" />
                        <button onClick={() => updateOrderStatus(order.id, 'packing')} disabled={order.status !== 'paid'} className={`rounded-full px-5 py-3 font-black transition ${order.status === 'paid' ? 'bg-orange-400/25 text-orange-100 hover:bg-orange-400/35' : 'cursor-not-allowed bg-white/5 text-white/25'}`}>📦 Packing</button>
                        <button onClick={() => updateOrderStatus(order.id, 'shipping')} disabled={order.status !== 'packing'} className={`rounded-full px-5 py-3 font-black transition ${order.status === 'packing' ? 'bg-blue-400/25 text-blue-100 hover:bg-blue-400/35' : 'cursor-not-allowed bg-white/5 text-white/25'}`}>🚚 Shipped</button>
                        <button onClick={() => cancelOrder(order.id)} disabled={order.status === 'cancelled'} className="rounded-full bg-red-500/20 px-5 py-3 font-black text-red-100 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40">Cancel</button>
                        <button onClick={() => completeOrder(order.id)} disabled={order.status !== 'shipping'} className={`rounded-full px-5 py-3 font-black transition ${order.status === 'shipping' ? 'bg-lime-200 text-green-950 hover:bg-white' : 'cursor-not-allowed bg-white/5 text-white/25'}`}>Complete</button>
                        <button onClick={() => deleteOrder(order.id)} className="rounded-full bg-white/10 px-5 py-3 font-black text-white transition hover:bg-white/20">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {showSalesDb && (
        <SalesDatabase orders={orders} onClose={() => setShowSalesDb(false)} />
      )}

      <style>{`
        @keyframes drift {
          0% { transform: translate3d(0, 0, 0) scale(1); opacity: 0; }
          20% { opacity: 0.9; }
          100% { transform: translate3d(42px, -120px, 0) scale(0.35); opacity: 0; }
        }
        @keyframes riseUp {
          from { opacity: 0; transform: translateY(34px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slowFloat {
          0%, 100% { transform: translateY(0) rotate(0.001deg); }
          50% { transform: translateY(-18px) rotate(0.001deg); }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(-14px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-drift { animation: drift linear infinite; }
        .animate-riseUp { animation: riseUp 900ms cubic-bezier(0.2, 0.9, 0.2, 1) both; }
        .animate-slowFloat { animation: slowFloat 7s ease-in-out infinite; }
        .animate-toastIn { animation: toastIn 260ms ease-out both; }
      `}</style>
    </div>
  );
}

function Modal({ children, onClose, maxWidth }: { children: ReactNode; onClose: () => void; maxWidth: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#020906]/82 p-4 backdrop-blur-xl" onMouseDown={onClose}>
      <div className={`relative my-8 w-full ${maxWidth} rounded-[2rem] border border-lime-300/15 bg-[#03120b]/95 p-5 shadow-[0_40px_140px_rgba(0,0,0,0.75)] sm:p-7 animate-riseUp`} onMouseDown={(event) => event.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full border border-lime-300/15 px-3 py-1.5 text-sm font-black text-lime-50/75 transition hover:bg-lime-200/10 hover:text-white" aria-label="Close modal">Close</button>
        {children}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold uppercase tracking-[0.22em] text-lime-200/60">{label}</span>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full rounded-full border border-lime-300/15 bg-green-950/70 px-5 py-3 text-lime-50 outline-none transition placeholder:text-lime-50/35 focus:border-lime-200/70 focus:bg-green-950" />
    </label>
  );
}

interface RevenueChartSectionProps { orders: Order[]; }

function RevenueChartSection({ orders }: RevenueChartSectionProps) {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString('en-US', { weekday: 'short' }), fullDate: d.toLocaleDateString(), amount: 0, count: 0 };
  });
  const completedAndPaid = orders.filter((order) => order.status === 'paid' || order.status === 'completed');
  completedAndPaid.forEach((order) => {
    const orderDate = new Date(order.date).toLocaleDateString();
    const day = last7Days.find((d) => d.fullDate === orderDate);
    if (day) { day.amount += order.total; day.count += 1; }
  });
  const maxAmount = Math.max(...last7Days.map((d) => d.amount), 1);
  const chartHeight = 180;
  return (
    <section className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-5">
      <p className="text-sm font-bold uppercase tracking-[0.35em] text-lime-200/60">Sales overview</p>
      <h3 className="mt-2 text-3xl font-black text-white">Revenue chart — last 7 days</h3>
      <div className="mt-6">
        <div className="flex items-end gap-2 sm:gap-4" style={{ height: `${chartHeight}px` }}>
          {last7Days.map((day, index) => {
            const barHeight = day.amount > 0 ? Math.max(10, (day.amount / maxAmount) * chartHeight) : 4;
            return <div key={index} className="flex flex-1 flex-col items-center gap-1"><span className="text-[11px] font-bold text-lime-100/80">{day.amount > 0 ? `Rs ${day.amount}` : ''}</span><div className="flex w-full flex-1 items-end justify-center"><div className={`w-full max-w-14 rounded-t-lg transition-all ${day.amount > 0 ? 'bg-gradient-to-t from-lime-300 to-lime-200' : 'bg-lime-300/10'}`} style={{ height: `${barHeight}px`, minHeight: '4px' }} /></div></div>;
          })}
        </div>
        <div className="mt-3 flex gap-2 sm:gap-4">{last7Days.map((day, index) => <div key={index} className="flex-1 text-center text-xs font-black uppercase text-lime-200/45">{day.label}</div>)}</div>
      </div>
    </section>
  );
}

interface SalesDatabaseProps { orders: Order[]; onClose: () => void; }

function SalesDatabase({ orders, onClose }: SalesDatabaseProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'day' | 'month' | 'card'>('all');
  const salesData = orders.filter((o) => o.status !== 'cancelled').map((order) => {
    const date = new Date(order.date);
    return {
      orderId: order.id,
      date: order.date,
      buyerName: order.buyerName,
      total: order.total,
      day: date.toLocaleDateString('en-US', { weekday: 'long' }),
      month: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      items: order.items.map((item) => ({ name: item.product.name, quantity: item.packCount * item.bundleCount, price: item.bundlePrice * item.bundleCount })),
    };
  });
  const dayStats: Record<string, { count: number; revenue: number }> = {};
  const monthStats: Record<string, { count: number; revenue: number }> = {};
  const cardStats: Record<string, { count: number; revenue: number; orders: number }> = {};
  salesData.forEach((sale) => {
    dayStats[sale.day] = dayStats[sale.day] || { count: 0, revenue: 0 };
    dayStats[sale.day].count += 1; dayStats[sale.day].revenue += sale.total;
    monthStats[sale.month] = monthStats[sale.month] || { count: 0, revenue: 0 };
    monthStats[sale.month].count += 1; monthStats[sale.month].revenue += sale.total;
    sale.items.forEach((item) => {
      cardStats[item.name] = cardStats[item.name] || { count: 0, revenue: 0, orders: 0 };
      cardStats[item.name].count += item.quantity; cardStats[item.name].revenue += item.price; cardStats[item.name].orders += 1;
    });
  });
  const sortedDays = Object.entries(dayStats).sort((a, b) => b[1].count - a[1].count);
  const sortedMonths = Object.entries(monthStats).sort((a, b) => b[1].count - a[1].count);
  const sortedCards = Object.entries(cardStats).sort((a, b) => b[1].revenue - a[1].revenue);
  const totalRevenue = salesData.reduce((sum, s) => sum + s.total, 0);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#020906]/95 p-4 backdrop-blur-xl">
      <div className="my-8 w-full max-w-5xl rounded-[2rem] border border-lime-300/15 bg-[#03120b]/95 p-5 shadow-[0_40px_140px_rgba(0,0,0,0.75)] sm:p-7 animate-riseUp">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div><p className="text-sm font-bold uppercase tracking-[0.45em] text-lime-200/60">Analytics</p><h2 className="mt-2 text-4xl font-black tracking-tight text-white">Sales Database</h2><p className="mt-2 text-lime-50/60">{salesData.length} orders · Rs {totalRevenue} total revenue</p></div>
          <button onClick={onClose} className="rounded-full bg-lime-200 px-5 py-3 font-black text-green-950 hover:bg-white">Close</button>
        </div>
        <div className="mb-6 grid grid-cols-4 gap-2 rounded-full border border-lime-300/15 p-1">{(['all','day','month','card'] as const).map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-full px-3 py-3 text-sm font-black transition ${activeTab === tab ? 'bg-lime-200 text-green-950' : 'text-lime-50 hover:bg-lime-200/10'}`}>{tab === 'all' ? 'All Orders' : tab === 'day' ? 'By Day' : tab === 'month' ? 'By Month' : 'By Card'}</button>)}</div>
        {activeTab === 'all' && <div className="space-y-3 max-h-[60vh] overflow-y-auto">{salesData.map((sale) => <div key={sale.orderId} className="rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-4"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start"><div><p className="font-black text-white">{sale.orderId}</p><p className="text-sm text-lime-50/45">{sale.buyerName} · {sale.date}</p></div><p className="text-lg font-black text-lime-100">Rs {sale.total}</p></div><div className="mt-2 flex flex-wrap gap-3 text-xs text-lime-50/55"><span>{sale.day}</span><span>·</span><span>{sale.month}</span><span>·</span><span>{sale.time}</span></div><div className="mt-3 flex flex-wrap gap-2">{sale.items.map((item, idx) => <span key={idx} className="rounded-full bg-black/20 px-3 py-1 text-xs text-lime-100/70">{item.name} x{item.quantity} = Rs {item.price}</span>)}</div></div>)}</div>}
        {activeTab === 'day' && <div className="space-y-3">{sortedDays.map(([day, stats], index) => <div key={day} className="flex items-center justify-between rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-4"><div className="flex items-center gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-200/10 font-black text-lime-100">{index + 1}</span><div><p className="text-lg font-black text-white">{day}</p><p className="text-sm text-lime-50/55">{stats.count} order(s)</p></div></div><p className="text-xl font-black text-lime-100">Rs {stats.revenue}</p></div>)}</div>}
        {activeTab === 'month' && <div className="space-y-3">{sortedMonths.map(([month, stats], index) => <div key={month} className="flex items-center justify-between rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-4"><div className="flex items-center gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-200/10 font-black text-lime-100">{index + 1}</span><div><p className="text-lg font-black text-white">{month}</p><p className="text-sm text-lime-50/55">{stats.count} order(s)</p></div></div><p className="text-xl font-black text-lime-100">Rs {stats.revenue}</p></div>)}</div>}
        {activeTab === 'card' && <div className="space-y-3">{sortedCards.map(([name, stats], index) => <div key={name} className="flex items-center justify-between rounded-[1.5rem] border border-lime-300/10 bg-white/[0.03] p-4"><div className="flex items-center gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-200/10 font-black text-lime-100">{index + 1}</span><div><p className="text-lg font-black text-white">{name}</p><p className="text-sm text-lime-50/55">{stats.count} pack(s) sold · {stats.orders} order(s)</p></div></div><p className="text-xl font-black text-lime-100">Rs {stats.revenue}</p></div>)}</div>}
      </div>
    </div>
  );
}
