// Database seed script — creates sample events with seat layouts (vip/premium/regular) for development/testing.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Event = require('../src/models/Event');
const Seat = require('../src/models/Seat');
const connectDB = require('../src/config/db');

// Sample event data to populate the database
const events = [
  {
    name: 'Rock Concert: The Amplifiers',
    dateTime: new Date('2026-08-15T19:00:00'),
    venue: 'Madison Square Garden, New York',
    totalSeats: 100,
  },
  {
    name: 'Jazz Night with Blue Notes',
    dateTime: new Date('2026-09-10T20:00:00'),
    venue: 'Blue Note Jazz Club, Chicago',
    totalSeats: 80,
  },
  {
    name: 'Classical Symphony Orchestra',
    dateTime: new Date('2026-10-05T18:30:00'),
    venue: 'Carnegie Hall, New York',
    totalSeats: 120,
  },
  {
    name: 'Comedy Show: Laugh Riot',
    dateTime: new Date('2026-07-22T21:00:00'),
    venue: 'The Comedy Store, Los Angeles',
    totalSeats: 60,
  },
  {
    name: 'Electronic Music Festival',
    dateTime: new Date('2026-09-25T16:00:00'),
    venue: 'Bill Graham Civic, San Francisco',
    totalSeats: 200,
  },
  {
    name: 'Broadway Musical: Phantom of the Opera',
    dateTime: new Date('2026-11-01T19:30:00'),
    venue: 'Majestic Theatre, New York',
    totalSeats: 150,
  },
];

// Main seed function — clears existing data, creates events and seats with pricing categories
async function seed() {
  try {
    await connectDB();

    await Event.deleteMany({});
    await Seat.deleteMany({});

    console.log('Cleared existing events and seats');

    for (const eventData of events) {
      const event = await Event.create(eventData);

      // Generate seats with tiered categories: vip (top 15%), premium (next 20%), regular (remaining)
      const seats = [];
      const prices = { vip: 150, premium: 100, regular: 50 };
      for (let i = 1; i <= event.totalSeats; i++) {
        let category = 'regular';
        if (i <= Math.ceil(event.totalSeats * 0.15)) category = 'vip';
        else if (i <= Math.ceil(event.totalSeats * 0.35)) category = 'premium';
        seats.push({
          eventId: event._id,
          seatNumber: i,
          status: 'available',
          category,
          price: prices[category],
        });
      }
      await Seat.insertMany(seats);

      console.log(`Created event "${event.name}" with ${event.totalSeats} seats`);
    }

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
