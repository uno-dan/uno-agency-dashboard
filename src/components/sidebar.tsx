import Link from "next/link";
import { getClients } from "@/lib/queries/clients";
import { SyncStatus } from "./sync-status";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Time Tracking", href: "/time" },
  { label: "Profitability", href: "/profitability" },
  { label: "Tasks", href: "/tasks" },
];

export async function Sidebar() {
  const clients = await getClients();

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-[240px] flex-col border-r border-[#222] bg-[#0a0a0a]">
      <div className="border-b border-[#222] px-6 py-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-accent">
          Uno Digital
        </p>
        <p className="font-heading text-lg font-semibold text-[#f0f0f0] mt-0.5">Agency OS</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-5">
        <div className="px-6 pb-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555]">
            Executive
          </p>
        </div>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block px-6 py-2 text-[13px] font-medium text-[#a0a0a0] transition-colors hover:bg-white/[0.04] hover:text-[#f0f0f0]"
          >
            {item.label}
          </Link>
        ))}

        <div className="px-6 pb-3 pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555]">
            Clients
          </p>
        </div>
        <Link
          href="/clients"
          className="block px-6 py-2 text-[13px] font-medium text-[#a0a0a0] transition-colors hover:bg-white/[0.04] hover:text-[#f0f0f0]"
        >
          All Clients
        </Link>
        {(clients || []).map((client) => (
          <Link
            key={client.code}
            href={`/clients/${client.code.toLowerCase()}`}
            className="block py-1.5 pl-10 pr-6 text-[13px] text-[#666] transition-colors hover:text-[#a0a0a0]"
          >
            {client.name}
          </Link>
        ))}

        <div className="px-6 pb-3 pt-6 opacity-30">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555]">
            Tools (Phase 2)
          </p>
        </div>
      </nav>

      <div className="border-t border-[#222] px-6 py-4">
        <SyncStatus />
      </div>
    </aside>
  );
}
