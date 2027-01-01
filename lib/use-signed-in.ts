"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const never = () => () => {};
/** True when this browser holds a log-in. Only used to word the menu, so public pages can be made ahead of time. The server still checks every private page. */
export function useSignedIn() {
  usePathname(); // look again after each change of page
  return useSyncExternalStore(never, () => /(?:^|; )sb-[^=]+-auth-token/.test(document.cookie), () => false);
}
