import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    // Get settings from database
    const settings = await db.settings.findFirst()
    
    if (!settings || !settings.jiraBaseUrl) {
      return NextResponse.json(
        { error: 'Jira Base URL is not configured. Please save your settings first.' },
        { status: 400 }
      )
    }

    // Get credentials from environment variables
    const email = process.env.JIRA_EMAIL
    const apiToken = process.env.JIRA_API_TOKEN

    if (!email || !apiToken) {
      return NextResponse.json(
        { error: 'JIRA_EMAIL and JIRA_API_TOKEN environment variables are required' },
        { status: 500 }
      )
    }

    // Create Basic Auth header
    const auth = Buffer.from(`${email}:${apiToken}`).toString('base64')
    
    // Make request to Jira API
    const jiraUrl = settings.jiraBaseUrl.replace(/\/$/, '') // Remove trailing slash
    const response = await fetch(`${jiraUrl}/rest/api/3/myself`, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        { 
          error: `Jira API error: ${response.status} ${response.statusText}`,
          details: errorText 
        },
        { status: response.status }
      )
    }

    const data = await response.json()
    
    return NextResponse.json({
      success: true,
      message: 'Successfully connected to Jira',
      user: {
        accountId: data.accountId,
        displayName: data.displayName,
        emailAddress: data.emailAddress,
      },
    })
  } catch (error) {
    console.error('Error testing Jira connection:', error)
    return NextResponse.json(
      { 
        error: 'Failed to connect to Jira',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
