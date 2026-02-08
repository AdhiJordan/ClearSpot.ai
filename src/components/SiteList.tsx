// SiteList.tsx - FIXED
"use client";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";

interface Site {
  id: string;
  name: string;
  capacity: number;
}

interface SitesResponse {
  sites: Site[];
  pagination: { page: number; total: number; totalPages: number };
}

const fetchSites = async (page: number = 1): Promise<SitesResponse> => {
  // Fixed: Remove destructuring since apiClient.get already returns data directly
  const data = await apiClient.get<SitesResponse>(
    `/sites?page=${page}&limit=10`
  );
  return data;
};

const SiteList = () => {
  const page = 1;

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["sites", page],
    queryFn: () => fetchSites(page),
    staleTime: 5 * 60 * 1000,
    retry: 3,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  if (isLoading) return <div>Loading sites...</div>;
  if (error) return <div>Error: {(error as Error).message}</div>;

  return (
    <div className="p-6 space-y-4">
      {isFetching && <div className="text-blue-500">Updating...</div>}
      <div className="grid gap-4">
        {data?.sites.map((site) => (
          <div key={site.id} className="p-4 border rounded-lg">
            <h3 className="font-semibold">{site.name}</h3>
            <p>Capacity: {site.capacity}</p>
          </div>
        ))}
      </div>
      {data?.pagination && (
        <div className="flex items-center gap-4 mt-6">
          <span>
            Page {data.pagination.page} of {data.pagination.totalPages}(
            {data.pagination.total} total)
          </span>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            disabled={isLoading}
          >
            Refresh
          </button>
        </div>
      )}
    </div>
  );
};

export default SiteList;
