"use client";

import * as React from "react";
import { Loader2, ShieldCheck, Globe, Lock, Trash2, Folder, Tags as TagsIcon, Plus } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { useUser, useUpdateVisibility, useDeleteAccount } from "@/hooks/use-auth";
import { useCategories, useCreateCategory, useDeleteCategory } from "@/hooks/use-categories";
import { useTags, useCreateTag, useDeleteTag } from "@/hooks/use-tags";
import { categorySchema, tagSchema } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export default function ProfileSettingsPage() {
  const { data: user, isLoading: userLoading } = useUser();
  const updateVisibility = useUpdateVisibility();
  const deleteAccount = useDeleteAccount();

  const handleVisibilityToggle = (checked: boolean) => {
    updateVisibility.mutate({ is_public: checked });
  };

  if (userLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#5E6AD2]" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <header>
        <p className="eyebrow">Settings</p>
        <h1 className="gradient-text mt-2 text-3xl font-semibold tracking-tight">
          Profile & Account
        </h1>
        <p className="mt-2 text-base text-foreground/60 max-w-xl">
          Manage your personal details, profile visibility, and workspace taxonomy.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <section className="glass-panel rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#9BA9FF]" />
              Identity
            </h2>
            <div className="mt-6 space-y-4">
              <div>
                <p className="text-sm font-medium text-foreground/80">Name</p>
                <p className="mt-1 text-base text-foreground">{user.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground/80">Username</p>
                <p className="mt-1 text-base text-foreground">@{user.username}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground/80">Email address</p>
                <p className="mt-1 text-base text-foreground">{user.email}</p>
              </div>
            </div>
          </section>

          <section className="glass-panel rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              {user.is_public ? (
                <Globe className="h-5 w-5 text-[#9BA9FF]" />
              ) : (
                <Lock className="h-5 w-5 text-[#9BA9FF]" />
              )}
              Profile Visibility
            </h2>
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-md">
                <p className="text-sm font-medium text-foreground">
                  {user.is_public ? "Public Profile" : "Private Profile"}
                </p>
                <p className="mt-1 text-sm text-foreground/60 leading-relaxed">
                  {user.is_public 
                    ? "Your profile is visible to anyone on the internet via your public URL." 
                    : "Your profile is hidden. Note: A backend limitation currently prevents even you from viewing your public URL while private."}
                </p>
              </div>
              <div className="flex items-center gap-3 bg-white/[0.03] p-2 rounded-xl border border-white/5">
                <span className="text-xs font-medium text-foreground/50 uppercase tracking-widest">Private</span>
                <Switch 
                  checked={user.is_public} 
                  onCheckedChange={handleVisibilityToggle}
                  disabled={updateVisibility.isPending}
                  className="data-[state=checked]:bg-[#5E6AD2]"
                />
                <span className="text-xs font-medium text-foreground/80 uppercase tracking-widest">Public</span>
              </div>
            </div>
          </section>

          <div className="grid gap-6 sm:grid-cols-2">
            <CategoryManager />
            <TagManager />
          </div>
        </div>

        <div className="space-y-6">
          <section className="glass-panel rounded-3xl p-6 sm:p-8 border-destructive/20 bg-destructive/5">
            <h2 className="text-lg font-semibold text-destructive flex items-center gap-2">
              Danger Zone
            </h2>
            <p className="mt-3 text-sm text-foreground/70 leading-relaxed">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive" className="w-full mt-6 bg-destructive/20 hover:bg-destructive/30 text-destructive border border-destructive/30">
                  Delete Account
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-panel form-background border-destructive/30 sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-destructive">Delete Account</DialogTitle>
                  <DialogDescription className="text-foreground/70">
                    Are you absolutely sure? This will permanently delete your account, workspaces, tasks, and taxonomy. This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6 flex gap-3 sm:justify-end">
                  <DialogTrigger asChild>
                    <Button variant="outline" className="border-white/10 hover:bg-white/5">Cancel</Button>
                  </DialogTrigger>
                  <Button 
                    variant="destructive" 
                    onClick={() => deleteAccount.mutate()}
                    disabled={deleteAccount.isPending}
                  >
                    {deleteAccount.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                    Yes, delete my account
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </section>
        </div>
      </div>
    </div>
  );
}

