import ParcelLookup from "@/components/ParcelLookup";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Parcel QA Suite</h1>
      <ParcelLookup />
    </main>
  );
}