export function BrandMark({ brand, compact = false }: { brand: string; compact?: boolean }) {
  return (
    <span className={`brand-mark brand-${brand.toLowerCase()}`} aria-label={brand}>
      {brand === "Apple" ? (
        <svg viewBox="0 0 24 28" aria-hidden="true">
          <path
            fill="currentColor"
            d="M17.5 5.1c1.1-1.3 1.9-3 1.7-4.7-1.6.1-3.5 1.1-4.6 2.4-1 1.1-1.9 2.8-1.7 4.5 1.8.1 3.6-.9 4.6-2.2ZM21.8 15.3c0-3.5 2.9-5.1 3-5.2-1.6-2.4-4.1-2.7-5-2.7-2.2-.2-4.3 1.3-5.5 1.3-1.1 0-2.9-1.3-4.8-1.3-2.5 0-4.9 1.5-6.2 3.7-2.6 4.5-.7 11.2 1.8 14.8 1.2 1.8 2.7 3.7 4.6 3.6 1.8-.1 2.5-1.2 4.8-1.2 2.2 0 2.9 1.2 4.8 1.1 2-.1 3.2-1.8 4.4-3.6 1.4-2 1.9-3.9 1.9-4-.1 0-3.8-1.4-3.8-5.5Z"
            transform="translate(-2 -2) scale(.88)"
          />
        </svg>
      ) : brand === "OnePlus" ? (
        <>
          <span className="oneplus-symbol">1＋</span>{!compact && "OnePlus"}
        </>
      ) : brand === "Google" ? (
        <>
          <svg viewBox="0 0 48 48" className="google-symbol" aria-hidden="true">
            <path className="google-blue" d="M43.6 24.5c0-1.5-.1-3-.4-4.5H24v8.5h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15.3Z" />
            <path className="google-green" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.9-3.6-11.5-8.4H5.7v5.3A20.4 20.4 0 0 0 24 44Z" />
            <path className="google-yellow" d="M12.5 27.5a12.3 12.3 0 0 1 0-7V15H5.7a20 20 0 0 0 0 18l6.8-5.5Z" />
            <path className="google-red" d="M24 12.1c3 0 5.6 1 7.7 3l5.8-5.8A19.6 19.6 0 0 0 24 4 20.4 20.4 0 0 0 5.7 15l6.8 5.5c1.6-4.8 6.2-8.4 11.5-8.4Z" />
          </svg>
          {!compact && <span>Google</span>}
        </>
      ) : brand === "Samsung" ? (
        "SAMSUNG"
      ) : brand === "Xiaomi" ? (
        <>
          <span className="mi-symbol">mi</span>{!compact && "Xiaomi"}
        </>
      ) : brand === "Nothing" ? (
        "NOTHING"
      ) : (
        brand === "Vivo" || brand === "Oppo" ? brand.toLowerCase() : brand
      )}
    </span>
  );
}
