import { Plan, Epic, Story } from './planGenerator'

export interface ReleaseNotes {
  title: string
  date: string
  epics: Array<{
    epicTitle: string
    stories: Array<{
      storyTitle: string
      subtasks: Array<{
        title: string
      }>
    }>
  }>
}

export function generateReleaseNotes(
  plan: Plan,
  projectName: string,
  doneIssues?: Array<{ key: string; summary: string; epic?: string; story?: string }>
): string {
  let markdown = `# Release Notes: ${projectName}\n\n`
  markdown += `**Release Date:** ${new Date().toLocaleDateString()}\n\n`
  markdown += `**AI-Generated Plan ID:** ${plan.aiId}\n\n`
  markdown += `---\n\n`

  if (doneIssues && doneIssues.length > 0) {
    // Group by epic
    const epicMap = new Map<string, Array<{ key: string; summary: string }>>()

    for (const issue of doneIssues) {
      const epic = issue.epic || 'Uncategorized'
      if (!epicMap.has(epic)) {
        epicMap.set(epic, [])
      }
      epicMap.get(epic)!.push({ key: issue.key, summary: issue.summary })
    }

    markdown += `## Completed Work\n\n`
    epicMap.forEach((issues, epic) => {
      markdown += `### ${epic}\n\n`
      issues.forEach((issue) => {
        markdown += `* ${issue.key}: ${issue.summary}\n`
      })
      markdown += `\n`
    })
  } else {
    // Generate from plan structure
    markdown += `## Planned Work\n\n`
    plan.epics.forEach((epic, epicIndex) => {
      markdown += `### Epic ${epicIndex + 1}: ${epic.title}\n\n`
      markdown += `${epic.description}\n\n`

      epic.stories.forEach((story, storyIndex) => {
        markdown += `#### Story ${epicIndex + 1}.${storyIndex + 1}: ${story.title}\n\n`
        markdown += `${story.description}\n\n`

        if (story.subtasks.length > 0) {
          markdown += `**Subtasks:**\n\n`
          story.subtasks.forEach((subtask) => {
            markdown += `* ${subtask.title}\n`
          })
          markdown += `\n`
        }
      })
      markdown += `---\n\n`
    })
  }

  return markdown
}

export function generateReleaseChecklist(
  plan: Plan,
  requiredReviews: string[]
): string {
  let markdown = `# Release Checklist\n\n`
  markdown += `**Project:** Generated from TPO Agent Plan\n\n`
  markdown += `**AI-ID:** ${plan.aiId}\n\n`
  markdown += `**Confidence Level:** ${plan.confidence}\n\n`
  markdown += `---\n\n`

  markdown += `## Required Reviews\n\n`
  requiredReviews.forEach((review) => {
    markdown += `- [ ] ${review} Review\n`
  })
  markdown += `\n`

  markdown += `## Epic-Level Reviews\n\n`
  plan.epics.forEach((epic, index) => {
    markdown += `### ${epic.title}\n\n`
    markdown += `- [ ] TPO Review & Scope Lock\n`
    markdown += `- [ ] Release Readiness Review\n`
    markdown += `- [ ] All Definition of Done items completed:\n`
    epic.definitionOfDone.forEach((item) => {
      markdown += `  - [ ] ${item}\n`
    })
    markdown += `\n`
  })

  if (plan.assumptions.length > 0) {
    markdown += `## Assumptions to Validate\n\n`
    plan.assumptions.forEach((assumption) => {
      markdown += `- [ ] ${assumption}\n`
    })
    markdown += `\n`
  }

  if (plan.openQuestions.length > 0) {
    markdown += `## Open Questions to Resolve\n\n`
    plan.openQuestions.forEach((question) => {
      markdown += `- [ ] ${question}\n`
    })
    markdown += `\n`
  }

  markdown += `## Pre-Release Checklist\n\n`
  markdown += `- [ ] All tests passing\n`
  markdown += `- [ ] Code review completed\n`
  markdown += `- [ ] Security review completed (if applicable)\n`
  markdown += `- [ ] Performance testing completed\n`
  markdown += `- [ ] Documentation updated\n`
  markdown += `- [ ] Rollback plan tested\n`
  markdown += `- [ ] Monitoring and alerting configured\n`
  markdown += `- [ ] Stakeholders notified\n`

  return markdown
}
