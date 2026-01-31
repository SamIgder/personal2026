'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { SimplePlan, SimpleEpic, SimpleStory, SimpleSubtask } from '@/lib/simplePlanGenerator'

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

interface GeneratedPlanRecord {
  id: string
  version: number
  confidence: string
  assumptions: string[]
  openQuestions: string[]
  planJson: SimplePlan
  createdAt: string
}

export default function IntakeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [intake, setIntake] = useState<ProjectIntake | null>(null)
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState<SimplePlan | null>(null)
  const [currentPlanVersion, setCurrentPlanVersion] = useState<number | null>(null)
  const [allPlans, setAllPlans] = useState<GeneratedPlanRecord[]>([])
  const [generating, setGenerating] = useState(false)
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadIntake()
      loadGeneratedPlans()
    }
    // NO automatic plan generation - plans are loaded from DB only
  }, [params.id])

  const loadIntake = async () => {
    try {
      const response = await fetch(`/api/intake/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setIntake(data)
      } else {
        router.push('/intake')
      }
    } catch (error) {
      console.error('Error loading intake:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadGeneratedPlans = async () => {
    try {
      const response = await fetch(`/api/intake/${params.id}/generated-plan`)
      if (response.ok) {
        const data = await response.json()
        setAllPlans(data)
        
        // Load the latest plan if available
        if (data.length > 0) {
          const latestPlan = data[0]
          setPlan(latestPlan.planJson)
          setCurrentPlanVersion(latestPlan.version)
        }
      }
    } catch (error) {
      console.error('Error loading generated plans:', error)
    }
  }

  const loadPlanVersion = async (version: number) => {
    try {
      const response = await fetch(`/api/intake/${params.id}/generated-plan/${version}`)
      if (response.ok) {
        const data = await response.json()
        setPlan(data.planJson)
        setCurrentPlanVersion(data.version)
      }
    } catch (error) {
      console.error('Error loading plan version:', error)
    }
  }

  const handleGeneratePlan = async () => {
    if (!intake) return

    setGenerating(true)
    try {
      // Import the simple plan generator
      const { generateSimplePlan } = await import('@/lib/simplePlanGenerator')
      const generatedPlan = generateSimplePlan(intake)
      
      // Save plan to database
      const saveResponse = await fetch(`/api/intake/${intake.id}/generated-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: generatedPlan,
        }),
      })

      if (saveResponse.ok) {
        const savedPlan = await saveResponse.json()
        setPlan(savedPlan.planJson)
        setCurrentPlanVersion(savedPlan.version)
        // Reload plans list to show new version
        loadGeneratedPlans()
      } else {
        const error = await saveResponse.json()
        alert(`Error saving plan: ${error.error || 'Failed to save'}`)
      }
    } catch (error) {
      console.error('Error generating plan:', error)
      alert('Failed to generate plan')
    } finally {
      setGenerating(false)
    }
  }

  const handleRegeneratePlan = async () => {
    if (!intake) return

    setGenerating(true)
    setShowRegenerateConfirm(false)
    try {
      // Import the simple plan generator
      const { generateSimplePlan } = await import('@/lib/simplePlanGenerator')
      const generatedPlan = generateSimplePlan(intake)
      
      // Save as new version
      const saveResponse = await fetch(`/api/intake/${intake.id}/generated-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: generatedPlan,
        }),
      })

      if (saveResponse.ok) {
        const savedPlan = await saveResponse.json()
        setPlan(savedPlan.planJson)
        setCurrentPlanVersion(savedPlan.version)
        // Reload plans list to show new version
        loadGeneratedPlans()
      } else {
        const error = await saveResponse.json()
        alert(`Error saving plan: ${error.error || 'Failed to save'}`)
      }
    } catch (error) {
      console.error('Error regenerating plan:', error)
      alert('Failed to regenerate plan')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg">Loading...</p>
      </div>
    )
  }

  if (!intake) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg mb-4">Intake not found</p>
          <Link
            href="/intake"
            className="text-blue-600 hover:underline"
          >
            Back to Intakes
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-black p-8">
      <div className="w-full max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <Link
              href="/intake"
              className="text-blue-600 hover:underline mb-2 inline-block"
            >
              ← Back to Intakes
            </Link>
            <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
              {intake.name}
            </h1>
          </div>
        </div>

        {/* Intake Details */}
        <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
            Project Details
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Problem Statement
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
                {intake.problemStatement}
              </p>
            </div>
            <div>
              <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Goals
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
                {intake.goals}
              </p>
            </div>
            {intake.nonGoals && (
              <div>
                <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Non-Goals
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
                  {intake.nonGoals}
                </p>
              </div>
            )}
            {intake.stakeholders && (
              <div>
                <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Stakeholders
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {intake.stakeholders}
                </p>
              </div>
            )}
            {intake.systemsAffected && (
              <div>
                <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Systems Affected
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {intake.systemsAffected}
                </p>
              </div>
            )}
            {intake.timeline && (
              <div>
                <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Timeline
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {intake.timeline}
                </p>
              </div>
            )}
            {intake.risks && (
              <div>
                <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Risks
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
                  {intake.risks}
                </p>
              </div>
            )}
            {intake.designLinks && (
              <div>
                <h3 className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Design Links
                </h3>
                <a
                  href={intake.designLinks}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {intake.designLinks}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Generate Plan Section */}
        {!plan && (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Generate Plan
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Generate a project plan based on the intake information.
            </p>
            <button
              onClick={handleGeneratePlan}
              disabled={generating}
              className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? 'Generating...' : 'Generate Plan'}
            </button>
          </div>
        )}

        {/* Plan Display */}
        {plan && (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                  Generated Plan
                  {currentPlanVersion && (
                    <span className="ml-2 text-sm font-normal text-zinc-500 dark:text-zinc-400">
                      (Version {currentPlanVersion})
                    </span>
                  )}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Confidence: <span className={`font-medium ${
                    plan.confidence === 'High' ? 'text-green-600' :
                    plan.confidence === 'Medium' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>{plan.confidence}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowRegenerateConfirm(true)}
                  className="rounded-md border border-orange-300 bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700 transition-colors hover:bg-orange-100 dark:border-orange-700 dark:bg-orange-900/20 dark:text-orange-400 dark:hover:bg-orange-900/40"
                >
                  Regenerate Plan (New Version)
                </button>
              </div>
            </div>

            {/* Regenerate Confirmation Dialog */}
            {showRegenerateConfirm && (
              <div className="mb-6 rounded-md bg-orange-50 border border-orange-200 p-4 dark:bg-orange-900/20 dark:border-orange-800">
                <h3 className="font-semibold text-orange-800 dark:text-orange-400 mb-2">
                  Confirm Plan Regeneration
                </h3>
                <p className="text-sm text-orange-700 dark:text-orange-300 mb-4">
                  This will create a new version of the plan. The current version (v{currentPlanVersion}) will be preserved. 
                  Are you sure you want to generate a new version?
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleRegeneratePlan}
                    disabled={generating}
                    className="rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {generating ? 'Generating...' : 'Yes, Generate New Version'}
                  </button>
                  <button
                    onClick={() => setShowRegenerateConfirm(false)}
                    className="rounded-md border border-orange-300 bg-white px-4 py-2 text-sm font-medium text-orange-700 transition-colors hover:bg-orange-50 dark:border-orange-700 dark:bg-orange-800 dark:text-orange-400 dark:hover:bg-orange-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Assumptions and Open Questions */}
            {(plan.assumptions.length > 0 || plan.openQuestions.length > 0) && (
              <div className="mb-6 rounded-md bg-yellow-50 border border-yellow-200 p-4 dark:bg-yellow-900/20 dark:border-yellow-800">
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-400 mb-3">
                  ⚠️ Review Required
                </h3>
                {plan.assumptions.length > 0 && (
                  <div className="mb-3">
                    <h4 className="font-medium text-yellow-700 dark:text-yellow-300 mb-1">
                      Assumptions:
                    </h4>
                    <ul className="list-disc list-inside text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                      {plan.assumptions.map((assumption, idx) => (
                        <li key={idx}>{assumption}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {plan.openQuestions.length > 0 && (
                  <div className="mb-3">
                    <h4 className="font-medium text-yellow-700 dark:text-yellow-300 mb-1">
                      Open Questions:
                    </h4>
                    <ul className="list-disc list-inside text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                      {plan.openQuestions.map((question, idx) => (
                        <li key={idx}>{question}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Version Selector */}
            {allPlans.length > 1 && (
              <div className="mb-6">
                <label className="text-sm text-zinc-600 dark:text-zinc-400 mr-2">
                  View Version:
                </label>
                <select
                  value={currentPlanVersion || ''}
                  onChange={(e) => loadPlanVersion(parseInt(e.target.value))}
                  className="text-sm rounded border border-zinc-300 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                >
                  {allPlans.map((p) => (
                    <option key={p.version} value={p.version}>
                      v{p.version} ({new Date(p.createdAt).toLocaleDateString()}) - {p.confidence}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Plan Structure */}
            <div className="space-y-8">
              {plan.epics.map((epic, epicIndex) => (
                <div key={epicIndex} className="border-l-4 border-blue-500 pl-4">
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold text-black dark:text-zinc-50">
                      {epic.title}
                    </h3>
                    <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                      {epic.description}
                    </p>
                  </div>
                  
                  {/* Epic Details */}
                  <div className="ml-4 mb-4 space-y-2 text-sm">
                    {epic.scope.length > 0 && (
                      <div>
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">Scope: </span>
                        <span className="text-zinc-600 dark:text-zinc-400">{epic.scope.join(', ')}</span>
                      </div>
                    )}
                    {epic.milestones.length > 0 && (
                      <div>
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">Milestones: </span>
                        <span className="text-zinc-600 dark:text-zinc-400">{epic.milestones.join(', ')}</span>
                      </div>
                    )}
                    {epic.risks.length > 0 && (
                      <details className="mt-2">
                        <summary className="cursor-pointer font-medium text-zinc-700 dark:text-zinc-300">
                          Risks ({epic.risks.length})
                        </summary>
                        <ul className="list-disc list-inside mt-1 text-zinc-600 dark:text-zinc-400 space-y-1">
                          {epic.risks.map((risk, idx) => (
                            <li key={idx}>{risk}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>

                  {/* Stories */}
                  <div className="space-y-4 ml-4">
                    {epic.stories.map((story, storyIndex) => (
                      <div key={storyIndex} className="border-l-2 border-zinc-300 pl-4">
                        <div className="mb-2">
                          <h4 className="text-lg font-medium text-black dark:text-zinc-50">
                            {story.title}
                          </h4>
                          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                            {story.description}
                          </p>
                        </div>
                        
                        {/* Acceptance Criteria */}
                        {story.acceptanceCriteria.length > 0 && (
                          <details className="ml-2 mb-2">
                            <summary className="cursor-pointer font-medium text-zinc-600 dark:text-zinc-400 text-sm">
                              Acceptance Criteria ({story.acceptanceCriteria.length})
                            </summary>
                            <ul className="list-disc list-inside mt-1 text-zinc-500 dark:text-zinc-500 space-y-0.5 text-sm">
                              {story.acceptanceCriteria.map((ac, idx) => (
                                <li key={idx}>{ac}</li>
                              ))}
                            </ul>
                          </details>
                        )}

                        {/* Subtasks */}
                        <div className="space-y-2 ml-4">
                          {story.subtasks.map((subtask, subtaskIndex) => (
                            <div key={subtaskIndex} className="flex gap-2">
                              <span className="text-zinc-500 dark:text-zinc-500 mt-2">•</span>
                              <div className="flex-1">
                                <div className="text-sm font-medium text-black dark:text-zinc-50">
                                  {subtask.title}
                                </div>
                                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                                  {subtask.description}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
