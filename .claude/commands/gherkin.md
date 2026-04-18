---
description: Write BDD test cases in Gherkin format (.feature files) for this project
argument-hint: [feature description or file to test]
allowed-tools: [Read, Write, Glob, Grep]
---

# Gherkin Test Writing

Generate well-structured Gherkin `.feature` files for the LTI Talent Tracking System.

## Project Context

This is a **Node.js/Express + React** talent tracking system with these core entities:
- **Candidate** — firstName, lastName, email (unique), phone, address
- **Education** — institution, title, startDate, endDate (optional)
- **WorkExperience** — company, position, description (optional), startDate, endDate (optional)
- **Resume** — filePath, fileType, uploadDate, candidateId

Key validation rules (from `backend/src/application/validator.ts`):
- Names: 2–100 chars, letters + Spanish accents allowed
- Email: standard format, must be unique
- Phone: Spanish format — starts with 6, 7, or 9, exactly 9 digits
- Dates: YYYY-MM-DD format
- Institution/title/company/position: max 100 chars
- Description: max 200 chars

API endpoint: `POST /candidates`

## Workflow

1. Read `$ARGUMENTS` — use it as the feature description or file path to analyze
2. If a file path was given, read the file to understand the feature
3. Explore relevant source files with Glob/Grep to understand domain behavior
4. Identify: actor, preconditions (Given), action (When), expected outcomes (Then)
5. Write the `.feature` file to `features/<domain>.feature`

## Writing Rules

- **Declarative steps** — describe intent, not UI mechanics
- Use `Background:` for setup repeated across all scenarios in the file
- Use `Scenario Outline:` + `Examples:` for data-driven cases
- Use tags: `@smoke`, `@validation`, `@happy-path`, `@error`, `@wip`
- No punctuation at end of steps; capitalize first word
- Use `And` / `But` to chain steps — never repeat Given/When/Then consecutively

## Templates

### Basic Scenario
```gherkin
Feature: <title>
  As a <role>
  I want to <capability>
  So that <benefit>

  @<tag>
  Scenario: <outcome description>
    Given <precondition>
    When <action>
    Then <expected result>
    And <additional assertion>
```

### Data-Driven
```gherkin
  Scenario Outline: <parameterized description>
    Given <precondition with <param>>
    When the recruiter submits a candidate with <field> "<value>"
    Then the error "<message>" is returned

    Examples:
      | param | value | message |
      | ...   | ...   | ...     |
```

### With Background
```gherkin
  Background:
    Given the system is running
    And the candidates database is empty
```

## Domain Patterns for This Project

### Happy Path — Add Candidate
```gherkin
  @smoke @happy-path
  Scenario: Successfully add a candidate with all required fields
    Given no candidate with email "ana@example.com" exists
    When the recruiter submits a new candidate:
      | firstName | Ana             |
      | lastName  | García          |
      | email     | ana@example.com |
      | phone     | 612345678       |
    Then the candidate is saved
    And the candidate can be retrieved by their email
```

### Validation — Duplicate Email
```gherkin
  @validation @error
  Scenario: Reject candidate with duplicate email
    Given a candidate with email "ana@example.com" already exists
    When the recruiter submits another candidate with email "ana@example.com"
    Then the request is rejected
    And the error indicates the email is already in use
```

### Validation — Invalid Fields (Scenario Outline)
```gherkin
  @validation
  Scenario Outline: Reject candidate with invalid <field>
    When the recruiter submits a candidate with <field> "<value>"
    Then the error "<error>" is returned

    Examples:
      | field  | value           | error                 |
      | email  | notanemail      | Invalid email format  |
      | phone  | 512345678       | Invalid phone format  |
      | phone  | 61234567        | Invalid phone format  |
```

### Resume Upload
```gherkin
  @smoke
  Scenario: Upload a PDF resume for a candidate
    Given a candidate with ID 1 exists
    When the recruiter uploads a PDF file as the resume
    Then the resume is stored
    And the candidate has 1 resume on file
```

## Output Location

Save feature files to:
```
features/
  candidate.feature
  education.feature
  work-experience.feature
  resume.feature
```

Create the `features/` directory at the project root if it doesn't exist.

## Anti-Patterns to Avoid

| Avoid | Use instead |
|-------|-------------|
| "clicks the Submit button" | "submits the candidate form" |
| "a row exists in the DB" | "the candidate can be retrieved" |
| "returns HTTP 201" | "the candidate is saved successfully" |
| Vague: "it works" | Specific: "the candidate appears in the system" |
