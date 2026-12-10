import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useScanHistory() {
  return useQuery({
    queryKey: [api.scan.history.path],
    queryFn: async () => {
      const res = await fetch(api.scan.history.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch scan history");
      return api.scan.history.responses[200].parse(await res.json());
    },
  });
}

export function useAnalyzeScan() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (imageBase64: string) => {
      const res = await fetch(api.scan.analyze.path, {
        method: api.scan.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64 }),
        credentials: "include",
      });
      
      if (!res.ok) {
        let message = `Image analysis failed (${res.status}).`;
        try {
          const body: unknown = await res.json();
          if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
            message = body.message;
          }
        } catch {
          // Keep the HTTP status message when the server response isn't JSON.
        }
        throw new Error(message);
      }
      
      return api.scan.analyze.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate history to show the newly saved scan
      queryClient.invalidateQueries({ queryKey: [api.scan.history.path] });
    },
  });
}
