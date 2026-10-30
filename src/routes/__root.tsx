import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  User,
  Search,
  BadgeCheck,
  FileScan,
  PenLine,
  Languages,
  Rocket,
  Library,
  Menu,
  X,
} from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { useLang, LANG_NAMES } from "@/lib/translate";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 font-display text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link to="/" className="btn btn-primary">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn btn-primary"
          >
            Try again
          </button>
          <a href="/" className="btn btn-outline">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ScholarMate AI" },
      { name: "description", content: "Your AI-powered scholarship assistant" },
      { name: "author", content: "Team PHOENIX" },
      { property: "og:title", content: "ScholarMate AI" },
      { property: "og:description", content: "Your AI-powered scholarship assistant" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Manrope:wght@400..800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/profile", label: "Student Profile", icon: User },
  { to: "/discover", label: "Discover Scholarships", icon: Search },
  { to: "/eligibility", label: "Eligibility Checker", icon: BadgeCheck },
  { to: "/documents", label: "Document Verification", icon: FileScan },
  { to: "/writer", label: "AI Application Writer", icon: PenLine },
  { to: "/translator", label: "Translator", icon: Languages },
  { to: "/submit", label: "Review & Submit", icon: Rocket },
  { to: "/applications", label: "My Applications", icon: Library },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-2 py-1">
        <span className="text-2xl">🎓</span>
        <span className="font-display text-lg font-bold tracking-tight">ScholarMate AI</span>
      </div>

      <div className="mt-4">
        <label className="label">🌐 Language / भाषा</label>
        <select
          className="field"
          value={lang}
          onChange={(e) => {
            setLang(e.target.value);
            onNavigate?.();
          }}
        >
          {LANG_NAMES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="sidebar-link"
            activeProps={{ className: "sidebar-link active" }}
            activeOptions={{ exact: to === "/" }}
            onClick={onNavigate}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-4 border-t pt-4 text-xs text-muted-foreground">
        <div className="font-semibold text-foreground">ScholarMate AI | Team PHOENIX</div>
        <div className="mt-0.5">Team ID: AH-39</div>
        <div className="mt-0.5">Applicant approval required for every submission.</div>
      </div>
    </div>
  );
}

function AppLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r bg-card p-5 md:block">
        <Sidebar />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b bg-card px-4 py-3 md:hidden">
        <span className="flex items-center gap-2 font-display font-bold">
          <span className="text-xl">🎓</span> ScholarMate AI
        </span>
        <button
          aria-label="Open menu"
          className="btn btn-outline px-3 py-1.5"
          onClick={() => setMenuOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r bg-card p-5">
            <button
              aria-label="Close menu"
              className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border"
              onClick={() => setMenuOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      ) : null}

      <main className="px-4 py-6 md:ml-72 md:px-10 md:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AppLayout>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </AppLayout>
    </QueryClientProvider>
  );
}
