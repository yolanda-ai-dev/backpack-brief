// The home page. It shows the name of the app. Everything under the
// name (the sample button, the weekly view, the family section) is in
// BackpackApp. Later tasks add the to-do list.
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
      </header>
      <BackpackApp />
    </main>
  );
}
