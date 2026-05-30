import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import Venue from '../models/venue.model.js';
import Event from '../models/event.model.js';
import Registration from '../models/registration.model.js';
import Feedback from '../models/feedback.model.js';
import Follower from '../models/follower.model.js';

export const seedDatabase = async () => {
  try {
    const userCount = await User.count();
    if (userCount > 0) {
      console.log('🔌 Database already seeded. Skipping seeder.');
      return;
    }

    console.log('🌱 Database is empty. Running programmatic database seeder...');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    // 1. Seed Users
    const admin = await User.create({
      id: '11111111-1111-1111-1111-111111111111',
      name: 'System Administrator',
      email: 'admin@eventsphere.ai',
      password: passwordHash,
      role: 'ADMIN',
      isVerified: true,
      bio: 'EventSphere Core System Administrator.',
      avatarUrl: 'SA'
    });

    const organizer = await User.create({
      id: '22222222-2222-2222-2222-222222222222',
      name: 'Sarah Jenkins',
      email: 'organizer@eventsphere.ai',
      password: passwordHash,
      role: 'ORGANIZER',
      isVerified: true,
      bio: 'Pioneering developer events, hackathons, and immersive workshops since 2018.',
      avatarUrl: 'SJ',
      bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      interests: 'AI, Systems, Web3, UX Design',
      socialLinks: { twitter: 'sarahj', github: 'sarahj-dev' }
    });

    // Seed Attendee Users to match useSocialStore.js
    const sarahConnor = await User.create({
      id: '33333333-3333-3333-3333-333333333333',
      name: 'Sarah Connor',
      email: 'sarah.c@gmail.com',
      password: passwordHash,
      role: 'ATTENDEE',
      isVerified: true,
      bio: 'AI researcher and survivalist.',
      avatarUrl: 'SC',
      interests: 'AI & ML, Security'
    });

    const bruceWayne = await User.create({
      id: '44444444-4444-4444-4444-444444444444',
      name: 'Bruce Wayne',
      email: 'bruce@waynecorp.com',
      password: passwordHash,
      role: 'ATTENDEE',
      isVerified: true,
      bio: 'Tech investor. Interested in low latency systems.',
      avatarUrl: 'BW',
      interests: 'Systems, Security, Business'
    });

    const dianaPrince = await User.create({
      id: '55555555-5555-5555-5555-555555555555',
      name: 'Diana Prince',
      email: 'diana@themyscira.gov',
      password: passwordHash,
      role: 'ATTENDEE',
      isVerified: true,
      bio: 'Cultural anthropologist. Passionate about UX design.',
      avatarUrl: 'DP',
      interests: 'Design, Art'
    });

    const halJordan = await User.create({
      id: '66666666-6666-6666-6666-666666666666',
      name: 'Hal Jordan',
      email: 'hal@greenlantern.org',
      password: passwordHash,
      role: 'ATTENDEE',
      isVerified: true,
      bio: 'DevOps engineer flying high in the cloud.',
      avatarUrl: 'HJ',
      interests: 'Systems, Technology'
    });

    console.log('✅ Seeding Users completed.');

    // 2. Seed Venues
    const venue1 = await Venue.create({
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      name: 'Tech Innovators Hub',
      address: '404 Innovation Way, Silicon Valley, CA 94025',
      capacity: 500
    });

    const venue2 = await Venue.create({
      id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      name: 'Grand Plaza Exhibition Center',
      address: '888 Main Boulevard, New York, NY 10001',
      capacity: 500
    });

    console.log('✅ Seeding Venues completed.');

    // 3. Seed Events (matching INITIAL_EVENTS on frontend)
    const event1 = await Event.create({
      id: '00000000-0000-4000-a000-000000000001',
      title: 'AI Developers Conference 2026',
      slug: 'ai-developers-conference-2026',
      description: 'Unleash the next generation of artificial intelligence, featuring deep-dives on local model optimizations, agentic systems, and on-chain intelligence APIs.',
      startDatetime: new Date('2026-06-18T09:00:00'),
      endDatetime: new Date('2026-06-18T18:00:00'),
      timezone: 'America/Los_Angeles',
      organizer_id: organizer.id,
      venue_id: venue1.id,
      capacity: 500,
      availableSeats: 500,
      status: 'PUBLISHED',
      ticketPrice: 62.40
    });

    const event2 = await Event.create({
      id: '00000000-0000-4000-a000-000000000002',
      title: 'Web3 Hackathon: Hack the Sphere',
      slug: 'web3-hackathon-hack-the-sphere',
      description: 'Deploy decentralized SaaS systems and smart contract triggers in a 48-hour competitive coding sprint. Mentors from across the Ethereum and Solana ecosystem.',
      startDatetime: new Date('2026-07-04T10:00:00'),
      endDatetime: new Date('2026-07-06T18:00:00'),
      timezone: 'America/New_York',
      organizer_id: organizer.id,
      venue_id: venue2.id,
      capacity: 300,
      availableSeats: 300,
      status: 'PUBLISHED',
      ticketPrice: 32.00
    });

    const event3 = await Event.create({
      id: '00000000-0000-4000-a000-000000000003',
      title: 'Rust Microservices Workshop',
      slug: 'rust-microservices-workshop',
      description: 'Construct high-performance, asynchronous networking protocols in Rust. Cover Actix-web, Axum, gRPC structures, and low-latency database connection pooling.',
      startDatetime: new Date('2026-07-20T14:00:00'),
      endDatetime: new Date('2026-07-20T18:00:00'),
      timezone: 'America/Chicago',
      organizer_id: organizer.id,
      venue_id: venue1.id,
      capacity: 150,
      availableSeats: 150,
      status: 'PUBLISHED',
      ticketPrice: 45.00
    });

    const event4 = await Event.create({
      id: '00000000-0000-4000-a000-000000000004',
      title: 'UX/UI Design for Spatial Computing',
      slug: 'ux-ui-design-for-spatial-computing',
      description: 'Design interface states for VR/AR hardware. Explore stereoscopic depth layers, gaze-based selections, hover micro-feedback, and custom 3D typography grids.',
      startDatetime: new Date('2026-08-05T13:00:00'),
      endDatetime: new Date('2026-08-05T17:00:00'),
      timezone: 'Europe/London',
      organizer_id: organizer.id,
      venue_id: venue2.id,
      capacity: 100,
      availableSeats: 100,
      status: 'PUBLISHED',
      ticketPrice: 120.00
    });

    const event5 = await Event.create({
      id: '00000000-0000-4000-a000-000000000005',
      title: 'Cybersecurity Red Team Simulation',
      slug: 'cybersecurity-red-team-simulation',
      description: 'Ethical hacking simulation covering JWT security bypasses, session cookie interceptions, CSRF prevention, and cloud node isolation.',
      startDatetime: new Date('2026-08-28T09:30:00'),
      endDatetime: new Date('2026-08-28T17:30:00'),
      timezone: 'America/Denver',
      organizer_id: organizer.id,
      venue_id: venue1.id,
      capacity: 200,
      availableSeats: 200,
      status: 'PUBLISHED',
      ticketPrice: 95.00
    });

    console.log('✅ Seeding Events completed.');

    // 4. Seed Registrations to establish mutual relationships
    // Event 1 (AI Developers Conference 2026) has 4 attendees
    await Registration.create({ eventId: event1.id, attendeeId: sarahConnor.id, status: 'CONFIRMED' });
    await Registration.create({ eventId: event1.id, attendeeId: bruceWayne.id, status: 'CONFIRMED' });
    await Registration.create({ eventId: event1.id, attendeeId: dianaPrince.id, status: 'CONFIRMED' });
    await Registration.create({ eventId: event1.id, attendeeId: halJordan.id, status: 'CONFIRMED' });

    // Event 2 (Web3 Hackathon) has 2 attendees (Sarah Connor, Diana Prince)
    await Registration.create({ eventId: event2.id, attendeeId: sarahConnor.id, status: 'CONFIRMED' });
    await Registration.create({ eventId: event2.id, attendeeId: dianaPrince.id, status: 'CONFIRMED' });

    // Event 3 (Rust Workshop) has 1 attendee (Bruce Wayne)
    await Registration.create({ eventId: event3.id, attendeeId: bruceWayne.id, status: 'CONFIRMED' });

    // Event 4 (UX/UI Spatial Computing) has 1 attendee (Diana Prince)
    await Registration.create({ eventId: event4.id, attendeeId: dianaPrince.id, status: 'CONFIRMED' });

    // Event 5 (Cybersecurity) has 1 attendee (Hal Jordan)
    await Registration.create({ eventId: event5.id, attendeeId: halJordan.id, status: 'CONFIRMED' });

    console.log('✅ Seeding Registrations completed.');

    // 5. Seed Follow Relationships (Follow organizer and mutuals)
    await Follower.create({ followerId: sarahConnor.id, organizerId: organizer.id });
    await Follower.create({ followerId: bruceWayne.id, organizerId: organizer.id });
    await Follower.create({ followerId: dianaPrince.id, organizerId: organizer.id });
    
    // Attendee mutual followings
    await Follower.create({ followerId: sarahConnor.id, organizerId: dianaPrince.id });
    await Follower.create({ followerId: dianaPrince.id, organizerId: sarahConnor.id });
    await Follower.create({ followerId: bruceWayne.id, organizerId: sarahConnor.id });

    console.log('✅ Seeding Follows completed.');

    // 6. Seed Reviews
    await Feedback.create({
      eventId: event1.id,
      attendeeId: sarahConnor.id,
      rating: 5,
      comments: 'An absolutely outstanding event! Deeply technical and incredibly valuable.'
    });

    await Feedback.create({
      eventId: event1.id,
      attendeeId: bruceWayne.id,
      rating: 4,
      comments: 'Solid technical reviews. Keen to see more advanced systems designs next year.'
    });

    console.log('🌱 Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
  }
};
