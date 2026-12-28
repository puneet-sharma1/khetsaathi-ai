# 🌱 KhetSaathi – AI-Powered Smart Agriculture Platform

### हर किसान का अपना AI साथी।

**KhetSaathi** is an AI-powered smart agriculture platform designed to help Indian farmers make better farming decisions through artificial intelligence, real-time weather information, mandi prices, crop recommendations, and plant disease analysis.

Our mission is to make modern agricultural intelligence accessible, simple, and useful for every Indian farmer.

---

## 🌾 About the Project

Farmers often face challenges such as:
- Identifying crop diseases at an early stage.
- Getting reliable farming advice.
- Understanding weather conditions.
- Finding current mandi prices.
- Choosing suitable crops based on soil and location.
- Accessing useful agricultural information in their own language.

KhetSaathi brings these services together in one intelligent platform.

## ✨ Key Features

### 🤖 1. AI Farming Assistant
- Powered by Google Gemini AI.
- Provides practical farming guidance.
- Supports Hindi and English.
- Available through a floating assistant across website pages.
- Supports general farming questions for guest users.

### 🌱 2. Smart Crop Recommendations
- AI-powered crop suggestions.
- Considers available farmer and farm information.
- Helps farmers understand suitable crop choices.

### 🍃 3. Plant Disease Analysis
- AI-assisted crop disease analysis.
- Provides possible causes and recommended next steps.
- Helps farmers understand potential crop health issues.

### 🌦️ 4. Live Weather Information
- OpenWeatherMap API integration.
- Current weather information.
- Weather forecasts.
- Farming-related weather advisories.

### 🏪 5. Mandi Price Information
- Government data integration through data.gov.in / Agmarknet.
- Market-wise agricultural commodity prices.
- Helps farmers explore available mandi price information.

### 👨‍🌾 6. Farmer Dashboard
- Personal farming profile.
- Farm information management.
- Personalized farming services.
- Saved farming records and AI conversation history.

### 🌐 7. Bilingual Experience
- Hindi language support.
- English language support.
- Farmer-friendly interface.

### 🔐 8. Secure Authentication
- Firebase Authentication.
- Google Sign-In.
- Guest access to public features.
- Authentication protection for private farmer services.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Google Gemini AI | AI farming assistant and recommendations |
| React | Frontend application |
| TypeScript | Type-safe development |
| Firebase Authentication | User authentication |
| PostgreSQL | Database |
| Cloud SQL | Database hosting |
| Drizzle ORM | Database operations |
| OpenWeatherMap | Weather information |
| data.gov.in / Agmarknet | Mandi market data |
| Google Cloud Run | Application deployment |

---

## 🏗️ Application Architecture

KhetSaathi uses a full-stack architecture with an AI-powered frontend, server-side backend services, external API integrations, authentication, and persistent database storage.

**High-level architecture:**

```text
              FARMER / USER
                    |
                    v
             KHETSAATHI WEBSITE
                    |
             React + TypeScript
                    |
                    v
             SERVER-SIDE BACKEND
                    |
        +-----------+-----------+
        |           |           |
        v           v           v
     Gemini      Weather      Mandi
       AI          API         API
        |           |           |
        +-----------+-----------+
                    |
                    v
             PostgreSQL
              Cloud SQL
                    |
                    v
          Farmer Data & History
```

---

## 🔒 Security

- Server-side API key handling.
- Firebase authentication token verification.
- Protected private API routes.
- User-specific data access.
- Input validation.
- Secure database queries through Drizzle ORM.
- API secrets are not intended to be committed to GitHub.

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Google AI Studio / Gemini API access
- Firebase project
- PostgreSQL / Google Cloud SQL
- OpenWeatherMap API key
- data.gov.in API key

### Installation

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Open the project directory:

```bash
cd khetsaathi-ai
```

3. Install dependencies:

```bash
npm install
```

4. Configure the required environment variables and secrets securely.

5. Start the development server using the project's configured development script.

**Important:** Follow the existing project configuration for database setup, migrations, authentication, and server startup.

---

## 🔑 Environment Configuration

Configure these secrets in the appropriate secure server-side environment:

| Variable | Description |
|---|---|
| `WEATHER_API_KEY` | OpenWeatherMap API key |
| `AGMARKNET_API_KEY` | data.gov.in API key |
| `AGMARKNET_RESOURCE_ID` | Agmarknet dataset resource ID |
| Gemini API configuration | Server-side Gemini access |
| Firebase configuration | Authentication setup |
| Cloud SQL configuration | Database connection |

Never commit real API keys, passwords, service account credentials, or private configuration files.

---

## 🧪 Testing & Verification

The development verification report includes:

- TypeScript validation passed.
- Production build passed.
- 12/12 unit tests passed.
- Weather API returned HTTP 200.
- Mandi API returned HTTP 200.
- Gemini AI integration returned HTTP 200.
- Private API routes returned HTTP 401 for unauthenticated requests.
- Floating AI assistant tested on desktop and mobile.
- Hindi and English interface tested.
- No browser console errors in the reported automated checks.

**Note:** Interactive Google Sign-In completion and authenticated database write operations still require manual verification.

---

## 🎯 Project Vision

Our vision is to empower Indian farmers with accessible AI technology.

We want to make agricultural information easier to understand, farming decisions smarter, and technology more accessible to rural communities.

**KhetSaathi – Smart Technology, Better Farming, Stronger Farmers.**

---

## 👨‍💻 Project Information

**Project Name:** KhetSaathi

**Category:** Artificial Intelligence / AgriTech

**Domain:** Smart Agriculture

**Platform:** Web Application

**Primary Audience:** Indian Farmers

**Languages:** Hindi and English

---

## 📄 License

License and usage permissions will be specified by the project owner.

---

### 🌱 KhetSaathi

**हर किसान का अपना AI साथी।**
