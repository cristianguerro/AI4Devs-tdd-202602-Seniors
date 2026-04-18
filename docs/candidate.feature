Feature: Add candidate
  As a recruiter
  I want to add new candidates to the system
  So that I can track talent through the hiring process

  Background:
    Given the system is running
    And the candidates database is empty

  # ─── Happy Path ───────────────────────────────────────────────────────────────

  @smoke @happy-path
  Scenario: Successfully add a candidate with only required fields
    Given no candidate with email "ana@example.com" exists
    When the recruiter submits a new candidate:
      | firstName | Ana             |
      | lastName  | García          |
      | email     | ana@example.com |
    Then the candidate is saved successfully
    And the candidate can be retrieved by their email "ana@example.com"

  @smoke @happy-path
  Scenario: Successfully add a candidate with all fields
    Given no candidate with email "carlos@example.com" exists
    When the recruiter submits a new candidate:
      | firstName | Carlos               |
      | lastName  | Pérez                |
      | email     | carlos@example.com   |
      | phone     | 612345678            |
      | address   | Calle Mayor 1, Madrid |
    Then the candidate is saved successfully
    And the candidate can be retrieved by their email "carlos@example.com"

  @smoke @happy-path
  Scenario: Successfully add a candidate with education history
    Given no candidate with email "lucia@example.com" exists
    When the recruiter submits a new candidate with email "lucia@example.com" and education:
      | institution | Universidad Complutense |
      | title       | Ingeniería Informática  |
      | startDate   | 2015-09-01              |
      | endDate     | 2020-06-30              |
    Then the candidate is saved successfully
    And the candidate has 1 education record on file

  @smoke @happy-path
  Scenario: Successfully add a candidate with work experience
    Given no candidate with email "miguel@example.com" exists
    When the recruiter submits a new candidate with email "miguel@example.com" and work experience:
      | company     | Acme Corp               |
      | position    | Software Engineer       |
      | description | Backend development     |
      | startDate   | 2020-01-15              |
      | endDate     | 2023-12-31              |
    Then the candidate is saved successfully
    And the candidate has 1 work experience record on file

  @smoke @happy-path
  Scenario: Successfully add a candidate with a CV resume
    Given no candidate with email "sofia@example.com" exists
    When the recruiter submits a new candidate with email "sofia@example.com" and a CV:
      | filePath | /uploads/sofia_cv.pdf |
      | fileType | pdf                   |
    Then the candidate is saved successfully
    And the candidate has 1 resume on file

  # ─── Duplicate Email ──────────────────────────────────────────────────────────

  @validation @error
  Scenario: Reject candidate with a duplicate email
    Given a candidate with email "ana@example.com" already exists
    When the recruiter submits another candidate with email "ana@example.com"
    Then the request is rejected
    And the error indicates the email is already in use

  # ─── Name Validation ──────────────────────────────────────────────────────────

  @validation
  Scenario Outline: Reject candidate with invalid first name
    When the recruiter submits a candidate with firstName "<value>"
    Then the error "Invalid name" is returned

    Examples:
      | value                                                                                                               |
      |                                                                                                                     |
      | A                                                                                                                   |
      | Name123                                                                                                             |
      | NameWithSpecialChar!                                                                                                |
      | AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAx |

  @validation
  Scenario Outline: Reject candidate with invalid last name
    When the recruiter submits a candidate with lastName "<value>"
    Then the error "Invalid name" is returned

    Examples:
      | value                                                                                                               |
      |                                                                                                                     |
      | B                                                                                                                   |
      | Last123                                                                                                             |

  # ─── Email Validation ─────────────────────────────────────────────────────────

  @validation
  Scenario Outline: Reject candidate with invalid email format
    When the recruiter submits a candidate with email "<value>"
    Then the error "Invalid email" is returned

    Examples:
      | value              |
      | notanemail         |
      | missing@dot        |
      | @nodomain.com      |
      | spaces in@email.com |

  # ─── Phone Validation ─────────────────────────────────────────────────────────

  @validation
  Scenario Outline: Reject candidate with invalid phone number
    When the recruiter submits a candidate with phone "<value>"
    Then the error "Invalid phone" is returned

    Examples:
      | value      |
      | 512345678  |
      | 812345678  |
      | 61234567   |
      | 6123456789 |
      | 61234567a  |

  # ─── Address Validation ───────────────────────────────────────────────────────

  @validation
  Scenario: Reject candidate with address exceeding maximum length
    When the recruiter submits a candidate with an address longer than 100 characters
    Then the error "Invalid address" is returned

  # ─── Education Validation ─────────────────────────────────────────────────────

  @validation
  Scenario Outline: Reject candidate with invalid education data
    When the recruiter submits a candidate with education field "<field>" set to "<value>"
    Then the error "<error>" is returned

    Examples:
      | field       | value                                                                                                      | error              |
      | institution |                                                                                                            | Invalid institution |
      | institution | AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAx | Invalid institution |
      | title       |                                                                                                            | Invalid title      |
      | startDate   | 15-01-2020                                                                                                 | Invalid date       |
      | startDate   | 2020/01/15                                                                                                 | Invalid date       |
      | endDate     | 31-12-2023                                                                                                 | Invalid end date   |

  # ─── Work Experience Validation ───────────────────────────────────────────────

  @validation
  Scenario Outline: Reject candidate with invalid work experience data
    When the recruiter submits a candidate with work experience field "<field>" set to "<value>"
    Then the error "<error>" is returned

    Examples:
      | field       | value                                                                                                                                                                                                                          | error               |
      | company     |                                                                                                                                                                                                                                | Invalid company     |
      | company     | AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAx                                                                                                                       | Invalid company     |
      | position    |                                                                                                                                                                                                                                | Invalid position    |
      | description | AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAx | Invalid description |
      | startDate   | 15-01-2020                                                                                                                                                                                                                     | Invalid date        |
      | endDate     | 31-12-2023                                                                                                                                                                                                                     | Invalid end date    |

  # ─── CV Validation ────────────────────────────────────────────────────────────

  @validation
  Scenario Outline: Reject candidate with invalid CV data
    When the recruiter submits a candidate with CV field "<field>" set to "<value>"
    Then the error "Invalid CV data" is returned

    Examples:
      | field    | value |
      | filePath |       |
      | fileType |       |
