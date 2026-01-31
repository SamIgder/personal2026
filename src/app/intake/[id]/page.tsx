'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plan, Epic, Story, Subtask } from '@/lib/planGenerator'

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

export default function IntakeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [intake, setIntake] = useState<ProjectIntake | null>(null)
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [currentPlanVersion, setCurrentPlanVersion] = useState<number | null>(null)
  const [allPlans, setAllPlans] = useState<Array<{ version: number; createdAt: string; confidence: string }>>([])
  const [generating, setGenerating] = useState(false)
  const [showQuestionnaire, setShowQuestionnaire] = useState(false)
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false)
  const [questionnaire, setQuestionnaire] = useState({
    complexity: 'M' as 'S' | 'M' | 'L',
    dataMigration: 'N' as 'Y' | 'N',
    securityImpact: 'N' as 'Y' | 'N',
    rolloutStrategy: 'Full deployment',
  })
  const [pushingToJira, setPushingToJira] = useState(false)
  const [showPushConfirm, setShowPushConfirm] = useState(false)
  const [jiraPushResult, setJiraPushResult] = useState<{
    ok: boolean
    epicKeys: string[]
    storyKeys: string[]
    subtaskKeys: string[]
    governanceKeys: string[]
    issues: Array<{ key: string; url: string; type: string; summary: string }>
    errors: string[]
  } | null>(null)
  const [enableFixVersion, setEnableFixVersion] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadIntake()
      loadPlans()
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

  const loadPlans = async () => {
    try {
      const response = await fetch(`/api/intake/${params.id}/plan`)
      if (response.ok) {
        const data = await response.json()
        setAllPlans(data.map((p: any) => ({
          version: p.version,
          createdAt: p.createdAt,
          confidence: p.confidence,
        })))
        
        // Load the latest plan if available
        if (data.length > 0) {
          const latestPlan = data[0]
          setPlan(latestPlan.planData)
          setCurrentPlanVersion(latestPlan.version)
        }
      }
    } catch (error) {
      console.error('Error loading plans:', error)
    }
  }

  const loadPlanVersion = async (version: number) => {
    try {
      const response = await fetch(`/api/intake/${params.id}/plan/${version}`)
      if (response.ok) {
        const data = await response.json()
        setPlan(data.planData)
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
      // Import the plan generator dynamically
      const { generatePlan } = await import('@/lib/planGenerator')
      const generatedPlan = generatePlan(intake, questionnaire, intake.id)
      
      // Save plan to database
      const saveResponse = await fetch(`/api/intake/${intake.id}/plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: generatedPlan,
          questionnaire,
        }),
      })

      if (saveResponse.ok) {
        const savedPlan = await saveResponse.json()
        setPlan(generatedPlan)
        setCurrentPlanVersion(savedPlan.version)
        setShowQuestionnaire(false)
        // Reload plans list to show new version
        loadPlans()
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
      // Import the plan generator dynamically
      const { generatePlan } = await import('@/lib/planGenerator')
      const generatedPlan = generatePlan(intake, questionnaire, intake.id)
      
      // Save as new version
      const saveResponse = await fetch(`/api/intake/${intake.id}/plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: generatedPlan,
          questionnaire,
        }),
      })

      if (saveResponse.ok) {
        const savedPlan = await saveResponse.json()
        setPlan(generatedPlan)
        setCurrentPlanVersion(savedPlan.version)
        setShowQuestionnaire(false)
        // Reload plans list to show new version
        loadPlans()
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

  const updatePlanItem = (
    epicIndex: number,
    storyIndex: number | null,
    subtaskIndex: number | null,
    field: 'title' | 'description',
    value: string
  ) => {
    if (!plan) return

    const newPlan = { ...plan }
    const newEpics = [...newPlan.epics]

    if (storyIndex === null) {
      // Updating epic
      newEpics[epicIndex] = {
        ...newEpics[epicIndex],
        [field]: value,
      }
    } else if (subtaskIndex === null) {
      // Updating story
      newEpics[epicIndex] = {
        ...newEpics[epicIndex],
        stories: newEpics[epicIndex].stories.map((story, idx) =>
          idx === storyIndex ? { ...story, [field]: value } : story
        ),
      }
    } else {
      // Updating subtask
      newEpics[epicIndex] = {
        ...newEpics[epicIndex],
        stories: newEpics[epicIndex].stories.map((story, sIdx) =>
          sIdx === storyIndex
            ? {
                ...story,
                subtasks: story.subtasks.map((subtask, stIdx) =>
                  stIdx === subtaskIndex
                    ? { ...subtask, [field]: value }
                    : subtask
                ),
              }
            : story
        ),
      }
    }

    newPlan.epics = newEpics
    setPlan(newPlan)
  }

  const exportToMarkdown = () => {
    if (!plan || !intake) return

    let markdown = `# Project Plan: ${intake.name}\n\n`
    markdown += `**Generated:** ${new Date().toLocaleString()}\n\n`
    markdown += `## Project Overview\n\n`
    markdown += `**Problem Statement:** ${intake.problemStatement}\n\n`
    markdown += `**Goals:** ${intake.goals}\n\n`
    if (intake.nonGoals) {
      markdown += `**Non-Goals:** ${intake.nonGoals}\n\n`
    }
    markdown += `---\n\n`

    plan.epics.forEach((epic, epicIndex) => {
      markdown += `## Epic ${epicIndex + 1}: ${epic.title}\n\n`
      markdown += `${epic.description}\n\n`

      epic.stories.forEach((story, storyIndex) => {
        markdown += `### Story ${epicIndex + 1}.${storyIndex + 1}: ${story.title}\n\n`
        markdown += `${story.description}\n\n`

        if (story.subtasks.length > 0) {
          markdown += `**Subtasks:**\n\n`
          story.subtasks.forEach((subtask, subtaskIndex) => {
            markdown += `${epicIndex + 1}.${storyIndex + 1}.${subtaskIndex + 1}. **${subtask.title}**\n`
            markdown += `   - ${subtask.description}\n\n`
          })
        }
      })

      markdown += `---\n\n`
    })

    // Create and download file
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${intake.name.replace(/[^a-z0-9]/gi, '_')}_plan.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const loadPushResults = async () => {
    if (!intake || !currentPlanVersion) return

    try {
      const response = await fetch(`/api/intake/${intake.id}/push-results/${currentPlanVersion}`)
      if (response.ok) {
        const data = await response.json()
        if (data) {
          setJiraPushResult({
            ok: data.status === 'SUCCESS',
            epicKeys: JSON.parse(data.issues).filter((i: any) => i.type === 'Epic').map((i: any) => i.key),
            storyKeys: JSON.parse(data.issues).filter((i: any) => i.type === 'Story').map((i: any) => i.key),
            subtaskKeys: JSON.parse(data.issues).filter((i: any) => i.type === 'Subtask').map((i: any) => i.key),
            governanceKeys: JSON.parse(data.issues).filter((i: any) => i.type === 'Task').map((i: any) => i.key),
            issues: JSON.parse(data.issues),
            errors: data.errors ? JSON.parse(data.errors) : [],
          })
        }
      }
    } catch (error) {
      console.error('Error loading push results:', error)
    }
  }

  useEffect(() => {
    if (intake && currentPlanVersion) {
      loadPushResults()
    }
  }, [intake, currentPlanVersion])

  const handlePushToJira = async () => {
    if (!plan || !intake || !currentPlanVersion) return

    setPushingToJira(true)
    setShowPushConfirm(false)
    setJiraPushResult(null)
    try {
      const response = await fetch('/api/jira/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intakeId: intake.id,
          planVersion: currentPlanVersion,
          enableFixVersion,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setJiraPushResult(data)
        // Reload push results
        loadPushResults()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error || 'Failed to push to Jira'}\n${error.details || ''}`)
      }
    } catch (error) {
      console.error('Error pushing to Jira:', error)
      alert('Failed to push to Jira')
    } finally {
      setPushingToJira(false)
    }
  }

  const generateReleaseNotes = () => {
    if (!plan || !intake) return

    const { generateReleaseNotes } = require('@/lib/releaseNotes')
    const markdown = generateReleaseNotes(plan, intake.name)
    
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${intake.name.replace(/[^a-z0-9]/gi, '_')}_release_notes.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const generateReleaseChecklist = () => {
    if (!plan) return

    const { generateReleaseChecklist } = require('@/lib/releaseNotes')
    const markdown = generateReleaseChecklist(plan, plan.requiredReviews)
    
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `release_checklist.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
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
          {plan && (
            <button
              onClick={exportToMarkdown}
              className="rounded-md border border-zinc-300 bg-white px-4 py-2 font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
            >
              Export as Markdown
            </button>
          )}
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
            {!showQuestionnaire ? (
              <button
                onClick={() => setShowQuestionnaire(true)}
                className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
              >
                Generate Plan
              </button>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Complexity
                  </label>
                  <select
                    value={questionnaire.complexity}
                    onChange={(e) =>
                      setQuestionnaire({
                        ...questionnaire,
                        complexity: e.target.value as 'S' | 'M' | 'L',
                      })
                    }
                    className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-black focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  >
                    <option value="S">Small</option>
                    <option value="M">Medium</option>
                    <option value="L">Large</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Data Migration Required?
                  </label>
                  <select
                    value={questionnaire.dataMigration}
                    onChange={(e) =>
                      setQuestionnaire({
                        ...questionnaire,
                        dataMigration: e.target.value as 'Y' | 'N',
                      })
                    }
                    className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-black focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  >
                    <option value="N">No</option>
                    <option value="Y">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Security Impact?
                  </label>
                  <select
                    value={questionnaire.securityImpact}
                    onChange={(e) =>
                      setQuestionnaire({
                        ...questionnaire,
                        securityImpact: e.target.value as 'Y' | 'N',
                      })
                    }
                    className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-black focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  >
                    <option value="N">No</option>
                    <option value="Y">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Rollout Strategy
                  </label>
                  <input
                    type="text"
                    value={questionnaire.rolloutStrategy}
                    onChange={(e) =>
                      setQuestionnaire({
                        ...questionnaire,
                        rolloutStrategy: e.target.value,
                      })
                    }
                    placeholder="e.g., Full deployment, Phased rollout"
                    className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-black focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={handleGeneratePlan}
                    disabled={generating}
                    className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {generating ? 'Generating...' : 'Generate Plan'}
                  </button>
                  <button
                    onClick={() => setShowQuestionnaire(false)}
                    className="rounded-md border border-zinc-300 bg-white px-4 py-2 font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Plan Preview */}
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
                  AI-ID: {plan.aiId} | Confidence: {plan.confidence}
                </p>
                {allPlans.length > 1 && (
                  <div className="mt-2">
                    <label className="text-xs text-zinc-600 dark:text-zinc-400 mr-2">
                      View Version:
                    </label>
                    <select
                      value={currentPlanVersion || ''}
                      onChange={(e) => loadPlanVersion(parseInt(e.target.value))}
                      className="text-xs rounded border border-zinc-300 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                    >
                      {allPlans.map((p) => (
                        <option key={p.version} value={p.version}>
                          v{p.version} ({new Date(p.createdAt).toLocaleDateString()}) - {p.confidence}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={exportToMarkdown}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  Export Plan
                </button>
                <button
                  onClick={generateReleaseNotes}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  Release Notes
                </button>
                <button
                  onClick={generateReleaseChecklist}
                  className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                >
                  Release Checklist
                </button>
                <button
                  onClick={() => setShowRegenerateConfirm(true)}
                  className="rounded-md border border-orange-300 bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700 transition-colors hover:bg-orange-100 dark:border-orange-700 dark:bg-orange-900/20 dark:text-orange-400 dark:hover:bg-orange-900/40"
                >
                  Regenerate (New Version)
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
                  ⚠️ REVIEW REQUIRED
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
                <div>
                  <h4 className="font-medium text-yellow-700 dark:text-yellow-300 mb-1">
                    Required Reviews:
                  </h4>
                  <div className="flex gap-2 flex-wrap">
                    {plan.requiredReviews.map((review, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 rounded text-xs font-medium"
                      >
                        {review}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Jira Push Section */}
            <div className="mb-6 rounded-md bg-blue-50 border border-blue-200 p-4 dark:bg-blue-900/20 dark:border-blue-800">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-blue-800 dark:text-blue-400">
                  Push to Jira (Draft Mode)
                </h3>
                {jiraPushResult && (
                  <div className={`text-sm ${jiraPushResult.ok ? 'text-green-700 dark:text-green-300' : 'text-orange-700 dark:text-orange-300'}`}>
                    {jiraPushResult.ok ? '✓' : '⚠'} {jiraPushResult.epicKeys.length} Epics, {jiraPushResult.storyKeys.length} Stories, {jiraPushResult.subtaskKeys.length} Subtasks
                    {jiraPushResult.governanceKeys.length > 0 && `, ${jiraPushResult.governanceKeys.length} Governance Tasks`}
                  </div>
                )}
              </div>

              {!showPushConfirm ? (
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                    <input
                      type="checkbox"
                      checked={enableFixVersion}
                      onChange={(e) => setEnableFixVersion(e.target.checked)}
                      className="rounded"
                    />
                    Enable Fix Version (from timeline)
                  </label>
                  <button
                    onClick={() => setShowPushConfirm(true)}
                    disabled={pushingToJira || !currentPlanVersion}
                    className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Push to Jira (Draft)
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    This will create Jira issues in <strong>Draft mode</strong>. All issues will be:
                  </p>
                  <ul className="text-sm text-blue-700 dark:text-blue-300 list-disc list-inside space-y-1 ml-2">
                    <li>Prefixed with "[AI]" and labeled as AI-generated</li>
                    <li>Created but NOT auto-released or transitioned</li>
                    <li>Governance tasks assigned to key user</li>
                    <li>Execution issues left unassigned</li>
                  </ul>
                  <div className="flex gap-2">
                    <button
                      onClick={handlePushToJira}
                      disabled={pushingToJira}
                      className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {pushingToJira ? 'Pushing...' : 'Confirm Push'}
                    </button>
                    <button
                      onClick={() => setShowPushConfirm(false)}
                      disabled={pushingToJira}
                      className="rounded-md border border-blue-300 bg-white px-4 py-2 font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:border-blue-700 dark:bg-blue-800 dark:text-blue-300 dark:hover:bg-blue-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {jiraPushResult && (
                <div className="mt-4 space-y-2">
                  <div className="text-sm font-medium text-blue-800 dark:text-blue-400">
                    Created Issues:
                  </div>
                  {jiraPushResult.issues.length > 0 && (
                    <div className="text-xs text-blue-600 dark:text-blue-400 space-y-1 max-h-40 overflow-y-auto">
                      {jiraPushResult.issues.map((issue, idx) => (
                        <div key={idx}>
                          <a
                            href={issue.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                          >
                            {issue.key}
                          </a>
                          {' '}
                          <span className="text-blue-500">({issue.type})</span>
                          {' '}
                          {issue.summary}
                        </div>
                      ))}
                    </div>
                  )}
                  {jiraPushResult.errors.length > 0 && (
                    <div className="mt-2 text-xs text-red-600 dark:text-red-400">
                      <div className="font-medium">Errors:</div>
                      <ul className="list-disc list-inside space-y-1">
                        {jiraPushResult.errors.map((error, idx) => (
                          <li key={idx}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-8">
              {plan.epics.map((epic, epicIndex) => (
                <div key={epicIndex} className="border-l-4 border-blue-500 pl-4">
                  <div className="mb-4">
                    <input
                      type="text"
                      value={epic.title}
                      onChange={(e) =>
                        updatePlanItem(epicIndex, null, null, 'title', e.target.value)
                      }
                      className="text-xl font-semibold text-black dark:text-zinc-50 bg-transparent border-b border-transparent hover:border-zinc-300 focus:border-blue-500 focus:outline-none w-full"
                    />
                    <textarea
                      value={epic.description}
                      onChange={(e) =>
                        updatePlanItem(
                          epicIndex,
                          null,
                          null,
                          'description',
                          e.target.value
                        )
                      }
                      rows={2}
                      className="mt-2 text-zinc-600 dark:text-zinc-400 bg-transparent border border-transparent hover:border-zinc-300 focus:border-blue-500 focus:outline-none rounded w-full p-2"
                    />
                  </div>
                  
                  {/* Epic TPO Fields */}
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
                    {epic.definitionOfDone.length > 0 && (
                      <details className="mt-2">
                        <summary className="cursor-pointer font-medium text-zinc-700 dark:text-zinc-300">
                          Definition of Done ({epic.definitionOfDone.length})
                        </summary>
                        <ul className="list-disc list-inside mt-1 text-zinc-600 dark:text-zinc-400 space-y-1">
                          {epic.definitionOfDone.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                  <div className="space-y-4 ml-4">
                    {epic.stories.map((story, storyIndex) => (
                      <div key={storyIndex} className="border-l-2 border-zinc-300 pl-4">
                        <div className="mb-2">
                          <input
                            type="text"
                            value={story.title}
                            onChange={(e) =>
                              updatePlanItem(
                                epicIndex,
                                storyIndex,
                                null,
                                'title',
                                e.target.value
                              )
                            }
                            className="text-lg font-medium text-black dark:text-zinc-50 bg-transparent border-b border-transparent hover:border-zinc-300 focus:border-blue-500 focus:outline-none w-full"
                          />
                          <textarea
                            value={story.description}
                            onChange={(e) =>
                              updatePlanItem(
                                epicIndex,
                                storyIndex,
                                null,
                                'description',
                                e.target.value
                              )
                            }
                            rows={2}
                            className="mt-1 text-zinc-600 dark:text-zinc-400 bg-transparent border border-transparent hover:border-zinc-300 focus:border-blue-500 focus:outline-none rounded w-full p-2"
                          />
                        </div>
                        
                        {/* Story TPO Fields */}
                        <div className="ml-2 mb-2 space-y-1 text-xs">
                          {story.acceptanceCriteria.length > 0 && (
                            <details>
                              <summary className="cursor-pointer font-medium text-zinc-600 dark:text-zinc-400">
                                Acceptance Criteria ({story.acceptanceCriteria.length})
                              </summary>
                              <ul className="list-disc list-inside mt-1 text-zinc-500 dark:text-zinc-500 space-y-0.5">
                                {story.acceptanceCriteria.map((ac, idx) => (
                                  <li key={idx}>{ac}</li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </div>
                        <div className="space-y-2 ml-4">
                          {story.subtasks.map((subtask, subtaskIndex) => (
                            <div key={subtaskIndex} className="flex gap-2">
                              <span className="text-zinc-500 dark:text-zinc-500 mt-2">
                                •
                              </span>
                              <div className="flex-1">
                                <input
                                  type="text"
                                  value={subtask.title}
                                  onChange={(e) =>
                                    updatePlanItem(
                                      epicIndex,
                                      storyIndex,
                                      subtaskIndex,
                                      'title',
                                      e.target.value
                                    )
                                  }
                                  className="text-sm font-medium text-black dark:text-zinc-50 bg-transparent border-b border-transparent hover:border-zinc-300 focus:border-blue-500 focus:outline-none w-full"
                                />
                                <textarea
                                  value={subtask.description}
                                  onChange={(e) =>
                                    updatePlanItem(
                                      epicIndex,
                                      storyIndex,
                                      subtaskIndex,
                                      'description',
                                      e.target.value
                                    )
                                  }
                                  rows={1}
                                  className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 bg-transparent border border-transparent hover:border-zinc-300 focus:border-blue-500 focus:outline-none rounded w-full p-1"
                                />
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
