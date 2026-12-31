// The home page. It shows the name of the app. Everything under the
// name (the sample button, the weekly view, the family section) is in
// BackpackApp. Later tasks add the to-do list.
import BackpackApp from "./BackpackApp";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl p-3 sm:p-8">
      {/* One large white card holds the whole page. */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-10">
      {/* The top of the page: the name and one line on what the app does. */}
      <header>
        <p className="inline-block rounded-full border border-line px-3 py-1 text-sm font-medium shadow-sm">
          Version 1.0
        </p>
        <h1 className="mt-4 text-5xl leading-none font-extrabold tracking-tighter sm:text-7xl">
          Backpack Brief
        </h1>
        <p className="mt-4 text-lg text-muted">
          School newsletters, turned into one clear week for every child.
        </p>
      </header>
      <BackpackApp />
      </div>
    </main>
  );
}
