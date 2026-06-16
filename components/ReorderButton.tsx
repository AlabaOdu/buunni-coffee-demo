"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Button } from "./ui/Button";

/**
 * Two-click reorder: first click arms a confirm, second click places the
 * order (cloning lines at current negotiated pricing and auto-generating a
 * net-terms invoice) and navigates to the new order.
 */
export function ReorderButton({
  orderId,
  size = "sm",
  variant = "primary",
}: {
  orderId: string;
  size?: "sm" | "md";
  variant?: "primary" | "secondary" | "ghost";
}) {
  const router = useRouter();
  const { reorder } = useStore();
  const [armed, setArmed] = useState(false);

  // Disarm after a few seconds if not confirmed.
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);

  function handleClick() {
    if (!armed) {
      setArmed(true);
      return;
    }
    const created = reorder(orderId);
    setArmed(false);
    if (created) router.push(`/orders/${created.id}`);
  }

  return (
    <Button
      variant={armed ? "secondary" : variant}
      size={size}
      onClick={handleClick}
    >
      {armed ? "Confirm reorder" : "Reorder"}
    </Button>
  );
}
