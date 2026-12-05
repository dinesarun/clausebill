import DoneClient from "@/components/DoneClient";
import DoneView from "@/components/DoneView";
import { SAMPLE_RESULT } from "@/lib/sample-result";

export default async function Done({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "sample") {
    return SAMPLE_RESULT ? (
      <DoneView r={SAMPLE_RESULT} sample />
    ) : (
      <main className="flex flex-1 items-center justify-center px-6 text-center text-zinc-600">Sample result coming soon.</main>
    );
  }
  return <DoneClient id={id} />;
}
