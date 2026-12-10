import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useRecipes() {
  return useQuery({
    queryKey: [api.recipes.list.path],
    queryFn: async () => {
      const res = await fetch(api.recipes.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch recipes");
      return api.recipes.list.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateRecipes() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (ingredients: string[]) => {
      const res = await fetch(api.recipes.generate.path, {
        method: api.recipes.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
        credentials: "include",
      });
      
      if (!res.ok) {
        let message = `Recipe generation failed (${res.status}).`;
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
      
      return api.recipes.generate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.recipes.list.path] });
    },
  });
}
