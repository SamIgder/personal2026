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

export function generateRefinedPlan(intake: ProjectIntake): SimplePlan {
  const assumptions: string[] = []
  const openQuestions: string[] = []
  let confidence: 'High' | 'Medium' | 'Low' = 'High'

  // Check for migration/rollout concerns
  const hasMigration = intake.systemsAffected && intake.systemsAffected.length > 0
  const hasRollout = intake.timeline && intake.timeline.toLowerCase().includes('rollout')
  
  if (hasMigration || hasRollout) {
    confidence = 'Medium'
    if (hasMigration) {
      assumptions.push('Migration strategy will be defined during planning phase')
      openQuestions.push('What is the migration approach and cutover strategy?')
    }
    if (hasRollout) {
      assumptions.push('Rollout strategy will be finalized with stakeholders')
      openQuestions.push('What is the phased rollout plan and success criteria?')
    }
  }

  // Additional assumptions based on missing fields
  if (!intake.stakeholders) {
    assumptions.push('Stakeholders will be identified during discovery phase')
    openQuestions.push('Who are the key stakeholders and decision makers?')
  }
  if (!intake.risks) {
    assumptions.push('Risks will be identified and mitigated during planning')
    openQuestions.push('What are the key risks and mitigation strategies?')
  }

  const epics: SimpleEpic[] = []

  // Epic 1: Platform Foundations
  epics.push({
    title: 'Platform Foundations',
    description: `Establish core platform capabilities and infrastructure foundations for ${intake.name}`,
    scope: [
      'Core infrastructure setup',
      'Development environment configuration',
      'CI/CD pipeline establishment',
      'Base architecture patterns',
      'Shared libraries and frameworks',
    ],
    risks: [
      'Infrastructure delays may impact development timeline',
      'Architecture decisions may require rework',
      'Integration complexity with existing systems',
    ],
    milestones: [
      'Infrastructure provisioned and validated',
      'Development environment operational',
      'CI/CD pipeline functional',
      'Architecture patterns documented',
    ],
    stories: [
      {
        title: 'Infrastructure Setup',
        description: 'Provision and configure core infrastructure components',
        acceptanceCriteria: [
          'All required infrastructure resources are provisioned',
          'Infrastructure is validated and tested',
          'Documentation is complete',
        ],
        subtasks: [
          {
            title: 'Provision compute resources',
            description: 'Set up servers, containers, or cloud resources',
          },
          {
            title: 'Configure networking',
            description: 'Set up network configuration and security groups',
          },
          {
            title: 'Validate infrastructure',
            description: 'Test infrastructure components and connectivity',
          },
        ],
      },
      {
        title: 'Development Environment',
        description: 'Configure development and staging environments',
        acceptanceCriteria: [
          'Development environment is operational',
          'Staging environment mirrors production',
          'Team has access and documentation',
        ],
        subtasks: [
          {
            title: 'Set up development environment',
            description: 'Configure local and shared development environments',
          },
          {
            title: 'Configure staging environment',
            description: 'Set up staging environment matching production',
          },
          {
            title: 'Document environment setup',
            description: 'Create setup and access documentation',
          },
        ],
      },
    ],
  })

  // Epic 2: Delivery Reliability & Idempotency
  epics.push({
    title: 'Delivery Reliability & Idempotency',
    description: 'Ensure reliable, repeatable, and idempotent delivery mechanisms',
    scope: [
      'Idempotent operations design',
      'Error handling and retry logic',
      'State management and consistency',
      'Rollback and recovery mechanisms',
      'Testing for reliability',
    ],
    risks: [
      'Non-idempotent operations may cause data corruption',
      'Insufficient error handling may lead to partial failures',
      'State inconsistencies may require manual intervention',
    ],
    milestones: [
      'Idempotency patterns established',
      'Error handling framework implemented',
      'Rollback procedures tested',
      'Reliability tests passing',
    ],
    stories: [
      {
        title: 'Idempotent Operations',
        description: 'Design and implement idempotent operations',
        acceptanceCriteria: [
          'All critical operations are idempotent',
          'Idempotency is tested and validated',
          'Documentation includes idempotency guarantees',
        ],
        subtasks: [
          {
            title: 'Design idempotency patterns',
            description: 'Define patterns for idempotent operations',
          },
          {
            title: 'Implement idempotency mechanisms',
            description: 'Add idempotency keys and checks',
          },
          {
            title: 'Test idempotency',
            description: 'Verify operations are truly idempotent',
          },
        ],
      },
      {
        title: 'Error Handling & Retry',
        description: 'Implement robust error handling and retry logic',
        acceptanceCriteria: [
          'Error handling covers all failure scenarios',
          'Retry logic is configurable and tested',
          'Error logging and monitoring in place',
        ],
        subtasks: [
          {
            title: 'Design error handling strategy',
            description: 'Define error types and handling approaches',
          },
          {
            title: 'Implement retry logic',
            description: 'Add exponential backoff and retry mechanisms',
          },
          {
            title: 'Add error monitoring',
            description: 'Implement error tracking and alerting',
          },
        ],
      },
    ],
  })

  // Epic 3: Observability & Operations
  epics.push({
    title: 'Observability & Operations',
    description: 'Implement comprehensive observability and operational capabilities',
    scope: [
      'Logging and log aggregation',
      'Metrics and monitoring',
      'Distributed tracing',
      'Alerting and incident response',
      'Operational runbooks',
    ],
    risks: [
      'Insufficient observability may delay issue detection',
      'Missing metrics may impact performance optimization',
      'Poor alerting may cause delayed incident response',
    ],
    milestones: [
      'Logging infrastructure operational',
      'Key metrics instrumented',
      'Alerting rules configured',
      'Runbooks documented',
    ],
    stories: [
      {
        title: 'Logging & Monitoring',
        description: 'Set up comprehensive logging and monitoring',
        acceptanceCriteria: [
          'All services emit structured logs',
          'Key metrics are collected and visualized',
          'Monitoring dashboards are available',
        ],
        subtasks: [
          {
            title: 'Configure logging infrastructure',
            description: 'Set up log aggregation and storage',
          },
          {
            title: 'Instrument application metrics',
            description: 'Add metrics for key business and technical indicators',
          },
          {
            title: 'Create monitoring dashboards',
            description: 'Build dashboards for operational visibility',
          },
        ],
      },
      {
        title: 'Alerting & Incident Response',
        description: 'Configure alerting and incident response procedures',
        acceptanceCriteria: [
          'Critical alerts are configured',
          'On-call procedures are documented',
          'Incident response playbooks exist',
        ],
        subtasks: [
          {
            title: 'Configure alerting rules',
            description: 'Set up alerts for critical conditions',
          },
          {
            title: 'Document incident response',
            description: 'Create runbooks and response procedures',
          },
          {
            title: 'Test alerting',
            description: 'Verify alerts trigger correctly',
          },
        ],
      },
    ],
  })

  // Epic 4: Migration & Cutover (if applicable)
  if (hasMigration || intake.systemsAffected) {
    const systems = intake.systemsAffected
      ? intake.systemsAffected.split(',').map((s) => s.trim())
      : ['existing systems']

    epics.push({
      title: 'Migration & Cutover',
      description: `Migrate data and functionality from ${systems.join(', ')} with zero-downtime cutover`,
      scope: [
        'Migration strategy and planning',
        'Data migration execution',
        'Cutover planning and execution',
        'Post-migration validation',
        'Rollback procedures',
      ],
      risks: [
        'Data loss or corruption during migration',
        'Cutover downtime may impact users',
        'Migration performance issues',
        'Rollback complexity',
      ],
      milestones: [
        'Migration strategy approved',
        'Test migration completed successfully',
        'Cutover plan approved',
        'Production migration completed',
        'Post-migration validation passed',
      ],
      stories: [
        {
          title: 'Migration Planning',
          description: 'Plan and design migration strategy',
          acceptanceCriteria: [
            'Migration strategy is documented and approved',
            'Data mapping is complete',
            'Rollback plan is tested',
          ],
          subtasks: [
            {
              title: 'Analyze source systems',
              description: 'Understand source data structure and volume',
            },
            {
              title: 'Design migration approach',
              description: 'Define migration strategy and procedures',
            },
            {
              title: 'Create rollback plan',
              description: 'Document and test rollback procedures',
            },
          ],
        },
        {
          title: 'Migration Execution',
          description: 'Execute data migration with validation',
          acceptanceCriteria: [
            'Migration completed successfully',
            'Data integrity validated',
            'Performance meets requirements',
          ],
          subtasks: [
            {
              title: 'Execute test migration',
              description: 'Run migration in test environment',
            },
            {
              title: 'Validate migrated data',
              description: 'Verify data completeness and integrity',
            },
            {
              title: 'Execute production migration',
              description: 'Run production migration with monitoring',
            },
          ],
        },
        {
          title: 'Cutover Execution',
          description: 'Execute zero-downtime cutover',
          acceptanceCriteria: [
            'Cutover completed with zero downtime',
            'All systems operational',
            'User impact minimized',
          ],
          subtasks: [
            {
              title: 'Prepare cutover checklist',
              description: 'Create detailed cutover procedures',
            },
            {
              title: 'Execute cutover',
              description: 'Perform cutover with monitoring',
            },
            {
              title: 'Validate post-cutover',
              description: 'Verify all systems functioning correctly',
            },
          ],
        },
      ],
    })
  }

  // Epic 5: Security & Compliance
  epics.push({
    title: 'Security & Compliance',
    description: 'Implement security controls and ensure compliance requirements',
    scope: [
      'Authentication and authorization',
      'Data encryption',
      'Security audit and testing',
      'Compliance validation',
      'Security documentation',
    ],
    risks: [
      'Security vulnerabilities may be discovered',
      'Compliance requirements may change',
      'Security implementation may impact performance',
    ],
    milestones: [
      'Security controls implemented',
      'Security audit completed',
      'Compliance review passed',
      'Security documentation complete',
    ],
    stories: [
      {
        title: 'Security Implementation',
        description: 'Implement security controls and authentication',
        acceptanceCriteria: [
          'Authentication and authorization are implemented',
          'Data encryption is in place',
          'Security best practices are followed',
        ],
        subtasks: [
          {
            title: 'Implement authentication',
            description: 'Add user authentication and authorization',
          },
          {
            title: 'Add data encryption',
            description: 'Encrypt sensitive data at rest and in transit',
          },
          {
            title: 'Security testing',
            description: 'Conduct security testing and vulnerability scanning',
          },
        ],
      },
      {
        title: 'Compliance Review',
        description: 'Ensure compliance with regulations and standards',
        acceptanceCriteria: [
          'Compliance requirements are identified',
          'Compliance controls are implemented',
          'Compliance validation is complete',
        ],
        subtasks: [
          {
            title: 'Review compliance requirements',
            description: 'Identify applicable regulations and standards',
          },
          {
            title: 'Implement compliance controls',
            description: 'Add necessary compliance features',
          },
          {
            title: 'Validate compliance',
            description: 'Verify compliance requirements are met',
          },
        ],
      },
    ],
  })

  // Epic 6: Deployment & Rollout
  epics.push({
    title: 'Deployment & Rollout',
    description: `Deploy ${intake.name} to production with ${hasRollout ? 'phased' : 'controlled'} rollout strategy`,
    scope: [
      'Deployment automation',
      'Rollout strategy execution',
      'Production validation',
      'Post-deployment monitoring',
      'Rollback procedures',
    ],
    risks: [
      'Deployment failures may cause downtime',
      'Rollout issues may impact users',
      'Post-deployment issues may require rollback',
    ],
    milestones: [
      'Deployment automation complete',
      'Rollout strategy approved',
      'Production deployment successful',
      'Post-deployment validation passed',
    ],
    stories: [
      {
        title: 'Deployment Automation',
        description: 'Automate deployment processes',
        acceptanceCriteria: [
          'Deployment is fully automated',
          'Rollback procedures are automated',
          'Deployment is tested and validated',
        ],
        subtasks: [
          {
            title: 'Create deployment scripts',
            description: 'Automate deployment process',
          },
          {
            title: 'Implement rollback automation',
            description: 'Automate rollback procedures',
          },
          {
            title: 'Test deployment process',
            description: 'Validate deployment in test environments',
          },
        ],
      },
      {
        title: hasRollout ? 'Phased Rollout' : 'Production Deployment',
        description: hasRollout 
          ? 'Execute phased rollout strategy'
          : 'Deploy to production environment',
        acceptanceCriteria: [
          hasRollout 
            ? 'Each rollout phase is successful'
            : 'Deployment is successful',
          'System health is validated',
          'User impact is minimized',
        ],
        subtasks: hasRollout ? [
          {
            title: 'Deploy to pilot group',
            description: 'Release to initial user group',
          },
          {
            title: 'Monitor and validate',
            description: 'Track metrics and validate success',
          },
          {
            title: 'Expand rollout',
            description: 'Gradually expand to full user base',
          },
        ] : [
          {
            title: 'Execute deployment',
            description: 'Deploy to production environment',
          },
          {
            title: 'Monitor system health',
            description: 'Track performance and errors',
          },
          {
            title: 'Validate deployment',
            description: 'Confirm all systems operational',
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

export function generateDeliveryReadyPlan(intake: ProjectIntake): SimplePlan {
  // Start with HIGH confidence - we're being explicit about everything
  const confidence: 'High' | 'Medium' | 'Low' = 'High'
  const assumptions: string[] = []
  const openQuestions: string[] = []

  // Only add assumptions if truly necessary
  if (!intake.stakeholders) {
    assumptions.push('Stakeholder communication channels will be established during project kickoff')
  }

  const epics: SimpleEpic[] = []

  // Epic 1: Platform Foundations
  epics.push({
    title: 'Platform Foundations',
    description: `Establish core platform capabilities and infrastructure foundations for ${intake.name}`,
    scope: [
      'Core infrastructure setup and validation',
      'Development environment configuration',
      'CI/CD pipeline establishment with quality gates',
      'Base architecture patterns and standards',
      'Shared libraries and frameworks',
      'Documentation and onboarding materials',
    ],
    risks: [
      'Infrastructure provisioning delays may impact development timeline',
      'Architecture decisions may require rework if not validated early',
      'Integration complexity with existing systems may cause delays',
    ],
    milestones: [
      'Infrastructure provisioned, validated, and documented',
      'Development environment operational with team access',
      'CI/CD pipeline functional with automated tests',
      'Architecture patterns documented and team trained',
    ],
    stories: [
      {
        title: 'Infrastructure Setup',
        description: 'Provision and configure core infrastructure components with validation',
        acceptanceCriteria: [
          'All required infrastructure resources are provisioned and validated',
          'Infrastructure meets performance and scalability requirements',
          'Infrastructure documentation is complete and reviewed',
          'Disaster recovery procedures are documented',
        ],
        subtasks: [
          {
            title: 'Provision compute resources',
            description: 'Set up servers, containers, or cloud resources with appropriate sizing',
          },
          {
            title: 'Configure networking and security',
            description: 'Set up network configuration, security groups, and firewall rules',
          },
          {
            title: 'Validate infrastructure',
            description: 'Test infrastructure components, connectivity, and failover scenarios',
          },
          {
            title: 'Document infrastructure',
            description: 'Create runbooks and operational documentation',
          },
        ],
      },
      {
        title: 'Development Environment',
        description: 'Configure development and staging environments with parity to production',
        acceptanceCriteria: [
          'Development environment is operational and accessible to all team members',
          'Staging environment mirrors production configuration',
          'Team has access credentials and setup documentation',
          'Environment refresh procedures are documented',
        ],
        subtasks: [
          {
            title: 'Set up development environment',
            description: 'Configure local and shared development environments',
          },
          {
            title: 'Configure staging environment',
            description: 'Set up staging environment matching production configuration',
          },
          {
            title: 'Document environment setup',
            description: 'Create setup guides and access procedures',
          },
        ],
      },
    ],
  })

  // Epic 2: Delivery Reliability & Idempotency
  epics.push({
    title: 'Delivery Reliability & Idempotency',
    description: 'Ensure reliable, repeatable, and idempotent delivery mechanisms with explicit guarantees',
    scope: [
      'Idempotent operations design and implementation',
      'Error handling and retry logic with backoff policies',
      'State management and consistency guarantees',
      'Rollback and recovery mechanisms',
      'Dead-letter queue handling',
      'Failure classification and handling',
      'Delivery guarantees per channel',
      'Testing for reliability and idempotency',
    ],
    risks: [
      'Non-idempotent operations may cause data corruption or duplicate processing',
      'Insufficient error handling may lead to silent failures',
      'State inconsistencies may require manual intervention',
      'Retry storms may overwhelm systems',
    ],
    milestones: [
      'Idempotency patterns established and validated',
      'Error handling framework implemented with retry policies',
      'Dead-letter handling operational',
      'Rollback procedures tested and documented',
      'Reliability tests passing with >99.9% success rate',
    ],
    stories: [
      {
        title: 'Idempotent Operations',
        description: 'Design and implement idempotent operations with explicit idempotency keys',
        acceptanceCriteria: [
          'All critical operations are idempotent with unique idempotency keys',
          'Idempotency keys are generated, stored, and validated',
          'Idempotency is tested and validated under concurrent execution',
          'Documentation includes idempotency guarantees and key format',
        ],
        subtasks: [
          {
            title: 'Design idempotency key strategy',
            description: 'Define idempotency key format, storage, and validation approach',
          },
          {
            title: 'Implement idempotency mechanisms',
            description: 'Add idempotency keys, storage, and validation logic',
          },
          {
            title: 'Test idempotency under concurrency',
            description: 'Verify operations are truly idempotent under concurrent execution',
          },
          {
            title: 'Document idempotency guarantees',
            description: 'Document key format, storage TTL, and idempotency scope',
          },
        ],
      },
      {
        title: 'Error Handling & Retry Policy',
        description: 'Implement robust error handling with configurable retry logic and backoff',
        acceptanceCriteria: [
          'Error handling covers all failure scenarios with appropriate classification',
          'Retry policy is configurable: max retries (3), exponential backoff (1s, 2s, 4s)',
          'Retry logic distinguishes between retryable and non-retryable errors',
          'Error logging and monitoring captures all failure types',
        ],
        subtasks: [
          {
            title: 'Design error classification',
            description: 'Define error types: provider errors, payload errors, infrastructure errors',
          },
          {
            title: 'Implement retry logic with backoff',
            description: 'Add exponential backoff retry mechanism (max 3 retries, 1s/2s/4s intervals)',
          },
          {
            title: 'Add error monitoring',
            description: 'Implement error tracking, alerting, and dashboard visualization',
          },
          {
            title: 'Document retry policy',
            description: 'Document retry behavior, backoff strategy, and error classification',
          },
        ],
      },
      {
        title: 'Dead-Letter Queue Handling',
        description: 'Implement dead-letter queue for failed messages with manual review capability',
        acceptanceCriteria: [
          'Dead-letter queue is configured and operational',
          'Failed messages are routed to DLQ after max retries',
          'DLQ messages are visible and can be manually reviewed',
          'DLQ replay mechanism is available for reprocessing',
        ],
        subtasks: [
          {
            title: 'Configure dead-letter queue',
            description: 'Set up DLQ infrastructure and routing rules',
          },
          {
            title: 'Implement DLQ routing',
            description: 'Route failed messages to DLQ after retry exhaustion',
          },
          {
            title: 'Create DLQ monitoring',
            description: 'Add dashboard and alerts for DLQ message count',
          },
          {
            title: 'Implement DLQ replay',
            description: 'Create mechanism to replay DLQ messages after fixes',
          },
        ],
      },
      {
        title: 'Delivery Guarantees',
        description: 'Define and implement delivery guarantees per channel (at-least-once vs exactly-once)',
        acceptanceCriteria: [
          'Delivery guarantee is defined for each channel',
          'At-least-once delivery is implemented with idempotency',
          'Exactly-once delivery is implemented where required',
          'Guarantees are tested and validated',
        ],
        subtasks: [
          {
            title: 'Define delivery guarantees',
            description: 'Specify at-least-once vs exactly-once per channel',
          },
          {
            title: 'Implement at-least-once delivery',
            description: 'Ensure messages are delivered at least once with idempotency',
          },
          {
            title: 'Implement exactly-once where required',
            description: 'Add exactly-once semantics for critical channels',
          },
          {
            title: 'Test delivery guarantees',
            description: 'Validate delivery guarantees under failure scenarios',
          },
        ],
      },
    ],
  })

  // Epic 3: Observability & Operations
  epics.push({
    title: 'Observability & Operations',
    description: 'Implement comprehensive observability and operational capabilities with explicit metrics and alerts',
    scope: [
      'Structured logging and log aggregation',
      'Metrics collection and visualization',
      'Distributed tracing',
      'Alerting with thresholds',
      'Operational dashboards',
      'On-call ownership and procedures',
      'Runbooks for common scenarios',
    ],
    risks: [
      'Insufficient observability may delay issue detection',
      'Missing metrics may impact performance optimization',
      'Poor alerting may cause delayed incident response',
      'Lack of runbooks may slow incident resolution',
    ],
    milestones: [
      'Logging infrastructure operational with structured logs',
      'Key metrics instrumented and visualized',
      'Alerting rules configured with appropriate thresholds',
      'Dashboards created and accessible to on-call',
      'Runbooks documented and reviewed',
    ],
    stories: [
      {
        title: 'Logging & Monitoring',
        description: 'Set up comprehensive structured logging and monitoring',
        acceptanceCriteria: [
          'All services emit structured logs in consistent format',
          'Key metrics are collected: delivery rate, latency (p50/p95/p99), failure rate',
          'Monitoring dashboards are available and accessible',
          'Log retention policy is defined and implemented',
        ],
        subtasks: [
          {
            title: 'Configure structured logging',
            description: 'Set up log aggregation, storage, and structured log format',
          },
          {
            title: 'Instrument application metrics',
            description: 'Add metrics for delivery rate, latency percentiles, failure rates',
          },
          {
            title: 'Create monitoring dashboards',
            description: 'Build dashboards for delivery metrics, latency, and error rates',
          },
          {
            title: 'Define log retention',
            description: 'Set log retention policy (30 days) and archival',
          },
        ],
      },
      {
        title: 'Alerting & Thresholds',
        description: 'Configure alerting with explicit thresholds and on-call procedures',
        acceptanceCriteria: [
          'Alert thresholds are defined: delivery rate <95%, latency p99 >5s, error rate >1%',
          'Critical alerts are configured and tested',
          'On-call rotation and escalation procedures are documented',
          'Alert noise is minimized with appropriate thresholds',
        ],
        subtasks: [
          {
            title: 'Define alert thresholds',
            description: 'Set thresholds: delivery rate <95%, latency p99 >5s, error rate >1%',
          },
          {
            title: 'Configure alerting rules',
            description: 'Set up alerts for critical conditions with appropriate channels',
          },
          {
            title: 'Document on-call procedures',
            description: 'Create on-call rotation, escalation, and response procedures',
          },
          {
            title: 'Test alerting',
            description: 'Verify alerts trigger correctly and reach on-call',
          },
        ],
      },
      {
        title: 'Operational Runbooks',
        description: 'Create runbooks for common operational scenarios',
        acceptanceCriteria: [
          'Runbooks exist for: deployment, rollback, incident response, DLQ processing',
          'Runbooks are accessible to on-call engineers',
          'Runbooks are tested and validated',
        ],
        subtasks: [
          {
            title: 'Create deployment runbook',
            description: 'Document deployment procedures and validation steps',
          },
          {
            title: 'Create rollback runbook',
            description: 'Document rollback procedures and validation',
          },
          {
            title: 'Create incident response runbook',
            description: 'Document incident detection, response, and resolution procedures',
          },
          {
            title: 'Create DLQ processing runbook',
            description: 'Document DLQ message review and replay procedures',
          },
        ],
      },
    ],
  })

  // Epic 4: Migration & Cutover Strategy
  const hasMigration = intake.systemsAffected && intake.systemsAffected.length > 0
  if (hasMigration || intake.systemsAffected) {
    const systems = intake.systemsAffected
      ? intake.systemsAffected.split(',').map((s) => s.trim())
      : ['existing systems']

    epics.push({
      title: 'Migration & Cutover Strategy',
      description: `Migrate data and functionality from ${systems.join(', ')} with zero-downtime cutover using shadow traffic and dual-run approach`,
      scope: [
        'Migration strategy with shadow traffic approach',
        'Dual-run validation period',
        'Idempotency key strategy for migration',
        'Cutover criteria definition ("safe to switch" conditions)',
        'Rollback triggers and rollback execution steps',
        'Data migration execution with validation',
        'Post-migration validation',
      ],
      risks: [
        'Data loss or corruption during migration',
        'Cutover downtime may impact users',
        'Migration performance issues',
        'Rollback complexity and data consistency',
      ],
      milestones: [
        'Migration strategy approved with shadow traffic approach',
        'Dual-run period completed with validation',
        'Cutover criteria met and approved',
        'Production migration completed successfully',
        'Post-migration validation passed',
      ],
      stories: [
        {
          title: 'Shadow Traffic & Dual-Run Strategy',
          description: 'Implement shadow traffic and dual-run approach for safe migration',
          acceptanceCriteria: [
            'Shadow traffic is routed to new system alongside existing system',
            'Dual-run period is defined (minimum 7 days)',
            'Results are compared between old and new systems',
            'Discrepancies are identified and resolved before cutover',
          ],
          subtasks: [
            {
              title: 'Design shadow traffic routing',
              description: 'Define how to route traffic to both old and new systems',
            },
            {
              title: 'Implement dual-run validation',
              description: 'Set up comparison and validation between old and new system outputs',
            },
            {
              title: 'Define dual-run period',
              description: 'Establish minimum dual-run period (7 days) and success criteria',
            },
            {
              title: 'Create comparison dashboard',
              description: 'Build dashboard to compare old vs new system results',
            },
          ],
        },
        {
          title: 'Idempotency Key Strategy for Migration',
          description: 'Define and implement idempotency key strategy for migration operations',
          acceptanceCriteria: [
            'Idempotency keys are defined for all migration operations',
            'Keys are stored and validated to prevent duplicate processing',
            'Migration can be safely retried without data duplication',
          ],
          subtasks: [
            {
              title: 'Design migration idempotency keys',
              description: 'Define key format: source_record_id + migration_batch_id',
            },
            {
              title: 'Implement idempotency validation',
              description: 'Add idempotency checks before processing each migration record',
            },
            {
              title: 'Test migration idempotency',
              description: 'Verify migration can be retried without duplicates',
            },
          ],
        },
        {
          title: 'Cutover Criteria Definition',
          description: 'Define explicit "safe to switch" criteria for cutover execution',
          acceptanceCriteria: [
            'Cutover criteria are explicitly defined and documented',
            'All criteria must be met before cutover approval',
            'Criteria include: dual-run validation passed, error rate <0.1%, latency acceptable',
          ],
          subtasks: [
            {
              title: 'Define cutover criteria',
              description: 'Specify: dual-run 7+ days, error rate <0.1%, latency p99 <5s, all tests passing',
            },
            {
              title: 'Create cutover checklist',
              description: 'Document all criteria that must be met before cutover',
            },
            {
              title: 'Implement criteria validation',
              description: 'Automate validation of cutover criteria',
            },
          ],
        },
        {
          title: 'Rollback Triggers & Execution',
          description: 'Define rollback triggers and step-by-step rollback execution procedures',
          acceptanceCriteria: [
            'Rollback triggers are explicitly defined',
            'Rollback steps are documented and tested',
            'Rollback can be executed within 15 minutes',
            'Data consistency is maintained during rollback',
          ],
          subtasks: [
            {
              title: 'Define rollback triggers',
              description: 'Specify: error rate >1%, data corruption detected, critical bug found',
            },
            {
              title: 'Document rollback steps',
              description: 'Create step-by-step rollback procedure with validation',
            },
            {
              title: 'Test rollback procedure',
              description: 'Execute rollback in test environment and validate',
            },
            {
              title: 'Create rollback runbook',
              description: 'Document rollback procedure for on-call execution',
            },
          ],
        },
        {
          title: 'Migration Execution',
          description: 'Execute data migration with validation and monitoring',
          acceptanceCriteria: [
            'Migration completed successfully with all records processed',
            'Data integrity validated with comparison checks',
            'Performance meets requirements',
            'Migration can be rolled back if needed',
          ],
          subtasks: [
            {
              title: 'Execute test migration',
              description: 'Run migration in test environment with full validation',
            },
            {
              title: 'Validate migrated data',
              description: 'Verify data completeness, integrity, and consistency',
            },
            {
              title: 'Execute production migration',
              description: 'Run production migration with monitoring and validation',
            },
            {
              title: 'Post-migration validation',
              description: 'Validate all data and functionality after migration',
            },
          ],
        },
        {
          title: 'Cutover Execution',
          description: 'Execute zero-downtime cutover with monitoring and rollback readiness',
          acceptanceCriteria: [
            'Cutover completed with zero downtime',
            'All systems operational and validated',
            'User impact is zero or minimal',
            'Rollback is ready if needed',
          ],
          subtasks: [
            {
              title: 'Execute cutover',
              description: 'Perform cutover with real-time monitoring',
            },
            {
              title: 'Validate post-cutover',
              description: 'Verify all systems functioning correctly after cutover',
            },
            {
              title: 'Monitor for issues',
              description: 'Intensive monitoring for 24 hours post-cutover',
            },
          ],
        },
      ],
    })
  }

  // Epic 5: Security & Compliance
  epics.push({
    title: 'Security & Compliance',
    description: 'Implement security controls and ensure compliance requirements with explicit PII handling and audit logging',
    scope: [
      'Authentication and authorization',
      'Data encryption at rest and in transit',
      'PII handling and masking',
      'Payload masking for logs',
      'Audit logging',
      'Access control and review',
      'Security audit and testing',
      'Compliance validation',
    ],
    risks: [
      'Security vulnerabilities may be discovered',
      'Compliance requirements may change',
      'PII exposure in logs may cause compliance violations',
      'Insufficient audit logging may impact compliance',
    ],
    milestones: [
      'Security controls implemented and tested',
      'PII handling and masking operational',
      'Audit logging captures all required events',
      'Security audit completed',
      'Compliance review passed',
    ],
    stories: [
      {
        title: 'PII Handling & Payload Masking',
        description: 'Implement PII detection, handling, and payload masking for logs',
        acceptanceCriteria: [
          'PII is detected and handled according to policy',
          'Payloads containing PII are masked in logs',
          'PII handling is documented and reviewed',
          'Masking rules are configurable and tested',
        ],
        subtasks: [
          {
            title: 'Define PII detection rules',
            description: 'Identify PII fields: SSN, email, phone, address, etc.',
          },
          {
            title: 'Implement payload masking',
            description: 'Mask PII fields in logs and error messages',
          },
          {
            title: 'Test PII masking',
            description: 'Verify PII is properly masked in all log outputs',
          },
          {
            title: 'Document PII handling',
            description: 'Document PII handling policy and masking approach',
          },
        ],
      },
      {
        title: 'Audit Logging',
        description: 'Implement comprehensive audit logging for compliance',
        acceptanceCriteria: [
          'All security-relevant events are logged: access, changes, failures',
          'Audit logs are tamper-proof and retained for compliance period',
          'Audit log access is restricted and monitored',
          'Audit logs are searchable and queryable',
        ],
        subtasks: [
          {
            title: 'Define audit events',
            description: 'Identify all events requiring audit logging',
          },
          {
            title: 'Implement audit logging',
            description: 'Add audit logging for all security-relevant events',
          },
          {
            title: 'Secure audit logs',
            description: 'Ensure audit logs are tamper-proof and access-controlled',
          },
          {
            title: 'Configure audit retention',
            description: 'Set audit log retention per compliance requirements',
          },
        ],
      },
      {
        title: 'Access Control & Review',
        description: 'Implement access control with regular review checkpoints',
        acceptanceCriteria: [
          'Access control is implemented with principle of least privilege',
          'Access review checkpoints are scheduled (quarterly)',
          'Access changes are logged and audited',
          'Access revocation procedures are documented',
        ],
        subtasks: [
          {
            title: 'Implement access control',
            description: 'Add role-based access control with least privilege',
          },
          {
            title: 'Schedule access reviews',
            description: 'Set up quarterly access review process',
          },
          {
            title: 'Document access procedures',
            description: 'Document access grant, review, and revocation procedures',
          },
          {
            title: 'Implement access audit',
            description: 'Log all access grants, changes, and revocations',
          },
        ],
      },
      {
        title: 'Security Implementation',
        description: 'Implement security controls and authentication',
        acceptanceCriteria: [
          'Authentication and authorization are implemented',
          'Data encryption is in place (at rest and in transit)',
          'Security best practices are followed',
          'Security testing is completed',
        ],
        subtasks: [
          {
            title: 'Implement authentication',
            description: 'Add user authentication and authorization',
          },
          {
            title: 'Add data encryption',
            description: 'Encrypt sensitive data at rest and in transit',
          },
          {
            title: 'Security testing',
            description: 'Conduct security testing and vulnerability scanning',
          },
        ],
      },
      {
        title: 'Compliance Review',
        description: 'Ensure compliance with regulations and standards',
        acceptanceCriteria: [
          'Compliance requirements are identified and documented',
          'Compliance controls are implemented',
          'Compliance validation is complete',
          'Compliance review checkpoints are scheduled',
        ],
        subtasks: [
          {
            title: 'Review compliance requirements',
            description: 'Identify applicable regulations and standards',
          },
          {
            title: 'Implement compliance controls',
            description: 'Add necessary compliance features and controls',
          },
          {
            title: 'Validate compliance',
            description: 'Verify compliance requirements are met',
          },
          {
            title: 'Schedule compliance reviews',
            description: 'Set up quarterly compliance review checkpoints',
          },
        ],
      },
    ],
  })

  // Epic 6: Deployment & Rollout
  epics.push({
    title: 'Deployment & Rollout',
    description: `Deploy ${intake.name} to production with feature flags, phased rollout, and kill-switch capability`,
    scope: [
      'Deployment automation with feature flags',
      'Feature flag strategy and management',
      'Phased rollout plan with validation gates',
      'Post-deployment validation',
      'Kill-switch / rollback execution',
      'Production monitoring and alerting',
    ],
    risks: [
      'Deployment failures may cause downtime',
      'Rollout issues may impact users',
      'Feature flags may be misconfigured',
      'Post-deployment issues may require immediate rollback',
    ],
    milestones: [
      'Deployment automation complete with feature flags',
      'Feature flag strategy approved',
      'Phased rollout plan approved',
      'Production deployment successful',
      'Post-deployment validation passed',
      'Kill-switch tested and ready',
    ],
    stories: [
      {
        title: 'Feature Flag Strategy',
        description: 'Design and implement feature flag strategy for safe deployment',
        acceptanceCriteria: [
          'Feature flags are implemented for all new functionality',
          'Flags can be toggled without deployment',
          'Flag configuration is versioned and audited',
          'Flag rollback is tested and documented',
        ],
        subtasks: [
          {
            title: 'Design feature flag architecture',
            description: 'Define flag structure, storage, and evaluation',
          },
          {
            title: 'Implement feature flags',
            description: 'Add feature flag infrastructure and SDK',
          },
          {
            title: 'Create flag management UI',
            description: 'Build UI for toggling flags and viewing flag state',
          },
          {
            title: 'Document flag strategy',
            description: 'Document flag naming, lifecycle, and rollback procedures',
          },
        ],
      },
      {
        title: 'Phased Rollout Plan',
        description: 'Define and execute phased rollout with validation gates',
        acceptanceCriteria: [
          'Phased rollout plan is defined: 1% → 10% → 50% → 100%',
          'Validation gates are defined for each phase',
          'Each phase is monitored for 24 hours before proceeding',
          'Rollback is available at each phase',
        ],
        subtasks: [
          {
            title: 'Define rollout phases',
            description: 'Specify phases: 1% (internal), 10% (beta), 50% (gradual), 100% (full)',
          },
          {
            title: 'Define validation gates',
            description: 'Specify success criteria for each phase: error rate <0.5%, latency acceptable',
          },
          {
            title: 'Implement phased rollout',
            description: 'Add feature flag configuration for phased rollout',
          },
          {
            title: 'Create rollout dashboard',
            description: 'Build dashboard to monitor rollout progress and metrics',
          },
        ],
      },
      {
        title: 'Post-Deployment Validation',
        description: 'Implement automated post-deployment validation',
        acceptanceCriteria: [
          'Automated validation runs immediately after deployment',
          'Validation checks: health, functionality, performance',
          'Validation results are visible and actionable',
          'Failed validation triggers alert',
        ],
        subtasks: [
          {
            title: 'Define validation checks',
            description: 'Specify: health endpoints, smoke tests, performance checks',
          },
          {
            title: 'Implement validation automation',
            description: 'Automate validation execution post-deployment',
          },
          {
            title: 'Create validation dashboard',
            description: 'Build dashboard showing validation results',
          },
          {
            title: 'Configure validation alerts',
            description: 'Alert on validation failures',
          },
        ],
      },
      {
        title: 'Kill-Switch / Rollback Execution',
        description: 'Implement kill-switch for immediate rollback capability',
        acceptanceCriteria: [
          'Kill-switch can disable feature within 1 minute',
          'Rollback can be executed within 15 minutes',
          'Kill-switch is tested and documented',
          'On-call has access to kill-switch',
        ],
        subtasks: [
          {
            title: 'Implement kill-switch',
            description: 'Add feature flag to immediately disable functionality',
          },
          {
            title: 'Test kill-switch',
            description: 'Verify kill-switch works and disables feature immediately',
          },
          {
            title: 'Document kill-switch procedure',
            description: 'Create runbook for kill-switch execution',
          },
          {
            title: 'Test rollback execution',
            description: 'Verify full rollback can be executed within 15 minutes',
          },
        ],
      },
      {
        title: 'Deployment Automation',
        description: 'Automate deployment processes with validation',
        acceptanceCriteria: [
          'Deployment is fully automated with quality gates',
          'Rollback procedures are automated',
          'Deployment is tested and validated',
          'Deployment logs are captured and auditable',
        ],
        subtasks: [
          {
            title: 'Create deployment scripts',
            description: 'Automate deployment process with validation',
          },
          {
            title: 'Implement rollback automation',
            description: 'Automate rollback procedures',
          },
          {
            title: 'Test deployment process',
            description: 'Validate deployment in test environments',
          },
          {
            title: 'Document deployment procedures',
            description: 'Create deployment runbook',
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
