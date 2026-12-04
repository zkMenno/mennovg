import { ButtonHTMLAttributes, forwardRef } from 'react';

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
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
        <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    </button>
  );
});
