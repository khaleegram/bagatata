import "server-only";

/**
 * The topic bank. Each pack is claimed by exactly one student, so the full
 * titles live only on the server and are revealed on a successful claim.
 * Public pages see `topicTeasers` (track + themes) only.
 */
export type TopicTrack = "se" | "cyber";

export interface TopicPack {
  id: number;
  track: TopicTrack;
  themes: [string, string, string];
  software: [string, string];
  research: string;
}

export const topicPacks: TopicPack[] = [
  {
    id: 1,
    track: "se",
    themes: ["Maternal health", "Local languages", "Voice"],
    software: [
      "A Hausa-Language WhatsApp Chatbot for Antenatal Appointment Reminders and Danger-Sign Triage in Primary Healthcare Centres",
      "A Drug Expiry and Stock-Out Alert System for Patent Medicine Vendors Using Barcode Scanning",
    ],
    research:
      "Usability of Voice-Based Interfaces for Low-Literacy Users in Nigerian Mobile Health Applications",
  },
  {
    id: 2,
    track: "se",
    themes: ["Farming", "Market prices", "Offline-first"],
    software: [
      "An Offline-First Mobile App for Smallholder Farmers to Record Harvests and Compare Daily Prices Across Nearby Markets",
      "A Tomato Post-Harvest Loss Predictor Using Storage Temperature and Transit-Time Data",
    ],
    research:
      "Factors Affecting the Adoption of Digital Price-Information Platforms Among Rural Farmers in Northern Nigeria",
  },
  {
    id: 3,
    track: "se",
    themes: ["Commuting", "Tricycles", "Routes"],
    software: [
      "A Tricycle (Keke) Route-Fare Estimator and Ride-Booking Platform for Intra-City Transport",
      "A Vehicle Maintenance Reminder and Mechanic-Booking System for Commercial Drivers",
    ],
    research:
      "An Analysis of Factors Influencing Passenger Safety Perception in App-Based Ride Services in Nigerian Cities",
  },
  {
    id: 4,
    track: "se",
    themes: ["Power", "Solar", "Billing"],
    software: [
      "A Shared-Generator Fuel Log and Fair-Billing System for Estate Residents",
      "A Solar Panel Output Monitoring Dashboard Using ESP32 Sensors and a Web Interface",
    ],
    research:
      "Root Causes of Prepaid Meter Complaints Among Urban Households in Nigeria: A Comparative Study",
  },
  {
    id: 5,
    track: "se",
    themes: ["Secondary schools", "Exams", "Revision"],
    software: [
      "A WAEC/NECO Past-Question Practice App with Spaced-Repetition Revision Scheduling",
      "A Digital Attendance and Parent Notification System for Islamiyya and Tahfiz Schools",
    ],
    research:
      "Effect of Gamified Mobile Learning on Mathematics Performance of Junior Secondary School Students",
  },
  {
    id: 6,
    track: "se",
    themes: ["POS agents", "Cash flow", "Savings"],
    software: [
      "A Cash-Float and Commission Tracking System for POS Agents with End-of-Day Reconciliation",
      "A Rotating Savings (Ajo/Esusu) Group Manager with Contribution Reminders and Payout Scheduling",
    ],
    research:
      "Determinants of Trust in Agent Banking Services Among Low-Income Users in Nigeria",
  },
  {
    id: 7,
    track: "se",
    themes: ["Mosques & churches", "Welfare", "Broadcasts"],
    software: [
      "A Congregation Management System for Mosques and Churches with Attendance, Welfare Requests and Announcement Broadcasts",
      "A Community Welfare Fund Transparency Ledger with Contribution and Disbursement Reports",
    ],
    research:
      "The Role of Digital Communication Tools in Community Mobilisation Among Religious Organisations in Nigeria",
  },
  {
    id: 8,
    track: "se",
    themes: ["Hostels", "Lost & found", "Library"],
    software: [
      "A Campus Lost-and-Found Platform with Image Matching and Claim Verification",
      "A Hostel Allocation and Maintenance-Complaint Tracking System",
    ],
    research:
      "Students’ Awareness and Use of Digital Library Resources in Nigerian Universities",
  },
  {
    id: 9,
    track: "se",
    themes: ["Waste", "Dispatch", "Maps"],
    software: [
      "A Household Waste Collection Scheduling and Pickup-Tracking System for Private Waste Operators",
      "A Dispatch Rider Assignment and Proof-of-Delivery System for Small Businesses",
    ],
    research:
      "Barriers to the Adoption of Route Optimisation Tools Among Small Logistics Operators in Nigeria",
  },
  {
    id: 10,
    track: "se",
    themes: ["Roads", "Flooding", "Civic reporting"],
    software: [
      "A Geo-Tagged Citizen Reporting Platform for Potholes, Blocked Drains and Flood Hotspots",
      "A Ward-Level Public Notice Board Platform for Local Government Announcements",
    ],
    research:
      "Effectiveness of Digital Complaint Channels in Improving the Responsiveness of Local Government Services",
  },
  {
    id: 11,
    track: "se",
    themes: ["Rentals", "Tenants", "Agents"],
    software: [
      "A Rental Listing Platform with Verified-Agent Badges and Scam-Report Scoring",
      "A Landlord–Tenant Rent Schedule and Maintenance Request Tracker",
    ],
    research:
      "Impact of Online Property Listings on Search Costs for Tenants in Nigerian Cities",
  },
  {
    id: 12,
    track: "se",
    themes: ["Tailors", "Mechanics", "Bookings"],
    software: [
      "A Skilled-Artisan Discovery and Booking Platform with Ratings Based on Completed Jobs",
      "A Tailor Order, Measurement and Fitting-Appointment Management System",
    ],
    research:
      "Digital Visibility and Customer Acquisition Among Informal-Sector Artisans in Nigeria",
  },
  {
    id: 13,
    track: "se",
    themes: ["Weddings", "Guests", "Seating"],
    software: [
      "A Wedding Guest Management System with QR Invitations and Seating Allocation",
      "A Vendor Quote Comparison Tool for Small-Scale Event Planning",
    ],
    research:
      "Cost and Time Savings from Digital Event Planning Tools: A Study of Small Event Planners",
  },
  {
    id: 14,
    track: "se",
    themes: ["Football", "Talent", "Tournaments"],
    software: [
      "A Grassroots Football Talent Registry with Player Statistics and Scout Contact Requests",
      "A Fixture and League-Table Manager for Local Tournaments",
    ],
    research:
      "Use of Data Analytics in Player Selection by Amateur Football Clubs in Nigeria",
  },
  {
    id: 15,
    track: "cyber",
    themes: ["Phishing", "SMS scams", "Banking"],
    software: [
      "A Machine Learning Detector for Phishing and Fake-Alert SMS Messages in Nigerian Banking Contexts",
      "A Browser Extension That Flags Fake Online Stores and Investment Scam Websites",
    ],
    research:
      "Public Awareness of Social-Engineering Attacks Among Mobile Money Users in Nigeria",
  },
  {
    id: 16,
    track: "cyber",
    themes: ["Fraud", "Transactions", "Anomalies"],
    software: [
      "An Anomaly Detection System for Suspicious POS and Transfer Transaction Patterns",
      "A Community-Verified Fraud Report Registry for Phone and Account Numbers",
    ],
    research:
      "A Comparative Analysis of Authentication Methods in Nigerian Mobile Banking Apps",
  },
  {
    id: 17,
    track: "cyber",
    themes: ["Results", "Certificates", "Tamper-proof"],
    software: [
      "A Tamper-Evident Student Result and Certificate Verification System Using Hash Chaining",
      "A QR-Based Document Authenticity Checker for Admission Letters and Testimonials",
    ],
    research:
      "Vulnerabilities of Result Management Systems in Nigerian Tertiary Institutions: A Risk Assessment",
  },
  {
    id: 18,
    track: "cyber",
    themes: ["Passwords", "MFA", "Small business"],
    software: [
      "A Lightweight Multi-Factor Authentication Module for Small-Business Web Apps Using One-Time Codes and Device Recognition",
      "A Password Strength and Breach-Exposure Checker Tuned to Common Nigerian Naming Patterns",
    ],
    research:
      "Password Habits and Account-Takeover Risk Among University Students",
  },
  {
    id: 19,
    track: "cyber",
    themes: ["Data privacy", "NDPA", "Compliance"],
    software: [
      "A Data Protection Compliance Checklist and Audit Tool for Small Businesses Based on the Nigeria Data Protection Act",
      "A Consent Management Widget for Websites That Collect Customer Data",
    ],
    research:
      "Level of Data-Privacy Awareness and Compliance Among Small and Medium Enterprises in Nigeria",
  },
  {
    id: 20,
    track: "cyber",
    themes: ["Wi-Fi", "IoT", "Monitoring"],
    software: [
      "A Campus Wi-Fi Rogue Access Point and Intrusion Alert System",
      "A Smart Door-Lock Monitor with Intrusion Notification Using ESP32",
    ],
    research:
      "Security Risks of Unsecured IoT Devices in Nigerian Homes and Small Offices: A Survey",
  },
];

export const topicTeasers = topicPacks.map(({ id, track, themes }) => ({
  id,
  track,
  themes,
}));
