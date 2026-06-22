import { cn } from "@/lib/cn";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={className}
      role="img"
      aria-label="TRAPP"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="trapp-mark"
          x1="0"
          y1="0"
          x2="512"
          y2="512"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#6366f1" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="url(#trapp-mark)" />
      <rect x="120" y="150" width="272" height="58" rx="20" fill="#ffffff" />
      <rect x="227" y="150" width="58" height="230" rx="20" fill="#ffffff" />
      <circle cx="256" cy="402" r="30" fill="#a5b4fc" />
    </svg>
  );
}

export function Logo({
  withWordmark = true,
  className,
  markClassName,
}: {
  withWordmark?: boolean;
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark className={cn("h-8 w-8", markClassName)} />
      {withWordmark && (
        <span className="text-lg font-extrabold tracking-tight text-slate-900">
          TRAPP
        </span>
      )}
    </span>
  );
}
