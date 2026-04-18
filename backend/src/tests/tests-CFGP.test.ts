// Singleton mock returned by every new PrismaClient() call across all models
const mockPrismaInstance = {
  candidate: {
    create: jest.fn(),
    update: jest.fn(),
    findUnique: jest.fn(),
  },
  education: { create: jest.fn() },
  workExperience: { create: jest.fn() },
  resume: { create: jest.fn() },
};

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrismaInstance),
  Prisma: {
    PrismaClientInitializationError: class PrismaClientInitializationError extends Error {
      constructor(message?: string) {
        super(message);
        this.name = 'PrismaClientInitializationError';
      }
    },
  },
}));

import { addCandidate } from '../application/services/candidateService';

const BASE_CANDIDATE = {
  firstName: 'Ana',
  lastName: 'García',
  email: 'ana@example.com',
};

describe('Candidate DB insertion — tests-CFGP', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrismaInstance.candidate.create.mockResolvedValue({ id: 1, ...BASE_CANDIDATE });
    mockPrismaInstance.education.create.mockResolvedValue({ id: 1 });
    mockPrismaInstance.workExperience.create.mockResolvedValue({ id: 1 });
    mockPrismaInstance.resume.create.mockResolvedValue({ id: 1 });
  });

  // ── Happy Path ─────────────────────────────────────────────────────────────

  describe('Happy path', () => {
    it('saves a candidate with only required fields', async () => {
      const result = await addCandidate(BASE_CANDIDATE);

      expect(mockPrismaInstance.candidate.create).toHaveBeenCalledTimes(1);
      expect(result).toMatchObject({ email: 'ana@example.com' });
    });

    it('saves a candidate with all fields', async () => {
      const data = {
        firstName: 'Carlos',
        lastName: 'Pérez',
        email: 'carlos@example.com',
        phone: '612345678',
        address: 'Calle Mayor 1, Madrid',
      };
      mockPrismaInstance.candidate.create.mockResolvedValue({ id: 2, ...data });

      const result = await addCandidate(data);

      expect(mockPrismaInstance.candidate.create).toHaveBeenCalledTimes(1);
      expect(result).toMatchObject({ email: 'carlos@example.com', phone: '612345678' });
    });

    it('saves a candidate with education history and creates 1 education record', async () => {
      mockPrismaInstance.candidate.create.mockResolvedValue({ id: 3, firstName: 'Lucia', lastName: 'Test', email: 'lucia@example.com' });

      await addCandidate({
        firstName: 'Lucia',
        lastName: 'Test',
        email: 'lucia@example.com',
        educations: [{
          institution: 'Universidad Complutense',
          title: 'Ingeniería Informática',
          startDate: '2015-09-01',
          endDate: '2020-06-30',
        }],
      });

      expect(mockPrismaInstance.candidate.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaInstance.education.create).toHaveBeenCalledTimes(1);
    });

    it('saves a candidate with work experience and creates 1 work experience record', async () => {
      mockPrismaInstance.candidate.create.mockResolvedValue({ id: 4, firstName: 'Miguel', lastName: 'Test', email: 'miguel@example.com' });

      await addCandidate({
        firstName: 'Miguel',
        lastName: 'Test',
        email: 'miguel@example.com',
        workExperiences: [{
          company: 'Acme Corp',
          position: 'Software Engineer',
          description: 'Backend development',
          startDate: '2020-01-15',
          endDate: '2023-12-31',
        }],
      });

      expect(mockPrismaInstance.candidate.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaInstance.workExperience.create).toHaveBeenCalledTimes(1);
    });

    it('saves a candidate with a CV resume and creates 1 resume record', async () => {
      mockPrismaInstance.candidate.create.mockResolvedValue({ id: 5, firstName: 'Sofia', lastName: 'Test', email: 'sofia@example.com' });

      await addCandidate({
        firstName: 'Sofia',
        lastName: 'Test',
        email: 'sofia@example.com',
        cv: { filePath: '/uploads/sofia_cv.pdf', fileType: 'pdf' },
      });

      expect(mockPrismaInstance.candidate.create).toHaveBeenCalledTimes(1);
      expect(mockPrismaInstance.resume.create).toHaveBeenCalledTimes(1);
    });
  });

  // ── Duplicate Email ────────────────────────────────────────────────────────

  describe('Duplicate email', () => {
    it('rejects a candidate with a duplicate email', async () => {
      const prismaUniqueError = Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
      mockPrismaInstance.candidate.create.mockRejectedValue(prismaUniqueError);

      await expect(addCandidate(BASE_CANDIDATE)).rejects.toThrow('The email already exists in the database');
    });
  });

  // ── Name Validation ────────────────────────────────────────────────────────

  describe('firstName validation', () => {
    it.each([
      ['', 'empty string'],
      ['A', 'single character (min is 2)'],
      ['Name123', 'contains numbers'],
      ['NameWithSpecialChar!', 'contains special character'],
      ['A'.repeat(101), 'exceeds max length of 100'],
    ])('rejects firstName "%s" — %s', async (value) => {
      await expect(addCandidate({ ...BASE_CANDIDATE, firstName: value }))
        .rejects.toThrow('Invalid name');
    });
  });

  describe('lastName validation', () => {
    it.each([
      ['', 'empty string'],
      ['B', 'single character (min is 2)'],
      ['Last123', 'contains numbers'],
    ])('rejects lastName "%s" — %s', async (value) => {
      await expect(addCandidate({ ...BASE_CANDIDATE, lastName: value }))
        .rejects.toThrow('Invalid name');
    });
  });

  // ── Email Validation ───────────────────────────────────────────────────────

  describe('email validation', () => {
    it.each([
      ['notanemail'],
      ['missing@dot'],
      ['@nodomain.com'],
      ['spaces in@email.com'],
    ])('rejects email "%s"', async (value) => {
      await expect(addCandidate({ ...BASE_CANDIDATE, email: value }))
        .rejects.toThrow('Invalid email');
    });
  });

  // ── Phone Validation ───────────────────────────────────────────────────────

  describe('phone validation', () => {
    it.each([
      ['512345678', 'starts with 5 (must start with 6, 7, or 9)'],
      ['812345678', 'starts with 8'],
      ['61234567', 'too short (8 digits)'],
      ['6123456789', 'too long (10 digits)'],
      ['61234567a', 'contains non-digit character'],
    ])('rejects phone "%s" — %s', async (value) => {
      await expect(addCandidate({ ...BASE_CANDIDATE, phone: value }))
        .rejects.toThrow('Invalid phone');
    });
  });

  // ── Address Validation ─────────────────────────────────────────────────────

  describe('address validation', () => {
    it('rejects an address exceeding 100 characters', async () => {
      await expect(addCandidate({ ...BASE_CANDIDATE, address: 'A'.repeat(101) }))
        .rejects.toThrow('Invalid address');
    });
  });

  // ── Education Validation ───────────────────────────────────────────────────

  describe('education validation', () => {
    const BASE_EDU = {
      institution: 'Universidad Complutense',
      title: 'Ingeniería Informática',
      startDate: '2015-09-01',
    };

    it.each([
      [{ ...BASE_EDU, institution: '' }, 'Invalid institution'],
      [{ ...BASE_EDU, institution: 'A'.repeat(101) }, 'Invalid institution'],
      [{ ...BASE_EDU, title: '' }, 'Invalid title'],
      [{ ...BASE_EDU, startDate: '15-01-2020' }, 'Invalid date'],
      [{ ...BASE_EDU, startDate: '2020/01/15' }, 'Invalid date'],
      [{ ...BASE_EDU, endDate: '31-12-2023' }, 'Invalid end date'],
    ])('rejects education with invalid data → %s', async (edu, expectedError) => {
      await expect(addCandidate({ ...BASE_CANDIDATE, educations: [edu] }))
        .rejects.toThrow(expectedError);
    });
  });

  // ── Work Experience Validation ─────────────────────────────────────────────

  describe('work experience validation', () => {
    const BASE_EXP = {
      company: 'Acme Corp',
      position: 'Software Engineer',
      startDate: '2020-01-15',
    };

    it.each([
      [{ ...BASE_EXP, company: '' }, 'Invalid company'],
      [{ ...BASE_EXP, company: 'A'.repeat(101) }, 'Invalid company'],
      [{ ...BASE_EXP, position: '' }, 'Invalid position'],
      [{ ...BASE_EXP, description: 'A'.repeat(201) }, 'Invalid description'],
      [{ ...BASE_EXP, startDate: '15-01-2020' }, 'Invalid date'],
      [{ ...BASE_EXP, endDate: '31-12-2023' }, 'Invalid end date'],
    ])('rejects work experience with invalid data → %s', async (exp, expectedError) => {
      await expect(addCandidate({ ...BASE_CANDIDATE, workExperiences: [exp] }))
        .rejects.toThrow(expectedError);
    });
  });

  // ── CV Validation ──────────────────────────────────────────────────────────

  describe('CV validation', () => {
    it('rejects CV with empty filePath', async () => {
      await expect(addCandidate({ ...BASE_CANDIDATE, cv: { filePath: '', fileType: 'pdf' } }))
        .rejects.toThrow('Invalid CV data');
    });

    it('rejects CV with empty fileType', async () => {
      await expect(addCandidate({ ...BASE_CANDIDATE, cv: { filePath: '/uploads/cv.pdf', fileType: '' } }))
        .rejects.toThrow('Invalid CV data');
    });
  });
});
