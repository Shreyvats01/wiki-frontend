import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { Room } from "@/lib/types";
import { z } from "zod";
import { roomSchema } from "@/lib/schemas";

export function useRooms() {
  return useQuery({
    queryKey: ["rooms"],
    queryFn: () => apiFetch<Room[]>("/rooms"),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useRoomInfo(roomId: string) {
  return useQuery({
    queryKey: ["room", roomId],
    queryFn: () => apiFetch<Room>(`/room/info/${roomId}`),
    enabled: !!roomId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: z.infer<typeof roomSchema>) => {
      const body: {
        name: string;
        description?: string;
        profile_pic?: string;
      } = { name: data.name };
      if (data.description) body.description = data.description;
      if (data.profile_pic) body.profile_pic = data.profile_pic;

      return apiFetch<Room>("/room", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useJoinRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roomId: string) =>
      apiFetch<null>(`/room/${roomId}/join`, {
        method: "POST",
      }),
    onSuccess: (_, roomId) => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-membership", roomId] });
    },
  });
}

export function useLeaveRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roomId: string) =>
      apiFetch<null>(`/room/${roomId}/leave`, {
        method: "POST",
      }),
    onSuccess: (_, roomId) => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      queryClient.invalidateQueries({ queryKey: ["room-membership", roomId] });
    },
  });
}

export function useRoomMembership(roomId: string) {
  return useQuery({
    queryKey: ["room-membership", roomId],
    queryFn: () => apiFetch<boolean>(`/room/${roomId}/membership`),
    enabled: !!roomId,
    staleTime: 5 * 60 * 1000,
  });
}
