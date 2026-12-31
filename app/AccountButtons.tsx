"use client";

// The account buttons at the top of the page. Signed out, they are
// "Sign in" and "Sign up", and each opens Clerk's window. Signed in,
// Clerk's round profile button takes their place. Signing in is
// optional: nothing else in the app depends on it.
import type { ReactNode } from "react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

// The look shared by the two buttons. They are tall enough to tap on a phone.
const outlineLook =
  "min-h-11 rounded-xl border border-line bg-surface px-4 py-2 text-base font-medium shadow-sm";
const solidLook =
  "min-h-11 rounded-xl bg-button px-4 py-2 text-base font-semibold text-button-text shadow-sm";

export default function AccountButtons() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button type="button" className={outlineLook}>
            Sign in
          </button>
        </SignInButton>
        <SignUpButton mode="modal">
          <button type="button" className={solidLook}>
            Sign up
          </button>
        </SignUpButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </div>
  );
}

// The sign-in service's "signed in" part, for other sections of the
// page. What is put inside it is shown only to a person who is signed
// in. For everyone else, and while the sign-in service is still
// loading, it shows nothing. It lives in this file so that the sign-in
// service is named in one place of the page.
export function SignedInOnly({ children }: { children: ReactNode }) {
  return <Show when="signed-in">{children}</Show>;
}
