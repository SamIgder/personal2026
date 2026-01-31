import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { Plan } from '@/lib/planGenerator'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const plans = await db.plan.findMany({
      where: { intakeId: params.id },
      orderBy: { version: 'desc' },
    })

    // Parse planData from JSON strings
    const parsedPlans = plans.map((plan) => ({
      ...plan,
      planData: JSON.parse(plan.planData) as Plan,
      questionnaire: JSON.parse(plan.questionnaire),
    }))

    return NextResponse.json(parsedPlans)
  } catch (error) {
    console.error('Error fetching plans:', error)
    return NextResponse.json(
      { error: 'Failed to fetch plans' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { plan, questionnaire } = body

    if (!plan || !questionnaire) {
      return NextResponse.json(
        { error: 'plan and questionnaire are required' },
        { status: 400 }
      )
    }

    // Get the latest version for this intake
    const latestPlan = await db.plan.findFirst({
      where: { intakeId: params.id },
      orderBy: { version: 'desc' },
    })

    const nextVersion = latestPlan ? latestPlan.version + 1 : 1

    // Save the plan
    const savedPlan = await db.plan.create({
      data: {
        intakeId: params.id,
        version: nextVersion,
        planData: JSON.stringify(plan),
        questionnaire: JSON.stringify(questionnaire),
        aiId: plan.aiId,
        confidence: plan.confidence,
      },
    })

    return NextResponse.json({
      ...savedPlan,
      planData: JSON.parse(savedPlan.planData),
      questionnaire: JSON.parse(savedPlan.questionnaire),
    }, { status: 201 })
  } catch (error) {
    console.error('Error saving plan:', error)
    return NextResponse.json(
      { error: 'Failed to save plan' },
      { status: 500 }
    )
  }
}
