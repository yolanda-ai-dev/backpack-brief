// The home page. It shows the name of the app. Everything under the
// name (the sample button, the weekly view, the family section) is in
// BackpackApp. Later tasks add the to-do list.
import BackpackApp from "./BackpackApp";

export default function Home() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Backpack Brief</h1>
      <BackpackApp />
    </main>
  );
}
