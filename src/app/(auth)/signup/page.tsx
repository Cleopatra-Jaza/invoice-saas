import SignupForm from "./SignupForm";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-card w-full max-w-md p-6">
        <h1 className="text-2xl font-semibold text-slate-100">Create your account</h1>
        <p className="mt-2 text-sm text-slate-300">Start with your organization workspace.</p>
        <div className="mt-6">
          <SignupForm />
        </div>
      </div>
    </main>
  );
}