import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const intake = await db.projectIntake.findUnique({
      where: { id: params.id },
    })

    if (!intake) {
      return NextResponse.json(
        { error: 'Intake not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(intake)
  } catch (error) {
    console.error('Error fetching intake:', error)
    return NextResponse.json(
      { error: 'Failed to fetch intake' },
      { status: 500 }
    )
  }
}
