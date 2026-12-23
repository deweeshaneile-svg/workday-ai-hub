import { queryOptions, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { lovable } from "@/integrations/lovable-client";
import { listTasks } from "@/lib/tasks.functions";

export const TASKS_KEY = ["tasks"] as const;

/** The signed-in user's tasks. Only runs once a session exists. */
export function useTasks() {
  const { data: session } = lovable.auth.useSession();
  const fetchTasks = useServerFn(listTasks);
  return useQuery(
    queryOptions({ queryKey: TASKS_KEY, queryFn: () => fetchTasks(), enabled: !!session }),
  );
}
