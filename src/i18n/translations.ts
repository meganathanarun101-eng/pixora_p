import { Language, OrderStatus, ProductCategory } from '../types/pixora';

export const CATEGORY_TA: Record<'All' | ProductCategory, string> = {
  All: 'அனைத்தும்',
  Frames: 'புகைப்பட பிரேம்கள்',
  'Customised Gifts': 'தனிப்பயன் பரிசுகள்',
  'Resin Arts': 'ரெசின் கலை',
  'AI Pencil Art': 'AI பென்சில் ஓவியம்',
  Anniversary: 'ஆண்டுவிழா',
  Birthday: 'பிறந்தநாள்',
  Love: 'காதல்',
  Kids: 'குழந்தைகள்',
  Friends: 'நண்பர்கள்',
  Chocolates: 'சாக்லேட்கள்',
  'Couples Combo': 'ஜோடி காம்போ',
};

export const CATEGORY_DISPLAY_EN: Record<'All' | ProductCategory, string> = {
  All: 'All',
  Frames: 'Photo Frames',
  'Customised Gifts': 'Customised Gifts',
  'Resin Arts': 'Resin Art',
  'AI Pencil Art': 'AI Pencil Art',
  Anniversary: 'Anniversary',
  Birthday: 'Birthday',
  Love: 'Love',
  Kids: 'Kids',
  Friends: 'Friends',
  Chocolates: 'Chocolates',
  'Couples Combo': 'Couples Combo',
};

export const STATUS_TA: Record<OrderStatus, string> = {
  Pending: 'நிலுவையில்',
  'Confirmed (SMS Sent)': 'உறுதி (SMS அனுப்பப்பட்டது)',
  Packed: 'பேக் செய்யப்பட்டது',
  Shipped: 'அனுப்பி வைக்கப்பட்டது',
  Delivered: 'வழங்கப்பட்டது',
  Cancelled: 'ரத்து செய்யப்பட்டது',
};

