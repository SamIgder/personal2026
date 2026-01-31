export default function Home() {
  return (
    <main className="p-10 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold">TPO Jira Agent</h1>
      <p className="mt-2 text-zinc-600">
        AI-assisted project intake, governance, and Jira execution.
      </p>

      <div className="mt-6 flex gap-4">
        <a href="/settings" className="underline">Settings</a>
        <a href="/intake" className="underline">Project Intakes</a>
      </div>
    </main>
  );
}