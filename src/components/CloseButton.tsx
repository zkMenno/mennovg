import { ButtonHTMLAttributes, forwardRef } from 'react';
import { Icon } from './Icon';

interface CloseButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'title'> {
  /** Accessible name, e.g. "Close message". Required: the button has no visible text. */
  label: string;
}

/**
 * Small reusable X (T-028 #58). Visible hover state is a 28 px circle centred on the icon;
 * the hit area is 40 px via an invisible ::before. Colour follows `currentColor`, so it works
 * on dark toasts and light paper panels alike. Position it from the parent (`className`).
 * Reused by the charger dashboard (T-031).
 */
export const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(function CloseButton(
  { label, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`close-btn${className ? ` ${className}` : ''}`}
      aria-label={label}
      {...rest}
    >
      <Icon name="close" size={20} />
    </button>
  );
});
