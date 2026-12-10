import type { Reservation } from '@shared/types';
import type { ReferenceDisplay } from '@products/types';
import type { HotelRoomDetail } from '../types';

/**
 * Resuelve los localizadores individuales por habitación para reservas de Hotel
 * o Vuelo + Hotel (incluyendo cadenas Expedia separadas por '*').
 */
export function resolveHotelRoomReference(res: Reservation): Partial<ReferenceDisplay> {
  const rawRoomLocators =
    res.roomLocators ??
    (res.category === 'Hotel' && res.reference.includes('*') ? res.reference : undefined);

  const parsedCodes = rawRoomLocators
    ? rawRoomLocators
        .split('*')
        .map((code) => code.trim())
        .filter(Boolean)
    : undefined;

  const roomDetails: HotelRoomDetail[] | undefined =
    res.roomDetails && res.roomDetails.length > 0
      ? res.roomDetails
      : parsedCodes?.map((locator, idx) => ({
          roomName: `Habitación ${idx + 1}`,
          adults: 1,
          children: 0,
          locator,
        }));

  const roomCodes = roomDetails ? roomDetails.map((r) => r.locator) : parsedCodes;
  const extraRooms = roomCodes && roomCodes.length > 1 ? roomCodes.length - 1 : 0;

  return {
    badgeText: extraRooms > 0 ? `(+${extraRooms} hab.)` : undefined,
    roomCodes,
    roomDetails,
  };
}
