import LoginForm from "./LoginForm";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string };
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-card w-full max-w-md p-6">
        <h1 className="text-2xl font-semibold text-slate-100">Log in</h1>
        <p className="mt-2 text-sm text-slate-300">Access your InvoiceFlow workspace.</p>
        <div className="mt-6">
          <LoginForm callbackUrl={searchParams.callbackUrl} />
        </div>
      </div>
    </main>
  );
}