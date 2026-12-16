export interface HotelSearchSession {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  adults: number;
  children: number;
  rooms: number;
  paymentMode: HotelPaymentMode;
  breakfastIncluded?: boolean;
  freeCancellation?: boolean;
  starsFilter?: string;
}

export interface SelectedHotelSnapshot {
  id: string;
  name: string;
  stars: number;
  zone: string;
  freeCancellationUntil?: string;
  totalPriceCOP: number;
  nightlyPriceCOP: number;
  images: string[];
}

export interface HotelCheckoutRoomItem {
  slot: number;
  roomId: string;
  roomName: string;
  pricePerNightCOP: number;
  totalPriceCOP: number;
  isNonRefundable: boolean;
  freeCancellationUntil?: string;
  maxGuests: number;
}

export interface HotelCheckoutDraft {
  hotelId: string;
  hotelName: string;
  hotelLocation: string;
  hotelStars: number;
  hotelImage: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  paymentMode: HotelPaymentMode;
  selectedRooms: HotelCheckoutRoomItem[];
}

export interface HotelRoomDetail {
  roomName: string;
  adults: number;
  children?: number;
  locator: string;
}

export type HotelPaymentMode = 'online' | 'destination';
export type HotelProviderType = 'expedia' | 'other';
export type HotelMarketScope = 'national' | 'international';
export type HotelEntryMode = 'standard' | 'shared';

export interface HotelSearchParams {
  destination: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  rooms: number;
}

export interface HotelAmenity {
  id: string;
  label: string;
  category: 'general' | 'wellness' | 'food' | 'services';
}

export interface HotelRoomOption {
  id: string;
  name: string;
  mealPlan: string;
  includesBreakfast: boolean;
  bedType: string;
  maxGuests: number;
  freeCancellationUntil?: string;
  isNonRefundable: boolean;
  remainingCount: number;
  applicableRooms: number[];
  totalPriceCOP: number;
  pricePerNightCOP: number;
  imageUrl?: string;
  highlights?: string[];
}

export interface HotelRecommendedBundle {
  label: string;
  rooms: Array<{
    roomNumber: number;
    roomName: string;
    bedType: string;
    guestsLabel: string;
    freeCancellationUntil?: string;
    isNonRefundable: boolean;
    roomId: string;
  }>;
  totalPriceCOP: number;
  pricePerNightCOP: number;
}

export interface HotelPropertyDetail {
  id: string;
  name: string;
  location: string;
  stars: number;
  galleryImages: string[];
  totalPhotosCount: string;
  mapPreviewImage: string;
  amenities: HotelAmenity[];
  extraAmenities: string[];
  checkInTime: string;
  checkOutTime: string;
  checkInDateLabel: string;
  checkOutDateLabel: string;
  descriptionIntro: string;
  descriptionBullets: string[];
  descriptionMore: string;
  recommendedBundle: HotelRecommendedBundle;
  roomOptions: HotelRoomOption[];
  conditions: {
    checkIn: string;
    checkOut: string;
    specialInstructions: string[];
    pets: string[];
    childrenAndBeds: string[];
    paymentMethods: Array<'VISA' | 'MASTERCARD' | 'AMEX'>;
  };
  importantInfo: {
    charges: string[];
    extraOptions: string[];
    propertyPolicies: string[];
    importantNotices: string[];
    observations: string[];
  };
}

export interface HotelReviewItem {
  id: string;
  score: number;
  scoreLabel: string;
  author: string;
  travelerType?: string;
  date: string;
  timestamp: number;
  stayInfo: string;
  liked?: string;
  comment: string;
  categories?: string[];
  hasPhotos?: boolean;
  sourceLabel?: string;
  language?: 'es' | 'en';
  response?: {
    from: string;
    date: string;
    message: string;
  };
}

export interface HotelReviewCapabilities {
  supportsCategoryBreakdown: boolean;
  supportsScoreFilter: boolean;
  supportsTravelerTypeFilter: boolean;
  supportsPhotosFilter: boolean;
  supportsReport: boolean;
  requiresAttribution: boolean;
}
