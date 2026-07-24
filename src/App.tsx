import { PrototypePage } from "./prototype/PrototypePage";

export function App() {
  // PROTOTYPE mount — dev only, so a stray merge can't ship the variants.
  if (import.meta.env.DEV) {
    return <PrototypePage />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-text">
      <div className="text-center">
        <h1 className="font-hero text-display font-semibold">Uğur</h1>
        <p className="font-hero mt-5 text-lg font-normal">
          Uğur is a Turkish name associated with good luck or a favorable omen.
        </p>
      </div>
    </main>
  );
}
