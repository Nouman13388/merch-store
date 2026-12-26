export const faviconHref =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23c8102e'/%3E%3Cpath d='M12 28A11 11 0 1 1 28 28' fill='none' stroke='%23fff' stroke-width='3'/%3E%3Cpath d='M20 21L27 17' stroke='%23fff' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E";

export function BrandLogo({ className = "brand-logo" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 112"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="translate(60 45)" fill="none">
        <path
          d="M-25 25A35 35 0 1 1 33 -12"
          stroke="#121212"
          strokeWidth="7"
        />
        <path
          d="M34.5 -6A35 35 0 0 1 25 25"
          stroke="#c8102e"
          strokeWidth="7"
        />
        <path
          d="M-23 0h7M-16 -16l5 5M0 -23v7M16 -16l-5 5"
          stroke="#121212"
          strokeWidth="3"
        />
        <path d="M-3 3L24 10L3 -4Z" fill="#c8102e" />
        <circle r="5" fill="#121212" />
      </g>
      <g transform="translate(60 105) skewX(-12)">
        <text
          textAnchor="middle"
          fontFamily="Manrope, Arial, sans-serif"
          fontWeight="800"
          fontSize="24"
          textLength="110"
          lengthAdjust="spacingAndGlyphs"
          fill="#121212"
        >
          RED<tspan fill="#c8102e">.</tspan>LINE
        </text>
      </g>
    </svg>
  );
}
