# Source Tree

Complete file structure of the Environmental Blackjack project:

```
yolo-blackjack/
├── .bmad-core/                           # BMAD™ Framework Files
│   ├── agent-teams/
│   │   ├── team-all.yaml                 # All agents configuration
│   │   ├── team-fullstack.yaml          # Fullstack team configuration
│   │   ├── team-ide-minimal.yaml        # Minimal IDE team setup
│   │   └── team-no-ui.yaml              # No UI team configuration
│   ├── agents/
│   │   ├── analyst.md                    # Business analyst agent
│   │   ├── architect.md                  # System architect agent
│   │   ├── bmad-master.md               # Master BMAD agent
│   │   ├── bmad-orchestrator.md         # Orchestrator agent
│   │   ├── dev.md                       # Developer agent
│   │   ├── pm.md                        # Project manager agent
│   │   ├── po.md                        # Product owner agent
│   │   ├── qa.md                        # Quality assurance agent
│   │   ├── sm.md                        # Scrum master agent
│   │   └── ux-expert.md                 # UX expert agent
│   ├── checklists/
│   │   ├── architect-checklist.md       # Architecture review checklist
│   │   ├── change-checklist.md          # Change management checklist
│   │   ├── pm-checklist.md              # Project manager checklist
│   │   ├── po-master-checklist.md       # Product owner master checklist
│   │   ├── story-dod-checklist.md       # Story definition of done
│   │   └── story-draft-checklist.md     # Story draft checklist
│   ├── data/
│   │   ├── bmad-kb.md                   # BMAD knowledge base
│   │   ├── brainstorming-techniques.md  # Brainstorming methodologies
│   │   ├── elicitation-methods.md       # Requirements elicitation methods
│   │   ├── technical-preferences.md     # Technical preferences and standards
│   │   ├── test-levels-framework.md     # Testing levels framework
│   │   └── test-priorities-matrix.md    # Test priority matrix
│   ├── tasks/
│   │   ├── advanced-elicitation.md      # Advanced elicitation techniques
│   │   ├── apply-qa-fixes.md            # QA fix application process
│   │   ├── brownfield-create-epic.md    # Brownfield epic creation
│   │   ├── brownfield-create-story.md   # Brownfield story creation
│   │   ├── correct-course.md            # Course correction procedures
│   │   ├── create-brownfield-story.md   # Brownfield story creation
│   │   ├── create-deep-research-prompt.md # Research prompt generation
│   │   ├── create-doc.md                # Document creation process
│   │   ├── create-next-story.md         # Next story creation
│   │   ├── document-project.md          # Project documentation process
│   │   ├── execute-checklist.md         # Checklist execution process
│   │   ├── facilitate-brainstorming-session.md # Brainstorming facilitation
│   │   ├── generate-ai-frontend-prompt.md # AI frontend prompt generation
│   │   ├── index-docs.md                # Documentation indexing
│   │   ├── kb-mode-interaction.md       # Knowledge base interaction
│   │   ├── nfr-assess.md                # Non-functional requirements assessment
│   │   ├── qa-gate.md                   # Quality assurance gate process
│   │   ├── review-story.md              # Story review process
│   │   ├── risk-profile.md              # Risk profiling process
│   │   ├── shard-doc.md                 # Document sharding process
│   │   ├── test-design.md               # Test design process
│   │   ├── trace-requirements.md        # Requirements tracing
│   │   └── validate-next-story.md       # Story validation process
│   ├── templates/
│   │   ├── architecture-tmpl.yaml       # Architecture document template
│   │   ├── brainstorming-output-tmpl.yaml # Brainstorming output template
│   │   ├── brownfield-architecture-tmpl.yaml # Brownfield architecture template
│   │   ├── brownfield-prd-tmpl.yaml     # Brownfield PRD template
│   │   ├── competitor-analysis-tmpl.yaml # Competitor analysis template
│   │   ├── front-end-architecture-tmpl.yaml # Frontend architecture template
│   │   ├── front-end-spec-tmpl.yaml     # Frontend specification template
│   │   ├── fullstack-architecture-tmpl.yaml # Fullstack architecture template
│   │   ├── market-research-tmpl.yaml    # Market research template
│   │   ├── prd-tmpl.yaml                # PRD template
│   │   ├── project-brief-tmpl.yaml      # Project brief template
│   │   ├── qa-gate-tmpl.yaml            # QA gate template
│   │   └── story-tmpl.yaml              # User story template
│   ├── utils/
│   │   ├── bmad-doc-template.md         # BMAD documentation template
│   │   └── workflow-management.md       # Workflow management utilities
│   ├── workflows/
│   │   ├── brownfield-fullstack.yaml    # Brownfield fullstack workflow
│   │   ├── brownfield-service.yaml      # Brownfield service workflow
│   │   ├── brownfield-ui.yaml           # Brownfield UI workflow
│   │   ├── greenfield-fullstack.yaml    # Greenfield fullstack workflow
│   │   ├── greenfield-service.yaml      # Greenfield service workflow
│   │   └── greenfield-ui.yaml           # Greenfield UI workflow
│   ├── core-config.yaml                 # Core BMAD configuration
│   ├── enhanced-ide-development-workflow.md # Enhanced IDE workflow
│   ├── install-manifest.yaml            # Installation manifest
│   ├── user-guide.md                    # User guide
│   └── working-in-the-brownfield.md     # Brownfield development guide
├── .claude/                             # Claude Code Configuration
│   ├── commands/
│   │   └── BMad/                        # BMAD commands for Claude
│   │       ├── agents/                  # Agent command definitions
│   │       │   ├── analyst.md           # Analyst agent commands
│   │       │   ├── architect.md         # Architect agent commands
│   │       │   ├── bmad-master.md       # Master BMAD commands
│   │       │   ├── bmad-orchestrator.md # Orchestrator commands
│   │       │   ├── dev.md               # Developer commands
│   │       │   ├── pm.md                # Project manager commands
│   │       │   ├── po.md                # Product owner commands
│   │       │   ├── qa.md                # QA commands
│   │       │   ├── sm.md                # Scrum master commands
│   │       │   └── ux-expert.md         # UX expert commands
│   │       └── tasks/                   # Task command definitions
│   │           ├── advanced-elicitation.md # Advanced elicitation commands
│   │           ├── apply-qa-fixes.md    # QA fix commands
│   │           ├── brownfield-create-epic.md # Epic creation commands
│   │           ├── brownfield-create-story.md # Story creation commands
│   │           ├── correct-course.md    # Course correction commands
│   │           ├── create-brownfield-story.md # Brownfield story commands
│   │           ├── create-deep-research-prompt.md # Research commands
│   │           ├── create-doc.md        # Document creation commands
│   │           ├── create-next-story.md # Next story commands
│   │           ├── document-project.md  # Project documentation commands
│   │           ├── execute-checklist.md # Checklist execution commands
│   │           ├── facilitate-brainstorming-session.md # Brainstorming commands
│   │           ├── generate-ai-frontend-prompt.md # Frontend prompt commands
│   │           ├── index-docs.md        # Documentation index commands
│   │           ├── kb-mode-interaction.md # KB interaction commands
│   │           ├── nfr-assess.md        # NFR assessment commands
│   │           ├── qa-gate.md           # QA gate commands
│   │           ├── review-story.md      # Story review commands
│   │           ├── risk-profile.md      # Risk profiling commands
│   │           ├── shard-doc.md         # Document sharding commands
│   │           ├── test-design.md       # Test design commands
│   │           ├── trace-requirements.md # Requirements tracing commands
│   │           └── validate-next-story.md # Story validation commands
│   └── settings.local.json              # Local Claude settings
├── .cursor/                             # Cursor IDE Configuration
│   └── rules/
│       └── bmad/                        # BMAD rules for Cursor
│           ├── analyst.mdc              # Analyst rules
│           ├── architect.mdc            # Architect rules
│           ├── bmad-master.mdc          # Master BMAD rules
│           ├── bmad-orchestrator.mdc    # Orchestrator rules
│           ├── dev.mdc                  # Developer rules
│           ├── pm.mdc                   # Project manager rules
│           ├── po.mdc                   # Product owner rules
│           ├── qa.mdc                   # QA rules
│           ├── sm.mdc                   # Scrum master rules
│           └── ux-expert.mdc            # UX expert rules
├── brainstorm/                          # Initial Brainstorming Files
│   ├── architecture.md                  # Initial architecture brainstorm
│   ├── brainstorming-session-results.md # Brainstorming session results
│   ├── brief.md                         # Initial project brief
│   └── prd.md                           # Initial PRD brainstorm
├── docs/                                # Project Documentation
│   ├── architecture/                    # Sharded Architecture Documentation
│   │   ├── api-specification.md         # API specifications
│   │   ├── backend-architecture.md      # Backend architecture details
│   │   ├── checklist-results-report.md  # Architecture checklist results
│   │   ├── coding-standards.md          # Coding standards and conventions
│   │   ├── components.md                # Component architecture
│   │   ├── core-workflows.md            # Core workflow diagrams
│   │   ├── data-models.md               # Data model definitions
│   │   ├── database-schema.md           # Database schema design
│   │   ├── deployment-architecture.md   # Deployment strategy
│   │   ├── development-workflow.md      # Development workflow
│   │   ├── error-handling-strategy.md   # Error handling patterns
│   │   ├── external-apis.md             # External API integrations
│   │   ├── frontend-architecture.md     # Frontend architecture details
│   │   ├── high-level-architecture.md   # High-level system overview
│   │   ├── index.md                     # Architecture table of contents
│   │   ├── introduction.md              # Architecture introduction
│   │   ├── monitoring-and-observability.md # Monitoring strategy
│   │   ├── security-and-performance.md  # Security and performance guidelines
│   │   ├── source-tree.md               # Project source tree (this file)
│   │   ├── tech-stack.md                # Technology stack details
│   │   ├── testing-strategy.md          # Testing strategy and approach
│   │   └── unified-project-structure.md # Unified project structure
│   ├── prd/                             # Sharded PRD Documentation
│   │   ├── checklist-results-report.md  # PRD checklist results
│   │   ├── epic-1-foundation-core-game-engine.md # Epic 1 specifications
│   │   ├── epic-2-washing-machine-environment.md # Epic 2 specifications
│   │   ├── epic-3-kitchen-environment-dual-environment-system.md # Epic 3 specs
│   │   ├── epic-4-polish-launch-preparation.md # Epic 4 specifications
│   │   ├── epic-list.md                 # Complete epic listing
│   │   ├── goals-and-background-context.md # Project goals and context
│   │   ├── index.md                     # PRD table of contents
│   │   ├── next-steps.md                # Next steps and roadmap
│   │   ├── requirements.md              # Functional requirements
│   │   ├── technical-assumptions.md     # Technical assumptions
│   │   └── user-interface-design-goals.md # UI/UX design goals
│   ├── architecture.md                  # Complete architecture document
│   ├── brainstorming-session-results.md # Final brainstorming results
│   ├── brief.md                         # Final project brief
│   └── prd.md                           # Complete PRD document
└── .git/                               # Git repository (hidden)
```

This complete source tree represents the current state of the Environmental Blackjack project, showing the BMAD™ framework integration, documentation structure, and project organization. The project is currently in the planning and architecture phase with comprehensive documentation but no application code yet implemented.