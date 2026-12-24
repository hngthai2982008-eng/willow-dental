import type { SVGProps } from "react";

interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Bespoke Willow Dental botanical line-art emblem.
 * Slender arching willow bough with paired delicate leaves inside an open organic arc.
 */
export function WillowBotanicalMark({
  size = 38,
  className,
  ...props
}: IconProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.1)}
      viewBox="0 0 40 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {/* Open botanical crescent frame */}
      <path
        d="M32.5 11.2C29.4 6.3 24.4 3.5 18.7 3.5C10.1 3.5 3.5 10.6 3.5 19.8C3.5 29.8 11.1 37.8 21.1 38.4C26.9 38.7 32.1 35.8 35.2 31.1"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Primary drooping willow stem */}
      <path
        d="M11.5 34.5C14.8 25.2 19.6 15.8 27.8 9.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* Secondary trailing willow tendril */}
      <path
        d="M21.4 15.4C25.5 16.4 28.6 19.8 29.8 25.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Delicate willow leaves */}
      <path
        d="M27.8 9.2C31.3 8.9 33.9 10.7 34.6 13.7C31.5 14.3 28.8 12.6 27.8 9.2Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M18.6 19.4C15.1 17.8 12.6 14.9 12.3 11.5C15.8 12.1 18.2 15.1 18.6 19.4Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M29.8 25.2C32.7 26.8 34.2 29.5 33.8 32.7C30.8 31.6 29.2 28.7 29.8 25.2Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M15.1 26.4C18.5 25.9 21.5 27.4 23.1 30.2C19.6 31.1 16.5 29.6 15.1 26.4Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Subtle sunlit dew accent */}
      <circle cx="24.2" cy="22.8" r="1.4" fill="var(--willow-butter, #EEDB9E)" />
    </svg>
  );
}

/**
 * Large architectural botanical sprig used quietly as background texture on editorial bands.
 */
export function WillowSprigWatermark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 260 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <path
        d="M232 14C178 42 128 106 94 198C78 242 66 282 58 312"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M188 46C150 54 114 78 88 118"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M148 96C184 110 210 144 222 194"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M88 118C64 114 44 128 38 150C62 152 80 138 88 118Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M116 146C92 146 74 164 68 188C92 186 110 168 116 146Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M222 194C240 208 248 232 242 256C222 244 214 220 222 194Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M186 148C208 156 222 174 224 198C202 192 188 172 186 148Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M98 196C124 202 144 220 154 246C128 244 108 224 98 196Z"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

export function MenuIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4 7.5H20M4 12H20M4 16.5H14.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CloseIcon({ size = 22, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M6 6L18 18M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ArrowRightIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4 10H16M11.5 5.5L16 10L11.5 14.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M16 10H4M8.5 5.5L4 10L8.5 14.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlusIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M10 4.5V15.5M4.5 10H15.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CheckIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.5 10.5L8.2 14.2L15.8 6.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CalendarIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="3"
        y="4.5"
        width="14"
        height="12.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M6.5 2.75V5.5M13.5 2.75V5.5M3 8.5H17"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ClockIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="10"
        cy="10"
        r="7.25"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M10 6.25V10.25L12.75 11.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
