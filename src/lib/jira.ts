import { db } from '@/lib/db'
import { Plan, Epic, Story, Subtask } from './planGenerator'

interface JiraIssue {
  fields: {
    project: { key: string }
    summary: string
    description: string
    issuetype: { name: string }
    labels?: string[]
    assignee?: { accountId: string } | null
    parent?: { key: string }
    customfield_10011?: string // Epic Link field (common custom field ID, may vary)
    fixVersions?: Array<{ name: string }>
  }
}

interface JiraResponse {
  id: string
  key: string
  self: string
}

export interface JiraIssueInfo {
  key: string
  url: string
  type: string
  summary: string
}

export interface PushResult {
  epicKeys: string[]
  storyKeys: string[]
  subtaskKeys: string[]
  governanceKeys: string[]
  issues: JiraIssueInfo[]
  errors: string[]
}

export async function getJiraSettings() {
  const settings = await db.settings.findFirst()
  if (!settings || !settings.jiraBaseUrl) {
    throw new Error('Jira settings not configured')
  }
  return settings
}

export async function getJiraCredentials() {
  const email = process.env.JIRA_EMAIL
  const apiToken = process.env.JIRA_API_TOKEN

  if (!email || !apiToken) {
    throw new Error('JIRA_EMAIL and JIRA_API_TOKEN environment variables are required')
  }

  return { email, apiToken }
}

