import "../../../theme.css";
import { Analytics } from "@vercel/analytics/next";
import type { ReactNode } from "react";
import RootLayout from "@voyzu/ui-surface/root-layout";

export { viewport } from "@voyzu/ui-surface/root-layout";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <RootLayout>
      {children}
      <Analytics />
    </RootLayout>
  );
}
