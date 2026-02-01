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
  const [planV1, setPlanV1] = useState<SimplePlan | null>(null)
  const [planV2, setPlanV2] = useState<SimplePlan | null>(null)
  const [planV3, setPlanV3] = useState<SimplePlan | null>(null)
  const [currentPlanVersion, setCurrentPlanVersion] = useState<number | null>(null)
  const [allPlans, setAllPlans] = useState<GeneratedPlanRecord[]>([])
  const [generating, setGenerating] = useState(false)
  const [refining, setRefining] = useState(false)
  const [generatingV3, setGeneratingV3] = useState(false)
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false)
  const [showPushConfirm, setShowPushConfirm] = useState(false)
  const [jiraDraftPayload, setJiraDraftPayload] = useState<any>(null)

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
        
        // Load v1, v2, and v3 separately
        const v1Plan = data.find((p: GeneratedPlanRecord) => p.version === 1)
        const v2Plan = data.find((p: GeneratedPlanRecord) => p.version === 2)
        const v3Plan = data.find((p: GeneratedPlanRecord) => p.version === 3)
        
        if (v1Plan) {
          setPlanV1(v1Plan.planJson)
        }
        if (v2Plan) {
          setPlanV2(v2Plan.planJson)
        }
        if (v3Plan) {
          setPlanV3(v3Plan.planJson)
          setPlan(v3Plan.planJson)
          setCurrentPlanVersion(3)
        } else if (v2Plan) {
          setPlan(v2Plan.planJson)
          setCurrentPlanVersion(2)
        } else if (v1Plan) {
          setPlan(v1Plan.planJson)
          setCurrentPlanVersion(1)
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

  const handleRefinePlan = async () => {
    if (!intake) return

    setRefining(true)
    try {
      // Import the refined plan generator
      const { generateRefinedPlan } = await import('@/lib/simplePlanGenerator')
      const refinedPlan = generateRefinedPlan(intake)
      
      // Save as version 2
      const saveResponse = await fetch(`/api/intake/${intake.id}/generated-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: refinedPlan,
        }),
      })

      if (saveResponse.ok) {
        const savedPlan = await saveResponse.json()
        setPlanV2(savedPlan.planJson)
        setPlan(savedPlan.planJson)
        setCurrentPlanVersion(2)
        // Reload plans list
        loadGeneratedPlans()
      } else {
        const error = await saveResponse.json()
        alert(`Error saving refined plan: ${error.error || 'Failed to save'}`)
      }
    } catch (error) {
      console.error('Error refining plan:', error)
      alert('Failed to refine plan')
    } finally {
      setRefining(false)
    }
  }

  const handleGenerateDeliveryReadyPlan = async () => {
    if (!intake) return

    setGeneratingV3(true)
    try {
      // Import the delivery-ready plan generator
      const { generateDeliveryReadyPlan } = await import('@/lib/simplePlanGenerator')
      const deliveryReadyPlan = generateDeliveryReadyPlan(intake)
      
      // Save as version 3
      const saveResponse = await fetch(`/api/intake/${intake.id}/generated-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: deliveryReadyPlan,
        }),
      })

      if (saveResponse.ok) {
        const savedPlan = await saveResponse.json()
        setPlanV3(savedPlan.planJson)
        setPlan(savedPlan.planJson)
        setCurrentPlanVersion(3)
        // Reload plans list
        loadGeneratedPlans()
      } else {
        const error = await saveResponse.json()
        alert(`Error saving delivery-ready plan: ${error.error || 'Failed to save'}`)
      }
    } catch (error) {
      console.error('Error generating delivery-ready plan:', error)
      alert('Failed to generate delivery-ready plan')
    } finally {
      setGeneratingV3(false)
    }
  }

  const handlePrepareJiraDraft = async () => {
    if (!intake || !plan || !currentPlanVersion) return

    try {
      // Get key user info (optional)
      let keyUserDisplayName: string | undefined
      try {
        const response = await fetch('/api/jira/test', { method: 'POST' })
        if (response.ok) {
          const data = await response.json()
          keyUserDisplayName = data.user?.displayName
        }
      } catch {
        // Continue without key user
      }

      // Import the draft preparer
      const { prepareJiraDraftPayloads } = await import('@/lib/jiraDraftPreparer')
      const draftPayload = prepareJiraDraftPayloads(
        plan,
        intake.id,
        currentPlanVersion,
        keyUserDisplayName
      )

      setJiraDraftPayload(draftPayload)
      setShowPushConfirm(true)
    } catch (error) {
      console.error('Error preparing Jira draft:', error)
      alert('Failed to prepare Jira draft payloads')
    }
  }

  const renderPlanContent = (planToRender: SimplePlan) => {
    return (
      <>
        {/* Assumptions and Open Questions */}
        {(planToRender.assumptions.length > 0 || planToRender.openQuestions.length > 0) && (
          <div className="mb-6 rounded-md bg-yellow-50 border border-yellow-200 p-4 dark:bg-yellow-900/20 dark:border-yellow-800">
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-400 mb-3 text-sm">
              ⚠️ Review Required
            </h3>
            {planToRender.assumptions.length > 0 && (
              <div className="mb-3">
                <h4 className="font-medium text-yellow-700 dark:text-yellow-300 mb-1 text-xs">
                  Assumptions:
                </h4>
                <ul className="list-disc list-inside text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
                  {planToRender.assumptions.map((assumption, idx) => (
                    <li key={idx}>{assumption}</li>
                  ))}
                </ul>
              </div>
            )}
            {planToRender.openQuestions.length > 0 && (
              <div className="mb-3">
                <h4 className="font-medium text-yellow-700 dark:text-yellow-300 mb-1 text-xs">
                  Open Questions:
                </h4>
                <ul className="list-disc list-inside text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
                  {planToRender.openQuestions.map((question, idx) => (
                    <li key={idx}>{question}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Plan Structure */}
        <div className="space-y-6 max-h-96 overflow-y-auto">
          {planToRender.epics.map((epic, epicIndex) => (
            <div key={epicIndex} className="border-l-4 border-blue-500 pl-4">
              <div className="mb-3">
                <h3 className="text-lg font-semibold text-black dark:text-zinc-50">
                  {epic.title}
                </h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {epic.description}
                </p>
              </div>
              
              {/* Epic Details */}
              <div className="ml-4 mb-3 space-y-1 text-xs">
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
                  <details className="mt-1">
                    <summary className="cursor-pointer font-medium text-zinc-700 dark:text-zinc-300 text-xs">
                      Risks ({epic.risks.length})
                    </summary>
                    <ul className="list-disc list-inside mt-1 text-zinc-600 dark:text-zinc-400 space-y-0.5 text-xs">
                      {epic.risks.map((risk, idx) => (
                        <li key={idx}>{risk}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>

              {/* Stories */}
              <div className="space-y-3 ml-4">
                {epic.stories.map((story, storyIndex) => (
                  <div key={storyIndex} className="border-l-2 border-zinc-300 pl-3">
                    <div className="mb-1">
                      <h4 className="text-base font-medium text-black dark:text-zinc-50">
                        {story.title}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                        {story.description}
                      </p>
                    </div>
                    
                    {/* Acceptance Criteria */}
                    {story.acceptanceCriteria.length > 0 && (
                      <details className="ml-2 mb-1">
                        <summary className="cursor-pointer font-medium text-zinc-600 dark:text-zinc-400 text-xs">
                          Acceptance Criteria ({story.acceptanceCriteria.length})
                        </summary>
                        <ul className="list-disc list-inside mt-1 text-zinc-500 dark:text-zinc-500 space-y-0.5 text-xs">
                          {story.acceptanceCriteria.map((ac, idx) => (
                            <li key={idx}>{ac}</li>
                          ))}
                        </ul>
                      </details>
                    )}

                    {/* Subtasks */}
                    <div className="space-y-1 ml-4">
                      {story.subtasks.map((subtask, subtaskIndex) => (
                        <div key={subtaskIndex} className="flex gap-2">
                          <span className="text-zinc-500 dark:text-zinc-500 mt-1 text-xs">•</span>
                          <div className="flex-1">
                            <div className="text-xs font-medium text-black dark:text-zinc-50">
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
      </>
    )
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

        {/* Refine Plan Section */}
        {plan && planV1 && !planV2 && (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Refine Plan
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Create a refined, outcome-based plan (Version 2) with explicit epics for platform foundations, delivery reliability, observability, migration, security, and deployment.
            </p>
            <button
              onClick={handleRefinePlan}
              disabled={refining}
              className="rounded-md bg-purple-600 px-4 py-2 font-medium text-white transition-colors hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {refining ? 'Refining...' : 'Refine Plan (Create v2)'}
            </button>
          </div>
        )}

        {/* Generate Delivery-Ready Plan Section */}
        {plan && planV2 && !planV3 && (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-4">
              Generate Delivery-Ready Plan
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Create a delivery-ready plan (Version 3) with HIGH confidence. This plan explicitly addresses migration & cutover strategy, delivery reliability & guarantees, observability & operations, security & compliance, and deployment & rollout with detailed acceptance criteria and runbooks.
            </p>
            <button
              onClick={handleGenerateDeliveryReadyPlan}
              disabled={generatingV3}
              className="rounded-md bg-green-600 px-4 py-2 font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generatingV3 ? 'Generating...' : 'Generate Plan v3 (Delivery-Ready)'}
            </button>
          </div>
        )}

        {/* Plans Display - Show all versions */}
        {planV1 && planV2 && planV3 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Plan v1 */}
              <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-4">
                  <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                    Plan v1 (Initial)
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Confidence: <span className={`font-medium ${
                      planV1.confidence === 'High' ? 'text-green-600' :
                      planV1.confidence === 'Medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>{planV1.confidence}</span>
                  </p>
                </div>
                {renderPlanContent(planV1)}
              </div>

              {/* Plan v2 */}
              <div className="rounded-lg border-2 border-purple-500 bg-white p-6 dark:border-purple-500 dark:bg-zinc-900">
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                      Plan v2 (Refined)
                    </h2>
                    <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded text-xs font-medium">
                      REFINED
                    </span>
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Confidence: <span className={`font-medium ${
                      planV2.confidence === 'High' ? 'text-green-600' :
                      planV2.confidence === 'Medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>{planV2.confidence}</span>
                  </p>
                </div>
                {renderPlanContent(planV2)}
              </div>

              {/* Plan v3 */}
              <div className="rounded-lg border-2 border-green-500 bg-white p-6 dark:border-green-500 dark:bg-zinc-900">
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                      Plan v3 (Delivery-Ready)
                    </h2>
                    <span className="px-2 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded text-xs font-medium">
                      DELIVERY-READY
                    </span>
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Confidence: <span className={`font-medium ${
                      planV3.confidence === 'High' ? 'text-green-600' :
                      planV3.confidence === 'Medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>{planV3.confidence}</span>
                  </p>
                </div>
                {renderPlanContent(planV3)}
              </div>
            </div>
          </div>
        ) : planV1 && planV2 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Plan v1 */}
              <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-4">
                  <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                    Plan v1 (Initial)
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Confidence: <span className={`font-medium ${
                      planV1.confidence === 'High' ? 'text-green-600' :
                      planV1.confidence === 'Medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>{planV1.confidence}</span>
                  </p>
                </div>
                {renderPlanContent(planV1)}
              </div>

              {/* Plan v2 */}
              <div className="rounded-lg border-2 border-purple-500 bg-white p-6 dark:border-purple-500 dark:bg-zinc-900">
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
                      Plan v2 (Refined)
                    </h2>
                    <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded text-xs font-medium">
                      REFINED
                    </span>
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Confidence: <span className={`font-medium ${
                      planV2.confidence === 'High' ? 'text-green-600' :
                      planV2.confidence === 'Medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>{planV2.confidence}</span>
                  </p>
                </div>
                {renderPlanContent(planV2)}
              </div>
            </div>
          </div>
        ) : plan && (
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

        {/* Jira Draft Push Section - Only show if v2 exists */}
        {planV2 && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-6 dark:border-blue-800 dark:bg-blue-900/20">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-blue-800 dark:text-blue-400">
                Push to Jira (Draft Mode)
              </h2>
              {jiraDraftPayload && (
                <div className="text-sm text-blue-700 dark:text-blue-300">
                  ✓ Prepared: {jiraDraftPayload.epics.length} Epics, {jiraDraftPayload.stories.length} Stories, {jiraDraftPayload.subtasks.length} Subtasks
                </div>
              )}
            </div>

            {!showPushConfirm ? (
              <div>
                <p className="text-sm text-blue-700 dark:text-blue-300 mb-4">
                  Prepare Jira draft payloads for the refined plan (v2). This will create in-memory payloads but will NOT create any Jira issues until explicitly confirmed.
                </p>
                <button
                  onClick={handlePrepareJiraDraft}
                  className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Prepare Jira Draft Payloads
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-white dark:bg-zinc-900 rounded-md p-4 border border-blue-300 dark:border-blue-700">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-400 mb-3">
                    Jira Draft Payload Summary
                  </h3>
                  {jiraDraftPayload && (
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium">Epics:</span> {jiraDraftPayload.epics.length}
                      </div>
                      <div>
                        <span className="font-medium">Stories:</span> {jiraDraftPayload.stories.length}
                      </div>
                      <div>
                        <span className="font-medium">Subtasks:</span> {jiraDraftPayload.subtasks.length}
                      </div>
                      <div>
                        <span className="font-medium">Governance Tasks:</span> {jiraDraftPayload.governanceTasks.length}
                      </div>
                      <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                          <strong>Status:</strong> Draft payloads prepared. No Jira issues have been created.
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                          All issues will be prefixed with "[AI]" and labeled as ai-generated, tpo-agent, needs-review.
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                          Governance tasks will be assigned to key user. Execution issues will remain unassigned.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-400 font-medium mb-2">
                    ⚠️ Safety Notice
                  </p>
                  <p className="text-xs text-yellow-700 dark:text-yellow-300">
                    This system is configured for DRAFT MODE ONLY. The "Push to Jira" button is disabled to prevent accidental issue creation. 
                    Jira payloads are prepared but NOT executed. No Jira issues have been created or modified.
                  </p>
                </div>
                <button
                  onClick={() => setShowPushConfirm(false)}
                  className="rounded-md border border-blue-300 bg-white px-4 py-2 font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:border-blue-700 dark:bg-blue-800 dark:text-blue-300 dark:hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        )}

        {/* Final Jira Push Section - Show if plan exists */}
        {plan && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-6 dark:border-green-800 dark:bg-green-900/20">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-green-800 dark:text-green-400">
                Push to Jira (Final)
              </h2>
            </div>
            <p className="text-sm text-green-700 dark:text-green-300 mb-4">
              Review and confirm all details before creating Jira issues. This will open the final confirmation screen.
            </p>
            <Link
              href={`/intake/${params.id}/push-to-jira`}
              className="inline-block rounded-md bg-green-600 px-4 py-2 font-medium text-white transition-colors hover:bg-green-700"
            >
              Open Final Confirmation
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
