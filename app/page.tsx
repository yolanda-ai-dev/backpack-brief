// The home page. It shows the name of the app. Everything under the
// name (the sample button, the weekly view, the family section) is in
// BackpackApp. Later tasks add the to-do list.
import { Suspense } from "react";
import AccountButtons from "./AccountButtons";
import BackpackApp from "./BackpackApp";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl p-3 sm:p-6 lg:p-8">
      {/* One large white card holds the whole page. */}
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-8 lg:p-12">
        {/* The top of the page: the mark, the account buttons, the name
            and what the app does. */}
        <header>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* The app's mark: a small backpack. It is decoration only. */}
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-teal-600 to-violet-600 text-white shadow-sm"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 6V5a3 3 0 0 1 6 0v1" />
                <rect x="5" y="6" width="14" height="15" rx="4" />
                <path d="M9 14h6" />
                <path d="M9 14v2" />
                <path d="M15 14v2" />
              </svg>
            </span>
            {/* The account buttons wait for Clerk, so the rest of the page
                shows straight away. */}
            <Suspense>
              <AccountButtons />
            </Suspense>
          </div>

          <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-5 lg:items-end lg:gap-12">
            <div className="lg:col-span-3">
              <p className="inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                Version 1.0
              </p>
              <h1 className="mt-5 text-5xl leading-none font-extrabold tracking-tighter sm:text-7xl lg:text-8xl">
                Backpack{" "}
                <span className="bg-linear-to-r from-teal-600 to-violet-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-violet-400">
                  Brief
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted sm:text-xl">
                School newsletters, turned into one clear week for every child.
              </p>
            </div>

            {/* Three short lines on what the app does. */}
            <ul aria-label="What the app does" className="mt-8 space-y-3 lg:col-span-2 lg:mt-0">
              <li className="flex gap-3 rounded-2xl bg-teal-50 dark:bg-teal-950 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18" /><path d="M8 3v4" /><path d="M16 3v4" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">One week for every child</p>
                  <p className="mt-1 text-sm text-muted">
                  Items from every newsletter, sorted by day and tagged with the child they are for.
                </p>
                </div>
              </li>
              <li className="flex gap-3 rounded-2xl bg-rose-50 dark:bg-rose-950 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 21V4" /><path d="M5 4h12l-2 4 2 4H5" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">Clashes get a red flag</p>
                  <p className="mt-1 text-sm text-muted">
                  Two schools at the same time on the same day are marked on both items.
                </p>
                </div>
              </li>
              <li className="flex gap-3 rounded-2xl bg-violet-50 dark:bg-violet-950 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="4" /><path d="m8.5 12 2.5 2.5 4.5-5" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">A to-do list that remembers</p>
                  <p className="mt-1 text-sm text-muted">
                  Check off what is done. The checkmarks are kept on this device.
                </p>
                </div>
              </li>
            </ul>
          </div>
        </header>

        <BackpackApp />

        {/* What signing in does, and what the sign-in service receives.
            It sits in its own gray panel. */}
        <div className="mt-12 rounded-2xl bg-tile px-5 pb-6 sm:px-8 sm:pb-8">
          <section aria-labelledby="privacy-heading" className="mt-6 w-full max-w-2xl">
            <h2
              id="privacy-heading"
              className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight"
            >
              Signing in and your privacy
            </h2>
            <p className="mt-2 text-sm">
              Signing in is optional. Everything except the saved copy works without an account. A
              service called Clerk runs the sign-in. Opening this page contacts Clerk, even if you
              never sign in. Clerk gets details about your browser and device, such as the browser
              type, the operating system and your language. On a first visit, your browser is sent
              to Clerk&apos;s address for a moment and then back to this page. Clerk sets cookies
              and saves a few small entries in your browser&apos;s storage. One of the cookies marks
              this browser and can stay for about a year. Clerk&apos;s code also runs on this
              app&apos;s server each time a page is opened. If you sign up, Clerk&apos;s window asks
              for an email address and a password, and what you type there goes to Clerk.
            </p>
            <p className="mt-2 text-sm">
              If you do not sign in, your children, your items and your checkmarks stay on this
              device. If you sign in, three buttons appear under &quot;Your saved copy&quot;. This
              app does not send your family list, your district names, your items or your checkmarks
              anywhere until you click &quot;Save to my account&quot;. That click sends them to this
              app&apos;s server, which keeps one copy for you in a database run by a service called
              Neon. The copy is kept under the id Clerk gives your account, with the time of the
              save. A new save replaces the old copy. &quot;Load my saved copy&quot; brings that copy
              back to this device. &quot;Delete my saved copy&quot; removes it from the database;
              what is on this device stays. Signing out does not delete the saved copy. This app
              never hands your children, your items or your checkmarks to Clerk. Use made-up names
              only.
            </p>
          </section>
        </div>

        <footer className="mt-10 border-t border-line pt-6 text-sm text-muted">
          <p>Backpack Brief, version 1.0. Every name, school and newsletter here is made up.</p>
        </footer>
      </div>
    </main>
  );
}
