"use client";

import * as React from "react";
import { format, addDays, subDays, isSameDay, isToday } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { 
  Loader2, Plus, Sparkles, Trash2, CheckCircle2, Circle, 
  Calendar as CalendarIcon, AlignLeft, ArrowRight, ChevronLeft, ChevronRight, Hash
} from "lucide-react";

import { todoSchema } from "@/lib/schemas";
import { 
  useCheckProgressExists, 
  useCreateProgress, 
  useProgressTodos, 
  useCreateProgressTodo, 
  useToggleProgressTodo, 
  useDeleteProgressTodo 
} from "@/hooks/use-progress";
import { useCategories } from "@/hooks/use-categories";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

function HorizontalCalendar({ 
  selectedDate, 
  onSelect 
}: { 
  selectedDate: Date; 
  onSelect: (date: Date) => void 
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [dates, setDates] = React.useState<Date[]>([]);

  React.useEffect(() => {
    const today = new Date();
    const start = subDays(today, 14);
    const generated = Array.from({ length: 28 }).map((_, i) => addDays(start, i));
    setDates(generated);
  }, []);

  React.useEffect(() => {
    if (scrollRef.current) {
      const selectedEl = scrollRef.current.querySelector('[data-selected="true"]');
      if (selectedEl) {
        selectedEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    }
  }, [dates, selectedDate]);

  const scroll = (direction: number) => {
    if (scrollRef.current) {
      const scrollAmount = direction * (scrollRef.current.clientWidth / 2);
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="mb-10 flex flex-col gap-4">
      {/* Calendar Header */}
      <div className="flex items-end justify-between px-2">
        <div>
          <p className="text-sm font-medium text-foreground/50 tracking-widest uppercase mb-1">
            {format(selectedDate, "EEEE")}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-baseline gap-2">
            {format(selectedDate, "MMMM d")}
            <span className="text-lg font-medium text-foreground/40">{format(selectedDate, "yyyy")}</span>
          </h2>
        </div>
        
        {/* Navigation Arrows */}
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => scroll(-1)} 
            className="h-10 w-10 rounded-xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all shadow-[var(--shadow-panel)]"
          >
            <ChevronLeft className="h-5 w-5 text-foreground/80" />
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => scroll(1)} 
            className="h-10 w-10 rounded-xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all shadow-[var(--shadow-panel)]"
          >
            <ChevronRight className="h-5 w-5 text-foreground/80" />
          </Button>
        </div>
      </div>

      {/* Date Strip */}
      <div className="relative w-full overflow-hidden rounded-3xl border border-white/[0.06] bg-black/20 p-2 shadow-inner">
        <div 
          ref={scrollRef} 
          className="flex overflow-x-auto gap-2 snap-x snap-mandatory scroll-smooth w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {dates.map((date, i) => {
            const isSelected = isSameDay(date, selectedDate);
            const isCurrentDay = isToday(date);
            return (
              <button
                key={i}
                data-selected={isSelected}
                onClick={() => onSelect(date)}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[60px] sm:min-w-[72px] h-[76px] sm:h-[88px] rounded-[1.25rem] transition-all snap-center relative outline-none focus-visible:ring-2 focus-visible:ring-[#5E6AD2]/50 shrink-0",
                  isSelected 
                    ? "bg-[#5E6AD2] text-white shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_8px_20px_rgba(94,106,210,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)] scale-105" 
                    : "bg-transparent hover:bg-white/[0.06] text-foreground/50 hover:text-foreground"
                )}
              >
                <span className="text-[10px] uppercase tracking-widest font-semibold mb-1.5 opacity-80">
                  {format(date, "EEE")}
                </span>
                <span className={cn("text-xl sm:text-2xl font-bold tracking-tight", isSelected ? "text-white" : "text-foreground/80")}>
                  {format(date, "d")}
                </span>
                
                {isCurrentDay && !isSelected && (
                  <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#5E6AD2]" />
                )}
                {isCurrentDay && isSelected && (
                  <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-white" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const router = useRouter();

  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const selectedDateStr = format(selectedDate, "yyyy-MM-dd");

  const { data: progressInfo, isLoading: progressLoading } = useCheckProgressExists(selectedDateStr);
  const createProgress = useCreateProgress();

  const progressId = progressInfo?.id;
  const exists = progressInfo?.is_exits;

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <header className="mb-8 px-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#5E6AD2]/30 bg-[#5E6AD2]/10 px-3 py-1 mb-4">
          <Sparkles className="h-3.5 w-3.5 text-[#9BA9FF]" />
          <span className="text-xs font-semibold text-[#9BA9FF] uppercase tracking-widest">Progress Tracker</span>
        </div>
      </header>

      <HorizontalCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />

      {progressLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#5E6AD2]" />
        </div>
      ) : !exists || !progressId ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-[2rem] p-12 text-center mx-2 shadow-[var(--shadow-panel)]">
          <div className="flex h-20 w-20 items-center justify-center rounded-[1.5rem] border border-[#5E6AD2]/20 bg-[#5E6AD2]/10 shadow-[0_0_40px_rgba(94,106,210,0.15),inset_0_1px_0_0_rgba(255,255,255,0.05)]">
            <CalendarIcon className="h-8 w-8 text-[#9BA9FF]" />
          </div>
          <h2 className="mt-8 text-2xl font-semibold tracking-tight text-foreground">Workspace not initialized</h2>
          <p className="mt-3 text-base text-foreground/60 max-w-md leading-relaxed">
            There is no active canvas for {format(selectedDate, "MMMM do, yyyy")}. Create one to start logging tasks and tracking your learning momentum.
          </p>
          <Button
            onClick={() => {createProgress.mutate({ day: selectedDateStr }); router.refresh()}}
            disabled={createProgress.isPending}
            size="lg"
            className="mt-10 bg-[#5E6AD2] hover:bg-[#6872D9] text-white shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_8px_20px_rgba(94,106,210,0.3),inset_0_1px_0_0_rgba(255,255,255,0.2)] rounded-xl px-8 h-12 text-base font-semibold"
          >
            {createProgress.isPending ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Plus className="mr-2 h-5 w-5" />
            )}
            Initialize Canvas
          </Button>
        </div>
      ) : (
        <ProgressCanvas dailyProgressId={progressId} date={selectedDate} />
      )}
    </div>
  );
}

