"use client";

import { useFormState, useFormStatus } from "react-dom";
import type { ClientFormState } from "./actions";

type ClientValues = {
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  notes: string;
};

const initialState: ClientFormState = {};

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

export default function ClientForm({
  action,
  initialValues,
  submitLabel,
}: {
  action: (state: ClientFormState, formData: FormData) => Promise<ClientFormState>;
  initialValues?: Partial<ClientValues>;
  submitLabel: string;
}) {
  const [state, formAction] = useFormState(action, initialState);
  const values = {
    name: initialValues?.name ?? "",
    email: initialValues?.email ?? "",
    phone: initialValues?.phone ?? "",
    company: initialValues?.company ?? "",
    address: initialValues?.address ?? "",
    notes: initialValues?.notes ?? "",
  };

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-white/10 bg-slate-900/60 p-6">
      {state.message ? <p className="text-sm text-rose-300">{state.message}</p> : null}
      <div>
        <label className="block text-sm font-medium text-slate-200">Name *</label>
        <input
          name="name"
          required
          defaultValue={values.name}
          className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
        />
        {state.errors?.name ? <p className="mt-1 text-sm text-rose-300">{state.errors.name[0]}</p> : null}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-200">Email *</label>
        <input
          name="email"
          type="email"
          required
          defaultValue={values.email}
          className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400"
        />
        {state.errors?.email ? <p className="mt-1 text-sm text-rose-300">{state.errors.email[0]}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-200">Phone</label>
          <input name="phone" defaultValue={values.phone} className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-200">Company</label>
          <input name="company" defaultValue={values.company} className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-200">Address</label>
        <input name="address" defaultValue={values.address} className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-200">Notes</label>
        <textarea name="notes" defaultValue={values.notes} rows={4} className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400" />
      </div>
      <SubmitButton label={submitLabel} />
    </form>
  );
}
