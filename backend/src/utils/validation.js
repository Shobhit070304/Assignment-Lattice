const { z } = require('zod');
const AppError = require('../utils/AppError');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
    email: z.string().trim().email('A valid email address is required.').max(191),
    password: z.string().min(6, 'Password must be at least 6 characters long.').max(100),
    role: z.preprocess(
      (v) => (typeof v === 'string' ? v.toUpperCase().trim() : v),
      z.enum(['PATIENT', 'DOCTOR'], { message: 'Role must be either PATIENT or DOCTOR.' })
    ),
    specialization: z.string().trim().max(120).optional().nullable(),
    dateOfBirth: z.string().trim().optional().nullable(),
    bloodGroup: z.string().trim().optional().nullable(),
    allergies: z.string().trim().max(500, 'Allergies must be 500 characters or fewer.').optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'DOCTOR' && (!data.specialization || data.specialization.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['specialization'],
        message: 'Specialization is required for doctors (min 2 characters).',
      });
    }
    if (data.dateOfBirth) {
      const parsed = new Date(data.dateOfBirth);
      if (Number.isNaN(parsed.getTime()) || parsed > new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['dateOfBirth'],
          message: 'Date of birth must be a valid date in the past.',
        });
      }
    }
    if (data.bloodGroup) {
      const bg = data.bloodGroup.toUpperCase();
      if (!BLOOD_GROUPS.includes(bg)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bloodGroup'],
          message: 'Invalid blood group. Expected A+, A-, B+, B-, AB+, AB-, O+, or O-.',
        });
      }
    }
  });

const loginSchema = z.object({
  email: z.string().trim().email('A valid email address is required.'),
  password: z.string().min(1, 'Password is required.'),
});

const patientProfileSchema = z
  .object({
    dateOfBirth: z.string().trim().optional().nullable(),
    bloodGroup: z.string().trim().optional().nullable(),
    allergies: z.string().trim().max(500, 'Allergies must be 500 characters or fewer.').optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.dateOfBirth) {
      const parsed = new Date(data.dateOfBirth);
      if (Number.isNaN(parsed.getTime()) || parsed > new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['dateOfBirth'],
          message: 'Invalid dateOfBirth. Must be a valid past date (YYYY-MM-DD).',
        });
      }
    }
    if (data.bloodGroup) {
      const bg = data.bloodGroup.toUpperCase();
      if (!BLOOD_GROUPS.includes(bg)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bloodGroup'],
          message: 'Invalid blood group. Expected A+, A-, B+, B-, AB+, AB-, O+, or O-.',
        });
      }
    }
  });

const createAppointmentSchema = z.object({
  doctorId: z.coerce.number().int().positive('Valid doctorId is required.'),
  appointmentDate: z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(new Date(val).getTime()), 'Valid appointmentDate is required.')
    .refine(
      (val) => new Date(val).getTime() > Date.now() - 60_000,
      'Appointment date must be in the future.'
    ),
  reason: z
    .string()
    .trim()
    .min(5, 'Please provide a brief reason (at least 5 characters).')
    .max(500, 'Reason must be 500 characters or fewer.'),
});

const updateStatusSchema = z.object({
  status: z.preprocess(
    (v) => (typeof v === 'string' ? v.toUpperCase().trim() : v),
    z.enum(['ACCEPTED', 'REJECTED', 'COMPLETED'], {
      message: 'Status must be ACCEPTED, REJECTED, or COMPLETED.',
    })
  ),
});

const noteSchema = z.object({
  note: z
    .string()
    .trim()
    .min(2, 'Note content must be at least 2 characters.')
    .max(2000, 'Note must be 2000 characters or fewer.'),
});

/**
 * Validates payload with a Zod schema and throws a clean 400 AppError on failure.
 */
function parseOrThrow(schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new AppError(firstIssue?.message || 'Validation failed.', 400);
  }
  return result.data;
}

module.exports = {
  registerSchema,
  loginSchema,
  patientProfileSchema,
  createAppointmentSchema,
  updateStatusSchema,
  noteSchema,
  parseOrThrow,
};
