import { describe, expect, it } from "vitest";

import { bucketTasks, type Task } from "@/lib/tasks";

function task(id: string, due_date: string | null, extra: Partial<Task> = {}): Task {
  return {
    id,
    title: id,
    notes: "",
    priority: "medium",
    due_date,
    completed: false,
    created_at: "2026-12-01T00:00:00Z",
    ...extra,
  };
}

describe("bucketTasks", () => {
  const today = "2026-12-23";
  const buckets = bucketTasks(
    [
      task("late", "2026-12-22"),
      task("now", "2026-12-23"),
      task("soon", "2026-12-29"),
      task("far", "2026-12-30"),
      task("none", null),
      task("finished", "2026-12-23", { completed: true }),
    ],
    today,
  );
  const ids = (list: Task[]) => list.map((t) => t.id);

  it("puts tasks due today in the daily view", () => {
    expect(ids(buckets.today)).toEqual(["now"]);
  });
  it("puts tasks due within the next six days in the weekly view", () => {
    expect(ids(buckets.week)).toEqual(["soon"]);
    expect(ids(buckets.later)).toEqual(["far"]);
  });
  it("flags past deadlines as overdue and keeps finished tasks apart", () => {
    expect(ids(buckets.overdue)).toEqual(["late"]);
    expect(ids(buckets.done)).toEqual(["finished"]);
    expect(ids(buckets.unscheduled)).toEqual(["none"]);
  });
  it("lists high priority first", () => {
    const b = bucketTasks(
      [task("low", today, { priority: "low" }), task("high", today, { priority: "high" })],
      today,
    );
    expect(ids(b.today)).toEqual(["high", "low"]);
  });
});
