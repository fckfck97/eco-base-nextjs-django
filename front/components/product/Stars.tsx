"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar as faStarEmpty } from "@fortawesome/free-regular-svg-icons";
import { faStar, faStarHalfAlt } from "@fortawesome/free-solid-svg-icons";

interface Props {
  /** Puntuación de 0 a 5; se admite cualquier decimal. */
  rating: number;
  size?: "sm" | "md";
}

export default function Stars({ rating, size = "md" }: Props) {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-amber-500 ${
        size === "sm" ? "text-[12px]" : "text-[15px]"
      }`}
      aria-label={`${safeRating.toFixed(1)} de 5 estrellas`}
    >
      {[1, 2, 3, 4, 5].map((position) => {
        const remaining = safeRating - (position - 1);
        const icon =
          remaining >= 0.75
            ? faStar
            : remaining >= 0.25
              ? faStarHalfAlt
              : faStarEmpty;
        return <FontAwesomeIcon key={position} icon={icon} aria-hidden="true" />;
      })}
    </span>
  );
}
