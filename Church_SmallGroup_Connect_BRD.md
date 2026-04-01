# Church Small Group Connect App
## Business Requirements Document (BRD)

**Version:** 1.0
**Status:** Draft – Pending Approval
**Prepared For:** Church Ministry Leadership
**Date:** April 01, 2026

---

> This document describes the business and functional requirements for the Church Small Group Connect application, a mobile-first platform that helps new visitors and first-time church attendees discover and join small groups in their community.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Overview](#2-project-overview)
3. [Stakeholders & Roles](#3-stakeholders--roles)
4. [Business Objectives](#4-business-objectives)
5. [Scope](#5-scope)
6. [Functional Requirements – Visitor App](#6-functional-requirements--visitor-app)
7. [Functional Requirements – Back-Office App](#7-functional-requirements--back-office-app)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [System Architecture Overview](#9-system-architecture-overview)
10. [Data Requirements](#10-data-requirements)
11. [Assumptions & Constraints](#11-assumptions--constraints)
12. [Risks & Mitigations](#12-risks--mitigations)
13. [Acceptance Criteria](#13-acceptance-criteria)
14. [Appendix](#14-appendix)

---

## 1. Executive Summary

The Church Small Group Connect application is a mobile-first, QR-code-activated platform designed to lower the barrier for new visitors and first-time church attendees who want to connect with an existing small group. Instead of relying on manual processes or in-person sign-up sheets, the app guides prospective members from a single QR-code scan to a rich, map-based directory of available small groups — complete with meeting schedules, group descriptions, and contact details for each group leader.

A companion back-office web application provides church administrators with full CRUD (Create, Read, Update, Delete) control over group listings, leader profiles, and location data, ensuring the directory remains accurate and up to date without requiring developer involvement.

---

## 2. Project Overview

### 2.1 Background

Many churches experience a significant drop-off between first-time visitors and people who become actively connected members. A primary reason for this is the difficulty new attendees face when trying to find a small group that matches their schedule, location, and interests. This project addresses that gap.

### 2.2 Problem Statement

New and first-time church visitors currently have no self-service way to browse available small groups, understand their meeting locations, or directly contact a group leader. The existing process is manual, inconsistent, and dependent on the availability of church staff.

### 2.3 Proposed Solution

Build two tightly coupled applications:

- **Visitor App** – A mobile-responsive web app (PWA) launched via a QR code scan. Displays an interactive map of small groups, group detail cards, and contact options.
- **Back-Office App** – A secure web admin panel for authorised church administrators to manage group entries, leader information, and location pins.

---

## 3. Stakeholders & Roles

| Stakeholder | Role | Responsibilities |
|---|---|---|
| Church Leadership | Project Sponsor | Approve requirements, budget, and final deliverable |
| Ministry / Connections Team | Business Owner | Define group data, validate workflows, manage back-office |
| Small Group Leaders | Data Subject | Provide group details; receive contact requests from visitors |
| New Visitors / First-Timers | End Users | Scan QR code, browse map, contact group leaders |
| Development Team | Implementors | Design, build, test, and deploy both applications |
| IT / Sys Admin | Operations | Host, maintain infrastructure, manage access control |

---

## 4. Business Objectives

- Increase small group connection rate among first-time visitors by providing a frictionless, self-service discovery tool.
- Reduce dependency on church staff for connecting visitors to groups.
- Maintain an always-accurate, centrally managed directory of small groups.
- Respect the privacy of group leaders while still enabling meaningful contact.
- Be accessible on any modern smartphone without requiring a native app installation.

---

## 5. Scope

### 5.1 In Scope

- QR code generation and management (static URL redirect)
- Visitor-facing progressive web app (PWA) with map interface
- Group detail view (name, schedule, location, leader info)
- Click-to-call / click-to-email leader contact integration
- Back-office web application with admin authentication
- Full CRUD operations for small group records
- Map pin management (geocoding of addresses)
- Role-based access: Super Admin and Group Admin

### 5.2 Out of Scope

- Native iOS or Android mobile apps (PWA covers mobile use cases)
- In-app messaging or community chat features
- Online group joining / membership management workflow
- Payment processing or donation features
- Integration with existing church management software (Phase 2)
- Multi-church / multi-campus support (Phase 2)

---

## 6. Functional Requirements – Visitor App

### 6.1 QR Code Entry Point

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-V-01 | The system shall generate a unique, scannable QR code that redirects to the Visitor App URL. | Must Have | Static URL; QR regenerated only on domain change |
| FR-V-02 | The redirect shall work without requiring user login or account creation. | Must Have | Zero-friction onboarding |
| FR-V-03 | The app shall load within 3 seconds on a standard 4G mobile connection. | Must Have | Performance baseline |

### 6.2 Interactive Map

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-V-04 | The app shall display an interactive map centred on the church's default location. | Must Have | Use Leaflet.js + OpenStreetMap tiles |
| FR-V-05 | Each active small group shall be represented by a distinct map marker (pin). | Must Have | Colour-coded by group type is optional |
| FR-V-06 | The map shall support standard gestures: zoom in/out, pan, and reset view. | Must Have | Touch and mouse support |
| FR-V-07 | Markers shall cluster when zoomed out and expand when zoomed in. | Should Have | Prevents UI clutter with many groups |
| FR-V-08 | The map shall default to the user's approximate geolocation if permission is granted. | Should Have | Optional browser permission |

### 6.3 Group Detail View

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-V-09 | Tapping a map marker shall open a detail panel or modal for that group. | Must Have | Slide-up drawer on mobile |
| FR-V-10 | The detail panel shall display: Group Name, Category, Schedule, Meeting Address, Group Leader Name, and Description (if provided). | Must Have | Description may contain social media links or additional contact info |
| FR-V-11 | The detail panel shall display the leader's phone and email as tappable action links only if they are provided. | Must Have | Hidden when empty; no blank fields shown to visitors |
| FR-V-12 | The detail panel shall show a 'Get Directions' link that opens the native map app. | Should Have | Deep-link to Google Maps / Apple Maps using lat/lng coordinates |
| FR-V-13 | The detail panel shall show a small map preview pinpointing the group's exact meeting location. | Nice to Have | Embedded mini Leaflet map within the detail panel |

### 6.4 Search & Filter

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-V-14 | Users shall be able to filter groups by Category (e.g. Youth, Couples, Men, Women, Mixed). | Should Have | Dropdown or chip selector |
| FR-V-15 | Users shall be able to search groups by name or keyword. | Should Have | Client-side or API search |
| FR-V-16 | Filters shall update map markers in real time. | Should Have | No page reload required |

---

## 7. Functional Requirements – Back-Office App

### 7.1 Authentication & Access Control

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-A-01 | Admin users shall authenticate via a secure email/password login. | Must Have | Supabase Auth + JWT |
| FR-A-02 | The system shall support two roles: Super Admin (full access) and Group Admin (manage own group only). | Must Have | RBAC via Supabase Row-Level Security |
| FR-A-03 | Sessions shall expire after 60 minutes of inactivity. | Must Have | Security requirement |
| FR-A-04 | Password reset shall be supported via email link. | Must Have | Secure token, 24-hr expiry |

### 7.2 Group Management (CRUD)

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-A-05 | Super Admins shall be able to create new small group entries with all required fields. | Must Have | Form with validation |
| FR-A-06 | Super Admins shall be able to edit any group entry. | Must Have | Inline or modal edit |
| FR-A-07 | Group Admins shall be able to edit only their own group's entry. | Must Have | Permission guard via RLS |
| FR-A-08 | Super Admins shall be able to delete (or archive) a group entry. | Must Have | Soft-delete preferred |
| FR-A-09 | Admins shall be able to toggle a group's visibility (active / hidden) without deleting it. | Must Have | Hidden groups do not appear on the map |
| FR-A-10 | leader_phone and leader_email are optional fields. The description field may be used to provide social media links or any other contact information. | Must Have | No contact fields are mandatory |

### 7.3 Location & Map Pin Management

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-A-11 | Admins shall be able to enter a meeting address; the system shall auto-geocode it to lat/lng coordinates. | Must Have | Nominatim (OpenStreetMap) geocoding |
| FR-A-12 | Admins shall be able to manually adjust the map pin by dragging it on a mini-map preview. | Should Have | Fine-tune geocoding result |
| FR-A-13 | The system shall validate that geocoded coordinates fall within a configurable geographic boundary. | Nice to Have | Prevent data entry errors |

### 7.4 User Management (Super Admin Only)

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-A-14 | Super Admins shall be able to invite new admin users via email. | Must Have | Email invite with set-password link |
| FR-A-15 | Super Admins shall be able to assign or change roles for admin users. | Must Have | Role picker in user management |
| FR-A-16 | Super Admins shall be able to deactivate admin user accounts. | Must Have | Deactivated users cannot log in |

### 7.5 QR Code Management

| Req. ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-A-17 | The back-office shall allow Super Admins to view and download the current QR code as SVG and PNG. | Must Have | Print-ready export |
| FR-A-18 | Super Admins shall be able to regenerate the QR code if the URL changes. | Should Have | Old QR becomes invalid |

---

## 8. Non-Functional Requirements

| Category | Requirement | Target |
|---|---|---|
| Performance | Visitor App initial load time | < 3 seconds on 4G |
| Performance | Map marker render after data fetch | < 1 second |
| Availability | System uptime (excluding maintenance) | 99.5% monthly |
| Security | All traffic encrypted in transit | HTTPS / TLS 1.2+ |
| Security | Passwords stored | Bcrypt hashed (via Supabase Auth) |
| Scalability | Concurrent visitor users | 500+ simultaneous |
| Usability | WCAG accessibility compliance | Level AA |
| Usability | Responsive design breakpoints | Mobile, Tablet, Desktop |
| Browser Support | Visitor App supported browsers | Chrome, Safari, Firefox (latest 2 versions) |
| Data Privacy | Leader personal data handling | Consent required; Data Privacy Act of 2012 (PH) aligned |
| Maintainability | Code documentation and test coverage | > 70% unit test coverage |

---

## 9. System Architecture Overview

| Layer | Component | Technology |
|---|---|---|
| Frontend – Visitor | Progressive Web App (PWA) | Next.js (PWA) + shadcn/ui + Leaflet.js |
| Frontend – Admin | Back-Office SPA | Next.js + shadcn/ui component library |
| Backend | API Routes / Server Actions | Next.js API Routes / Route Handlers (App Router) |
| Database | Relational DB | Supabase (PostgreSQL with PostGIS for geo queries) |
| File Storage | Media / Image Store | Supabase Storage (S3-compatible buckets) |
| Auth | Identity & Access | Supabase Auth (email/password + JWT; Row-Level Security) |
| Hosting | Cloud Deployment | Vercel (recommended; native Next.js support) |
| Mapping | Geocoding & Tiles | Leaflet.js + OpenStreetMap (OSM) + Nominatim for geocoding |

---

## 10. Data Requirements

### 10.1 Small Group Entity

| Field | Type | Required | Notes |
|---|---|---|---|
| group_id | UUID | Yes | Primary key |
| name | String (100) | Yes | Display name of the small group |
| category | Enum | Yes | e.g. Youth, Men, Women, Mixed, Couples, Seniors |
| description | Text (500) | No | Optional details, social media links, or additional contact info |
| schedule | String (150) | Yes | Free-text schedule, e.g. 'Every Monday, 7:00 PM' |
| address | String (255) | Yes | Human-readable meeting address |
| latitude | Decimal (10,7) | Yes | Auto-geocoded or manually adjusted |
| longitude | Decimal (10,7) | Yes | Auto-geocoded or manually adjusted |
| leader_name | String (100) | Yes | Full name of the group leader |
| leader_phone | String (20) | No | Optional; displayed as a tappable call link |
| leader_email | String (150) | No | Optional; displayed as a tappable email link |
| is_active | Boolean | Yes | Controls visibility on the map |
| created_at | Timestamp | System | Auto-set on creation |
| updated_at | Timestamp | System | Auto-updated on every edit |

---

## 11. Assumptions & Constraints

### Assumptions

- The church has a stable internet connection at the venue for QR code display.
- Visitors have a modern smartphone with a camera capable of scanning QR codes.
- Group leaders have given explicit consent for their contact details to be displayed.
- An admin from the Ministry Team will maintain the back-office data.
- The church operates in a single timezone (configurable at setup).

### Constraints

- Leaflet.js + OpenStreetMap shall be used for mapping to avoid third-party API costs; Nominatim rate limits (1 req/sec) must be respected during geocoding.
- The project must be deployable without dedicated DevOps staff (favour PaaS hosting via Vercel).
- No native app stores; the solution must be accessible via a browser URL only.
- Data privacy laws applicable to the Philippines (Data Privacy Act of 2012) must be observed.

---

## 12. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Leader contact details become outdated | High | Medium | Send periodic email reminders to Group Admins to verify details |
| Low adoption of back-office by admin team | Medium | High | Conduct user training session; design simple, intuitive UI |
| QR code vandalism or replacement at venue | Low | Medium | Print QR codes on durable material; secure to display stands |
| Nominatim geocoding rate limit exceeded during bulk data entry | Low | Low | Geocoding only triggered on save in back-office; well within the 1 req/sec limit |
| Data privacy breach of leader contact info | Low | High | HTTPS enforced; rate limiting; phone/email fields are optional |

---

## 13. Acceptance Criteria

The system shall be considered ready for production when all of the following are verified:

- A visitor can scan the QR code and view the map with group markers within 3 seconds on a 4G connection.
- Tapping any marker opens the correct group detail panel with all required fields populated.
- The leader's phone and email links open the native dialler and mail app respectively (when provided).
- A Super Admin can create, edit, hide, and delete a group entry; changes are reflected on the live map within 60 seconds.
- A Group Admin cannot view or edit other groups' data.
- The back-office login page correctly rejects invalid credentials and locks an account after 5 failed attempts.
- The QR code PNG export is print-quality (min 300 DPI equivalent).
- All pages pass WCAG AA automated accessibility checks.
- Load and stress tests confirm 500 concurrent users without degradation.

---

## 14. Appendix

### A. Glossary

| Term | Definition |
|---|---|
| BRD | Business Requirements Document |
| PWA | Progressive Web App – a web application that behaves like a native mobile app |
| CRUD | Create, Read, Update, Delete – standard data management operations |
| RBAC | Role-Based Access Control |
| RLS | Row-Level Security – a Supabase/PostgreSQL feature for enforcing data access rules at the database level |
| QR Code | Quick Response code – a 2-D barcode scannable by smartphone cameras |
| Geocoding | The process of converting a street address into geographic coordinates (lat/lng) |
| JWT | JSON Web Token – a compact, URL-safe means of representing claims for authentication |
| OSM | OpenStreetMap – a free, editable map of the world |
| WCAG | Web Content Accessibility Guidelines |
| SPA | Single Page Application |

### B. Document Revision History

| Version | Date | Author | Summary of Changes |
|---|---|---|---|
| 1.0 | Apr 01, 2026 | Ministry Team | Initial draft |
