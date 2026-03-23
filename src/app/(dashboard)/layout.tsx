import { Sidebar } from "@/components/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="ml-[240px] min-h-screen max-w-[1400px] px-10 py-8">
        {children}
      </main>
    </div>
  );
}
