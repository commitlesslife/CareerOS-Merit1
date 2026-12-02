"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import { newId } from "@/lib/client/http";
import {
  ApplicationKindSchema,
  ApplicationSchema,
  type Application,
} from "@/lib/features/tracker/records";
import { KIND_LABELS } from "./labels";

const FIELD =
  "w-full rounded-lg border border-ink-700 bg-paper px-3 py-2 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400";

const EMPTY_DRAFT = { title: "", organisation: "", kind: "internship", deadline: "", url: "" };
type Draft = typeof EMPTY_DRAFT;

function Field(props: {
  label: string;
  name: keyof Draft;
  draft: Draft;
  onChange: (name: keyof Draft, value: string) => void;
  type?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs font-medium text-ink-300">
        {props.label}
      </label>
      <input
        id={id}
        type={props.type ?? "text"}
        value={props.draft[props.name]}
        onChange={(e) => props.onChange(props.name, e.target.value)}
        className={FIELD}
      />
    </div>
  );
}

/** Add an internship, job, hackathon or scholarship to the tracker by hand. */
export function AddApplicationForm({ onAdd }: { onAdd: (app: Application) => void }) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const kindId = useId();
  const update = (name: keyof Draft, value: string) => setDraft((d) => ({ ...d, [name]: value }));

  const submit = () => {
    const now = new Date().toISOString();
    const parsed = ApplicationSchema.safeParse({
      ...draft,
      id: newId("app"),
      status: "saved",
      notes: "",
      updatedAt: now,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the details and try again.");
      return;
    }
    onAdd(parsed.data);
    setDraft(EMPTY_DRAFT);
    setError(null);
  };

  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <Field label="Title" name="title" draft={draft} onChange={update} />
      <Field label="Organisation" name="organisation" draft={draft} onChange={update} />
      <div className="space-y-1">
        <label htmlFor={kindId} className="text-xs font-medium text-ink-300">
          Kind
        </label>
        <select
          id={kindId}
          value={draft.kind}
          onChange={(e) => update("kind", e.target.value)}
          className={FIELD}
        >
          {ApplicationKindSchema.options.map((k) => (
            <option key={k} value={k}>
              {KIND_LABELS[k]}
            </option>
          ))}
        </select>
      </div>
      <Field label="Deadline" name="deadline" type="date" draft={draft} onChange={update} />
      <div className="sm:col-span-2">
        <Field
          label="Link (https, optional)"
          name="url"
          type="url"
          draft={draft}
          onChange={update}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" size="sm">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Track it
        </Button>
        {error ? <Alert>{error}</Alert> : null}
      </div>
    </form>
  );
}
