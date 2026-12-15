import React from 'react';

export type FundamentalsIconName =
  | 'account_circle'
  | 'add'
  | 'airline_stops'
  | 'arrow_forward'
  | 'attractions'
  | 'aviatur_isotipo'
  | 'bed'
  | 'calendar_month'
  | 'call'
  | 'chat'
  | 'check'
  | 'check_circle'
  | 'chevron_left'
  | 'chevron_right'
  | 'close'
  | 'compare_arrows'
  | 'confirmation_number'
  | 'credit_card'
  | 'directions_boat'
  | 'directions_car'
  | 'error'
  | 'favorite'
  | 'flight'
  | 'flight_class'
  | 'flight_land'
  | 'flight_takeoff'
  | 'flights_and_hotels'
  | 'history'
  | 'keyboard_arrow_down'
  | 'language'
  | 'live_help'
  | 'local_activity'
  | 'location_on'
  | 'lock'
  | 'luggage'
  | 'medical_services'
  | 'menu'
  | 'payments'
  | 'person'
  | 'redeem'
  | 'remove'
  | 'schedule'
  | 'search'
  | 'send'
  | 'storefront'
  | 'tour'
  | 'train'
  | 'tune'
  | 'whatsapp';

interface FundamentalsIconProps {
  name: FundamentalsIconName;
  className?: string;
  label?: string;
}

/**
 * Renderiza íconos vectoriales oficiales de Fundamentals ✨ usando máscara alfa CSS
 * para preservar la geometría original heredando el color semántico actual (`currentColor`).
 */
export const FundamentalsIcon: React.FC<FundamentalsIconProps> = ({
  name,
  className = 'w-5 h-5',
  label,
}) => {
  const iconUrl = `/assets/icons/${name}.svg`;
  const hasDisplayClass = /(?:^|\s)(?:hidden|block|inline|inline-block|flex|inline-flex|grid|inline-grid)(?:\s|$)/.test(
    className
  );
  const displayClass = hasDisplayClass ? '' : 'inline-block';

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`${displayClass} shrink-0 bg-current align-middle select-none ${className}`.trim()}
      style={{
        WebkitMaskImage: `url("${iconUrl}")`,
        maskImage: `url("${iconUrl}")`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  );
};
