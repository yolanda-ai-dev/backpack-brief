// The home page. It shows the name of the app and the family section.
// Later tasks add the weekly view and the to-do list.
import FamilySection from "./FamilySection";

export default function Home() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Backpack Brief</h1>
      <FamilySection />
    </main>
  );
}
