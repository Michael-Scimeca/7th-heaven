"use client";

import { useSyncExternalStore } from "react";
import { MemberProvider, useMember } from "@/context/MemberContext";
import { AuthProvider } from "@/context/AuthContext";
import dynamic from "next/dynamic";

// Both modals (~3,000 lines combined) are only mounted—and their JS chunks only
// downloaded—when actually opened via context (or ?showLogin=true).
const LoginModal = dynamic(() => import("@/components/LoginModal"), {
  ssr: false,
});
const EditProfileModal = dynamic(
  () => import("@/components/EditProfileModal"),
  { ssr: false },
);

const emptySubscribe = () => () => {};
const getShowLoginParam = () =>
  typeof window !== "undefined" &&
  window.location.search.includes("showLogin=true");

function LazyModals() {
  const { isModalOpen, isProfileModalOpen } = useMember();
  const hasShowLoginParam = useSyncExternalStore(
    emptySubscribe,
    getShowLoginParam,
    () => false,
  );
  return (
    <>
      {(isModalOpen || hasShowLoginParam) && <LoginModal />}
      {isProfileModalOpen && <EditProfileModal />}
    </>
  );
}

if (typeof window !== "undefined") {
  // Patch exactly once — idempotency guard prevents double-wrap on Strict Mode remount
  if (!(console.warn as any).__7h_patched) {
    const origWarn = console.warn;
    console.warn = (...args: any[]) => {
      if (
        typeof args[0] === "string" &&
        (args[0].includes("THREE.Clock: This module has been deprecated") ||
          args[0].includes("Clock: This module has been deprecated") ||
          args[0].includes("GSAP target") ||
          args[0].includes("gsap.com") ||
          args[0].includes(
            "has either width or height modified, but not the other",
          ))
      ) {
        return;
      }
      origWarn.apply(console, args);
    };
    (console.warn as any).__7h_patched = true;
  }
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <MemberProvider>
        <>
          {children}
          <LazyModals />
        </>
      </MemberProvider>
    </AuthProvider>
  );
}
