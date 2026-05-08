import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-paper-soft/10 bg-ink px-6 py-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/55">
            Hudson Pen Works · 林 · Hudson Valley, NY
          </p>
          <div className="flex items-center gap-6 font-mono text-[10px] uppercase tracking-[0.25em] text-paper-soft/55">
            <a
              href="mailto:hello@hudsonpen.example"
              className="hover:text-paper-warm"
            >
              hello@hudsonpen
            </a>
            <Link href="/reveal" className="hover:text-paper-warm">
              About this site
            </Link>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-3xl text-center font-mono text-[10px] leading-relaxed tracking-[0.15em] text-paper-soft/35">
          HUDSON PEN WORKS IS A FICTIONAL BRAND CREATED AS A DESIGN EXERCISE BY
          2NX PARTNERS LLC. ASSETS WERE GENERATED WITH HIGGSFIELD AI; THE
          FOUNTAIN-PEN TRADITIONS REFERENCED ARE REAL. NOT FOR SALE.
        </p>
        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/40">
          © {year} 2NX Partners LLC ·{" "}
          <a href="https://2nx.co" className="hover:text-paper-warm">
            2nx.co
          </a>
        </p>
      </div>
    </footer>
  );
}
