import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { User } from "@/lib/types";
import { z } from "zod";
import { loginSchema, signupSchema } from "@/lib/schemas";
import { useRouter } from "next/navigation";

export function useUser() {
  return useQuery({
    queryKey: ["user", "me"],
    queryFn: () => apiFetch<User>("/user/me"),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useProfile(username: string) {
  return useQuery({
    queryKey: ["profile", username],
    queryFn: () => apiFetch<User>(`/user/${username}`),
    enabled: !!username,
    retry: false,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: z.infer<typeof loginSchema>) =>
      apiFetch<User>("/user/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["user", "me"], data);
      router.push("/app");
    },
  });
}

export function useSignup() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: z.infer<typeof signupSchema>) =>
      apiFetch<User>("/user/create", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["user", "me"], data);
      router.push("/app");
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => apiFetch<null>("/user/delete", { method: "DELETE" }),
    onSuccess: () => {
      queryClient.setQueryData(["user", "me"], null);
      queryClient.clear();
      router.push("/auth/login");
    },
  });
}

export function useUpdateVisibility(username?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { is_public: boolean }) =>
      apiFetch<null>("/user/update_visibility", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onMutate: async (newData) => {
      // Optimistic update for me
      await queryClient.cancelQueries({ queryKey: ["user", "me"] });
      const previousMe = queryClient.getQueryData<User>(["user", "me"]);
      if (previousMe) {
        queryClient.setQueryData(["user", "me"], { ...previousMe, is_public: newData.is_public });
      }

      // Optimistic update for profile if on profile page
      if (username) {
        await queryClient.cancelQueries({ queryKey: ["profile", username] });
        const previousProfile = queryClient.getQueryData<User>(["profile", username]);
        if (previousProfile) {
          queryClient.setQueryData(["profile", username], { ...previousProfile, is_public: newData.is_public });
        }
      }

      return { previousMe };
    },
    onError: (_err, _newData, context) => {
      if (context?.previousMe) {
        queryClient.setQueryData(["user", "me"], context.previousMe);
      }
      queryClient.invalidateQueries({ queryKey: ["user", "me"] });
      if (username) {
        queryClient.invalidateQueries({ queryKey: ["profile", username] });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "me"] });
      if (username) {
        queryClient.invalidateQueries({ queryKey: ["profile", username] });
      }
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => apiFetch<null>("/user/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData(["user", "me"], null);
      queryClient.clear();
      router.push("/auth/login");
    },
  });
}