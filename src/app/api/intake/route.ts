import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const intakes = await db.projectIntake.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(intakes)
  } catch (error) {
    console.error('Error fetching intakes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch intakes' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      problemStatement,
      goals,
      nonGoals,
      stakeholders,
      systemsAffected,
      timeline,
      risks,
      designLinks,
    } = body

    if (!name || !problemStatement || !goals) {
      return NextResponse.json(
        { error: 'name, problemStatement, and goals are required' },
        { status: 400 }
      )
    }

    const intake = await db.projectIntake.create({
      data: {
        name,
        problemStatement,
        goals,
        nonGoals: nonGoals || null,
        stakeholders: stakeholders || null,
        systemsAffected: systemsAffected || null,
        timeline: timeline || null,
        risks: risks || null,
        designLinks: designLinks || null,
      },
    })

    return NextResponse.json(intake, { status: 201 })
  } catch (error) {
    console.error('Error creating intake:', error)
    return NextResponse.json(
      { error: 'Failed to create intake' },
      { status: 500 }
    )
  }
}
