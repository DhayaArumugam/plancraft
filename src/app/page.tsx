import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Grid3X3,
  History,
  Layers,
  Ruler,
  ShieldCheck,
} from "lucide-react";

const FEATURES = [
  {
    icon: Grid3X3,
    title: "Precision 2D Drafting Canvas",
    description:
      "Snap walls to grid or endpoints, constrain 45°/90° angles with Shift, and see live metric or imperial dimensions.",
  },
  {
    icon: Layers,
    title: "Smart Doors, Windows & Furniture",
    description:
      "Auto-align doors and windows onto nearby walls, flip swing directions, and furnish rooms from 22+ scaled fixtures.",
  },
  {
    icon: Ruler,
    title: "Real-Time Area & Dimensioning",
    description:
      "Automatic room area calculations in m² or sq ft, inline wall measurements, and custom ruler annotations.",
  },
  {
    icon: History,
    title: "Version Snapshots & Auto-Save",
    description:
      "Never lose a revision. Auto-save keeps work synced while named snapshots let you compare and restore prior layouts.",
  },
  {
    icon: Compass,
    title: "Starter Architectural Templates",
    description:
      "Launch instantly from Studio Loft, 1BHK Compact, 2BHK Modern Residence, or Creative Office templates.",
  },
  {
    icon: ShieldCheck,
    title: "Multi-Format Blueprint Export",
    description:
      "Export crisp high-resolution PNG images, scalable SVG vectors, or portable JSON floor-plan schemas.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Compass className="size-5" />
            </span>
            <span>PlanCraft</span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Start Drafting
              <ArrowRight className="size-4" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">
                <span className="size-2 rounded-full bg-emerald-500" />
                Full-Stack 2D Architectural Studio
              </div>

              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
                Design precision{" "}
                <span className="text-primary">2D floor plans</span> directly in
                your browser.
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
                Draft scaled walls, zone rooms with live area calculation, snap
                doors and windows, arrange furniture, track version history, and
                export production-ready blueprints.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                >
                  Create Free Workspace
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border bg-background px-6 text-sm font-semibold hover:bg-muted transition-colors"
                >
                  Sign In / Demo Account
                </Link>
              </div>
            </div>

            {/* Interactive-looking Architectural Blueprint Card */}
            <div className="rounded-2xl border bg-card p-4 shadow-xl">
              <div className="flex items-center justify-between border-b pb-3 mb-3 text-xs text-muted-foreground">
                <span className="font-mono font-medium text-foreground">
                  2BHK_Modern_Residence.plan
                </span>
                <span className="font-mono">92.0 m² · Scale 1:100</span>
              </div>
              <svg
                viewBox="0 0 480 310"
                className="w-full h-auto rounded-lg border bg-slate-50"
                role="img"
                aria-label="Sample architectural 2D floor plan schematic"
              >
                <defs>
                  <pattern
                    id="hero-grid"
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="0.8"
                    />
                  </pattern>
                </defs>
                <rect width="480" height="310" fill="url(#hero-grid)" />
                {/* Rooms */}
                <rect x="40" y="35" width="210" height="135" fill="#e0f2fe" fillOpacity="0.8" />
                <rect x="250" y="35" width="190" height="135" fill="#fef3c7" fillOpacity="0.8" />
                <rect x="40" y="170" width="180" height="110" fill="#ede9fe" fillOpacity="0.8" />
                <rect x="220" y="170" width="80" height="110" fill="#cffafe" fillOpacity="0.8" />
                <rect x="300" y="170" width="140" height="110" fill="#ede9fe" fillOpacity="0.8" />

                {/* Labels */}
                <text x="145" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                  Living Room
                </text>
                <text x="145" y="115" textAnchor="middle" fontSize="9" fill="#475569">
                  28.4 m²
                </text>
                <text x="345" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                  Kitchen &amp; Dining
                </text>
                <text x="345" y="115" textAnchor="middle" fontSize="9" fill="#475569">
                  25.6 m²
                </text>
                <text x="130" y="225" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
                  Master Suite
                </text>
                <text x="260" y="225" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">
                  Bath
                </text>
                <text x="370" y="225" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
                  Bedroom 2
                </text>

                {/* Furniture Silhouettes */}
                <rect x="65" y="55" width="80" height="32" rx="4" fill="#94a3b8" fillOpacity="0.4" stroke="#475569" strokeWidth="1.2" />
                <rect x="330" y="55" width="85" height="24" rx="2" fill="#94a3b8" fillOpacity="0.4" stroke="#475569" strokeWidth="1.2" />
                <rect x="65" y="195" width="60" height="70" rx="3" fill="#818cf8" fillOpacity="0.35" stroke="#4f46e5" strokeWidth="1.2" />

                {/* Walls */}
                <rect x="40" y="35" width="400" height="245" fill="none" stroke="#0f172a" strokeWidth="6" />
                <line x1="40" y1="170" x2="440" y2="170" stroke="#1e293b" strokeWidth="4" />
                <line x1="220" y1="170" x2="220" y2="280" stroke="#1e293b" strokeWidth="3.5" />
                <line x1="300" y1="170" x2="300" y2="280" stroke="#1e293b" strokeWidth="3.5" />

                {/* Windows */}
                <line x1="100" y1="35" x2="180" y2="35" stroke="#38bdf8" strokeWidth="5" />
                <line x1="320" y1="35" x2="395" y2="35" stroke="#38bdf8" strokeWidth="5" />

                {/* Dimension callout */}
                <line x1="40" y1="18" x2="440" y2="18" stroke="#2563eb" strokeWidth="1.2" />
                <rect x="212" y="9" width="56" height="16" rx="3" fill="#2563eb" />
                <text x="240" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">
                  11.50 m
                </text>
              </svg>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Everything you need for architectural space planning
            </h2>
            <p className="mt-2 text-muted-foreground">
              Built for architects, interior designers, contractors, and
              homeowners.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border bg-card p-6 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-semibold text-base">{feat.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        PlanCraft Studio · Full-Stack 2D Floor-Plan Editor
      </footer>
    </div>
  );
}
