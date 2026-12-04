"use client";

import { useFormState, useFormStatus } from "react-dom";
import type { ProjectFormState } from "./actions";

type ClientOption = { id: string; name: string };
type Values = { name: string; description: string; clientId: string; status: string };

const initialState: ProjectFormState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

export default function ProjectForm({
  action,
  clients,
  initialValues,
  submitLabel,
}: {
  action: (state: ProjectFormState, formData: FormData) => Promise<ProjectFormState>;
  clients: ClientOption[];
  initialValues?: Partial<Values>;
  submitLabel: string;
}) {
  const [state, formAction] = useFormState(action, initialState);
  const v = {
    name: initialValues?.name ?? "",
    description: initialValues?.description ?? "",
    clientId: initialValues?.clientId ?? "",
    status: initialValues?.status ?? "ACTIVE",
  };

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-white/10 bg-slate-900/60 p-6">
      {state.message ? <p className="text-sm text-rose-300">{state.message}</p> : null}
      <div>
        <label className="block text-sm font-medium text-slate-200">Name *</label>
        <input
          name="name"
          required
          defaultValue={v.name}
          className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
        />
        {state.errors?.name ? <p className="mt-1 text-sm text-rose-300">{state.errors.name[0]}</p> : null}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-200">Description</label>
        <textarea
          name="description"
          rows={3}
          defaultValue={v.description}
          className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-200">Client (optional)</label>
          <select name="clientId" defaultValue={v.clientId} className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400">
            <option value="">No client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-200">Status</label>
          <select name="status" defaultValue={v.status} className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400">
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        </div>
      </div>
      <SubmitButton label={submitLabel} />
    </form>
  );
}
