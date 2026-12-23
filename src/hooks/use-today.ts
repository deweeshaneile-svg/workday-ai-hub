import { useEffect, useState } from "react";

import { localISODate } from "@/lib/tasks";

/** Today's date in the viewer's time zone; null until the page runs in the browser. */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localISODate()), []);
  return today;
}
