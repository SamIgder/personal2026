interface ProjectIntake {
  id: string
  name: string
  problemStatement: string
  goals: string
  nonGoals?: string | null
  stakeholders?: string | null
  systemsAffected?: string | null
  timeline?: string | null
  risks?: string | null
  designLinks?: string | null
}

export interface SimpleSubtask {
  title: string
  description: string
}

export interface SimpleStory {
  title: string
  description: string
  acceptanceCriteria: string[]
  subtasks: SimpleSubtask[]
}

export interface SimpleEpic {
  title: string
  description: string
  scope: string[]
  risks: string[]
  milestones: string[]
  stories: SimpleStory[]
}

export interface SimplePlan {
  confidence: 'High' | 'Medium' | 'Low'
  assumptions: string[]
  openQuestions: string[]
  epics: SimpleEpic[]
}

export function generateSimplePlan(intake: ProjectIntake): SimplePlan {
  const assumptions: string[] = []
  const openQuestions: string[] = []
  let confidence: 'High' | 'Medium' | 'Low' = 'High'

  // Assess confidence based on missing fields
  const missingFields: string[] = []
  if (!intake.stakeholders) missingFields.push('stakeholders')
  if (!intake.systemsAffected) missingFields.push('systemsAffected')
  if (!intake.timeline) missingFields.push('timeline')
  if (!intake.risks) missingFields.push('risks')
  if (!intake.designLinks) missingFields.push('designLinks')

  if (missingFields.length > 3) {
    confidence = 'Low'
  } else if (missingFields.length > 1) {
    confidence = 'Medium'
  }

  // Build assumptions and open questions
  if (!intake.stakeholders) {
    assumptions.push('Stakeholders will be identified during discovery phase')
    openQuestions.push('Who are the key stakeholders and decision makers?')
  }
  if (!intake.systemsAffected) {
    assumptions.push('System dependencies will be identified during technical design')
    openQuestions.push('Which systems will be affected by this project?')
  }
  if (!intake.timeline) {
    assumptions.push('Timeline will be determined based on scope and resource availability')
    openQuestions.push('What is the target timeline and deadline?')
  }
  if (!intake.risks) {
    assumptions.push('Risks will be identified and mitigated during planning')
    openQuestions.push('What are the key risks and mitigation strategies?')
  }

  const epics: SimpleEpic[] = []

  // Epic 1: Discovery & Planning
  epics.push({
    title: 'Discovery & Planning',
    description: `Initial discovery phase for ${intake.name}. Understanding requirements, constraints, and defining the approach.`,
    scope: [
      'Complete requirements analysis',
      'Define technical architecture',
      'Identify all system dependencies',
      'Create project timeline and milestones',
      'Establish success criteria',
    ],
    risks: [
      'Incomplete requirements may lead to scope creep',
      'Unidentified dependencies may cause delays',
      intake.risks || 'Timeline constraints may impact quality',
    ],
    milestones: [
      'Requirements document approved',
      'Technical design approved',
      'Project kickoff completed',
    ],
    stories: [
      {
        title: 'Requirements Analysis',
        description: `Analyze the problem statement and define comprehensive requirements for ${intake.name}`,
        acceptanceCriteria: [
          'All functional and non-functional requirements are documented',
          'Success criteria are measurable and defined',
          'Scope boundaries are clearly established',
        ],
        subtasks: [
          {
            title: 'Document current state',
            description: 'Capture existing system behavior and pain points',
          },
          {
            title: 'Define success criteria',
            description: `Based on goals: ${intake.goals.substring(0, 100)}...`,
          },
          {
            title: 'Identify constraints',
            description: intake.nonGoals
              ? `Non-goals: ${intake.nonGoals}`
              : 'Document technical and business constraints',
          },
        ],
      },
      {
        title: 'Technical Design',
        description: 'Create technical design documents and architecture',
        acceptanceCriteria: [
          'Architecture diagrams and specifications are documented',
          'API contracts and data flows are defined',
          'Design is reviewed and approved by architecture team',
        ],
        subtasks: [
          {
            title: 'Create architecture diagram',
            description: 'Design system architecture and component interactions',
          },
          {
            title: 'Define API contracts',
            description: 'Document API specifications and data models',
          },
          {
            title: 'Review design with team',
            description: 'Conduct design review and incorporate feedback',
          },
        ],
      },
    ],
  })

  // Epic 2: Core Implementation
  epics.push({
    title: 'Core Implementation',
    description: `Implement core functionality for ${intake.name}`,
    scope: [
      'Backend services and APIs',
      'Frontend user interface',
      'System integrations',
      'Business logic implementation',
    ],
    risks: [
      'Scope creep may extend timeline',
      'Technical complexity may cause delays',
      'Integration issues may require rework',
      intake.risks || 'Resource constraints may impact delivery',
    ],
    milestones: [
      'Backend API complete',
      'Frontend UI complete',
      'Integration testing passed',
      'Feature complete',
    ],
    stories: [
      {
        title: 'Backend Development',
        description: 'Develop backend services and APIs',
        acceptanceCriteria: [
          'All APIs are functional and match specifications',
          'Business logic handles all use cases',
          'API documentation is complete',
        ],
        subtasks: [
          {
            title: 'Set up project structure',
            description: 'Initialize project and configure development environment',
          },
          {
            title: 'Implement core business logic',
            description: `Build features to address: ${intake.goals.substring(0, 100)}...`,
          },
          {
            title: 'Create API endpoints',
            description: 'Implement REST/GraphQL endpoints',
          },
        ],
      },
      {
        title: 'Frontend Development',
        description: 'Build user interface and interactions',
        acceptanceCriteria: [
          'UI matches design specifications',
          'All user flows are functional',
          'Error handling is implemented',
        ],
        subtasks: [
          {
            title: 'Create UI components',
            description: 'Build reusable UI components',
          },
          {
            title: 'Implement user flows',
            description: 'Develop user-facing features and workflows',
          },
          {
            title: 'Add error handling',
            description: 'Implement error states and user feedback',
          },
        ],
      },
      {
        title: 'Integration',
        description: 'Integrate with existing systems',
        acceptanceCriteria: [
          'All integrations work correctly',
          'API contracts are respected',
          'Error scenarios have appropriate fallbacks',
        ],
        subtasks: [
          {
            title: 'Integrate with affected systems',
            description: intake.systemsAffected
              ? `Connect with: ${intake.systemsAffected}`
              : 'Integrate with required systems',
          },
          {
            title: 'Test integrations',
            description: 'Verify system integrations work correctly',
          },
        ],
      },
    ],
  })

  // Epic 3: Testing & Quality Assurance
  epics.push({
    title: 'Testing & Quality Assurance',
    description: 'Comprehensive testing and quality assurance',
    scope: [
      'Unit testing',
      'Integration testing',
      'User acceptance testing',
      'Performance testing',
    ],
    risks: [
      'Test coverage may be insufficient',
      'UAT feedback may require rework',
      'Performance issues may be discovered late',
    ],
    milestones: [
      'Unit test coverage >80%',
      'Integration tests passing',
      'UAT completed',
      'Performance benchmarks met',
    ],
    stories: [
      {
        title: 'Unit Testing',
        description: 'Write and execute unit tests',
        acceptanceCriteria: [
          'Test coverage is >80%',
          'All unit tests pass',
          'Edge cases are covered',
        ],
        subtasks: [
          {
            title: 'Write unit tests',
            description: 'Create unit tests for core functionality',
          },
          {
            title: 'Achieve code coverage',
            description: 'Maintain high test coverage (>80%)',
          },
        ],
      },
      {
        title: 'Integration Testing',
        description: 'Test system integrations',
        acceptanceCriteria: [
          'All integrations work correctly',
          'API contracts are validated',
        ],
        subtasks: [
          {
            title: 'Test API integrations',
            description: 'Verify API contracts and integrations',
          },
          {
            title: 'Test data flows',
            description: 'Validate end-to-end data processing',
          },
        ],
      },
      {
        title: 'User Acceptance Testing',
        description: 'Conduct UAT with stakeholders',
        acceptanceCriteria: [
          'All features are validated',
          'UAT feedback is incorporated',
        ],
        subtasks: [
          {
            title: 'Prepare UAT environment',
            description: 'Set up test environment and test data',
          },
          {
            title: 'Execute UAT',
            description: intake.stakeholders
              ? `Conduct UAT with: ${intake.stakeholders}`
              : 'Run user acceptance tests',
          },
          {
            title: 'Address UAT feedback',
            description: 'Fix issues identified during UAT',
          },
        ],
      },
    ],
  })

  // Epic 4: Deployment & Rollout
  epics.push({
    title: 'Deployment & Rollout',
    description: `Deploy ${intake.name} to production`,
    scope: [
      'Production environment setup',
      'Deployment automation',
      'Rollout execution',
      'Post-deployment validation',
    ],
    risks: [
      'Deployment failures may cause downtime',
      'Rollout issues may impact users',
      'Post-deployment issues may require rollback',
    ],
    milestones: [
      'Production environment ready',
      'Deployment scripts ready',
      'Deployment executed',
      'Rollout complete',
    ],
    stories: [
      {
        title: 'Deployment Preparation',
        description: 'Prepare for production deployment',
        acceptanceCriteria: [
          'All deployment artifacts are ready',
          'Rollback procedures are tested',
        ],
        subtasks: [
          {
            title: 'Set up production environment',
            description: 'Configure production infrastructure',
          },
          {
            title: 'Create deployment scripts',
            description: 'Automate deployment process',
          },
          {
            title: 'Prepare rollback plan',
            description: 'Document rollback procedures',
          },
        ],
      },
      {
        title: 'Production Deployment',
        description: 'Deploy to production environment',
        acceptanceCriteria: [
          'Deployment is successful',
          'System health is validated',
        ],
        subtasks: [
          {
            title: 'Execute deployment',
            description: 'Deploy to production environment',
          },
          {
            title: 'Monitor system health',
            description: 'Track performance and errors',
          },
          {
            title: 'Verify deployment success',
            description: 'Confirm all systems operational',
          },
        ],
      },
    ],
  })

  // Epic 5: Documentation & Handoff
  epics.push({
    title: 'Documentation & Handoff',
    description: 'Document system and hand off to operations',
    scope: [
      'Technical documentation',
      'User documentation',
      'Operational runbooks',
      'Knowledge transfer',
    ],
    risks: [
      'Incomplete documentation may impact operations',
      'Knowledge gaps may cause issues',
    ],
    milestones: [
      'Technical docs complete',
      'User docs complete',
      'Runbooks complete',
      'Handoff completed',
    ],
    stories: [
      {
        title: 'Technical Documentation',
        description: 'Create technical documentation',
        acceptanceCriteria: [
          'All technical aspects are covered',
          'API documentation is complete',
        ],
        subtasks: [
          {
            title: 'Write API documentation',
            description: 'Document all APIs and endpoints',
          },
          {
            title: 'Create runbooks',
            description: 'Document operational procedures',
          },
          {
            title: 'Update architecture docs',
            description: 'Document system architecture',
          },
        ],
      },
      {
        title: 'User Documentation',
        description: 'Create user-facing documentation',
        acceptanceCriteria: [
          'User guides are complete',
          'Users can use the system',
        ],
        subtasks: [
          {
            title: 'Write user guides',
            description: 'Create user documentation and tutorials',
          },
          {
            title: 'Create training materials',
            description: 'Develop training resources',
          },
        ],
      },
    ],
  })

  return {
    confidence,
    assumptions,
    openQuestions,
    epics,
  }
}