function CategoryManager() {
  const { data: categories, isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();

  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", slug: "" },
  });

  function onSubmit(values: z.infer<typeof categorySchema>) {
    createCategory.mutate(values, {
      onSuccess: () => form.reset(),
    });
  }

  return (
    <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Folder className="h-4 w-4 text-[#9BA9FF]" />
          Categories
        </h2>
        <span className="text-xs font-mono text-foreground/50 bg-white/5 px-2 py-1 rounded-md">{categories?.length || 0}</span>
      </div>
      
      <div className="flex-1 overflow-y-auto min-h-[150px] max-h-[250px] space-y-2 mb-6 pr-2">
        {isLoading ? (
          <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-foreground/40" /></div>
        ) : categories?.length === 0 ? (
          <p className="text-sm text-foreground/50 text-center py-8 border border-dashed border-white/10 rounded-xl">No categories yet.</p>
        ) : (
          categories?.map((cat) => (
            <div key={cat.slug} className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-lg p-2.5 hover:bg-white/[0.05] transition-colors">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{cat.name}</p>
                <p className="text-[10px] text-foreground/40 truncate font-mono">{cat.slug}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-foreground/40 hover:text-destructive hover:bg-destructive/10"
                onClick={() => deleteCategory.mutate(cat.slug)}
                disabled={deleteCategory.isPending}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 mt-auto">
          <div className="grid grid-cols-2 gap-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Name" className="bg-black/20 h-8 text-xs" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="slug-name" className="bg-black/20 h-8 text-xs font-mono" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <Button 
            type="submit" 
            size="sm" 
            className="w-full h-8 bg-white/10 hover:bg-white/15 text-foreground text-xs"
            disabled={createCategory.isPending}
          >
            {createCategory.isPending ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Plus className="mr-2 h-3 w-3" />}
            Add Category
          </Button>
        </form>
      </Form>
    </section>
  );
}

function TagManager() {
  const { data: tags, isLoading } = useTags();
  const createTag = useCreateTag();
  const deleteTag = useDeleteTag();

  const form = useForm<z.infer<typeof tagSchema>>({
    resolver: zodResolver(tagSchema),
    defaultValues: { name: "", slug: "" },
  });

  function onSubmit(values: z.infer<typeof tagSchema>) {
    createTag.mutate(values, {
      onSuccess: () => form.reset(),
    });
  }

  return (
    <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <TagsIcon className="h-4 w-4 text-[#9BA9FF]" />
          Tags
        </h2>
        <span className="text-xs font-mono text-foreground/50 bg-white/5 px-2 py-1 rounded-md">{tags?.length || 0}</span>
      </div>
      
      <div className="flex-1 overflow-y-auto min-h-[150px] max-h-[250px] space-y-2 mb-6 pr-2">
        {isLoading ? (
          <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-foreground/40" /></div>
        ) : tags?.length === 0 ? (
          <p className="text-sm text-foreground/50 text-center py-8 border border-dashed border-white/10 rounded-xl">No tags yet.</p>
        ) : (
          tags?.map((tag) => (
            <div key={tag.slug} className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-lg p-2.5 hover:bg-white/[0.05] transition-colors">
              <div className="min-w-0 flex items-center gap-2">
                <span className="text-[#5E6AD2] font-mono text-xs">#</span>
                <p className="text-sm font-medium text-foreground truncate">{tag.name}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-foreground/40 hover:text-destructive hover:bg-destructive/10"
                onClick={() => deleteTag.mutate(tag.slug)}
                disabled={deleteTag.isPending}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 mt-auto">
          <div className="grid grid-cols-2 gap-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Name" className="bg-black/20 h-8 text-xs" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="slug-name" className="bg-black/20 h-8 text-xs font-mono" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <Button 
            type="submit" 
            size="sm" 
            className="w-full h-8 bg-white/10 hover:bg-white/15 text-foreground text-xs"
            disabled={createTag.isPending}
          >
            {createTag.isPending ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Plus className="mr-2 h-3 w-3" />}
            Add Tag
          </Button>
        </form>
      </Form>
    </section>
  );
}
