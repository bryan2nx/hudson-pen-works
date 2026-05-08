import InkCanvas from "@/components/fluid/InkCanvas";

export const metadata = {
  title: "Fluid demo — Hudson Pen Works",
  robots: { index: false, follow: false },
};

export default function FluidDemoPage() {
  return (
    <main className="fixed inset-0 bg-paper-warm text-ink">
      <InkCanvas
        className="absolute inset-0 h-full w-full"
        inkColor={[0.031, 0.031, 0.047]}
        paperColor={[0.91, 0.878, 0.816]}
        grain={0.012}
        respectReducedMotion={false}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
        <p className="text-[10px] uppercase tracking-[0.2em] text-ink/60">
          move the cursor to write
        </p>
      </div>
    </main>
  );
}
