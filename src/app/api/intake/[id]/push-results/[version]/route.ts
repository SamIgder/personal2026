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

    const pushResult = await db.jiraPushResult.findUnique({
      where: {
        intakeId_planVersion: {
          intakeId: params.id,
          planVersion: version,
        },
      },
    })

    if (!pushResult) {
      return NextResponse.json(null)
    }

    return NextResponse.json(pushResult)
  } catch (error) {
    console.error('Error fetching push results:', error)
    return NextResponse.json(
      { error: 'Failed to fetch push results' },
      { status: 500 }
    )
  }
}
