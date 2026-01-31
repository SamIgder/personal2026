'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface ProjectIntake {
  id: string
  name: string
  problemStatement: string
  createdAt: string
  updatedAt: string
}

export default function IntakeListPage() {
  const [intakes, setIntakes] = useState<ProjectIntake[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadIntakes()
  }, [])

  const loadIntakes = async () => {
    try {
      const response = await fetch('/api/intake')
      if (response.ok) {
        const data = await response.json()
        setIntakes(data)
      }
    } catch (error) {
      console.error('Error loading intakes:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg">Loading intakes...</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-black p-8">
      <div className="w-full max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
            Project Intakes
          </h1>
          <Link
            href="/intake/new"
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
          >
            New Intake
          </Link>
        </div>

        {intakes.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              No project intakes yet.
            </p>
            <Link
              href="/intake/new"
              className="inline-block rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
            >
              Create Your First Intake
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {intakes.map((intake) => (
              <Link
                key={intake.id}
                href={`/intake/${intake.id}`}
                className="block rounded-lg border border-zinc-200 bg-white p-6 transition-colors hover:border-blue-500 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-2">
                  {intake.name}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400 mb-3 line-clamp-2">
                  {intake.problemStatement}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-500">
                  Created: {new Date(intake.createdAt).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
