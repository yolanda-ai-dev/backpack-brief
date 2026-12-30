// The home page. It shows the name of the app. Everything under the
// name (the sample button, the weekly view, the family section) is in
// BackpackApp. Later tasks add the to-do list.
import { Suspense } from "react";
import AccountButtons from "./AccountButtons";
import BackpackApp from "./BackpackApp";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4 sm:p-6">
      {/* The top of the page: the name and one line on what the app does. */}
      <header className="rounded-2xl bg-linear-to-br from-teal-700 to-violet-700 p-6 text-white shadow-md">
        <h1 className="text-3xl font-bold tracking-tight">Backpack Brief</h1>
        <p className="mt-2 text-base">
          School newsletters, turned into one clear week for every child.
        </p>
        {/* The account buttons wait for Clerk, so the rest of the page
            shows straight away. */}
        <Suspense>
          <AccountButtons />
        </Suspense>
      </header>
      <BackpackApp />

      {/* What signing in does, and what the sign-in service receives. */}
      <section aria-labelledby="privacy-heading" className="mt-6 w-full max-w-2xl">
        <h2
          id="privacy-heading"
          className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight"
        >
          Signing in and your privacy
        </h2>
        <p className="mt-2 text-sm">
          Signing in is optional, and for now it changes nothing in the app. If you sign up,
          your email address goes to Clerk, the service that runs the sign-in. Clerk also gets
          some details about your browser and device, even if you never sign in. Your children,
          your items and your checkmarks stay on this device. They never go to Clerk.
        </p>
      </section>
    </main>
  );
}
