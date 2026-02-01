'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { SimplePlan } from '@/lib/simplePlanGenerator'
import { countPlanItems, PlanCounts } from '@/lib/countPlanItems'

interface ProjectIntake {
  id: string
  name: string
  problemStatement: string
  goals: string
  nonGoals?: string | null
  stakeholders?: string | null
  systemsAffected?: string | null
  timeline?: string | null
  risks?: string | null
  designLinks?: string | null
  createdAt: string
  updatedAt: string
}

interface Settings {
  id: string
  jiraBaseUrl: string
  projectKey: string
}

interface GeneratedPlanRecord {
  id: string
  version: number
  confidence: string
  assumptions: string[]
  openQuestions: string[]
  planJson: SimplePlan
  createdAt: string
}

export default function PushToJiraPage() {
  const params = useParams()
  const [intake, setIntake] = useState<ProjectIntake | null>(null)
  const [settings, setSettings] = useState<Settings | null>(null)
  const [plan, setPlan] = useState<SimplePlan | null>(null)
  const [planVersion, setPlanVersion] = useState<number | null>(null)
  const [allPlans, setAllPlans] = useState<GeneratedPlanRecord[]>([])
  const [counts, setCounts] = useState<PlanCounts | null>(null)
  const [loading, setLoading] = useState(true)
  const [showNotImplementedModal, setShowNotImplementedModal] = useState(false)

  // Checkbox states
  const [checkbox1, setCheckbox1] = useState(false) // AI transparency - understand marking
  const [checkbox2, setCheckbox2] = useState(false) // AI transparency - accept responsibility
  const [checkbox3, setCheckbox3] = useState(false) // Ownership & assignment rules
  const [checkbox4, setCheckbox4] = useState(false) // Governance tickets
  const [checkbox5, setCheckbox5] = useState(false) // Creation preview - reviewed scope
  const [checkbox6, setCheckbox6] = useState(false) // Final safety confirmation

  const allChecked = checkbox1 && checkbox2 && checkbox3 && checkbox4 && checkbox5 && checkbox6

  useEffect(() => {
    if (params.id) {
      loadData()
    }
  }, [params.id])

  const loadData = async () => {
    try {
      // Load intake
      const intakeResponse = await fetch(`/api/intake/${params.id}`)
      if (intakeResponse.ok) {
        const intakeData = await intakeResponse.json()
        setIntake(intakeData)
      }

      // Load settings
      const settingsResponse = await fetch('/api/settings')
      if (settingsResponse.ok) {
        const settingsData = await settingsResponse.json()
        setSettings(settingsData)
      }

      // Load all plans
      const plansResponse = await fetch(`/api/intake/${params.id}/generated-plan`)
      if (plansResponse.ok) {
        const plansData = await plansResponse.json()
        setAllPlans(plansData)

        // Prefer v3, else newest
        const v3Plan = plansData.find((p: GeneratedPlanRecord) => p.version === 3)
        const latestPlan = plansData.length > 0 
          ? plansData.sort((a: GeneratedPlanRecord, b: GeneratedPlanRecord) => b.version - a.version)[0]
          : null

        const selectedPlan = v3Plan || latestPlan
        if (selectedPlan) {
          setPlan(selectedPlan.planJson)
          setPlanVersion(selectedPlan.version)
          const planCounts = countPlanItems(selectedPlan.planJson)
          setCounts(planCounts)
        }
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePlanVersionChange = (version: number) => {
    const selectedPlan = allPlans.find((p) => p.version === version)
    if (selectedPlan) {
      setPlan(selectedPlan.planJson)
      setPlanVersion(selectedPlan.version)
      const planCounts = countPlanItems(selectedPlan.planJson)
      setCounts(planCounts)
    }
  }

  const handlePushToJira = async () => {
    // Placeholder - show modal instead of calling API
    setShowNotImplementedModal(true)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg">Loading...</p>
      </div>
    )
  }

  if (!intake || !plan || !settings || !counts) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg mb-4">Intake or plan not found</p>
          <Link
            href={`/intake/${params.id}`}
            className="text-blue-600 hover:underline"
          >
            Back to Intake
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-black p-8">
      <div className="w-full max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <Link
            href={`/intake/${params.id}`}
            className="text-blue-600 hover:underline mb-2 inline-block"
          >
            ← Back to Intake
          </Link>
          <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
            Final Jira Push Confirmation
          </h1>
          <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
            You are about to create Jira issues from an AI-generated plan. Please review and explicitly confirm each section below.
          </p>
        </div>

        {/* Section 1: Project & Scope */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
            Project & Scope
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Jira Project Key:</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">{settings.projectKey}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Intake Name:</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">{intake.name}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Plan Version:</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">v{planVersion}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Confidence Level:</span>{' '}
              <span className={`font-medium ${
                plan.confidence === 'High' ? 'text-green-600' :
                plan.confidence === 'Medium' ? 'text-yellow-600' :
                'text-red-600'
              }`}>{plan.confidence}</span>
            </div>
            <div className="mt-4">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">What will be created:</span>
              <ul className="list-disc list-inside mt-2 text-zinc-600 dark:text-zinc-400 space-y-1">
                <li>Epics → Stories → Subtasks</li>
                <li>Governance & review tasks</li>
                <li>No status transitions</li>
                <li>No sprint assignment</li>
                <li>No releases unless explicitly enabled</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Section 2: AI Transparency */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
            AI Transparency
          </h2>
          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checkbox1}
                onChange={(e) => setCheckbox1(e.target.checked)}
                className="mt-1 w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-zinc-700 dark:text-zinc-300">
                I understand that all created Jira issues will be marked as AI-generated
              </span>
            </label>

            <div className="ml-7 space-y-2 text-xs">
              <div>
                <span className="font-medium text-zinc-600 dark:text-zinc-400">Summary prefix:</span>
                <code className="ml-2 px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-800 dark:text-zinc-200">
                  [AI] {'<'}Issue title{'>'}
                </code>
              </div>
              <div>
                <span className="font-medium text-zinc-600 dark:text-zinc-400">Labels:</span>
                <code className="ml-2 px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-800 dark:text-zinc-200">
                  ai-generated, tpo-agent, needs-review
                </code>
              </div>
              <div>
                <span className="font-medium text-zinc-600 dark:text-zinc-400">Description footer:</span>
                <div className="mt-1 p-2 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-800 dark:text-zinc-200 font-mono text-xs">
                  Generated by: TPO Jira Agent<br />
                  AI-ID: {intake.id}-v{planVersion}<br />
                  Confidence: {plan.confidence}
                </div>
              </div>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checkbox2}
                onChange={(e) => setCheckbox2(e.target.checked)}
                className="mt-1 w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-zinc-700 dark:text-zinc-300">
                I accept responsibility for reviewing AI-generated issues
              </span>
            </label>
          </div>
        </div>

        {/* Section 3: Ownership & Assignment Rules */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
            Ownership & Assignment Rules
          </h2>
          <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400 mb-4">
            <ul className="list-disc list-inside space-y-1">
              <li>Governance/review tickets assigned to me (key user)</li>
              <li>Execution tickets unassigned</li>
              <li>No sprint placement</li>
              <li>No fixVersion by default</li>
            </ul>
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checkbox3}
              onChange={(e) => setCheckbox3(e.target.checked)}
              className="mt-1 w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-zinc-700 dark:text-zinc-300">
              I confirm these assignment rules
            </span>
          </label>
        </div>

        {/* Section 4: Governance Tickets Preview */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
            Governance Tickets Preview
          </h2>
          <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400 mb-4">
            <ul className="list-disc list-inside space-y-1">
              <li>[AI] TPO Review & Scope Lock</li>
              <li>[AI] Release Readiness Review</li>
            </ul>
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checkbox4}
              onChange={(e) => setCheckbox4(e.target.checked)}
              className="mt-1 w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-zinc-700 dark:text-zinc-300">
              I acknowledge governance tickets will be created
            </span>
          </label>
        </div>

        {/* Section 5: Creation Preview */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
            Creation Preview
          </h2>
          <div className="space-y-3 text-sm mb-4">
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Epics:</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">{counts.epics}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Stories:</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">{counts.stories}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Subtasks:</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">{counts.subtasks}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Governance:</span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">{counts.governance}</span>
            </div>
          </div>

          {/* Plan Version Selector */}
          {allPlans.length > 1 && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Select Plan Version:
              </label>
              <select
                value={planVersion || ''}
                onChange={(e) => handlePlanVersionChange(Number(e.target.value))}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
              >
                {allPlans.map((p) => (
                  <option key={p.version} value={p.version}>
                    v{p.version} ({new Date(p.createdAt).toLocaleDateString()}) - {p.confidence}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Collapsible Plan Hierarchy */}
          <details className="mb-4">
            <summary className="cursor-pointer text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-50">
              View plan hierarchy
            </summary>
            <div className="mt-3 space-y-4 text-xs">
              {plan.epics.map((epic, epicIdx) => (
                <div key={epicIdx} className="border-l-2 border-blue-500 pl-3">
                  <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                    Epic: {epic.title}
                  </div>
                  <div className="ml-4 mt-2 space-y-2">
                    {epic.stories.map((story, storyIdx) => (
                      <div key={storyIdx} className="border-l-2 border-zinc-300 pl-2">
                        <div className="font-medium text-zinc-700 dark:text-zinc-300">
                          Story: {story.title}
                        </div>
                        <div className="ml-4 mt-1 space-y-1">
                          {story.subtasks.map((subtask, subtaskIdx) => (
                            <div key={subtaskIdx} className="text-zinc-600 dark:text-zinc-400">
                              • {subtask.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </details>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checkbox5}
              onChange={(e) => setCheckbox5(e.target.checked)}
              className="mt-1 w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-zinc-700 dark:text-zinc-300">
              I have reviewed the scope and volume
            </span>
          </label>
        </div>

        {/* Section 6: Final Safety Confirmation */}
        <div className="rounded-lg border-2 border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-900/20">
          <h2 className="text-xl font-semibold text-red-800 dark:text-red-400 mb-4">
            Final Safety Confirmation
          </h2>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-4 mb-4">
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">
              ⚠️ Warning: This action will create Jira issues.
            </p>
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checkbox6}
              onChange={(e) => setCheckbox6(e.target.checked)}
              className="mt-1 w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-red-800 dark:text-red-400">
              Yes, create Jira issues from this plan
            </span>
          </label>
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handlePushToJira}
            disabled={!allChecked}
            className="flex-1 rounded-md bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Push to Jira (Final)
          </button>
          <Link
            href={`/intake/${params.id}`}
            className="rounded-md border border-zinc-300 bg-white px-6 py-3 font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            Cancel / Go Back
          </Link>
        </div>

        {/* Not Implemented Modal */}
        {showNotImplementedModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 max-w-md w-full mx-4 border border-zinc-200 dark:border-zinc-800">
              <h3 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
                Not Implemented Yet
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                This is the final confirmation gate. Jira issue creation will be implemented in a future step.
              </p>
              <button
                onClick={() => setShowNotImplementedModal(false)}
                className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
