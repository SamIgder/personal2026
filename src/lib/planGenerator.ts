interface ProjectIntake {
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

interface PlanQuestionnaire {
  complexity: 'S' | 'M' | 'L'
  dataMigration: 'Y' | 'N'
  securityImpact: 'Y' | 'N'
  rolloutStrategy: string
}

export interface Subtask {
  title: string
  description: string
  doneChecklist: string[]
}

export interface Story {
  title: string
  description: string
  acceptanceCriteria: string[]
  testNotes: string[]
  observability: string[]
  rollout: string[]
  dependencies: string[]
  subtasks: Subtask[]
}

export interface Epic {
  title: string
  description: string
  scope: string[]
  milestones: string[]
  dependencies: string[]
  risks: string[]
  links: string[]
  rolloutPlan: string[]
  definitionOfDone: string[]
  stories: Story[]
}

export interface Plan {
  epics: Epic[]
  assumptions: string[]
  openQuestions: string[]
  requiredReviews: string[]
  aiId: string
  confidence: 'High' | 'Medium' | 'Low'
}

export function generatePlan(
  intake: ProjectIntake,
  questionnaire: PlanQuestionnaire,
  intakeId: string
): Plan {
  const timestamp = Date.now()
  const aiId = `${intakeId}-${timestamp}`
  
  // Determine confidence level
  let confidence: 'High' | 'Medium' | 'Low' = 'High'
  const missingFields: string[] = []
  if (!intake.stakeholders) missingFields.push('stakeholders')
  if (!intake.systemsAffected) missingFields.push('systemsAffected')
  if (!intake.timeline) missingFields.push('timeline')
  if (!intake.risks) missingFields.push('risks')
  if (!intake.designLinks) missingFields.push('designLinks')
  
  if (missingFields.length > 3) confidence = 'Low'
  else if (missingFields.length > 1) confidence = 'Medium'

  // Build assumptions and open questions
  const assumptions: string[] = []
  const openQuestions: string[] = []
  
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

  // Determine required reviews based on questionnaire
  const requiredReviews: string[] = ['TPO']
  if (questionnaire.securityImpact === 'Y') requiredReviews.push('Security')
  if (questionnaire.complexity === 'L' || questionnaire.dataMigration === 'Y') {
    requiredReviews.push('Architecture')
  }
  requiredReviews.push('QA', 'Product')

  const epics: Epic[] = []
  const systems = intake.systemsAffected
    ? intake.systemsAffected.split(',').map((s) => s.trim())
    : []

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
    milestones: [
      'Requirements document approved',
      'Technical design approved',
      'Project kickoff completed',
    ],
    dependencies: ['Access to existing systems', 'Stakeholder availability'],
    risks: [
      'Incomplete requirements may lead to scope creep',
      'Unidentified dependencies may cause delays',
      intake.risks || 'Timeline constraints may impact quality',
    ],
    links: intake.designLinks ? [intake.designLinks] : [],
    rolloutPlan: ['N/A - Planning phase'],
    definitionOfDone: [
      'All requirements documented and approved',
      'Technical design reviewed and approved',
      'Project plan created and shared',
      'Team aligned on approach',
    ],
    stories: [
      {
        title: 'Requirements Analysis',
        description: `Analyze the problem statement and define comprehensive requirements for ${intake.name}`,
        acceptanceCriteria: [
          'Given the problem statement, When requirements are analyzed, Then all functional and non-functional requirements are documented',
          'Given the goals, When success criteria are defined, Then measurable success metrics are established',
          'Given the constraints, When non-goals are identified, Then scope boundaries are clearly defined',
        ],
        testNotes: [
          'Review requirements document for completeness',
          'Validate requirements align with problem statement',
          'Verify success criteria are measurable',
        ],
        observability: [
          'Track requirements completion percentage',
          'Monitor requirement changes and approvals',
        ],
        rollout: ['N/A - Planning phase'],
        dependencies: ['Stakeholder interviews', 'System documentation'],
        subtasks: [
          {
            title: 'Document current state',
            description: 'Capture existing system behavior and pain points',
            doneChecklist: [
              'Current state documented',
              'Pain points identified',
              'Stakeholder feedback collected',
            ],
          },
          {
            title: 'Define success criteria',
            description: `Based on goals: ${intake.goals.substring(0, 80)}...`,
            doneChecklist: [
              'Success metrics defined',
              'KPIs established',
              'Baseline measurements captured',
            ],
          },
          {
            title: 'Identify constraints',
            description: intake.nonGoals
              ? `Non-goals: ${intake.nonGoals}`
              : 'Document technical and business constraints',
            doneChecklist: [
              'Technical constraints documented',
              'Business constraints documented',
              'Non-goals clearly defined',
            ],
          },
        ],
      },
      {
        title: 'Technical Design',
        description: 'Create technical design documents and architecture',
        acceptanceCriteria: [
          'Given the requirements, When technical design is created, Then architecture diagrams and specifications are documented',
          'Given the systems affected, When integrations are designed, Then API contracts and data flows are defined',
          'Given the design, When reviewed by architecture team, Then design is approved',
        ],
        testNotes: [
          'Review design for scalability',
          'Validate design meets non-functional requirements',
          'Verify design aligns with system constraints',
        ],
        observability: [
          'Track design review status',
          'Monitor design changes',
        ],
        rollout: ['N/A - Planning phase'],
        dependencies: ['Requirements document', 'System architecture knowledge'],
        subtasks: [
          {
            title: 'Create architecture diagram',
            description: 'Design system architecture and component interactions',
            doneChecklist: [
              'Architecture diagram created',
              'Component interactions documented',
              'Data flow diagrams created',
            ],
          },
          {
            title: 'Define API contracts',
            description: 'Document API specifications and data models',
            doneChecklist: [
              'API endpoints defined',
              'Request/response schemas documented',
              'Error handling specified',
            ],
          },
          {
            title: 'Review design with team',
            description: 'Conduct design review and incorporate feedback',
            doneChecklist: [
              'Design review scheduled',
              'Feedback collected',
              'Design updated based on feedback',
            ],
          },
        ],
      },
    ],
  })

  // Epic 2: Data Migration (if needed)
  if (questionnaire.dataMigration === 'Y') {
    epics.push({
      title: 'Data Migration',
      description: `Migrate data from existing systems${systems.length > 0 ? ` (${systems.join(', ')})` : ''}`,
      scope: [
        'Audit and analyze source data',
        'Design migration strategy',
        'Build and test migration scripts',
        'Execute data migration',
        'Validate migrated data',
      ],
      milestones: [
        'Migration strategy approved',
        'Migration scripts tested',
        'Data migration completed',
        'Data validation passed',
      ],
      dependencies: systems.length > 0 ? systems : ['Source system access'],
      risks: [
        'Data quality issues in source system',
        'Migration downtime may impact users',
        'Data loss or corruption during migration',
        'Performance issues during migration',
      ],
      links: [],
      rolloutPlan: [
        'Execute migration in test environment',
        'Validate test migration',
        'Schedule production migration window',
        'Execute production migration',
        'Monitor and validate',
      ],
      definitionOfDone: [
        'All data migrated successfully',
        'Data validation passed',
        'Migration rollback plan tested',
        'Documentation updated',
      ],
      stories: [
        {
          title: 'Migration Planning',
          description: 'Plan data migration strategy and approach',
          acceptanceCriteria: [
            'Given source data, When migration strategy is defined, Then migration approach is documented',
            'Given data schema, When mapping is created, Then source to target mapping is complete',
            'Given migration plan, When reviewed, Then plan is approved',
          ],
          testNotes: [
            'Review migration strategy for completeness',
            'Validate data mapping accuracy',
            'Test migration scripts in sandbox',
          ],
          observability: [
            'Track migration planning progress',
            'Monitor data mapping completeness',
          ],
          rollout: ['N/A - Planning phase'],
          dependencies: ['Source system access', 'Target system design'],
          subtasks: [
            {
              title: 'Audit source data',
              description: 'Analyze source data structure and quality',
              doneChecklist: [
                'Data structure documented',
                'Data quality assessed',
                'Data volume estimated',
              ],
            },
            {
              title: 'Map data schema',
              description: 'Create mapping between source and target schemas',
              doneChecklist: [
                'Schema mapping created',
                'Transformation rules defined',
                'Mapping validated',
              ],
            },
            {
              title: 'Define migration scripts',
              description: 'Design and document migration procedures',
              doneChecklist: [
                'Migration scripts designed',
                'Migration procedures documented',
                'Rollback procedures defined',
              ],
            },
          ],
        },
        {
          title: 'Migration Execution',
          description: 'Execute data migration with validation',
          acceptanceCriteria: [
            'Given migration scripts, When executed, Then data is migrated successfully',
            'Given migrated data, When validated, Then data integrity is confirmed',
            'Given migration errors, When handled, Then errors are resolved',
          ],
          testNotes: [
            'Test migration in non-production environment',
            'Validate data completeness',
            'Verify data integrity',
            'Test rollback procedures',
          ],
          observability: [
            'Monitor migration progress',
            'Track migration errors',
            'Measure migration performance',
          ],
          rollout: [
            'Execute in test environment',
            'Validate test migration',
            'Execute production migration',
            'Monitor and validate',
          ],
          dependencies: ['Migration scripts', 'Test environment', 'Production access'],
          subtasks: [
            {
              title: 'Run migration scripts',
              description: 'Execute migration in test environment',
              doneChecklist: [
                'Test migration executed',
                'Migration logs reviewed',
                'Issues identified and documented',
              ],
            },
            {
              title: 'Validate migrated data',
              description: 'Verify data integrity and completeness',
              doneChecklist: [
                'Data validation tests passed',
                'Data completeness verified',
                'Data integrity confirmed',
              ],
            },
            {
              title: 'Handle migration errors',
              description: 'Resolve any data migration issues',
              doneChecklist: [
                'Errors identified and logged',
                'Error resolution plan created',
                'Errors resolved and re-validated',
              ],
            },
          ],
        },
      ],
    })
  }

  // Epic 3: Core Implementation
  epics.push({
    title: 'Core Implementation',
    description: `Implement core functionality for ${intake.name}`,
    scope: [
      'Backend services and APIs',
      'Frontend user interface',
      'System integrations',
      'Business logic implementation',
    ],
    milestones: [
      'Backend API complete',
      'Frontend UI complete',
      'Integration testing passed',
      'Feature complete',
    ],
    dependencies: systems.length > 0 ? systems : ['External APIs', 'Database'],
    risks: [
      'Scope creep may extend timeline',
      'Technical complexity may cause delays',
      'Integration issues may require rework',
      intake.risks || 'Resource constraints may impact delivery',
    ],
    links: intake.designLinks ? [intake.designLinks] : [],
    rolloutPlan: [
      'Deploy to development environment',
      'Deploy to staging environment',
      'Conduct staging validation',
      'Deploy to production',
    ],
    definitionOfDone: [
      'All features implemented',
      'Code reviewed and approved',
      'Unit tests passing (>80% coverage)',
      'Integration tests passing',
      'Documentation updated',
    ],
    stories: [
      {
        title: 'Backend Development',
        description: 'Develop backend services and APIs',
        acceptanceCriteria: [
          'Given requirements, When backend is implemented, Then all APIs are functional',
          'Given API contracts, When endpoints are created, Then they match specifications',
          'Given business logic, When implemented, Then it handles all use cases',
        ],
        testNotes: [
          'Unit test all business logic',
          'Integration test all API endpoints',
          'Load test critical endpoints',
        ],
        observability: [
          'API response times',
          'Error rates',
          'Request volumes',
        ],
        rollout: [
          'Deploy to dev environment',
          'Deploy to staging',
          'Validate in staging',
          'Deploy to production',
        ],
        dependencies: ['Database schema', 'External service APIs'],
        subtasks: [
          {
            title: 'Set up project structure',
            description: 'Initialize project and configure development environment',
            doneChecklist: [
              'Project initialized',
              'Development environment configured',
              'CI/CD pipeline set up',
            ],
          },
          {
            title: 'Implement core business logic',
            description: `Build features to address: ${intake.goals.substring(0, 100)}...`,
            doneChecklist: [
              'Business logic implemented',
              'Unit tests written',
              'Code reviewed',
            ],
          },
          {
            title: 'Create API endpoints',
            description: 'Implement REST/GraphQL endpoints',
            doneChecklist: [
              'All endpoints implemented',
              'API documentation updated',
              'Integration tests passing',
            ],
          },
          ...(questionnaire.complexity === 'L'
            ? [
                {
                  title: 'Add advanced features',
                  description: 'Implement complex business rules and edge cases',
                  doneChecklist: [
                    'Advanced features implemented',
                    'Edge cases handled',
                    'Performance optimized',
                  ],
                },
              ]
            : []),
        ],
      },
      {
        title: 'Frontend Development',
        description: 'Build user interface and interactions',
        acceptanceCriteria: [
          'Given design mockups, When UI is implemented, Then it matches design specifications',
          'Given user flows, When implemented, Then all flows are functional',
          'Given error scenarios, When handled, Then appropriate error messages are shown',
        ],
        testNotes: [
          'Test all user flows',
          'Validate responsive design',
          'Test error handling',
          'Cross-browser testing',
        ],
        observability: [
          'User interaction events',
          'Error rates',
          'Page load times',
        ],
        rollout: [
          'Deploy to dev environment',
          'Deploy to staging',
          'User acceptance testing',
          'Deploy to production',
        ],
        dependencies: ['Backend APIs', 'Design mockups'],
        subtasks: [
          {
            title: 'Create UI components',
            description: 'Build reusable UI components',
            doneChecklist: [
              'Component library created',
              'Components documented',
              'Components tested',
            ],
          },
          {
            title: 'Implement user flows',
            description: 'Develop user-facing features and workflows',
            doneChecklist: [
              'All user flows implemented',
              'User flows tested',
              'Accessibility validated',
            ],
          },
          {
            title: 'Add error handling',
            description: 'Implement error states and user feedback',
            doneChecklist: [
              'Error states implemented',
              'User feedback mechanisms added',
              'Error handling tested',
            ],
          },
        ],
      },
      {
        title: 'Integration',
        description: 'Integrate with existing systems',
        acceptanceCriteria: [
          'Given system integrations, When implemented, Then all integrations are functional',
          'Given API contracts, When integrated, Then contracts are respected',
          'Given error scenarios, When handled, Then appropriate fallbacks are in place',
        ],
        testNotes: [
          'Test all integrations',
          'Validate data flows',
          'Test error handling and retries',
        ],
        observability: [
          'Integration success rates',
          'Integration latency',
          'Error rates',
        ],
        rollout: [
          'Test integrations in dev',
          'Validate in staging',
          'Enable in production',
        ],
        dependencies: systems.length > 0 ? systems : ['External APIs'],
        subtasks: [
          {
            title: 'Integrate with affected systems',
            description: intake.systemsAffected
              ? `Connect with: ${intake.systemsAffected}`
              : 'Integrate with required systems',
            doneChecklist: [
              'Integrations implemented',
              'Integration tests passing',
              'Error handling in place',
            ],
          },
          {
            title: 'Test integrations',
            description: 'Verify system integrations work correctly',
            doneChecklist: [
              'Integration tests written',
              'Integration tests passing',
              'End-to-end tests passing',
            ],
          },
        ],
      },
    ],
  })

  // Epic 4: Security & Compliance (if needed)
  if (questionnaire.securityImpact === 'Y') {
    epics.push({
      title: 'Security & Compliance',
      description: 'Implement security measures and compliance requirements',
      scope: [
        'Authentication and authorization',
        'Data encryption',
        'Security audit',
        'Compliance review',
      ],
      milestones: [
        'Security controls implemented',
        'Security audit completed',
        'Compliance review passed',
      ],
      dependencies: ['Security team review', 'Compliance requirements'],
      risks: [
        'Security vulnerabilities may be discovered',
        'Compliance requirements may change',
        'Security implementation may impact performance',
      ],
      links: [],
      rolloutPlan: [
        'Implement security controls',
        'Conduct security audit',
        'Address security findings',
        'Complete compliance review',
      ],
      definitionOfDone: [
        'All security controls implemented',
        'Security audit passed',
        'Compliance requirements met',
        'Security documentation updated',
      ],
      stories: [
        {
          title: 'Security Implementation',
          description: 'Add security controls and authentication',
          acceptanceCriteria: [
            'Given security requirements, When implemented, Then all controls are in place',
            'Given authentication, When implemented, Then it follows security best practices',
            'Given data encryption, When implemented, Then sensitive data is encrypted',
          ],
          testNotes: [
            'Security testing',
            'Penetration testing',
            'Vulnerability scanning',
          ],
          observability: [
            'Security event logs',
            'Authentication success/failure rates',
            'Encryption status',
          ],
          rollout: [
            'Implement in dev',
            'Security review',
            'Deploy to staging',
            'Security audit',
            'Deploy to production',
          ],
          dependencies: ['Security requirements', 'Security team'],
          subtasks: [
            {
              title: 'Implement authentication',
              description: 'Add user authentication and authorization',
              doneChecklist: [
                'Authentication implemented',
                'Authorization rules defined',
                'Security tested',
              ],
            },
            {
              title: 'Add data encryption',
              description: 'Encrypt sensitive data at rest and in transit',
              doneChecklist: [
                'Encryption at rest implemented',
                'Encryption in transit implemented',
                'Encryption keys managed securely',
              ],
            },
            {
              title: 'Security audit',
              description: 'Conduct security review and penetration testing',
              doneChecklist: [
                'Security review completed',
                'Penetration testing completed',
                'Findings addressed',
              ],
            },
          ],
        },
        {
          title: 'Compliance Review',
          description: 'Ensure compliance with regulations',
          acceptanceCriteria: [
            'Given compliance requirements, When reviewed, Then all requirements are met',
            'Given regulations, When assessed, Then compliance is confirmed',
          ],
          testNotes: [
            'Compliance checklist review',
            'Regulatory requirement validation',
          ],
          observability: [
            'Compliance status',
            'Compliance review dates',
          ],
          rollout: ['N/A - Review phase'],
          dependencies: ['Compliance requirements', 'Compliance team'],
          subtasks: [
            {
              title: 'Review compliance requirements',
              description: 'Identify applicable regulations and standards',
              doneChecklist: [
                'Requirements identified',
                'Compliance checklist created',
                'Requirements documented',
              ],
            },
            {
              title: 'Implement compliance controls',
              description: 'Add necessary compliance features',
              doneChecklist: [
                'Controls implemented',
                'Compliance validated',
                'Documentation updated',
              ],
            },
          ],
        },
      ],
    })
  }

  // Epic 5: Testing & Quality Assurance
  epics.push({
    title: 'Testing & Quality Assurance',
    description: 'Comprehensive testing and quality assurance',
    scope: [
      'Unit testing',
      'Integration testing',
      'User acceptance testing',
      'Performance testing',
    ],
    milestones: [
      'Unit test coverage >80%',
      'Integration tests passing',
      'UAT completed',
      'Performance benchmarks met',
    ],
    dependencies: ['Test environments', 'Test data'],
    risks: [
      'Test coverage may be insufficient',
      'UAT feedback may require rework',
      'Performance issues may be discovered late',
    ],
    links: [],
    rolloutPlan: [
      'Execute unit tests',
      'Execute integration tests',
      'Conduct UAT',
      'Performance testing',
    ],
    definitionOfDone: [
      'All unit tests passing',
      'All integration tests passing',
      'UAT approved',
      'Performance benchmarks met',
      'Test documentation updated',
    ],
    stories: [
      {
        title: 'Unit Testing',
        description: 'Write and execute unit tests',
        acceptanceCriteria: [
          'Given code, When unit tests are written, Then coverage is >80%',
          'Given unit tests, When executed, Then all tests pass',
        ],
        testNotes: [
          'Review test coverage',
          'Validate test quality',
          'Ensure edge cases covered',
        ],
        observability: [
          'Test coverage percentage',
          'Test execution time',
          'Test failure rate',
        ],
        rollout: ['N/A - Testing phase'],
        dependencies: ['Code implementation'],
        subtasks: [
          {
            title: 'Write unit tests',
            description: 'Create unit tests for core functionality',
            doneChecklist: [
              'Unit tests written',
              'Test coverage >80%',
              'All tests passing',
            ],
          },
          {
            title: 'Achieve code coverage',
            description: 'Maintain high test coverage (>80%)',
            doneChecklist: [
              'Coverage target met',
              'Coverage report generated',
              'Gaps identified and addressed',
            ],
          },
        ],
      },
      {
        title: 'Integration Testing',
        description: 'Test system integrations',
        acceptanceCriteria: [
          'Given integrations, When tested, Then all integrations work correctly',
          'Given API contracts, When validated, Then contracts are respected',
        ],
        testNotes: [
          'Test all integrations',
          'Validate data flows',
          'Test error scenarios',
        ],
        observability: [
          'Integration test results',
          'Integration test coverage',
        ],
        rollout: ['N/A - Testing phase'],
        dependencies: ['System integrations', 'Test environments'],
        subtasks: [
          {
            title: 'Test API integrations',
            description: 'Verify API contracts and integrations',
            doneChecklist: [
              'API tests written',
              'API tests passing',
              'Contract validation passing',
            ],
          },
          {
            title: 'Test data flows',
            description: 'Validate end-to-end data processing',
            doneChecklist: [
              'Data flow tests written',
              'Data flow tests passing',
              'Data validation confirmed',
            ],
          },
        ],
      },
      {
        title: 'User Acceptance Testing',
        description: 'Conduct UAT with stakeholders',
        acceptanceCriteria: [
          'Given features, When UAT is conducted, Then all features are validated',
          'Given UAT feedback, When addressed, Then feedback is incorporated',
        ],
        testNotes: [
          'UAT test cases',
          'UAT execution',
          'UAT feedback review',
        ],
        observability: [
          'UAT progress',
          'UAT pass rate',
          'UAT feedback items',
        ],
        rollout: [
          'Prepare UAT environment',
          'Execute UAT',
          'Collect feedback',
          'Address feedback',
        ],
        dependencies: ['UAT environment', 'Stakeholder availability'],
        subtasks: [
          {
            title: 'Prepare UAT environment',
            description: 'Set up test environment and test data',
            doneChecklist: [
              'UAT environment ready',
              'Test data prepared',
              'UAT test cases prepared',
            ],
          },
          {
            title: 'Execute UAT',
            description: intake.stakeholders
              ? `Conduct UAT with: ${intake.stakeholders}`
              : 'Run user acceptance tests',
            doneChecklist: [
              'UAT executed',
              'Feedback collected',
              'UAT results documented',
            ],
          },
          {
            title: 'Address UAT feedback',
            description: 'Fix issues identified during UAT',
            doneChecklist: [
              'Feedback reviewed',
              'Issues prioritized',
              'Issues resolved',
            ],
          },
        ],
      },
    ],
  })

  // Epic 6: Deployment & Rollout
  const rolloutStories: Story[] = [
    {
      title: 'Deployment Preparation',
      description: 'Prepare for production deployment',
      acceptanceCriteria: [
        'Given deployment plan, When prepared, Then all deployment artifacts are ready',
        'Given rollback plan, When prepared, Then rollback procedures are tested',
      ],
      testNotes: [
        'Review deployment scripts',
        'Test rollback procedures',
        'Validate deployment checklist',
      ],
      observability: [
        'Deployment readiness status',
        'Deployment checklist completion',
      ],
      rollout: ['N/A - Preparation phase'],
      dependencies: ['Production environment', 'Deployment scripts'],
      subtasks: [
        {
          title: 'Set up production environment',
          description: 'Configure production infrastructure',
          doneChecklist: [
            'Production environment configured',
            'Infrastructure validated',
            'Monitoring set up',
          ],
        },
        {
          title: 'Create deployment scripts',
          description: 'Automate deployment process',
          doneChecklist: [
            'Deployment scripts created',
            'Scripts tested',
            'Documentation updated',
          ],
        },
        {
          title: 'Prepare rollback plan',
          description: 'Document rollback procedures',
          doneChecklist: [
            'Rollback plan documented',
            'Rollback procedures tested',
            'Rollback validated',
          ],
        },
      ],
    },
  ]

  if (questionnaire.rolloutStrategy.toLowerCase().includes('gradual') || questionnaire.rolloutStrategy.toLowerCase().includes('phased')) {
    rolloutStories.push({
      title: 'Phased Rollout',
      description: 'Execute gradual rollout strategy',
      acceptanceCriteria: [
        'Given phased rollout, When executed, Then each phase is successful',
        'Given monitoring, When reviewed, Then metrics indicate success',
      ],
      testNotes: [
        'Monitor each rollout phase',
        'Validate success metrics',
        'Review user feedback',
      ],
      observability: [
        'Rollout phase status',
        'User adoption metrics',
        'Error rates per phase',
      ],
      rollout: [
        'Deploy to pilot group',
        'Monitor and validate',
        'Expand to next phase',
        'Full rollout',
      ],
      dependencies: ['Pilot group identified', 'Monitoring in place'],
      subtasks: [
        {
          title: 'Deploy to pilot group',
          description: 'Release to small user group',
          doneChecklist: [
            'Pilot deployment completed',
            'Pilot group notified',
            'Monitoring enabled',
          ],
        },
        {
          title: 'Monitor and gather feedback',
          description: 'Track metrics and user feedback',
          doneChecklist: [
            'Metrics monitored',
            'Feedback collected',
            'Issues identified',
          ],
        },
        {
          title: 'Expand rollout',
          description: 'Gradually expand to full user base',
          doneChecklist: [
            'Next phase deployed',
            'Metrics validated',
            'Full rollout completed',
          ],
        },
      ],
    })
  } else {
    rolloutStories.push({
      title: 'Full Deployment',
      description: 'Deploy to all users',
      acceptanceCriteria: [
        'Given deployment, When executed, Then deployment is successful',
        'Given monitoring, When reviewed, Then system is healthy',
      ],
      testNotes: [
        'Monitor deployment',
        'Validate system health',
        'Review error rates',
      ],
      observability: [
        'Deployment status',
        'System health metrics',
        'Error rates',
      ],
      rollout: [
        'Execute deployment',
        'Monitor system health',
        'Validate deployment success',
      ],
      dependencies: ['Production environment', 'Monitoring'],
      subtasks: [
        {
          title: 'Execute deployment',
          description: 'Deploy to production environment',
          doneChecklist: [
            'Deployment executed',
            'Deployment logs reviewed',
            'Deployment validated',
          ],
        },
        {
          title: 'Monitor system health',
          description: 'Track performance and errors',
          doneChecklist: [
            'Monitoring enabled',
            'Metrics reviewed',
            'Health confirmed',
          ],
        },
        {
          title: 'Verify deployment success',
          description: 'Confirm all systems operational',
          doneChecklist: [
            'System health verified',
            'Key metrics validated',
            'Deployment confirmed successful',
          ],
        },
      ],
    })
  }

  epics.push({
    title: 'Deployment & Rollout',
    description: `Deploy ${intake.name} using ${questionnaire.rolloutStrategy} strategy`,
    scope: [
      'Production environment setup',
      'Deployment automation',
      'Rollout execution',
      'Post-deployment validation',
    ],
    milestones: [
      'Production environment ready',
      'Deployment scripts ready',
      'Deployment executed',
      'Rollout complete',
    ],
    dependencies: ['Production access', 'Deployment tools'],
    risks: [
      'Deployment failures may cause downtime',
      'Rollout issues may impact users',
      'Post-deployment issues may require rollback',
    ],
    links: [],
    rolloutPlan: questionnaire.rolloutStrategy.toLowerCase().includes('phased') || questionnaire.rolloutStrategy.toLowerCase().includes('gradual')
      ? [
          'Deploy to pilot group (10%)',
          'Monitor and validate',
          'Expand to 50%',
          'Monitor and validate',
          'Full rollout to 100%',
        ]
      : [
          'Deploy to production',
          'Monitor system health',
          'Validate deployment',
        ],
    definitionOfDone: [
      'Deployment successful',
      'System health validated',
      'Monitoring confirmed',
      'Rollback plan tested',
    ],
    stories: rolloutStories,
  })

  // Epic 7: Documentation & Handoff
  epics.push({
    title: 'Documentation & Handoff',
    description: 'Document system and hand off to operations',
    scope: [
      'Technical documentation',
      'User documentation',
      'Operational runbooks',
      'Knowledge transfer',
    ],
    milestones: [
      'Technical docs complete',
      'User docs complete',
      'Runbooks complete',
      'Handoff completed',
    ],
    dependencies: ['System implementation', 'Operations team'],
    risks: [
      'Incomplete documentation may impact operations',
      'Knowledge gaps may cause issues',
    ],
    links: [],
    rolloutPlan: ['N/A - Documentation phase'],
    definitionOfDone: [
      'All documentation complete',
      'Documentation reviewed',
      'Knowledge transfer completed',
      'Operations team trained',
    ],
    stories: [
      {
        title: 'Technical Documentation',
        description: 'Create technical documentation',
        acceptanceCriteria: [
          'Given system, When documented, Then all technical aspects are covered',
          'Given APIs, When documented, Then API documentation is complete',
        ],
        testNotes: [
          'Review documentation completeness',
          'Validate documentation accuracy',
        ],
        observability: ['Documentation completion status'],
        rollout: ['N/A - Documentation phase'],
        dependencies: ['System implementation'],
        subtasks: [
          {
            title: 'Write API documentation',
            description: 'Document all APIs and endpoints',
            doneChecklist: [
              'API docs written',
              'API docs reviewed',
              'API docs published',
            ],
          },
          {
            title: 'Create runbooks',
            description: 'Document operational procedures',
            doneChecklist: [
              'Runbooks created',
              'Runbooks reviewed',
              'Runbooks published',
            ],
          },
          {
            title: 'Update architecture docs',
            description: 'Document system architecture',
            doneChecklist: [
              'Architecture docs updated',
              'Architecture docs reviewed',
              'Architecture docs published',
            ],
          },
        ],
      },
      {
        title: 'User Documentation',
        description: 'Create user-facing documentation',
        acceptanceCriteria: [
          'Given features, When documented, Then user guides are complete',
          'Given users, When trained, Then users can use the system',
        ],
        testNotes: [
          'Review user documentation',
          'Validate training materials',
        ],
        observability: ['Documentation usage'],
        rollout: ['N/A - Documentation phase'],
        dependencies: ['Feature implementation'],
        subtasks: [
          {
            title: 'Write user guides',
            description: 'Create user documentation and tutorials',
            doneChecklist: [
              'User guides written',
              'User guides reviewed',
              'User guides published',
            ],
          },
          {
            title: 'Create training materials',
            description: 'Develop training resources',
            doneChecklist: [
              'Training materials created',
              'Training materials reviewed',
              'Training delivered',
            ],
          },
        ],
      },
    ],
  })

  return {
    epics,
    assumptions,
    openQuestions,
    requiredReviews,
    aiId,
    confidence,
  }
}
