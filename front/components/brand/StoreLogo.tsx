import Link from "next/link";
import { IconLeaf2 } from "@tabler/icons-react";
import { storeConfig } from "@/store.config";

interface Props {
  compact?: boolean;
  dark?: boolean;
  href?: string;
  className?: string;
}

export default function StoreLogo({
  compact = false,
  dark = false,
  href = "/",
  className = "",
}: Props) {
  return (
    <Link
      href={href}
      className={`group inline-flex shrink-0 items-center gap-2.5 ${className}`}
      aria-label={`${storeConfig.brand.name}, inicio`}
    >
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-[0.75rem] bg-brand-500 shadow-[0_8px_20px_rgba(132,204,22,0.22)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
        <span className="absolute inset-0 bg-gradient-to-br from-white/25 to-transparent" />
        <IconLeaf2 className="relative h-5 w-5 text-brand-ink" stroke={2} />
      </span>
      {!compact && (
        <span
          className={`font-display text-[19px] font-extrabold tracking-[-0.035em] ${
            dark ? "text-white" : "text-ink"
          }`}
        >
          {storeConfig.brand.name}
        </span>
      )}
    </Link>
  );
}
