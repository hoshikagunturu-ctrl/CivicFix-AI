# CivicFix AI

### Beyond Complaints. Toward Root Causes.

![Status](https://img.shields.io/badge/Status-Working_Prototype-brightgreen)
![React](https://img.shields.io/badge/Frontend-React-blue)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791)
![AI](https://img.shields.io/badge/AI-Local_Inference-purple)

## Overview

CivicFix AI is an AI-powered urban infrastructure management
platform designed to bridge the gap between citizens and
municipal authorities.

Instead of treating every civic complaint as an isolated
incident, CivicFix AI identifies potential relationships
between infrastructure problems, recommends coordinated
resolution plans, and supports evidence-based repair approval.

## Problem Statement

Traditional civic complaint systems primarily focus on
reporting and tracking individual issues.

However, infrastructure problems are often interconnected.
Blocked drainage, accumulated waste, water leakage, and
damaged roads may contribute to recurring civic issues.

CivicFix AI aims to support coordinated infrastructure
maintenance rather than isolated complaint resolution.

## Core Innovation - CivicGraph AI

CivicGraph AI is a spatial and rule-based infrastructure
relationship engine that identifies potential dependencies
between nearby civic complaints.

Example:

```mermaid
graph LR
    A[Waste Accumulation] --> B[Drainage Blockage]
    B --> C[Waterlogging]
    C --> D[Road Damage]
```

These relationships represent hypotheses requiring
municipal inspection and human verification.

### CivicGraph Intelligence

- Spatial relationship analysis
- Potential root-cause identification
- Cross-infrastructure dependency mapping
- Recommended resolution sequencing
- Recurring complaint detection
- Priority recommendation
- Interactive relationship visualization

## Key Features

### Citizen Portal

- AI-powered complaint image classification
- Automatic department suggestions
- GPS and manual location registration
- Interactive infrastructure map
- Complaint tracking
- Duplicate image detection
- AI-generated image assessment
- Before and after repair evidence

### Government Portal

- Centralized complaint monitoring
- CivicGraph relationship visualization
- Recommended resolution plans
- AI-assisted priority scoring
- Recurring infrastructure issue identification
- Repair evidence submission
- Duplicate evidence warnings
- Human-controlled work approval
- Dashboard analytics

### Evidence Integrity

- SHA-256 image fingerprinting
- Perceptual image hashing
- Exact and visually similar image detection
- AI-generated image assessment
- Image metadata inspection
- Location and timestamp comparison APIs
- Before and after repair documentation

Evidence assessments are advisory and do not independently
prove image authenticity or successful repairs.

## Supported Infrastructure Categories

| Category | Department |
| --- | --- |
| Roads | Road Maintenance |
| Waste | Sanitation |
| Drainage | Drainage Maintenance |
| Streetlights | Electrical Maintenance |
| Water Infrastructure | Water Supply |
| Public Facilities | Public Works |
| Unknown | Manual Review |

## System Architecture

```mermaid
graph TD
    A[Citizen Portal] --> C[React Frontend]
    B[Government Portal] --> C
    C --> D[FastAPI Backend]
    D --> E[Image Classification]
    D --> F[Evidence Integrity]
    D --> G[CivicGraph AI]
    G --> H[Resolution Planning]
    G --> I[Priority Assessment]
    G --> J[Recurrence Intelligence]
    D --> K[PostgreSQL and PostGIS]
```

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| UI | Lucide React, Motion |
| Mapping | Leaflet, OpenStreetMap |
| Graph Visualization | React Flow |
| Backend | Python, FastAPI, Uvicorn |
| Database | PostgreSQL, PostGIS |
| Database Access | SQLAlchemy, Psycopg, GeoAlchemy2 |
| AI Framework | PyTorch, Hugging Face Transformers |
| Image Classification | OpenAI CLIP ViT-B/32 |
| AI Image Assessment | CommunityForensics ViT |
| Image Fingerprinting | SHA-256, ImageHash |
| Authentication | JWT, Argon2 |
| Resolution Planning | Python graphlib |
| Version Control | Git, GitHub |

## Performance Benchmarks

Local CPU prototype testing produced the following results:

| Operation | Response Time |
| --- | ---: |
| Image classification - cold start | 3.747 s |
| Image classification - warm average | 0.156 s |
| AI image assessment - cold start | 0.604 s |
| AI image assessment - warm average | 0.300 s |
| CivicGraph - 10 complaints | 0.041 s |
| CivicGraph - 50 complaints | 0.016 s |
| CivicGraph - 100 complaints | 0.026 s |

CivicGraph identified 504 potential relationships in the
100-complaint synthetic benchmark.

These results represent local prototype tests, not
production-scale performance or validated AI accuracy.

## Testing Status

| Test | Result |
| --- | --- |
| Citizen demo workflow | 10/10 checks passed |
| Government demo workflow | 12/12 checks passed |
| Same-browser synchronization | 7/7 checks passed |
| AI performance testing | Passed |
| CivicGraph performance testing | Passed |
| Basic protected endpoint checks | Passed |
| Invalid image upload checks | Passed |
| Frontend production build | Passed |

A total of 29 manual end-to-end demo workflow checks
were completed.

## Repository Structure

```text
CivicFix-AI/
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- package.json
|-- backend/
|   |-- app/
|   |   |-- api/
|   |   |-- core/
|   |   |-- services/
|   |-- requirements.txt
|-- database/
|-- docs/
|-- .gitignore
|-- README.md
```

## Local Development

### Prerequisites

- Node.js and npm
- Python 3.13 (tested development version)
- PostgreSQL 17
- PostGIS extension
- Git
- Locally cached AI model weights

### Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Configure the backend environment variables using
the provided environment example as a reference.

A configured PostgreSQL database and the required
database schema are necessary for database-backed features.

Start the backend:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8002
```

### Frontend Setup

Open a separate terminal:

```powershell
cd frontend
npm install
```

Create a frontend `.env` file containing:

```env
VITE_API_URL=http://127.0.0.1:8002
```

Start the frontend:

```powershell
npm run dev
```

## Local Application URLs

| Service | URL |
| --- | --- |
| Landing Page | http://localhost:5173 |
| Citizen Demo | http://localhost:5173/demo |
| Government Demo | http://localhost:5173/demo-government |
| API Documentation | http://127.0.0.1:8002/docs |
| Backend Health | http://127.0.0.1:8002/health |

## Security and Responsible AI

- Password hashing with Argon2
- JWT-based authentication
- Role-based access controls
- Parameterized database queries
- Image upload validation
- Environment-based secret management
- Human verification of AI recommendations
- No automatic AI-based repair approval

## Current Status and Limitations

CivicFix AI is a working hackathon prototype.

- Demo complaints and repair approvals use browser localStorage.
- Cross-device synchronization requires further backend integration.
- CivicGraph relationships are rule-based hypotheses.
- AI image assessments are not definitive authenticity checks.
- AI accuracy requires broader independent validation.
- Database migration and model provisioning scripts are pending.
- Production security and scalability require additional testing.
- Cloud deployment is pending.

## Future Scope

- Complete database-backed complaint resolution lifecycle
- Cross-device synchronization
- Verified municipal authority onboarding
- Historical infrastructure analytics
- Predictive maintenance research
- Multilingual and accessible citizen interfaces
- Municipal system integration
- Production monitoring and security hardening

## Project Vision

Build smarter, more coordinated, transparent, and
accountable urban infrastructure management systems.

---

**CivicFix AI**

**Beyond Complaints. Toward Root Causes.**
