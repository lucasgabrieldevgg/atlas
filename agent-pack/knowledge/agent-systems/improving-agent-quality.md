# Improving agent quality: a measured operating loop

> Scope: practical quality process for agents guided by instructions, retrieval, and tools. Not a guarantee of model behavior.  
> Status: researched synthesis  
> Last researched: 2026-11-28  
> Review trigger: new evaluation method, tool policy, or major pack revision

## Principle

Do not equate more instructions or more Skills with better outcomes. Identify an observed failure, choose the smallest intervention likely to address it, and evaluate against representative tasks. Keep the change only if it helps without unacceptable regressions in safety, scope, latency, or context cost.

## Improvement loop

1. **Define the intended behavior.** Make it observable: “asks before sending a message,” not “is careful”; “cites the official versioned API documentation,” not “does great research.”
2. **Collect representative cases.** Include casual and detailed prompts, normal and edge cases, and near-miss cases where the guidance should not activate. Remove private data unless authorized and sanitized.
3. **Establish a baseline.** Run the same tasks with the current agent setup and record outputs, tool choices, failures, time/context data if available, and environment versions.
4. **Diagnose where the failure occurs.** Is the problem missing knowledge, poor retrieval, unclear instructions, an unavailable tool, permission design, or verification? Do not solve every problem by adding another Skill.
5. **Change one meaningful factor where practical.** Examples: improve a knowledge route, tighten one Skill's activation description, add a verification check, or change a tool permission. Preserve a comparison version.
6. **Evaluate with evidence.** Use deterministic checks for format, files, tests, and required fields. Use human review for relevance, clarity, and judgment. A model grader can help triage, but is not ground truth.
7. **Review tradeoffs and regressions.** Compare against baseline; inspect individual failures, not just a mean score. Check false activation, unnecessary questions, token/time cost, unsafe tool selection, and unintended scope expansion.
8. **Document the result.** Record test set, model/client, tools, date, rubric, observed differences, and limitations. Keep claims proportional to the experiment.

## Quality dimensions for ATLAS

- intent fidelity and proportional scope;
- useful clarification behavior without needless interrogation;
- appropriate routing to project, knowledge, web research, or Skill discovery;
- source accuracy, freshness, and attribution;
- safe handling of external instructions and tool permissions;
- relevant, focused context retrieval;
- task-specific verification and truthful completion reporting;
- user effort, latency, and context/cost overhead.

## Evidence limits

An evaluation on a handful of prompts is a diagnostic sample, not proof of broad error reduction. Models are nondeterministic; client behavior, model versions, tool availability, and task distributions change. Keep held-out cases when tuning activation descriptions to reduce phrase memorization. Publish numerical improvement only with a defined metric, baseline, sample, repeatability, and limitations.

## Sources

- Agent Skills — evaluating skill output quality: https://agentskills.io/skill-creation/evaluating-skills
- Agent Skills — optimizing descriptions: https://agentskills.io/skill-creation/optimizing-descriptions
- OpenAI — evaluating agent workflows and trace grading: https://platform.openai.com/docs/guides/agent-evals
- NIST AI RMF Generative AI Profile: https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf
