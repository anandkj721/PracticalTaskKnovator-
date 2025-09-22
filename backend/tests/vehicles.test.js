const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
require('dotenv').config();

let testConnection;

beforeAll(async () => {
  try {
    testConnection = await mongoose.createConnection(process.env.DATABASE_URL, { serverSelectionTimeoutMS: 5000 });
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    throw error;
  }
});

afterAll(async () => {
  await testConnection.dropDatabase();
  await testConnection.close();
});

describe('POST /api/vehicles', () => {
  it('should create a vehicle', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .send({ name: 'Truck1', capacityKg: 1000, tyres: 6 });
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe('Truck1');
  });

  it('should return 400 for invalid fields', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .send({ name: '', capacityKg: 'invalid', tyres: 6 });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /api/vehicles/available', () => {
  let vehicleId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .send({ name: 'Truck2', capacityKg: 1500, tyres: 8 });
    vehicleId = res.body._id;
  });

  it('should return available vehicles', async () => {
    const res = await request(app)
      .get('/api/vehicles/available')
      .query({
        capacityRequired: 500,
        fromPincode: '110001',
        toPincode: '110002',
        startTime: '2023-10-27T10:00:00Z',
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('should handle overlap', async () => {
    await request(app)
      .post('/api/bookings')
      .send({
        vehicleId: vehicleId,
        fromPincode: '110001',
        toPincode: '110002',
        startTime: '2023-10-27T09:00:00Z',
        customerId: 'cust1',
      });

    const res = await request(app)
      .get('/api/vehicles/available')
      .query({
        capacityRequired: 500,
        fromPincode: '110001',
        toPincode: '110002',
        startTime: '2023-10-27T09:30:00Z',
      });
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(0);
  });
});

describe('POST /api/bookings', () => {
  let vehicleId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .send({ name: 'Truck3', capacityKg: 1200, tyres: 6 });
    vehicleId = res.body._id;
  });

  it('should create a booking', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .send({
        vehicleId: vehicleId,
        fromPincode: '110001',
        toPincode: '110003',
        startTime: '2023-10-27T12:00:00Z',
        customerId: 'cust2',
      });
    expect(res.statusCode).toBe(201);
  });

  it('should conflict if booked', async () => {
    await request(app)
      .post('/api/bookings')
      .send({
        vehicleId: vehicleId,
        fromPincode: '110001',
        toPincode: '110002',
        startTime: '2023-10-27T12:00:00Z',
        customerId: 'cust3',
      });

    const res = await request(app)
      .post('/api/bookings')
      .send({
        vehicleId: vehicleId,
        fromPincode: '110001',
        toPincode: '110004',
        startTime: '2023-10-27T12:30:00Z',
        customerId: 'cust4',
      });
    expect(res.statusCode).toBe(409);
  });
});