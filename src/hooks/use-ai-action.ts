import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import type { AiResult } from "@/lib/ai/schemas";

/**
 * Runs an AI server function and tracks loading, a readable error and the last input,
 * so every tool handles these the same way.
 */
export function useAiAction<Input, Output>(
  run: (args: { data: Input }) => Promise<AiResult<Output>>,
  onResult: (output: Output) => void,
) {
  const [error, setError] = useState<string | null>(null);
  const [lastInput, setLastInput] = useState<Input | null>(null);

  const mutation = useMutation({
    mutationFn: (input: Input) => run({ data: input }),
    onMutate: (input) => {
      setError(null);
      setLastInput(input);
    },
    onSuccess: (result) => {
      if (result.ok) onResult(result.data);
      else setError(result.error);
    },
    onError: (e) => {
      console.error(e);
      setError(
        /unauthorized/i.test(e.message)
          ? "Your session has ended. Please sign in again."
          : "We couldn't reach the assistant. Check your connection and try again.",
      );
    },
  });

  return {
    pending: mutation.isPending,
    error,
    setError,
    submit: (input: Input) => mutation.mutate(input),
    retry: lastInput !== null ? () => mutation.mutate(lastInput) : undefined,
  };
}
