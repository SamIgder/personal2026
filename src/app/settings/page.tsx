export default function Home() {
  return (
    <main className="mx-auto max-w-4xl p-10">
      <h1 className="text-3xl font-semibold">TPO Jira Agent</h1>

      <p className="mt-3 text-zinc-600">
        Structured project intake, governance controls, and AI-assisted Jira execution
        for Technical Product Owners.
      </p>

      <hr className="my-8" />

      <div className="flex gap-6 text-sm font-medium">
        <a href="/settings" className="underline">
          Configuration
        </a>
        <a href="/intake" className="underline">
          Project Intakes
        </a>
        <a href="/intake/new" className="underline">
          New Intake
        </a>
      </div>
    </main>
  );
}