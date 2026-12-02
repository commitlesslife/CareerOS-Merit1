"use client";

import { useState } from "react";
import { isPdfFile, readFileAsBase64 } from "@/lib/client/files";
import { useApiAction } from "@/lib/client/useApiAction";
import type { OnboardingInput } from "@/lib/features/onboarding";
import {
  MAX_RESUME_PDF_BYTES,
  type ResumeImportRequest,
  type ResumeImportResponse,
} from "@/lib/features/resume-import/schemas";

const MAX_TEXT_LENGTH = 20_000;

/** Reads a pasted or uploaded resume and hands the answers to the onboarding form. */
export function useResumeImport(onPrefill: (answers: Partial<OnboardingInput>) => void) {
  const api = useApiAction<ResumeImportRequest, ResumeImportResponse>("/api/resume-import");
  const [text, setText] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [filled, setFilled] = useState<number | null>(null);

  const send = async (body: ResumeImportRequest) => {
    setFileError(null);
    setFilled(null);
    const res = await api.run(body);
    if (!res) return;
    onPrefill(res.prefill);
    setFilled(Object.keys(res.prefill).length);
  };

  const importFile = async (file: File) => {
    if (file.size > MAX_RESUME_PDF_BYTES) {
      setFileError("Resume files must be 2 MB or smaller.");
      return;
    }
    if (isPdfFile(file)) {
      await send({ kind: "pdf", data: await readFileAsBase64(file) });
      return;
    }
    const content = (await file.text()).slice(0, MAX_TEXT_LENGTH);
    setText(content);
    await send({ kind: "text", text: content });
  };

  return {
    text,
    setText,
    importText: () => send({ kind: "text", text }),
    importFile,
    loading: api.loading,
    error: fileError ?? api.error,
    filled,
  };
}

export type ResumeImportState = ReturnType<typeof useResumeImport>;
