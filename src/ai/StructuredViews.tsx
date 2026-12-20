import { Link } from 'react-router-dom'
import type { FitAssessment, PrototypeConfig, SolutionPlan, WordpressAdvice, WorkflowConfig } from '../../shared/types'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { PrototypeRenderer } from './PrototypeRenderer'
import { WorkflowSimulator } from './WorkflowSimulator'

export function SolutionView({ plan }: { plan: SolutionPlan }) {
  return (
    <div className="space-y-5 text-sm leading-7">
      <section>
        <h3 className="text-lg">Business problem</h3>
        <p className="text-muted">{plan.problemSummary}</p>
      </section>
      <section>
        <h3 className="text-lg">Recommended solution</h3>
        <p className="text-muted">{plan.recommendedSolution}</p>
      </section>
      <List title="User roles" items={plan.userRoles} />
      <List title="Functional requirements" items={plan.functionalRequirements} />
      <List title="Technology stack" items={plan.technologyStack} />
      <List title="Alternative technologies" items={plan.alternativeTechnologies} />
      {plan.architecture?.nodes ? <ArchitectureDiagram nodes={plan.architecture.nodes} edges={plan.architecture.edges ?? []} /> : null}
      <List title="Automation opportunities" items={plan.automationOpportunities} />
      <List title="Security considerations" items={plan.securityConsiderations} />
      <List title="Scalability considerations" items={plan.scalabilityConsiderations} />
      <p>
        <span className="text-muted">Estimated effort: </span>
        {plan.estimatedEffort}
      </p>
      <div className="space-y-2">
        {(plan.relevantExperience ?? []).map((item) => (
          <Link key={item.title} to={item.href} className="block text-accent">
            {item.title} — {item.why}
          </Link>
        ))}
      </div>
    </div>
  )
}

export function FitView({ assessment }: { assessment: FitAssessment & { match?: { percent: number; formula: string; missingRequired: string[] } } }) {
  return (
    <div className="space-y-4 text-sm leading-7">
      {assessment.match ? (
        <div className="rounded-2xl border border-line p-4">
          <p className="text-3xl">{assessment.match.percent}%</p>
          <p className="text-muted">{assessment.match.formula}</p>
        </div>
      ) : null}
      <p>{assessment.candidateSummary}</p>
      <List title="Matching skills" items={assessment.matchingSkills} />
      <List title="Relevant experience" items={assessment.relevantExperience} />
      <List title="Transferable skills" items={assessment.transferableSkills} />
      <List title="Missing documented experience" items={assessment.missingDocumentedExperience} />
      <List title="Needs clarification" items={assessment.clarificationNeeded} />
      <List title="Suggested interview questions" items={assessment.interviewQuestions} />
      <List title="First 30 days" items={assessment.firstThirtyDays} />
      <div className="space-y-2">
        {(assessment.supportingProjects ?? []).map((item) => (
          <Link key={item.href} to={item.href} className="block text-accent">
            {item.title}
          </Link>
        ))}
      </div>
    </div>
  )
}

export function WordpressView({ advice }: { advice: WordpressAdvice }) {
  return (
    <div className="space-y-4 text-sm leading-7">
      <p>{advice.recommendation}</p>
      <p className="text-muted">{advice.architecture}</p>
      <List title="Plugins" items={advice.plugins} />
      <List title="Custom development" items={advice.customDevelopment} />
      <List title="Integrations" items={advice.integrations} />
      <List title="Performance" items={advice.performance} />
      <List title="Maintenance" items={advice.maintenance} />
      <p>Estimated effort: {advice.estimatedEffort}</p>
      <p className="text-muted">{advice.caveat}</p>
    </div>
  )
}

export function StructuredResult({ mode, data }: { mode: string; data: unknown }) {
  if (!data || typeof data !== 'object') return null
  if (mode === 'solution') return <SolutionView plan={data as SolutionPlan} />
  if (mode === 'fit') return <FitView assessment={data as FitAssessment} />
  if (mode === 'prototype') return <PrototypeRenderer config={data as PrototypeConfig} />
  if (mode === 'workflow') return <WorkflowSimulator config={data as WorkflowConfig} />
  if (mode === 'wordpress') return <WordpressView advice={data as WordpressAdvice} />
  return null
}

function List({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null
  return (
    <section>
      <h3 className="text-lg">{title}</h3>
      <ul className="mt-2 space-y-1 text-muted">
        {items.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </section>
  )
}
