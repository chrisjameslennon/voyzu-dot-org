"use client";

import { useRouter } from "next/navigation";
import { Button } from "@voyzu/components";

export interface DetailBackButtonProps {
  /** Return destination resolved by the calling application. */
  href: string;
}

export function DetailBackButton({
  href,
}: DetailBackButtonProps) {
  const router = useRouter();

  return (
    <Button variant="cancel" icon="arrow_back" onClick={() => router.push(href)}>
      Back
    </Button>
  );
}
