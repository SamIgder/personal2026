import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Get the first (and only) settings record, or create default
    let settings = await db.settings.findFirst()
    
    if (!settings) {
      // Create default settings if none exist
      settings = await db.settings.create({
        data: {
          jiraBaseUrl: '',
          projectKey: 'SCRUM',
        },
      })
    }
    
    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { jiraBaseUrl, projectKey } = body

    if (!jiraBaseUrl || typeof jiraBaseUrl !== 'string') {
      return NextResponse.json(
        { error: 'jiraBaseUrl is required' },
        { status: 400 }
      )
    }

    // Get existing settings or create new
    let settings = await db.settings.findFirst()
    
    if (settings) {
      // Update existing settings
      settings = await db.settings.update({
        where: { id: settings.id },
        data: {
          jiraBaseUrl,
          projectKey: projectKey || 'SCRUM',
        },
      })
    } else {
      // Create new settings
      settings = await db.settings.create({
        data: {
          jiraBaseUrl,
          projectKey: projectKey || 'SCRUM',
        },
      })
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error saving settings:', error)
    return NextResponse.json(
      { error: 'Failed to save settings' },
      { status: 500 }
    )
  }
}
