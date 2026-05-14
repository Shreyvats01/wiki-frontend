import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { DailyProgress, DailyProgressTodo, DailyProgressExists } from "@/lib/types";

export function useCreateProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { day: string }) =>
      apiFetch<DailyProgress>("/progress", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress-list"] });
    },
  });
}

export function useProgressList() {
  return useQuery({
    queryKey: ["progress-list"],
    queryFn: () => apiFetch<DailyProgress[]>("/progress"),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useProgressTodos(dailyProgressId: string) {
  return useQuery({
    queryKey: ["progress-todos", dailyProgressId],
    queryFn: () =>
      apiFetch<DailyProgressTodo[]>(`/progress/todos/${dailyProgressId}`),
    enabled: !!dailyProgressId,
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useToggleProgressTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ progressTodoId }: { progressTodoId: string; daily_progress_id: string }) =>
      apiFetch<null>(`/progress/todo/${progressTodoId}`, {
        method: "PUT",
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["progress-todos", variables.daily_progress_id] });
    },
  });
}

export function useCreateProgressTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ daily_progress_id, ...data }: {
      daily_progress_id: string;
      todo: string;
      description?: string | null;
      category_slug?: string | null;
    }) =>
      apiFetch<{ id: string }>(`/progress/todo/create/${daily_progress_id}`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["progress-todos", variables.daily_progress_id],
      });
    },
  });
}

export function useDeleteProgressTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ progressTodoId }: { progressTodoId: string; daily_progress_id: string }) =>
      apiFetch<null>(`/progress/todo/${progressTodoId}`, {
        method: "DELETE",
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["progress-todos", variables.daily_progress_id] });
    },
  });
}

export function useCheckProgressExists(day: string) {
  return useQuery({
    queryKey: ["progress-exists", day],
    queryFn: () =>
      apiFetch<DailyProgressExists>(`/progress/is_exits/${day}`),
    enabled: !!day,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
