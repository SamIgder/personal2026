import { SimplePlan } from './simplePlanGenerator'

export interface PlanCounts {
  epics: number
  stories: number
  subtasks: number
  governance: number
}

export function countPlanItems(plan: SimplePlan): PlanCounts {
  const epics = plan.epics.length
  let stories = 0
  let subtasks = 0

  plan.epics.forEach((epic) => {
    stories += epic.stories.length
    epic.stories.forEach((story) => {
      subtasks += story.subtasks.length
    })
  })

  // Governance tasks are always 2 per plan
  const governance = 2

  return {
    epics,
    stories,
    subtasks,
    governance,
  }
}
