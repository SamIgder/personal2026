import { NextRequest, NextResponse } from 'next/server'
import { pushPlanToJira, getJiraUser } from '@/lib/jira'
import { db } from '@/lib/db'
import { Plan } from '@/lib/planGenerator'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { intakeId, planVersion, enableFixVersion } = body

    if (!intakeId || !planVersion) {
      return NextResponse.json(
        { error: 'intakeId and planVersion are required' },
        { status: 400 }
      )
    }

    // Load the plan from database
    const planRecord = await db.plan.findUnique({
      where: {
        intakeId_version: {
          intakeId,
          version: planVersion,
        },
      },
    })

    if (!planRecord) {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 }
      )
    }

    const plan = JSON.parse(planRecord.planData) as Plan

    // Get intake for timeline
    const intake = await db.projectIntake.findUnique({
      where: { id: intakeId },
    })

    // Get key user info
    let keyUserAccountId: string | undefined
    let keyUserDisplayName: string | undefined

    try {
      const jiraUser = await getJiraUser()
      keyUserAccountId = jiraUser.accountId
      keyUserDisplayName = jiraUser.displayName
    } catch (error) {
      console.error('Error getting Jira user:', error)
      // Continue without key user assignment
    }

    // Push to Jira
    const result = await pushPlanToJira(
      plan,
      intakeId,
      planVersion,
      keyUserAccountId,
      keyUserDisplayName,
      enableFixVersion || false,
      intake?.timeline || null
    )

    return NextResponse.json({
      ok: result.errors.length === 0,
      epicKeys: result.epicKeys,
      storyKeys: result.storyKeys,
      subtaskKeys: result.subtaskKeys,
      governanceKeys: result.governanceKeys,
      issues: result.issues,
      errors: result.errors,
    })
  } catch (error) {
    console.error('Error pushing plan to Jira:', error)
    return NextResponse.json(
      {
        ok: false,
        error: 'Failed to push plan to Jira',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
