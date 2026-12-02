type BrandMarkProps = {
  className?: string;
  showText?: boolean;
};

export default function BrandMark({ className = "", showText = true }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 32 32"
        role="img"
        aria-label="InvoiceFlow logo"
        className="h-8 w-8 shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#4f46e5" />
        <path
          d="M11 7.5h7.2L23 12.3v12.2a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 10 24.5v-15A1.5 1.5 0 0 1 11.5 8"
          fill="#ffffff"
          fillOpacity="0.96"
        />
        <path
          d="M18 7.5v4.2a1 1 0 0 0 1 1h4"
          fill="none"
          stroke="#c7d2fe"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="13" y="15" width="7" height="1.8" rx="0.9" fill="#4f46e5" />
        <rect x="13" y="18.6" width="7" height="1.8" rx="0.9" fill="#818cf8" />
        <rect x="13" y="22.2" width="4.4" height="1.8" rx="0.9" fill="#c7d2fe" />
      </svg>
      {showText ? (
        <span className="text-base font-semibold tracking-tight text-slate-900">
          InvoiceFlow
        </span>
      ) : null}
    </span>
  );
}