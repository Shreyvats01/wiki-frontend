"use client";

import * as React from "react";
import Link from "next/link";
import { format, isValid } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Loader2,
  Plus,
  Users,
  Hash,
  ArrowRight,
  DoorOpen,
  LogIn,
} from "lucide-react";

import {
  useRooms,
  useCreateRoom,
  useRoomMembership,
  useJoinRoom,
  useLeaveRoom,
} from "@/hooks/use-rooms";
import { roomSchema } from "@/lib/schemas";
import { Room } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function RoomCard({ room }: { room: Room }) {
  const { data: isMember, isLoading: membershipLoading } = useRoomMembership(
    room.id,
  );
  const joinRoom = useJoinRoom();
  const leaveRoom = useLeaveRoom();
  const createdAt = new Date(room.created_at);

  const isJoining = joinRoom.isPending;
  const isLeaving = leaveRoom.isPending;
  const isPending = isJoining || isLeaving || membershipLoading;

  return (
    <div className="glass-panel glass-panel-hover flex flex-col justify-between rounded-[1.8rem] p-6 shadow-[var(--shadow-panel)]">
      <div>
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] overflow-hidden">
            {room.profile_pic ? (
              <img
                src={room.profile_pic}
                alt={room.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Hash className="h-5 w-5 text-[#9BA9FF]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="truncate text-lg font-semibold text-foreground tracking-tight">
              {room.name}
            </h3>
            <p className="text-xs text-foreground/50">
              Created{" "}
              {isValid(createdAt)
                ? format(createdAt, "MMM d, yyyy")
                : "Unknown"}
            </p>
          </div>
        </div>
        {room.description && (
          <p className="mt-4 text-sm leading-6 text-foreground/60 line-clamp-2">
            {room.description}
          </p>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        {isMember ? (
          <>
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-white/10 text-foreground/70 hover:text-destructive hover:bg-destructive/10"
              onClick={() => leaveRoom.mutate(room.id)}
              disabled={isPending}
            >
              {isLeaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <DoorOpen className="mr-2 h-4 w-4" />
              )}
              Leave
            </Button>
            <Button
              asChild
              size="sm"
              className="bg-[#5E6AD2] hover:bg-[#6872D9] text-white flex-1 shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_2px_8px_rgba(94,106,210,0.3)]"
            >
              <Link href={`/app/rooms/${room.id}`}>
                Enter Room
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </>
        ) : (
          <Button
            onClick={() => joinRoom.mutate(room.id)}
            disabled={isPending}
            className="w-full bg-white/10 hover:bg-white/15 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.06),inset_0_1px_0_rgba(255,255,255,0.08)]"
          >
            {isJoining || membershipLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="mr-2 h-4 w-4" />
            )}
            Join to chat
          </Button>
        )}
      </div>
    </div>
  );
}

export default function RoomsPage() {
  const { data: rooms, isLoading: roomsLoading } = useRooms();
  const createRoom = useCreateRoom();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const form = useForm<z.infer<typeof roomSchema>>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      name: "",
      description: "",
      profile_pic: "",
    },
  });

  function onSubmit(values: z.infer<typeof roomSchema>) {
    createRoom.mutate(values, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      },
    });
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Community</p>
          <h1 className="gradient-text mt-2 text-3xl font-semibold tracking-tight">
            Chat Rooms
          </h1>
          <p className="mt-2 text-base text-foreground/60 max-w-xl">
            Discover and join rooms to connect with others. You must be a member
            of a room to view its history and participate in chat.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#5E6AD2] hover:bg-[#6872D9] text-white shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_4px_12px_rgba(94,106,210,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)]">
              <Plus className="mr-2 h-4 w-4" />
              Create Room
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-panel form-background border-white/10 sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create a new room</DialogTitle>
              <DialogDescription className="text-foreground/60">
                Set up a new space for discussion. You will automatically become
                the owner.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5 mt-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Next.js Builders"
                          className="bg-black/20"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="What is this room about?"
                          className="bg-black/20"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="profile_pic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Avatar URL (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://example.com/image.png"
                          className="bg-black/20"
                          {...field}
                        />
                      </FormControl>
                      <p className="text-xs text-foreground/50 mt-2">
                        Must be a valid image URL if provided.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    className="bg-[#5E6AD2] hover:bg-[#6872D9] text-white"
                    disabled={createRoom.isPending}
                  >
                    {createRoom.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Create
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </header>

      {roomsLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#5E6AD2]" />
        </div>
      ) : rooms && rooms.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      ) : (
        <div className="glass-panel flex flex-col items-center justify-center rounded-[2rem] py-16 text-center border-dashed border-white/10 bg-transparent shadow-none">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
            <Users className="h-8 w-8 text-foreground/40" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            No rooms yet
          </h3>
          <p className="mt-2 max-w-sm text-sm text-foreground/50">
            There are no chat rooms available. Be the first to create a space
            for discussion.
          </p>
        </div>
      )}
    </div>
  );
}
