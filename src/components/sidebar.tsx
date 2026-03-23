import Link from "next/link";
import { getClients } from "@/lib/queries/clients";
import { SyncStatus } from "./sync-status";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "◉" },
  { label: "Time Tracking", href: "/time", icon: "◷" },
  { label: "Profitability", href: "/profitability", icon: "◈" },
  { label: "Tasks", href: "/tasks", icon: "☐" },
];

export async function Sidebar() {
  const clients = await getClients();

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-[220px] flex-col border-r border-border bg-surface">
      <div className="border-b border-border px-5 py-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
          Uno Digital
        </p>
        <p className="font-display text-xl text-text-primary">Agency OS</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <div className="px-5 pb-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted/60">
            Executive
          </p>
        </div>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-5 py-2 text-xs font-medium text-muted transition-colors hover:bg-white/[0.03] hover:text-text-primary"
          >
            <span className="w-5 text-center text-sm">{item.icon}</span>
            {item.label}
          </Link>
        ))}

        <div className="px-5 pb-2 pt-5">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted/60">
            Clients
          </p>
        </div>
        <Link
          href="/clients"
          className="flex items-center gap-3 px-5 py-2 text-xs font-medium text-muted transition-colors hover:bg-white/[0.03] hover:text-text-primary"
        >
          <span className="w-5 text-center text-sm">▤</span>
          All Clients
        </Link>
        {(clients || []).map((client) => (
          <Link
            key={client.code}
            href={`/clients/${client.code.toLowerCase()}`}
            className="py-1.5 pl-12 pr-5 text-xs text-muted/70 transition-colors hover:text-text-primary block"
          >
            {client.name}
          </Link>
        ))}

        <div className="px-5 pb-2 pt-5 opacity-35">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted/60">
            Tools (Phase 2)
          </p>
        </div>
      </nav>

      <div className="border-t border-border px-5 py-4">
        <SyncStatus />
      </div>
    </aside>
  );
}
