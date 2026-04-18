# Prompt Log

This document tracks prompts used to interact with agents while working in this repository.

## Purpose

Use this file to record:

- what was asked
- which agent or tool was used
- which model responded
- relevant workspace context
- outcome, follow-up, and constraints

## Logging Conventions

For each prompt entry, capture enough detail so the interaction can be reproduced later.

Recommended fields:

- timestamp
- objective
- prompt
- agent/tool used
- model
- files or areas involved
- assumptions/context provided
- result
- follow-up actions

## Prompt Entry Template

```md
## Entry N

- Timestamp:
- Objective:
- Agent/Tool:
- Model:
- Files/Scope:
- Context Given:
- Prompt:
- Result:
- Follow-up:
```

## Initial Notes

- Prefer recording the exact prompt text when possible.
- Include file paths or feature areas touched by the interaction.
- If a response depended on hidden editor context, summarize that context explicitly.
- If the prompt was part of a larger workflow, note the previous and next step.

## Entries

## Entry 1

- Timestamp: 2026-04-17 ~20:00 -0500 (approx.)
- Objective: Initialize the repository prompt log document
- Agent/Tool: GitHub Copilot in VS Code
- Model: `GPT-5.4`
- Files/Scope: `propmpts/prompts-CFGP.md`
- Context Given: Empty markdown file intended to log prompts used to interact with agents in this workspace
- Prompt: Initialize this doc with the tools i'm using and the models and any context you think is needed.
- Result: Added a structured template with environment, tooling, model, and logging conventions
- Follow-up: Add a new entry for each meaningful agent interaction

## Entry 2

- Timestamp: 2026-04-17 20:15 -0500
- Objective: Generate a Gherkin `.feature` file for the "add candidates" feature
- Agent/Tool: Claude Code (`/gherkin` skill)
- Model: `claude-sonnet-4-6`
- Files/Scope: `backend/src/application/validator.ts`, `backend/src/application/services/candidateService.ts`, `docs/candidate.feature`
- Context Given: Node.js/Express + React talent tracking system; validation rules for name, email (Spanish phone format), phone, dates, education, work experience, and CV; `POST /candidates` endpoint; output requested under `docs/` folder instead of default `features/`
- Prompt: `/gherkin add candidates` — then redirected output: "create any artifact you need under docs folder"
- Result: Created `docs/candidate.feature` with 5 happy-path scenarios (required fields, all fields, with education, with work experience, with CV), 1 duplicate-email scenario, and Scenario Outlines covering all field validations (name, email, phone, address, education, work experience, CV). Used `Background:`, `@smoke`/`@happy-path`/`@validation`/`@error` tags, and declarative steps throughout.
- Follow-up: Implement step definitions and wire up to a test runner (e.g. Cucumber.js)

## Entry 3

- Timestamp: 2026-04-17 20:20 -0500
- Objective: Create a Claude Code sub-agent that implements unit tests following the TDD Red-Green-Refactor cycle
- Agent/Tool: Claude Code (direct conversation)
- Model: `claude-sonnet-4-6`
- Files/Scope: `.claude/agents/tdd.md`, `backend/jest.config.js`, `backend/tests/unit/`, `backend/tests/integration/`
- Context Given: Node.js/Express/TypeScript backend with Prisma; Jest + ts-jest already in devDependencies; no existing tests or jest config; project structure explored before designing the agent
- Prompt: "create an agent that implements unit test following TDD red green refactor cycle"
- Result: Created `.claude/agents/tdd.md` defining a sub-agent invokable as `/tdd`. The agent enforces strict RED (failing test confirmed before proceeding) → GREEN (minimum code to pass) → REFACTOR (clean without breaking) phases, outputs a structured `RED ❌ / GREEN ✅ / REFACTOR ♻️` block after each cycle, mocks Prisma in all unit tests, and stops with a diagnostic if RED does not actually fail. Also scaffolded `backend/jest.config.js` (ts-jest preset, `tests/` root) and created `backend/tests/unit/` and `backend/tests/integration/` directories.
- Follow-up: Run `/tdd` and target `validator.ts` as the first unit under test

## Entry 4

- Timestamp: 2026-04-17 20:31 -0500
- Objective: Write unit tests for inserting candidates into the database, driven by `docs/candidate.feature`
- Agent/Tool: Claude Code (direct conversation)
- Model: `claude-sonnet-4-6`
- Files/Scope: `backend/src/tests/tests-CFGP.test.ts`, `backend/jest.config.js`, `backend/src/application/services/candidateService.ts`, `backend/src/application/validator.ts`, `backend/src/domain/models/Candidate.ts`, `docs/candidate.feature`
- Context Given: TypeScript/Express/Prisma backend; `@prisma/client` mocked as a singleton so all model instances share the same mock; Jest + ts-jest already configured; test file name and location (`backend/src/tests/tests-CFGP.test.ts`) specified explicitly by user
- Prompt: "write tests for inserting candidates in db, take into account @docs/candidate.feature" — then clarified: "for this particular case, I need the test to be in a file named tests-CFGP.test.ts in backend/src/tests, IMPORTANT!"
- Result: Created `backend/src/tests/tests-CFGP.test.ts` with 38 passing tests covering all feature scenarios: 5 happy-path inserts (required fields, all fields, education, work experience, CV), duplicate-email rejection, firstName/lastName/email/phone/address/education/work-experience/CV validation. Updated `jest.config.js` to add `src/tests` as a second test root alongside the existing `tests/` root. All 38 tests pass.
- Follow-up: Consider wiring these tests into CI; optionally add integration tests hitting a real test database