const en = {
  brand: 'Pixora',
  tagline: 'Custom Frames, Resin Art & AI Gift Studio',
  getStarted: 'Get Started',
  heroHeadline: 'Crafted by hand, made to keep',
  heroSubtitle:
    'Browse custom frames, resin arts, gifts & AI sketches from verified studios.',
  trustFrames: '500+ Custom Frames',
  trustRating: '4.8★ Rated Studios',
  trustStudio: 'Instant AI Studio',
  signInTitle: 'Sign in with Mobile OTP',
  customerRole: 'Customer',
  adminRole: 'Shop Owner',
  mobileLabel: 'Indian Mobile Number',
  sendOtp: 'Send OTP',
  verifyOtp: 'Verify & Continue',
  resendIn: 'Resend in',
  resendOtp: 'Resend OTP',
  demoOtpNote: 'Demo OTP fallback active. Use code:',
  changeNumber: 'Change number',
  // Navigation
  navHome: 'Explore',
  navShops: 'Shops',
  navWallMatcher: 'Wall Matcher',
  navStudio: 'Tools',
  navWedding: 'Weddings',
  navReviews: 'Reviews',
  navVip: 'VIP',
  navOrders: 'Orders',
  navProfile: 'Profile',
  navAdmin: 'Admin',
  signOut: 'Sign Out',
  // Home
  searchPlaceholder: 'Search frames, resin, gifts, makers...',
  photoSearch: 'Photo Search',
  discoverTitle: 'Crafted by hand, made to keep',
  discoverSubtitle: 'Browse custom frames, resin arts, gifts & AI sketches from verified studios.',
  orderNow: 'Order Now',
  share: 'Share',
  bestFor: 'Best for:',
  recentWatch: 'Recently Viewed & Ordered',
  noProductsFound: 'No matching gifts found',
  clearFilters: 'Clear filters',
  vipDiscountNote: '15% VIP applied',
  // Orders
  myOrdersTitle: 'My Orders',
  myOrdersSubtitle: 'Track production and delivery across every partner studio.',
  noOrdersYet: 'You have not placed any orders yet.',
  browseCatalog: 'Explore catalog',
  // Shops
  shopsTitle: 'Partner Studios',
  shopsSubtitle: 'Verified Tamil Nadu workshops crafting custom frames, resin art, and portraits.',
  openNow: 'Open Now',
  closedNow: 'Closed',
  ownerLabel: 'Owner',
  productsFromShop: 'Collection from',
  // Wall Matcher
  wallTitle: 'AI Wall Frame Matcher',
  wallSubtitle: 'Upload a photo of your room wall to analyze tone and preview matching frames live.',
  uploadWall: 'Upload Wall Photo',
  detectedTone: 'Detected Wall Tone',
  matchedFrames: 'Recommended Frames',
  // Studio
  studioTitle: 'AI Creative Tools',
  studioSubtitle: 'Convert portraits into graphite pencil sketches or compose multi-photo collages.',
  tabSketch: 'AI Pencil Sketch',
  tabCollage: 'Photo Collage Maker',
  // Wedding
  weddingTitle: 'Wedding Pre-Booking',
  weddingSubtitle: 'Reserve candid photographers, cinematic reels, and drone crews early.',
  confirmBooking: 'Confirm Wedding Booking',
  // Reviews
  reviewsTitle: 'Studio Ratings & Reviews',
  reviewsSubtitle: 'Real photos, videos, and feedback from Tamil Nadu customers.',
  submitReview: 'Publish Review',
  // VIP
  vipTitle: 'Pixora VIP Membership',
  vipSubtitle: 'Enjoy 15% off every custom order, free delivery, and priority AI Pencil Art.',
  // Profile
  profileTitle: 'Profile & Help Center',
  helpCenter: 'Help Center',
  // Notifications
  notificationsTitle: 'Notifications',
  markAllRead: 'Mark all read',
  noNotifications: 'No notifications yet.',
  // Admin
  adminSubGateTitle: 'Activate Admin Subscription',
  adminSubGateSub: 'Unlock product management, live order status updates, and broadcast alerts.',
  activateSubBtn: 'I Have Paid — Activate Admin Subscription',
  totalOrders: 'Total Orders',
  totalRevenue: 'Total Revenue',
  activeProducts: 'Active Products',
  totalReviews: 'Customer Reviews',
  tabProducts: 'Products',
  tabAllOrders: 'All Orders',
  tabBroadcast: 'Broadcast',
  tabAccount: 'My Account',
  connectingServer: 'Connecting to Pixora server...',
  connectingHint: 'Checking Render backend. Switching to Demo Mode automatically if asleep.',
  retryConnection: 'Retry Live',
  liveMode: 'Live Backend',
  localDemoMode: 'Demo Mode',
  // Share
  help: 'Help',
  shareGalleryTitle: 'Share Pixora Gallery',
  shareItemTitle: 'Share Item',
  shareSubtitle: 'Send via app or copy direct link',
  shareLinkLabel: 'Share Link',
  copyLink: 'Copy Link',
  copied: 'Copied!',
  pressCtrlC: 'Press Ctrl+C to copy',
  moreShareOptions: 'More Share Options',
  shareGalleryText:
    'Discover handcrafted photo frames, resin art, AI pencil sketches & personalized gifts from verified Tamil Nadu studios on Pixora.',
  shareToastCopied: 'Link copied — ready to paste anywhere',
  shareToastManual: 'Link selected — press Ctrl+C to copy',
};

const ta: typeof en = {
  brand: 'பிக்சோரா',
  tagline: 'தனிப்பயன் பிரேம்கள், ரெசின் கலை & AI பரிசு ஸ்டுடியோ',
  getStarted: 'தொடங்கவும்',
  heroHeadline: 'கையால் செய்யப்பட்டவை, நினைவில் நிற்பவை',
  heroSubtitle:
    'சரிபார்க்கப்பட்ட ஸ்டுடியோக்களின் தனிப்பயன் பிரேம்கள், ரெசின் கலை, பரிசுகள் மற்றும் AI ஓவியங்கள்.',
  trustFrames: '500+ தனிப்பயன் பிரேம்கள்',
  trustRating: '4.8★ மதிப்பீடு',
  trustStudio: 'உடனடி AI ஸ்டுடியோ',
  signInTitle: 'மொபைல் OTP மூலம் உள்நுழையவும்',
  customerRole: 'வாடிக்கையாளர்',
  adminRole: 'கடை உரிமையாளர்',
  mobileLabel: 'இந்திய மொபைல் எண்',
  sendOtp: 'OTP அனுப்பவும்',
  verifyOtp: 'சரிபார்த்து தொடரவும்',
  resendIn: 'மீண்டும் அனுப்ப',
  resendOtp: 'OTP மீண்டும் அனுப்பு',
  demoOtpNote: 'டெமோ OTP பயன்முறை செயலில் உள்ளது. குறியீடு:',
  changeNumber: 'எண்ணை மாற்றவும்',
  // Navigation
  navHome: 'ஆராய்க',
  navShops: 'கடைகள்',
  navWallMatcher: 'சுவர் பொருத்தம்',
  navStudio: 'கருவிகள்',
  navWedding: 'திருமணம்',
  navReviews: 'மதிப்புரை',
  navVip: 'VIP',
  navOrders: 'ஆர்டர்கள்',
  navProfile: 'சுயவிவரம்',
  navAdmin: 'நிர்வாகம்',
  signOut: 'வெளியேறு',
  // Home
  searchPlaceholder: 'பிரேம்கள், ரெசின், பரிசுகள், கடைகள் தேடுக...',
  photoSearch: 'படத் தேடல்',
  discoverTitle: 'கையால் செய்யப்பட்டவை, நினைவில் நிற்பவை',
  discoverSubtitle: 'சரிபார்க்கப்பட்ட ஸ்டுடியோக்களின் தனிப்பயன் பிரேம்கள், ரெசின் கலை, பரிசுகள் மற்றும் AI ஓவியங்கள்.',
  orderNow: 'ஆர்டர் செய்க',
  share: 'பகிர்',
  bestFor: 'ஏற்ற சுவர்:',
  recentWatch: 'சமீபத்தில் பார்த்தவை & ஆர்டர் செய்தவை',
  noProductsFound: 'பொருத்தமான பரிசுகள் இல்லை',
  clearFilters: 'வடிகட்டியை நீக்கு',
  vipDiscountNote: '15% VIP தள்ளுபடி',
  // Orders
  myOrdersTitle: 'எனது ஆர்டர்கள்',
  myOrdersSubtitle: 'ஒவ்வொரு ஸ்டுடியோவின் தயாரிப்பு மற்றும் டெலிவரி நிலை.',
  noOrdersYet: 'இன்னும் எந்த ஆர்டரும் பதிவு செய்யப்படவில்லை.',
  browseCatalog: 'பொருட்களைப் பார்க்க',
  // Shops
  shopsTitle: 'கூட்டாளர் ஸ்டுடியோக்கள்',
  shopsSubtitle: 'தமிழ்நாட்டின் நம்பகமான பிரேம் மற்றும் பரிசு தயாரிப்பு மையங்கள்.',
  openNow: 'திறந்துள்ளது',
  closedNow: 'மூடப்பட்டுள்ளது',
  ownerLabel: 'உரிமையாளர்',
  productsFromShop: 'சேகரிப்புகள்:',
  // Wall Matcher
  wallTitle: 'AI சுவர் பிரேம் பொருத்தம்',
  wallSubtitle: 'உங்கள் அறை சுவர் படத்தை பதிவேற்றி பொருத்தமான பிரேம்களை நேரில் காணுங்கள்.',
  uploadWall: 'சுவர் படத்தை பதிவேற்று',
  detectedTone: 'கண்டறியப்பட்ட சுவர் நிறம்',
  matchedFrames: 'பரிந்துரைக்கப்பட்ட பிரேம்கள்',
  // Studio
  studioTitle: 'AI கிரியேட்டிவ் கருவிகள்',
  studioSubtitle: 'புகைப்படங்களை பென்சில் ஓவியமாகவும், கொலாஜாகவும் உடனடியாக உருவாக்குங்கள்.',
  tabSketch: 'AI பென்சில் ஓவியம்',
  tabCollage: 'புகைப்பட கொலாஜ்',
  // Wedding
  weddingTitle: 'திருமண புகைப்பட முன்பதிவு',
  weddingSubtitle: 'கேண்டிட் புகைப்படம், சினிமா வீடியோ மற்றும் டிரோன் படப்பிடிப்பை முன்பதிவு செய்யுங்கள்.',
  confirmBooking: 'திருமண முன்பதிவை உறுதி செய்',
  // Reviews
  reviewsTitle: 'மதிப்பீடுகள் & கருத்துக்கள்',
  reviewsSubtitle: 'வாடிக்கையாளர்களின் நேரடி படங்கள், வீடியோக்கள் மற்றும் கருத்துக்கள்.',
  submitReview: 'மதிப்புரையை வெளியிடு',
  // VIP
  vipTitle: 'பிக்சோரா VIP உறுப்பினர்',
  vipSubtitle: 'ஒவ்வொரு ஆர்டருக்கும் 15% தள்ளுபடி, இலவச டெலிவரி மற்றும் முன்னுரிமை AI சேவை.',
  // Profile
  profileTitle: 'சுயவிவரம் & உதவி மையம்',
  helpCenter: 'உதவி மையம்',
  // Notifications
  notificationsTitle: 'அறிவிப்புகள்',
  markAllRead: 'அனைத்தையும் படித்ததாக குறி',
  noNotifications: 'அறிவிப்புகள் எதுவும் இல்லை.',
  // Admin
  adminSubGateTitle: 'நிர்வாக சந்தாவை செயல்படுத்தவும்',
  adminSubGateSub: 'பொருட்கள் நிர்வாகம், ஆர்டர் நிலை மாற்றம் மற்றும் அறிவிப்பு அனுப்பும் வசதி.',
  activateSubBtn: 'பணம் செலுத்திவிட்டேன் — நிர்வாகத்தைத் திற',
  totalOrders: 'மொத்த ஆர்டர்கள்',
  totalRevenue: 'மொத்த வருவாய்',
  activeProducts: 'செயலில் உள்ள பொருட்கள்',
  totalReviews: 'மதிப்புரைகள்',
  tabProducts: 'பொருட்கள்',
  tabAllOrders: 'அனைத்து ஆர்டர்கள்',
  tabBroadcast: 'அறிவிப்பு அனுப்பு',
  tabAccount: 'எனது கணக்கு',
  connectingServer: 'பிக்சோரா சேவையகத்துடன் இணைகிறது...',
  connectingHint: 'சேவையகம் தொடங்கவில்லை என்றால் தானாக டெமோ பயன்முறை இயங்கும்.',
  retryConnection: 'மீண்டும் இணை',
  liveMode: 'Live Backend',
  localDemoMode: 'Demo Mode',
  // Share
  help: 'உதவி',
  shareGalleryTitle: 'பிக்சோரா கேலரியை பகிர்க',
  shareItemTitle: 'பொருளைப் பகிர்க',
  shareSubtitle: 'செயலி வழியாக அனுப்பவும் அல்லது இணைப்பை நகலெடுக்கவும்',
  shareLinkLabel: 'பகிர்வு இணைப்பு',
  copyLink: 'நகலெடு',
  copied: 'நகலெடுக்கப்பட்டது!',
  pressCtrlC: 'நகலெடுக்க Ctrl+C அழுத்தவும்',
  moreShareOptions: 'மேலும் பகிர்வு விருப்பங்கள்',
  shareGalleryText:
    'தமிழ்நாட்டின் சரிபார்க்கப்பட்ட ஸ்டுடியோக்களின் பிரேம்கள், ரெசின் கலை, AI பென்சில் ஓவியம் & பரிசுகளை பிக்சோராவில் காணுங்கள்.',
  shareToastCopied: 'இணைப்பு நகலெடுக்கப்பட்டது — எங்கும் ஒட்டிப் பகிரலாம்',
  shareToastManual: 'இணைப்பு தேர்ந்தெடுக்கப்பட்டது — Ctrl+C அழுத்தி நகலெடுக்கவும்',
};

export function useT(lang: Language) {
  return lang === 'ta' ? ta : en;
}

export function translateCategory(cat: 'All' | ProductCategory, lang: Language): string {
  return lang === 'ta' ? CATEGORY_TA[cat] : CATEGORY_DISPLAY_EN[cat];
}

export function translateStatus(status: OrderStatus, lang: Language): string {
  return lang === 'ta' ? STATUS_TA[status] : status;
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
