import crypto from 'crypto';
import fs from 'fs';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Reliably resolve to backend/data regardless of whether command is run from root or backend/
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

class DatabaseStore {
  constructor() {
    this.users = [];
    this.events = [];
    this.sessions = [];
    this.registrations = [];
    this.attendance = [];
    this.feedbacks = [];
    this.notifications = [];
    this.aiInsights = [];

    // Ensure data directory exists and load persistent storage
    this.initStorage();
  }

  initStorage() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        if (raw && raw.trim()) {
          const parsed = JSON.parse(raw);
          this.users = parsed.users || [];
          this.events = parsed.events || [];
          this.sessions = parsed.sessions || [];
          this.registrations = parsed.registrations || [];
          this.attendance = parsed.attendance || [];
          this.feedbacks = parsed.feedbacks || [];
          this.notifications = parsed.notifications || [];
          this.aiInsights = parsed.aiInsights || [];
          console.log(`[DATABASE] Loaded persistent database successfully (${this.events.length} events, ${this.users.length} users).`);
          return;
        }
      }

      // If db.json is missing or empty, seed fresh sample data immediately
      console.log('[DATABASE] No valid db.json found. Initializing with demo summits and users...');
      this.seedInitialData();
    } catch (err) {
      console.warn('[DATABASE] Could not load existing db file, resetting with seed data:', err.message);
      this.seedInitialData();
    }
  }

  save() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const state = {
        users: this.users,
        events: this.events,
        sessions: this.sessions,
        registrations: this.registrations,
        attendance: this.attendance,
        feedbacks: this.feedbacks,
        notifications: this.notifications,
        aiInsights: this.aiInsights,
        lastSaved: new Date().toISOString(),
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DATABASE] Error persisting data to disk:', err.message);
    }
  }

  /**
   * Resets all collections to empty state.
   */
  clearAllData() {
    this.users = [];
    this.events = [];
    this.sessions = [];
    this.registrations = [];
    this.attendance = [];
    this.feedbacks = [];
    this.notifications = [];
    this.aiInsights = [];
    this.save();
    console.log('[DATABASE] All collections cleared and saved.');
  }

  /**
   * Seeds rich sample conference and summit data for testing & demonstrations
   */
  seedInitialData() {
    this.clearAllData();

    // 1. Seed Users (Admin, Speakers, Attendees)
    const adminUser = {
      _id: 'user_admin_demo',
      name: 'Varshik Pal (Lead Organizer)',
      email: 'admin@eventpulse.io',
      password: 'password123',
      role: 'Admin',
      status: 'Approved',
      createdAt: new Date('2026-08-01T09:00:00Z'),
    };

    const speaker1 = {
      _id: 'user_speaker_dr_sharma',
      name: 'Dr. Priya Sharma',
      email: 'priya.sharma@aimlresearch.org',
      password: 'password123',
      role: 'Speaker',
      status: 'Approved',
      profile: {
        designation: 'Principal AI Scientist & Research Fellow',
        company: 'Neural Compute Labs',
        bio: 'Leading researcher in generative foundation models, agentic workflows, and real-time inference optimization.',
        expertise: ['Generative AI', 'LLM Architecture', 'Inference Optimization', 'Python'],
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
      },
      createdAt: new Date('2026-08-02T10:00:00Z'),
    };

    const speaker2 = {
      _id: 'user_speaker_marcus_vance',
      name: 'Marcus Vance',
      email: 'marcus@cloudarchitects.net',
      password: 'password123',
      role: 'Speaker',
      status: 'Approved',
      profile: {
        designation: 'VP of Cloud Infrastructure',
        company: 'SkyScale Systems',
        bio: 'Over 14 years architecting resilient multi-cloud Kubernetes pipelines and microservices for Fortune 500 platforms.',
        expertise: ['Cloud Native', 'Kubernetes', 'DevOps', 'Distributed Systems'],
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      },
      createdAt: new Date('2026-08-03T11:00:00Z'),
    };

    const speaker3 = {
      _id: 'user_speaker_ananya_roy',
      name: 'Ananya Roy',
      email: 'ananya.roy@cyberdefense.io',
      password: 'password123',
      role: 'Speaker',
      status: 'Approved',
      profile: {
        designation: 'Chief Security Officer',
        company: 'SentinelGuard Tech',
        bio: 'Specialist in Zero Trust architectures, AI threat modeling, and modern cryptographic defenses.',
        expertise: ['Cybersecurity', 'Zero Trust', 'Cloud Security', 'Threat Intelligence'],
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
      },
      createdAt: new Date('2026-08-04T12:00:00Z'),
    };

    const attendeeDemo = {
      _id: 'user_attendee_demo',
      name: 'Aarav Patel',
      email: 'attendee@eventpulse.io',
      password: 'password123',
      role: 'Attendee',
      status: 'Approved',
      profile: {
        designation: 'Senior Software Engineer',
        company: 'Vanguard Systems',
        phone: '+91 98765 43210',
        interests: ['Artificial Intelligence', 'Cloud Architecture', 'Cybersecurity'],
      },
      createdAt: new Date('2026-08-05T13:00:00Z'),
    };

    this.users.push(adminUser, speaker1, speaker2, speaker3, attendeeDemo);

    // 2. Seed Events
    const event1 = {
      _id: 'event_ai_summit_2026',
      title: 'Global Tech & AI Innovation Summit 2026',
      description: 'The flagship conference uniting global engineers, researchers, and product architects to explore LLM breakthroughs, autonomous multi-agent systems, and scalable cloud architectures.',
      venue: 'Main Grand Convention Centre, Hall Alpha, Bangalore',
      date: '2026-09-15',
      time: '09:00 AM - 05:30 PM',
      category: 'Artificial Intelligence',
      capacity: 800,
      banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
      createdBy: adminUser._id,
      status: 'Published',
      createdAt: new Date('2026-08-05T14:00:00Z'),
    };

    const event2 = {
      _id: 'event_cloud_devops_2026',
      title: 'CloudNative & Microservices World Congress',
      description: 'An intensive, hands-on summit covering production Kubernetes clusters, service meshes, eBPF telemetry, and high-velocity continuous delivery.',
      venue: 'TechPark Innovation Auditorium, Track B, Hyderabad',
      date: '2026-09-22',
      time: '10:00 AM - 04:00 PM',
      category: 'Cloud',
      capacity: 500,
      banner: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200&auto=format&fit=crop&q=80',
      createdBy: adminUser._id,
      status: 'Published',
      createdAt: new Date('2026-08-06T15:00:00Z'),
    };

    const event3 = {
      _id: 'event_cyber_defense_2026',
      title: 'NextGen CyberDefense & Zero Trust Expo',
      description: 'Strategic cybersecurity summit exploring automated incident response, API protection, biometric cryptosystems, and modern enterprise defense.',
      venue: 'CyberHub Expo Hall 3, Gurugram',
      date: '2026-10-05',
      time: '09:30 AM - 05:00 PM',
      category: 'Security',
      capacity: 450,
      banner: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80',
      createdBy: adminUser._id,
      status: 'Published',
      createdAt: new Date('2026-08-07T16:00:00Z'),
    };

    this.events.push(event1, event2, event3);

    // 3. Seed Sessions
    const session1 = {
      _id: 'session_keynote_ai_agents',
      eventId: event1._id,
      title: 'Architecting Resilient Multi-Agent Autonomous Workflows',
      description: 'Deep dive into grounding techniques, structured function calling, and asynchronous multi-model agents in high-throughput enterprise environments.',
      speakerId: speaker1._id,
      date: '2026-09-15',
      startTime: '09:30 AM',
      endTime: '11:00 AM',
      room: 'Main Auditorium Alpha',
      capacity: 600,
      resources: [
        { title: 'Keynote Slides Deck (PDF)', url: 'https://example.com/slides/multi-agents.pdf' },
        { title: 'GitHub Sample Code & Benchmarks', url: 'https://github.com/example/agent-benchmarks' },
      ],
      createdAt: new Date('2026-08-08T10:00:00Z'),
    };

    const session2 = {
      _id: 'session_k8s_scale',
      eventId: event2._id,
      title: 'Scaling Cloud Microservices to 10M Concurrent Requests',
      description: 'Architectural blueprints for zero-downtime rolling upgrades, intelligent autoscaling algorithms, and distributed tracing with OpenTelemetry.',
      speakerId: speaker2._id,
      date: '2026-09-22',
      startTime: '10:30 AM',
      endTime: '12:00 PM',
      room: 'Cloud Hall B',
      capacity: 400,
      resources: [
        { title: 'Helm Charts & Terraform Manifests', url: 'https://github.com/example/k8s-scale' },
      ],
      createdAt: new Date('2026-08-08T11:00:00Z'),
    };

    const session3 = {
      _id: 'session_zero_trust_defense',
      eventId: event3._id,
      title: 'Zero Trust Security in the Era of AI-Driven Exploits',
      description: 'Practical security controls, mutual TLS, continuous token validation, and defensive perimeter automation.',
      speakerId: speaker3._id,
      date: '2026-10-05',
      startTime: '10:00 AM',
      endTime: '11:30 AM',
      room: 'Security Stage 1',
      capacity: 350,
      resources: [
        { title: 'Zero Trust Blueprint Matrix', url: 'https://example.com/defense/matrix.pdf' },
      ],
      createdAt: new Date('2026-08-08T12:00:00Z'),
    };

    this.sessions.push(session1, session2, session3);

    // 4. Seed Registrations
    const reg1 = {
      _id: 'reg_demo_001',
      eventId: event1._id,
      attendeeId: attendeeDemo._id,
      status: 'Approved',
      qrCode: `EVENTPULSE:PASS:reg_demo_001:${event1._id}:${attendeeDemo._id}`,
      registeredAt: new Date('2026-08-10T14:00:00Z'),
      createdAt: new Date('2026-08-10T14:00:00Z'),
    };

    const reg2 = {
      _id: 'reg_demo_002',
      eventId: event2._id,
      attendeeId: attendeeDemo._id,
      status: 'Approved',
      qrCode: `EVENTPULSE:PASS:reg_demo_002:${event2._id}:${attendeeDemo._id}`,
      registeredAt: new Date('2026-08-11T15:00:00Z'),
      createdAt: new Date('2026-08-11T15:00:00Z'),
    };

    this.registrations.push(reg1, reg2);

    // 5. Seed Attendance
    const att1 = {
      _id: 'att_demo_001',
      eventId: event1._id,
      sessionId: session1._id,
      attendeeId: attendeeDemo._id,
      type: 'EventGate',
      checkedInAt: new Date('2026-09-15T09:05:00Z'),
    };

    this.attendance.push(att1);

    // 6. Seed Feedbacks
    const fb1 = {
      _id: 'fb_demo_001',
      eventId: event1._id,
      sessionId: session1._id,
      attendeeId: attendeeDemo._id,
      rating: 5,
      comment: 'Superb keynote by Dr. Sharma! The live demonstration of multi-agent orchestration was exceptionally clear and practical.',
      createdAt: new Date('2026-09-15T12:00:00Z'),
    };

    const fb2 = {
      _id: 'fb_demo_002',
      eventId: event1._id,
      sessionId: null,
      attendeeId: attendeeDemo._id,
      rating: 4,
      comment: 'Great conference overall! The Wi-Fi in the back rows of Hall Alpha was a bit slow during code lab exercises, but the sessions were top notch.',
      createdAt: new Date('2026-09-15T16:30:00Z'),
    };

    this.feedbacks.push(fb1, fb2);

    // 7. Seed Notifications
    const notif1 = {
      _id: 'notif_demo_001',
      recipientId: attendeeDemo._id,
      type: 'registration_confirmed',
      message: 'Your registration pass for Global Tech & AI Innovation Summit 2026 has been approved! Your QR pass is ready in your dashboard.',
      read: false,
      createdAt: new Date('2026-08-10T14:05:00Z'),
    };

    const notif2 = {
      _id: 'notif_demo_002',
      recipientId: attendeeDemo._id,
      type: 'checkin_confirmed',
      message: 'Check-in verified at Entrance Gate Alpha. Welcome to Global Tech & AI Innovation Summit 2026!',
      read: true,
      createdAt: new Date('2026-09-15T09:05:30Z'),
    };

    this.notifications.push(notif1, notif2);

    this.save();
    console.log('[DATABASE] Seed data loaded successfully with summits, speakers, passes, and feedbacks.');
  }
}

// Export singleton database store instance
export const db = new DatabaseStore();
export default db;
