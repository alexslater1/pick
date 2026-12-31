import { TopBar } from "./components/TopBar.tsx";

export default function App() {
  return (
    <>
      <TopBar />
      <main>
        <h1>Guitar songs by tuning</h1>
        <p className="lede">There are no songs here yet.</p>
      </main>
    </>
  );
}