export async function getJiraUser() {
  const settings = await getJiraSettings()
  const { email, apiToken } = await getJiraCredentials()
  const auth = Buffer.from(`${email}:${apiToken}`).toString('base64')
  const jiraUrl = settings.jiraBaseUrl.replace(/\/$/, '')

  const response = await fetch(`${jiraUrl}/rest/api/3/myself`, {
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to get Jira user: ${response.statusText}`)
  }

  return await response.json()
}

async function createJiraIssue(
  summary: string,
  description: string,
  issueType: 'Epic' | 'Story' | 'Task' | 'Subtask',
  projectKey: string,
  labels: string[],
  assigneeAccountId?: string | null,
  parentKey?: string,
  epicKey?: string,
  fixVersion?: string
): Promise<JiraResponse> {
  const settings = await getJiraSettings()
  const { email, apiToken } = await getJiraCredentials()
  const auth = Buffer.from(`${email}:${apiToken}`).toString('base64')
  const jiraUrl = settings.jiraBaseUrl.replace(/\/$/, '')

  const issue: JiraIssue = {
    fields: {
      project: { key: projectKey },
      summary: `[AI] ${summary}`,
      description,
      issuetype: { name: issueType },
      labels: ['ai-generated', 'tpo-agent', 'needs-tpo-review', ...labels],
      assignee: assigneeAccountId ? { accountId: assigneeAccountId } : null,
      ...(fixVersion && { fixVersions: [{ name: fixVersion }] }),
    },
  }

  // Try parent field first (for Subtasks)
  if (parentKey && issueType === 'Subtask') {
    issue.fields.parent = { key: parentKey }
  }

  // For Stories, try parent field, fallback to Epic Link
  if (epicKey && issueType === 'Story') {
    // Try parent first
    try {
      issue.fields.parent = { key: epicKey }
    } catch {
      // If parent fails, we'll try Epic Link in the catch block
    }
  }

  let response = await fetch(`${jiraUrl}/rest/api/3/issue`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(issue),
  })

  // If parent field failed for Story, try Epic Link field
  if (!response.ok && epicKey && issueType === 'Story') {
    const errorText = await response.text()
    if (errorText.includes('parent') || errorText.includes('Parent')) {
      // Remove parent, try Epic Link instead
      delete issue.fields.parent
      issue.fields.customfield_10011 = epicKey // Common Epic Link field ID
      
      response = await fetch(`${jiraUrl}/rest/api/3/issue`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(issue),
      })
    }
  }

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Failed to create Jira issue: ${response.status} ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}

function formatDescription(
  description: string,
  aiId: string,
  confidence: 'High' | 'Medium' | 'Low',
  keyUserDisplayName?: string,
  additionalSections?: Record<string, string>,
  hasReviewRequired?: boolean
): string {
  let desc = description

  // Add REVIEW REQUIRED section if needed
  if (hasReviewRequired) {
    desc += `\n\n*REVIEW REQUIRED*\n\n`
  }

  // Add additional sections
  if (additionalSections) {
    Object.entries(additionalSections).forEach(([title, content]) => {
      if (content && content.trim()) {
        desc += `\n\n*${title}:*\n${content}`
      }
    })
  }

  // Add footer
  desc += `\n\n----\n\n`
  desc += `*Generated by: TPO Agent*\n`
  desc += `*AI-ID: ${aiId}*\n`
  desc += `*Confidence: ${confidence}*\n`
  if (keyUserDisplayName) {
    desc += `*Owner: ${keyUserDisplayName}*\n`
  }

  return desc
}

function formatEpicDescription(
  epic: Epic,
  aiId: string,
  confidence: 'High' | 'Medium' | 'Low',
  keyUserDisplayName?: string
): string {
  const sections: Record<string, string> = {}

  if (epic.scope.length > 0) {
    sections['Scope'] = epic.scope.map((s) => `* ${s}`).join('\n')
  }

  if (epic.milestones.length > 0) {
    sections['Milestones'] = epic.milestones.map((m) => `* ${m}`).join('\n')
  }

  if (epic.dependencies.length > 0) {
    sections['Dependencies'] = epic.dependencies.map((d) => `* ${d}`).join('\n')
  }

  if (epic.risks.length > 0) {
    sections['Risks'] = epic.risks.map((r) => `* ${r}`).join('\n')
  }

  if (epic.links.length > 0) {
    sections['Links'] = epic.links.map((l) => `* ${l}`).join('\n')
  }

  if (epic.rolloutPlan.length > 0) {
    sections['Rollout Plan'] = epic.rolloutPlan.map((r) => `* ${r}`).join('\n')
  }

  if (epic.definitionOfDone.length > 0) {
    sections['Definition of Done'] = epic.definitionOfDone.map((d) => `* ${d}`).join('\n')
  }

  return formatDescription(epic.description, aiId, confidence, keyUserDisplayName, sections)
}

function formatStoryDescription(
  story: Story,
  aiId: string,
  confidence: 'High' | 'Medium' | 'Low',
  keyUserDisplayName?: string
): string {
  const sections: Record<string, string> = {}

  if (story.acceptanceCriteria.length > 0) {
    sections['Acceptance Criteria'] = story.acceptanceCriteria.map((ac) => `* ${ac}`).join('\n')
  }

  if (story.testNotes.length > 0) {
    sections['Test Notes'] = story.testNotes.map((tn) => `* ${tn}`).join('\n')
  }

  if (story.observability.length > 0) {
    sections['Observability'] = story.observability.map((o) => `* ${o}`).join('\n')
  }

  if (story.rollout.length > 0) {
    sections['Rollout'] = story.rollout.map((r) => `* ${r}`).join('\n')
  }

  if (story.dependencies.length > 0) {
    sections['Dependencies'] = story.dependencies.map((d) => `* ${d}`).join('\n')
  }

  return formatDescription(story.description, aiId, confidence, keyUserDisplayName, sections)
}

function formatSubtaskDescription(
  subtask: Subtask,
  aiId: string,
  confidence: 'High' | 'Medium' | 'Low',
  keyUserDisplayName?: string
): string {
  const sections: Record<string, string> = {}

  if (subtask.doneChecklist.length > 0) {
    sections['Done Checklist'] = subtask.doneChecklist.map((item) => `* ${item}`).join('\n')
  }

  return formatDescription(subtask.description, aiId, confidence, keyUserDisplayName, sections)
}

export async function pushPlanToJira(
  plan: Plan,
  intakeId: string,
  planVersion: number,
  keyUserAccountId?: string,
  keyUserDisplayName?: string,
  enableFixVersion?: boolean,
  intakeTimeline?: string | null
): Promise<PushResult> {
  const settings = await getJiraSettings()
  const timestamp = Date.now()
  const aiId = `${intakeId}-${planVersion}-${timestamp}`
  
  // Check for existing push result (idempotency)
  const existingPush = await db.jiraPushResult.findUnique({
    where: {
      intakeId_planVersion: {
        intakeId,
        planVersion,
      },
    },
  })

  if (existingPush) {
    // Return existing results
    const issues = JSON.parse(existingPush.issues) as JiraIssueInfo[]
    const errors = existingPush.errors ? JSON.parse(existingPush.errors) : []
    
    return {
      epicKeys: issues.filter((i) => i.type === 'Epic').map((i) => i.key),
      storyKeys: issues.filter((i) => i.type === 'Story').map((i) => i.key),
      subtaskKeys: issues.filter((i) => i.type === 'Subtask').map((i) => i.key),
      governanceKeys: issues.filter((i) => i.type === 'Task').map((i) => i.key),
      issues,
      errors,
    }
  }

  const epicKeys: string[] = []
  const storyKeys: string[] = []
  const subtaskKeys: string[] = []
  const governanceKeys: string[] = []
  const issues: JiraIssueInfo[] = []
  const errors: string[] = []

  const jiraUrl = settings.jiraBaseUrl.replace(/\/$/, '')

  // Generate fixVersion if enabled
  let fixVersion: string | undefined
  if (enableFixVersion && intakeTimeline) {
    const date = new Date()
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '')
    fixVersion = `${settings.projectKey}-R1-${dateStr}`
  }

  // Create review task if confidence is Low or there are assumptions/open questions
  const shouldCreateReviewTask =
    plan.confidence === 'Low' || plan.assumptions.length > 0 || plan.openQuestions.length > 0

  if (shouldCreateReviewTask) {
    try {
      let reviewDesc = `Clarify requirements and resolve open questions for this project.\n\n`
      
      if (plan.assumptions.length > 0) {
        reviewDesc += `*Assumptions:*\n${plan.assumptions.map((a) => `* ${a}`).join('\n')}\n\n`
      }
      
      if (plan.openQuestions.length > 0) {
        reviewDesc += `*Open Questions:*\n${plan.openQuestions.map((q) => `* ${q}`).join('\n')}\n\n`
      }
      
      reviewDesc += `*Required Reviews:*\n${plan.requiredReviews.map((r) => `* ${r}`).join('\n')}\n\n`

      const reviewDescFormatted = formatDescription(
        reviewDesc,
        aiId,
        plan.confidence,
        keyUserDisplayName,
        undefined,
        true // REVIEW REQUIRED
      )

      const reviewTask = await createJiraIssue(
        'Clarify Requirements (TPO)',
        reviewDescFormatted,
        'Task',
        settings.projectKey,
        ['requirements-review'],
        keyUserAccountId || null,
        undefined,
        undefined,
        fixVersion
      )

      governanceKeys.push(reviewTask.key)
      issues.push({
        key: reviewTask.key,
        url: `${jiraUrl}/browse/${reviewTask.key}`,
        type: 'Task',
        summary: '[AI] Clarify Requirements (TPO)',
      })
    } catch (error) {
      errors.push(`Failed to create review task: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  // Create epics and their governance tasks
  for (const epic of plan.epics) {
    try {
      // Create TPO Review & Scope Lock task
      const scopeLockDesc = formatDescription(
        `TPO Review and Scope Lock for Epic: ${epic.title}\n\nThis task blocks release notes generation and "ready to ship" status.`,
        aiId,
        plan.confidence,
        keyUserDisplayName,
        {
          'Epic': epic.title,
          'Scope': epic.scope.map((s) => `* ${s}`).join('\n'),
        }
      )

      const scopeLockTask = await createJiraIssue(
        `TPO Review & Scope Lock: ${epic.title}`,
        scopeLockDesc,
        'Task',
        settings.projectKey,
        ['tpo-governance', 'scope-lock'],
        keyUserAccountId || null,
        undefined,
        undefined,
        fixVersion
      )

      governanceKeys.push(scopeLockTask.key)
      issues.push({
        key: scopeLockTask.key,
        url: `${jiraUrl}/browse/${scopeLockTask.key}`,
        type: 'Task',
        summary: `[AI] TPO Review & Scope Lock: ${epic.title}`,
      })

      // Create Release Readiness Review task
      const releaseReadinessDesc = formatDescription(
        `Release Readiness Review for Epic: ${epic.title}\n\nThis task blocks "ready to ship" status.`,
        aiId,
        plan.confidence,
        keyUserDisplayName,
        {
          'Epic': epic.title,
          'Definition of Done': epic.definitionOfDone.map((d) => `* ${d}`).join('\n'),
        }
      )

      const releaseReadinessTask = await createJiraIssue(
        `Release Readiness Review: ${epic.title}`,
        releaseReadinessDesc,
        'Task',
        settings.projectKey,
        ['tpo-governance', 'release-readiness'],
        keyUserAccountId || null,
        undefined,
        undefined,
        fixVersion
      )

      governanceKeys.push(releaseReadinessTask.key)
      issues.push({
        key: releaseReadinessTask.key,
        url: `${jiraUrl}/browse/${releaseReadinessTask.key}`,
        type: 'Task',
        summary: `[AI] Release Readiness Review: ${epic.title}`,
      })

      // Create epic
      const epicDesc = formatEpicDescription(epic, aiId, plan.confidence, keyUserDisplayName)
      const epicIssue = await createJiraIssue(
        epic.title,
        epicDesc,
        'Epic',
        settings.projectKey,
        ['epic'],
        null, // Unassigned
        undefined,
        undefined,
        fixVersion
      )
      epicKeys.push(epicIssue.key)
      issues.push({
        key: epicIssue.key,
        url: `${jiraUrl}/browse/${epicIssue.key}`,
        type: 'Epic',
        summary: `[AI] ${epic.title}`,
      })

      // Create stories
      for (const story of epic.stories) {
        try {
          const storyDesc = formatStoryDescription(story, aiId, plan.confidence, keyUserDisplayName)
          const storyIssue = await createJiraIssue(
            story.title,
            storyDesc,
            'Story',
            settings.projectKey,
            ['story'],
            null, // Unassigned by default
            undefined,
            epicIssue.key,
            fixVersion
          )
          storyKeys.push(storyIssue.key)
          issues.push({
            key: storyIssue.key,
            url: `${jiraUrl}/browse/${storyIssue.key}`,
            type: 'Story',
            summary: `[AI] ${story.title}`,
          })

          // Create subtasks
          for (const subtask of story.subtasks) {
            try {
              const subtaskDesc = formatSubtaskDescription(subtask, aiId, plan.confidence, keyUserDisplayName)
              const subtaskIssue = await createJiraIssue(
                subtask.title,
                subtaskDesc,
                'Subtask',
                settings.projectKey,
                ['subtask'],
                null, // Unassigned by default
                storyIssue.key,
                undefined,
                fixVersion
              )
              subtaskKeys.push(subtaskIssue.key)
              issues.push({
                key: subtaskIssue.key,
                url: `${jiraUrl}/browse/${subtaskIssue.key}`,
                type: 'Subtask',
                summary: `[AI] ${subtask.title}`,
              })
            } catch (error) {
              errors.push(`Failed to create subtask "${subtask.title}": ${error instanceof Error ? error.message : 'Unknown error'}`)
            }
          }
        } catch (error) {
          errors.push(`Failed to create story "${story.title}": ${error instanceof Error ? error.message : 'Unknown error'}`)
        }
      }
    } catch (error) {
      errors.push(`Failed to create epic "${epic.title}": ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  // Save push result to database
  const status = errors.length === 0 ? 'SUCCESS' : errors.length < issues.length ? 'PARTIAL' : 'FAILED'
  
  await db.jiraPushResult.create({
    data: {
      intakeId,
      planVersion,
      issues: JSON.stringify(issues),
      status,
      errors: errors.length > 0 ? JSON.stringify(errors) : null,
    },
  })

  return {
    epicKeys,
    storyKeys,
    subtaskKeys,
    governanceKeys,
    issues,
    errors,
  }
}