function ProgressCanvas({ dailyProgressId, date }: { dailyProgressId: string, date: Date }) {
  const { data: todos, isLoading: todosLoading } = useProgressTodos(dailyProgressId);
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  
  const createTodo = useCreateProgressTodo();
  const toggleTodo = useToggleProgressTodo();
  const deleteTodo = useDeleteProgressTodo();

  const [isFocused, setIsFocused] = React.useState(false);

  const form = useForm<z.infer<typeof todoSchema>>({
    resolver: zodResolver(todoSchema),
    defaultValues: {
      todo: "",
      description: "",
      category_slug: "",
    },
  });

  const categoryOptions = categories || [];
  const hasCategories = categoryOptions.length > 0;

  React.useEffect(() => {
    if (hasCategories && !form.getValues("category_slug")) {
      form.setValue("category_slug", categoryOptions[0].slug);
    }
  }, [categoryOptions, form, hasCategories]);

  function onSubmit(values: z.infer<typeof todoSchema>) {
    createTodo.mutate({
      daily_progress_id: dailyProgressId,
      todo: values.todo,
      description: values.description,
      category_slug: values.category_slug,
    }, {
      onSuccess: () => {
        form.reset({ todo: "", description: "", category_slug: form.getValues("category_slug") });
        setIsFocused(false);
      }
    });
  }

  const todoWatch = form.watch("todo");

  return (
    <div className="space-y-10 px-2">
      {!categoriesLoading && !hasCategories ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center shadow-[var(--shadow-panel)] border-dashed border-white/10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.03] mb-4">
            <Hash className="h-6 w-6 text-foreground/40" />
          </div>
          <p className="text-base text-foreground/70 mb-6 max-w-sm mx-auto">You need at least one category to organize your tasks before you can create them.</p>
          <Button asChild className="bg-white/10 hover:bg-white/15 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.1),inset_0_1px_0_0_rgba(255,255,255,0.05)] rounded-xl">
            <Link href="/app/profile">Configure Categories</Link>
          </Button>
        </div>
      ) : (
        <Form {...form}>
          <form 
            onSubmit={form.handleSubmit(onSubmit)} 
            className={cn(
              "group relative flex flex-col rounded-[1.5rem] transition-all duration-300 shadow-[var(--shadow-panel)] border border-white/10 bg-[#0a0a0c]/60 backdrop-blur-xl overflow-hidden",
              isFocused ? "ring-2 ring-[#5E6AD2]/50 bg-[#0a0a0c]/90 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_0_1px_rgba(94,106,210,0.4)]" : "hover:bg-[#0a0a0c]/80"
            )}
          >
            {/* Top highlight bar on focus */}
            <div className={cn(
              "absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#5E6AD2] to-transparent transition-opacity duration-300",
              isFocused ? "opacity-100" : "opacity-0"
            )} />

            {/* Main Input Row */}
            <div className="flex flex-col sm:flex-row sm:items-center relative z-10 px-2 py-2">
              <div className="flex-1 flex items-center">
                <div className="pl-4 pr-3 text-[#9BA9FF] shrink-0">
                  <Plus className="h-5 w-5" />
                </div>
                <FormField
                  control={form.control}
                  name="todo"
                  render={({ field }) => (
                    <FormItem className="flex-1 space-y-0">
                      <FormControl>
                        <Input
                          placeholder="What needs to be done today?"
                          className="bg-transparent border-none shadow-none text-base h-12 focus-visible:ring-0 px-0 placeholder:text-foreground/40 font-medium tracking-tight"
                          onFocus={() => setIsFocused(true)}
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Actions & Category Selector (Inline on desktop) */}
              <div className={cn(
                "flex items-center justify-between sm:justify-end gap-3 px-4 pb-2 sm:p-0 border-t border-white/5 sm:border-0 mt-2 sm:mt-0 transition-opacity duration-300",
                isFocused || todoWatch?.length > 0 ? "opacity-100" : "sm:opacity-0 pointer-events-none"
              )}>
                <FormField
                  control={form.control}
                  name="category_slug"
                  render={({ field }) => (
                    <FormItem className="w-full sm:w-[140px] space-y-0 shrink-0">
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-9 bg-white/[0.03] hover:bg-white/[0.06] border-white/10 text-xs shadow-none focus:ring-1 focus:ring-[#5E6AD2]/50 rounded-lg transition-colors font-medium">
                            <SelectValue placeholder="Category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-[#0A0A0C] border border-white/10 text-foreground rounded-xl shadow-2xl">
                          {categoryOptions.map((cat) => (
                            <SelectItem key={cat.slug} value={cat.slug} className="focus:bg-[#5E6AD2]/20 focus:text-white rounded-lg cursor-pointer text-sm">
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  size="icon"
                  className={cn(
                    "h-9 w-9 shrink-0 rounded-lg transition-all duration-300",
                    todoWatch?.length > 0 
                      ? "bg-[#5E6AD2] hover:bg-[#6872D9] text-white shadow-[0_0_0_1px_rgba(94,106,210,0.5),0_2px_8px_rgba(94,106,210,0.3)] scale-100" 
                      : "bg-white/[0.05] text-foreground/30 scale-95 opacity-50"
                  )}
                  disabled={createTodo.isPending || !hasCategories || !todoWatch}
                >
                  {createTodo.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Expanding Description Field */}
            <div className={cn(
              "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] bg-black/20 overflow-hidden",
              isFocused || todoWatch?.length > 0 ? "max-h-[80px] border-t border-white/[0.06] opacity-100" : "max-h-0 opacity-0"
            )}>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="flex-1 space-y-0 relative px-4 py-3">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/30 pointer-events-none pl-3">
                      <AlignLeft className="h-4 w-4" />
                    </div>
                    <FormControl>
                      <Input
                        placeholder="Add additional notes or description... (Optional)"
                        className="bg-transparent border-none shadow-none text-sm h-auto focus-visible:ring-0 pl-11 py-1 text-foreground/70 placeholder:text-foreground/30"
                        onFocus={() => setIsFocused(true)}
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </form>
        </Form>
      )}

      <div className="pt-4">
        <h3 className="eyebrow ml-2 mb-4 flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-[#5E6AD2]" />
          Tasks Log
        </h3>
        
        {todosLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-foreground/40" />
          </div>
        ) : todos && todos.length > 0 ? (
          <div className="flex flex-col gap-3">
            {todos.map((todo) => (
              <div
                key={todo.daily_progress_todo_id}
                className={cn(
                  "group relative flex items-start gap-4 rounded-[1.25rem] p-5 transition-all duration-300",
                  todo.is_done 
                    ? "opacity-50 bg-transparent" 
                    : "glass-panel bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-white/10 shadow-[var(--shadow-panel)]"
                )}
              >
                <button
                  onClick={() => toggleTodo.mutate({ 
                    progressTodoId: todo.daily_progress_todo_id,
                    daily_progress_id: dailyProgressId
                  })}
                  disabled={toggleTodo.isPending}
                  className={cn(
                    "mt-0.5 shrink-0 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5E6AD2] hover:scale-110",
                    todo.is_done ? "text-[#5E6AD2]" : "text-foreground/30 hover:text-[#9BA9FF]"
                  )}
                >
                  {todo.is_done ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : (
                    <Circle className="h-6 w-6" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "text-base font-medium transition-all duration-200 tracking-tight",
                    todo.is_done ? "line-through text-foreground/50" : "text-foreground"
                  )}>
                    {todo.todo_title}
                  </p>
                  {todo.todo_description && (
                    <p className={cn(
                      "mt-2 text-sm leading-relaxed line-clamp-3",
                      todo.is_done ? "text-foreground/40" : "text-foreground/60"
                    )}>
                      {todo.todo_description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center">
                    <span className="inline-flex items-center rounded-md bg-[#5E6AD2]/10 border border-[#5E6AD2]/20 px-2 py-0.5 text-[11px] font-medium text-[#9BA9FF] tracking-wide">
                      {todo.category_name}
                    </span>
                  </div>
                </div>
                
                {/* Delete button positioned absolute in the top right for a cleaner look */}
                <button
                  onClick={() => deleteTodo.mutate({ 
                    progressTodoId: todo.daily_progress_todo_id,
                    daily_progress_id: dailyProgressId
                  })}
                  disabled={deleteTodo.isPending}
                  className={cn(
                    "absolute top-4 right-4 p-2 rounded-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive",
                    todo.is_done 
                      ? "opacity-0 group-hover:opacity-100 text-foreground/30 hover:text-destructive hover:bg-destructive/10" 
                      : "opacity-0 group-hover:opacity-100 text-foreground/30 hover:text-destructive hover:bg-destructive/10"
                  )}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[2rem] py-20 text-center border border-dashed border-white/10 bg-transparent">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.03] border border-white/5 mb-5 shadow-inner">
              <CheckCircle2 className="h-6 w-6 text-foreground/30" />
            </div>
            <p className="text-base font-medium text-foreground/70">No tasks logged yet.</p>
            <p className="text-sm text-foreground/40 mt-1 max-w-xs leading-relaxed">
              Use the input above to create a new task and build momentum for today.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
