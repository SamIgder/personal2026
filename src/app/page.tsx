export default function Home() {
  return (
    <main className="p-10 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">TPO Jira Agent</h1>
      <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
        Structured project intake, governance controls, and AI-assisted Jira execution for Technical Product Owners.
      </p>

      <nav className="mt-8">
        <ul className="space-y-2">
          <li>
            <a href="/settings" className="text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-50 underline">
              Configuration
            </a>
          </li>
          <li>
            <a href="/intake" className="text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-50 underline">
              Project Intakes
            </a>
          </li>
          <li>
            <a href="/intake/new" className="text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-50 underline">
              New Intake
            </a>
          </li>
        </ul>
      </nav>
    </main>
  );
}