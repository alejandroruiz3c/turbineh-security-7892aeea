import { cn } from "@/lib/utils";

/** yesAI mark (white glyph). Paths from the yesAI lead-magnet hub. */
export function YesAiGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M26.5668 27.6328C29.8871 25.3864 34.2172 24.4368 37.9684 25.4419L44.5259 14.084C38.9288 12.5842 32.0427 15.4365 29.1454 20.4548L27.8339 22.7264L25.2109 27.2695L26.5668 27.6328Z" />
      <path d="M27.332 16.5685C23.7292 14.8162 20.7436 11.541 19.7384 7.78982H6.63507C8.13481 13.387 14.0439 17.9243 19.8333 17.9243H22.454H27.6953L27.332 16.5685Z" />
      <path d="M17.3864 21.4359C17.6702 25.4322 16.3267 29.6554 13.5806 32.4015L20.1323 43.7493C24.2297 39.6519 25.2046 32.2659 22.3099 27.2521L20.9996 24.9825L18.3789 20.4434L17.3864 21.4359Z" />
    </svg>
  );
}

/** Blue square seal with the white yesAI mark. */
export function YesAiSeal({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("seal", className)} style={{ width: size, height: size }}>
      <YesAiGlyph className="h-[75%] w-[75%]" />
    </span>
  );
}

/** Seal + "yesAI" wordmark, optionally followed by a product label (e.g. "Security"). */
export function YesAiLogo({
  size = 32,
  product,
  className,
  productClassName,
}: {
  size?: number;
  product?: string;
  className?: string;
  productClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <YesAiSeal size={size} />
      <span className="text-[17px] font-semibold leading-none tracking-[-0.02em]">
        yesAI
        {product ? (
          <span className={cn("ml-1.5 font-normal text-muted-foreground", productClassName)}>
            {product}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/** Diagonal arrow used on HEART buttons. */
export function DiagonalArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      aria-hidden="true"
      className={cn("h-[18px] w-[18px] flex-none", className)}
    >
      <path d="M5 13 13 5M6.5 5H13v6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
