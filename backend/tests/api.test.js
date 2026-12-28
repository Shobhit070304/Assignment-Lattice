const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const request = require('supertest');

const pool = require('../src/config/db');
const config = require('../src/config/env');
const app = require('../src/app');

function makeToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email, name: user.name },
    config.jwt.secret,
    { expiresIn: '1h' }
  );
}

const doctorToken = makeToken({
  id: 1,
  role: 'DOCTOR',
  email: 'doctor@clinic.test',
  name: 'Dr. Ananya Rao',
});

const patientToken = makeToken({
  id: 2,
  role: 'PATIENT',
  email: 'patient@clinic.test',
  name: 'Rohan Verma',
});

test('GET /api/health returns 200 ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.status, 'ok');
});

test('POST /api/auth/register requires specialization when role is DOCTOR', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Dr. Test',
    email: 'drtest@clinic.test',
    password: 'Password123',
    role: 'DOCTOR',
  });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /Specialization is required/i);
});

test('POST /api/appointments rejects past appointment dates via validation', async () => {
  const res = await request(app)
    .post('/api/appointments')
    .set('Authorization', `Bearer ${patientToken}`)
    .send({
      doctorId: 1,
      appointmentDate: '2020-01-01T10:00:00Z',
      reason: 'Annual checkup appointment',
    });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /future/i);
});

test('POST /api/appointments returns 409 when doctor slot conflicts inside transaction', async () => {
  const originalConnect = pool.connect.bind(pool);
  pool.connect = async () => ({
    query: async (sql) => {
      if (sql === 'BEGIN' || sql === 'ROLLBACK' || sql === 'COMMIT') return {};
      if (sql.includes('FOR UPDATE')) {
        return {
          rows: [{ id: 1, name: 'Dr. Ananya Rao', email: 'doc@clinic.test', specialization: 'Cardiology' }],
        };
      }
      if (sql.includes('FROM appointments')) {
        return { rows: [{ id: 99 }] };
      }
      return { rows: [] };
    },
    release: () => {},
  });

  try {
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        doctorId: 1,
        appointmentDate: futureDate,
        reason: 'Follow-up cardiology consultation',
      });
    assert.equal(res.status, 409);
    assert.match(res.body.message, /30 minutes/i);
  } finally {
    pool.connect = originalConnect;
  }
});

test('PATCH /api/appointments/:id/status blocks PATIENT role with 403', async () => {
  const res = await request(app)
    .patch('/api/appointments/10/status')
    .set('Authorization', `Bearer ${patientToken}`)
    .send({ status: 'ACCEPTED' });
  assert.equal(res.status, 403);
});

test('PUT and DELETE /api/notes/:noteId block PATIENT role with 403', async () => {
  const putRes = await request(app)
    .put('/api/notes/1')
    .set('Authorization', `Bearer ${patientToken}`)
    .send({ note: 'Patient trying to edit note' });
  assert.equal(putRes.status, 403);

  const delRes = await request(app)
    .delete('/api/notes/1')
    .set('Authorization', `Bearer ${patientToken}`);
  assert.equal(delRes.status, 403);
});

test('GET /api/patients/:patientId denies DOCTOR without ACCEPTED or COMPLETED appointment', async () => {
  const originalQuery = pool.query.bind(pool);
  pool.query = async () => ({ rows: [] });

  try {
    const res = await request(app)
      .get('/api/patients/2')
      .set('Authorization', `Bearer ${doctorToken}`);
    assert.equal(res.status, 403);
    assert.match(res.body.message, /accepted or completed/i);
  } finally {
    pool.query = originalQuery;
  }
});

test('PATCH /api/appointments/:id/status blocks COMPLETED if doctor has not added notes', async () => {
  const originalQuery = pool.query.bind(pool);
  let callIndex = 0;
  pool.query = async () => {
    callIndex += 1;
    if (callIndex === 1) {
      return {
        rows: [{
          id: 10,
          patient_id: 2,
          doctor_id: 1,
          appointment_date: '2027-01-15T10:30:00Z',
          status: 'ACCEPTED',
          patientName: 'Rohan Verma',
          patientEmail: 'patient@clinic.test',
          doctorName: 'Dr. Ananya Rao',
          doctorEmail: 'doctor@clinic.test',
        }],
      };
    }
    return { rows: [{ count: 0 }] };
  };

  try {
    const res = await request(app)
      .patch('/api/appointments/10/status')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ status: 'COMPLETED' });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /doctor notes/i);
  } finally {
    pool.query = originalQuery;
  }
});

test('POST /api/reports rejects unsupported file extensions (e.g. .txt)', async () => {
  const res = await request(app)
    .post('/api/reports')
    .set('Authorization', `Bearer ${patientToken}`)
    .field('title', 'Invalid Report')
    .attach('file', Buffer.from('not a pdf'), 'notes.txt');
  assert.equal(res.status, 400);
  assert.match(res.body.message, /PDF, JPG, JPEG, and PNG/i);
});

test('POST /api/reports requires a title when uploading a valid PDF', async () => {
  const res = await request(app)
    .post('/api/reports')
    .set('Authorization', `Bearer ${patientToken}`)
    .attach('file', Buffer.from('%PDF-1.4 mock'), 'lab.pdf');
  assert.equal(res.status, 400);
  assert.match(res.body.message, /title is required/i);
});
