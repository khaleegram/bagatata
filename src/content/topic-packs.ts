import "server-only";

/**
 * The topic bank. Every unclaimed pack is shown in full so students can read
 * before they claim; a claimed pack is locked to one student and is no longer
 * sent to anyone else.
 *
 * Every software topic must be buildable by one student as a plain web or
 * mobile app on free tools. No WhatsApp Business API, SMS or USSD gateways,
 * payment gateways, special hardware, or paid third-party APIs.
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
      "An Antenatal Appointment Tracker and Danger-Sign Checklist for Primary Healthcare Centres, with Hausa and English Screens",
      "A Drug Expiry and Stock-Out Alert System for Patent Medicine Vendors",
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
      "A Post-Harvest Loss Calculator for Tomato Traders Based on Storage Days and Transport Time",
    ],
    research:
      "Factors Affecting the Adoption of Digital Price-Information Platforms Among Rural Farmers in Northern Nigeria",
  },
  {
    id: 3,
    track: "se",
    themes: ["Commuting", "Tricycles", "Routes"],
    software: [
      "A Tricycle (Keke) Route and Fare Guide for Intra-City Transport",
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
      "A Solar Power Usage and Battery Backup Calculator for Homes and Small Shops",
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
      "A Rotating Savings (Ajo/Esusu) Group Manager with Due-Date Tracking and Payout Scheduling",
    ],
    research:
      "Determinants of Trust in Agent Banking Services Among Low-Income Users in Nigeria",
  },
  {
    id: 7,
    track: "se",
    themes: ["Mosques", "Welfare", "Announcements"],
    software: [
      "A Mosque Management System with Attendance, Welfare Requests and an Announcement Board",
      "A Community Welfare Fund Transparency Ledger with Contribution and Disbursement Reports",
    ],
    research:
      "The Role of Digital Communication Tools in Community Mobilisation Among Mosque Committees in Nigeria",
  },
  {
    id: 8,
    track: "se",
    themes: ["Hostels", "Lost & found", "Library"],
    software: [
      "A Campus Lost-and-Found Board with Photo Posts, Search and Claim Verification Questions",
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
      "A Household Waste Collection Scheduling and Pickup Status System for Private Waste Operators",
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
      "A Citizen Reporting Platform for Potholes, Blocked Drains and Flood Hotspots with Location Pins on a Free Map",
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
    themes: ["Phishing", "Scam alerts", "Banking"],
    software: [
      "A Checker That Flags Suspicious Bank-Alert Messages Pasted by Users, Using Rules and a Simple Classifier",
      "A Fake Online Store and Investment Scam Website Checker Based on Link and Page Warning Signs",
    ],
    research:
      "Public Awareness of Social-Engineering Attacks Among Mobile Money Users in Nigeria",
  },
  {
    id: 16,
    track: "cyber",
    themes: ["Fraud", "Transactions", "Anomalies"],
    software: [
      "A Suspicious Transaction Flagging System for Uploaded POS and Transfer Records Using Simple Statistical Rules",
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
      "A Lightweight Two-Factor Authentication Module for Small-Business Web Apps Using Authenticator-App Codes",
      "A Password Strength Checker Tuned to Common Nigerian Naming Patterns",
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
    themes: ["Wi-Fi", "Networks", "Risk"],
    software: [
      "A Wi-Fi Network Security Checklist and Risk Scoring Tool for Small Offices and Hostels",
      "A Home and Office Network Device Inventory and Risk Register Web App",
    ],
    research:
      "Security Risks of Unsecured IoT Devices in Nigerian Homes and Small Offices: A Survey",
  },
];
