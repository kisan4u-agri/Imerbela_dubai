"use client";

import { useOptimistic, useTransition } from "react";
import { toggleWishAction } from "@/lib/actions/wishlist";
import { useI18n } from "./I18n";
import { HeartIcon } from "./Icons";

export function WishButton({ productId, saved, title }: { productId: number; saved: boolean; title: string }) {
  const { t } = useI18n();
  const [on, setOn] = useOptimistic(saved);
  const [, start] = useTransition();
  return (
    <button type="button" className="wish" aria-pressed={on} aria-label={t(on ? "Remove {x} from your wishlist" : "Save {x} for later", { x: title })} onClick={() => start(async () => { setOn(!on); await toggleWishAction(productId); })}>
      <HeartIcon size={20} filled={on} />
    </button>
  );
}
