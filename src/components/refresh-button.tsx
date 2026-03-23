"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function RefreshButton() {
  const [loading, setLoading] = useState(false);

  async function handleRefresh() {
    setLoading(true);
    try {
      await fetch("/api/cron/refresh", { method: "POST" });
      window.location.reload();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleRefresh}
      disabled={loading}
      className="text-[13px] text-[#a0a0a0] border-[#222] bg-transparent hover:bg-white/[0.04] hover:text-[#f0f0f0]"
    >
      {loading ? "Refreshing..." : "Refresh"}
    </Button>
  );
}
