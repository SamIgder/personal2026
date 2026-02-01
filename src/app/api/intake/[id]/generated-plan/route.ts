import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params
    const plans = await db.generatedPlan.findMany({
      where: { intakeId: id },
      orderBy: { version: 'desc' },
    })

    // Parse JSON fields
    const parsedPlans = plans.map((plan) => ({
      ...plan,
      planJson: JSON.parse(plan.planJson),
      assumptions: plan.assumptions ? JSON.parse(plan.assumptions) : [],
      openQuestions: plan.openQuestions ? JSON.parse(plan.openQuestions) : [],
    }))

    return NextResponse.json(parsedPlans)
  } catch (error) {
    console.error('Error fetching generated plans:', error)
    return NextResponse.json(
      { error: 'Failed to fetch generated plans' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params
    const body = await request.json()
    const { plan } = body

    if (!plan) {
      return NextResponse.json(
        { error: 'plan is required' },
        { status: 400 }
      )
    }

    // Get the latest version for this intake
    const latestPlan = await db.generatedPlan.findFirst({
      where: { intakeId: id },
      orderBy: { version: 'desc' },
    })

    const nextVersion = latestPlan ? latestPlan.version + 1 : 1

    // Save the plan
    const savedPlan = await db.generatedPlan.create({
      data: {
        intakeId: id,
        version: nextVersion,
        confidence: plan.confidence,
        assumptions: JSON.stringify(plan.assumptions || []),
        openQuestions: JSON.stringify(plan.openQuestions || []),
        planJson: JSON.stringify(plan),
      },
    })

    return NextResponse.json({
      ...savedPlan,
      planJson: JSON.parse(savedPlan.planJson),
      assumptions: savedPlan.assumptions ? JSON.parse(savedPlan.assumptions) : [],
      openQuestions: savedPlan.openQuestions ? JSON.parse(savedPlan.openQuestions) : [],
    }, { status: 201 })
  } catch (error) {
    console.error('Error saving generated plan:', error)
    return NextResponse.json(
      { error: 'Failed to save generated plan' },
      { status: 500 }
    )
  }
}
