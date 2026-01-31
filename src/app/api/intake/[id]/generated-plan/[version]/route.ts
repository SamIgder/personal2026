import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; version: string } }
) {
  try {
    const version = parseInt(params.version)
    if (isNaN(version)) {
      return NextResponse.json(
        { error: 'Invalid version number' },
        { status: 400 }
      )
    }

    const plan = await db.generatedPlan.findUnique({
      where: {
        intakeId_version: {
          intakeId: params.id,
          version,
        },
      },
    })

    if (!plan) {
      return NextResponse.json(
        { error: 'Generated plan not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      ...plan,
      planJson: JSON.parse(plan.planJson),
      assumptions: plan.assumptions ? JSON.parse(plan.assumptions) : [],
      openQuestions: plan.openQuestions ? JSON.parse(plan.openQuestions) : [],
    })
  } catch (error) {
    console.error('Error fetching generated plan:', error)
    return NextResponse.json(
      { error: 'Failed to fetch generated plan' },
      { status: 500 }
    )
  }
}
