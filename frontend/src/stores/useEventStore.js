import { create } from 'zustand';

const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    title: 'AI Developers Conference 2026',
    date: '2026-06-18T09:00:00',
    price: 62.40,
    category: 'AI & ML',
    capacity: 500,
    registered: 420,
    location: 'San Francisco Hub & Virtual',
    description: 'Unleash the next generation of artificial intelligence, featuring deep-dives on local model optimizations, agentic systems, and on-chain intelligence APIs.',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    bookmarked: false,
    gradient: 'from-brand-cyan to-brand-purple'
  },
  {
    id: 'evt-2',
    title: 'Web3 Hackathon: Hack the Sphere',
    date: '2026-07-04T10:00:00',
    price: 32.00,
    category: 'Web3 & Blockchain',
    capacity: 300,
    registered: 250,
    location: 'Metropolis Virtual Deck',
    description: 'Deploy decentralized SaaS systems and smart contract triggers in a 48-hour competitive coding sprint. Mentors from across the Ethereum and Solana ecosystem.',
    banner: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80',
    bookmarked: true,
    gradient: 'from-brand-purple to-brand-pink'
  },
  {
    id: 'evt-3',
    title: 'Rust Microservices Workshop',
    date: '2026-07-20T14:00:00',
    price: 45.00,
    category: 'Systems',
    capacity: 150,
    registered: 120,
    location: 'Virtual Terminal C',
    description: 'Construct high-performance, asynchronous networking protocols in Rust. Cover Actix-web, Axum, gRPC structures, and low-latency database connection pooling.',
    banner: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=800&q=80',
    bookmarked: false,
    gradient: 'from-pink-500 to-brand-cyan'
  },
  {
    id: 'evt-4',
    title: 'UX/UI Design for Spatial Computing',
    date: '2026-08-05T13:00:00',
    price: 120.00,
    category: 'Design',
    capacity: 100,
    registered: 85,
    location: 'NYC Design Lab',
    description: 'Design interface states for VR/AR hardware. Explore stereoscopic depth layers, gaze-based selections, hover micro-feedback, and custom 3D typography grids.',
    banner: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=800&q=80',
    bookmarked: false,
    gradient: 'from-brand-purple to-brand-cyan'
  },
  {
    id: 'evt-5',
    title: 'Cybersecurity Red Team Simulation',
    date: '2026-08-28T09:30:00',
    price: 95.00,
    category: 'Security',
    capacity: 200,
    registered: 110,
    location: 'Austin Tech Hub',
    description: 'Ethical hacking simulation covering JWT security bypasses, session cookie interceptions, CSRF prevention, and cloud node isolation.',
    banner: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
    bookmarked: false,
    gradient: 'from-brand-cyan to-brand-pink'
  }
];

export const useEventStore = create((set, get) => ({
  events: JSON.parse(localStorage.getItem('event_sphere_events')) || INITIAL_EVENTS,

  saveToStorage: (events) => {
    localStorage.setItem('event_sphere_events', JSON.stringify(events));
  },

  addEvent: (eventData) => {
    const newEvent = {
      id: `evt-${Math.random().toString(36).substring(7)}`,
      registered: 0,
      bookmarked: false,
      gradient: ['from-brand-cyan to-brand-purple', 'from-brand-purple to-brand-pink', 'from-pink-500 to-brand-cyan'][Math.floor(Math.random() * 3)],
      ...eventData
    };
    const updatedEvents = [...get().events, newEvent];
    set({ events: updatedEvents });
    get().saveToStorage(updatedEvents);
    return newEvent;
  },

  updateEvent: (id, updatedFields) => {
    const updatedEvents = get().events.map((evt) =>
      evt.id === id ? { ...evt, ...updatedFields } : evt
    );
    set({ events: updatedEvents });
    get().saveToStorage(updatedEvents);
  },

  deleteEvent: (id) => {
    const updatedEvents = get().events.filter((evt) => evt.id !== id);
    set({ events: updatedEvents });
    get().saveToStorage(updatedEvents);
  },

  toggleBookmark: (id) => {
    const updatedEvents = get().events.map((evt) =>
      evt.id === id ? { ...evt, bookmarked: !evt.bookmarked } : evt
    );
    set({ events: updatedEvents });
    get().saveToStorage(updatedEvents);
  },

  registerAttendee: (id) => {
    const updatedEvents = get().events.map((evt) => {
      if (evt.id === id) {
        if (evt.registered >= evt.capacity) {
          alert('Error: Space capacity fully occupied.');
          return evt;
        }
        alert('Success: Ticket registered to your account!');
        return { ...evt, registered: evt.registered + 1 };
      }
      return evt;
    });
    set({ events: updatedEvents });
    get().saveToStorage(updatedEvents);
  }
}));
