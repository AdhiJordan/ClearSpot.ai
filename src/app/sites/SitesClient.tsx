"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import dynamic from "next/dynamic";

// Create QueryClient once
const SiteList = dynamic(() => import("@/components/SiteList"), {
  loading: () => <div className="p-6 text-center">Loading sites...</div>,
});

export default function SitesClient() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // Reuse your SiteList setting
            retry: 3,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SiteList />
    </QueryClientProvider>
  );
}
