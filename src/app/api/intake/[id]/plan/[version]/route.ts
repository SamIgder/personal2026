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

    const plan = await db.plan.findUnique({
      where: {
        intakeId_version: {
          intakeId: params.id,
          version,
        },
      },
    })

    if (!plan) {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      ...plan,
      planData: JSON.parse(plan.planData),
      questionnaire: JSON.parse(plan.questionnaire),
    })
  } catch (error) {
    console.error('Error fetching plan:', error)
    return NextResponse.json(
      { error: 'Failed to fetch plan' },
      { status: 500 }
    )
  }
}
