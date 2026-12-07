"use client";

import { useState, useTransition } from "react";

import type { ActionResult, ActionSuccess } from "@/lib/action-result";

export function useServerAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run<T extends object>(
    action: () => Promise<ActionResult<T>>,
    onSuccess: (result: ActionSuccess<T>) => void,
  ) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.message);
        return;
      }
      onSuccess(result);
    });
  }

  return {
    pending,
    error,
    clearError: () => setError(null),
    run,
  };
}
