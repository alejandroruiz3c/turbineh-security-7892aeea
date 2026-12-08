import { cn } from "@/lib/utils";

/** yesAI mark (official logo glyph, vectorized from YES-AI/LOGO). */
export function YesAiGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="19 44 398 381" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M 373.636 45.065 C 344.015 47.690, 315.531 60.427, 294.012 80.671 C 283.261 90.785, 283.512 90.097, 286.448 101.397 C 291.519 120.915, 291.676 139.041, 286.945 158.975 C 279.981 188.321, 260.751 221.943, 235.304 249.269 C 227.081 258.098, 227.042 259.490, 235.040 258.654 C 255.277 256.538, 285.698 244.251, 309.500 228.579 C 367.444 190.425, 404.990 132.261, 413.479 67.500 C 416.428 45.004, 417.362 46.505, 399.491 45.025 C 386.337 43.935, 386.377 43.935, 373.636 45.065 M 61.500 45.670 C 51.542 46.901, 37.315 49.340, 29.750 51.115 C 19.431 53.534, 19.702 52.798, 23.065 69.343 C 31.453 110.609, 59.261 149.063, 92.333 165.131 L 96.761 167.282 105.130 163.700 C 150.324 144.360, 204.204 146.090, 252.568 168.436 C 264.919 174.143, 265.451 173.719, 261.936 160.980 C 248.327 111.673, 190.171 63.563, 127.984 50.167 C 107.226 45.696, 77.541 43.688, 61.500 45.670 M 201.949 191.930 C 155.257 206.625, 125.722 254.582, 133.543 303 C 140.239 344.454, 174.449 394.029, 214.896 420.893 L 220.292 424.477 227.237 416.988 C 247.248 395.412, 263.169 361.569, 267.839 330.681 C 268.647 325.336, 268.547 324.756, 266.609 323.561 C 237.794 305.786, 223.054 291.416, 213.110 271.402 C 201.853 248.744, 200.413 226.843, 208.633 203.295 C 210.514 197.908, 212.318 192.713, 212.643 191.750 C 213.416 189.459, 209.596 189.523, 201.949 191.930" />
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

/** Official yesAI logo (YES-AI/LOGO), optionally followed by a product label (e.g. "Security"). */
export function YesAiLogo({
  size = 32,
  product,
  className,
  productClassName,
  inverted = false,
}: {
  size?: number;
  product?: string;
  className?: string;
  productClassName?: string;
  inverted?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <img
        src={inverted ? "/logo-yesai-blanco.svg" : "/logo-yesai.svg"}
        alt="yesAI"
        height={size}
        style={{ height: size, width: "auto" }}
        className="block"
      />
      {product ? (
        <span
          className={cn(
            "border-l border-border pl-3 text-[15px] font-medium leading-none tracking-[-0.01em] text-muted-foreground",
            productClassName,
          )}
        >
          {product}
        </span>
      ) : null}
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
