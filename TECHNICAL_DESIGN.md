# Technical Design Document: Freight Delay Notification System

## Overview
A modular, scalable system for detecting freight delivery delays using real-time traffic and AI, and notifying recipients via email. Built on Temporal.io for workflow orchestration, with Node.js/TypeScript, and fully Dockerized for production.

---

## Code Block Explanations

### 1. Traffic Activity (`activities/traffic.ts`)
**Purpose:** Fetches traffic data for a route and computes potential delay.
- **Key Variables:**
  - `route`: `{ origin, destination, departureTime? }` (object)
  - `GOOGLE_MAPS_API_KEY`: Used for real API calls; if missing, returns mock data.
- **Flow:**
  1. Validate input (`origin`, `destination` required).
  2. If Google API key is present, call Directions API and parse durations.
  3. If not, return deterministic mock data for local/dev.
- **Edge Cases:** Handles missing/invalid params, missing API key, and fallback logic.

### 2. AI Activity (`activities/ai.ts`)
**Purpose:** Generates a friendly delay message using OpenAI.
- **Key Variables:**
  - `expectedDelayMinutes`, `origin`, `destination`, `deliveryId?`
  - `OPENAI_API_KEY`: Used for real AI calls; fallback message if missing.
- **Flow:**
  1. Build a prompt with delivery/route info.
  2. If API key is present, call OpenAI and return generated message.
  3. If not, return a safe fallback message.
- **Edge Cases:** Handles negative/zero delay, missing fields, and long delivery IDs.

### 3. Notification Activity (`activities/notify.ts`)
**Purpose:** Sends an email notification (via SendGrid or mock).
- **Key Variables:**
  - `toEmail`, `subject`, `plainText`, `html?`
  - `SENDGRID_API_KEY`, `FROM_EMAIL`: Used for real email; fallback to mock if missing.
- **Flow:**
  1. Validate required params (`toEmail`, `plainText`).
  2. If API key is present, send real email via SendGrid.
  3. If not, log and return mock success.
- **Edge Cases:** Handles invalid/missing emails, empty subject/html, and missing fields.

### 4. Workflow (`workflows/delayWorkflow.ts`)
**Purpose:** Orchestrates the delay detection and notification process.
- **Key Variables:**
  - `input`: `{ deliveryId?, route, delayThresholdMinutes?, recipientEmail? }`
  - `threshold`: Notification threshold (default 30 min)
- **Flow:**
  1. Fetch traffic for the route.
  2. Compute delay in minutes.
  3. If delay exceeds threshold, generate AI message and send notification.
  4. Return status/result string.
- **Edge Cases:** Handles traffic/AI failures, negative/zero delays, and notification errors.

### 5. Service Layer (`services/workflowService.ts`)
**Purpose:** Starts a workflow using Temporal client.
- **Key Variables:**
  - `input`: Workflow input object
  - `config.temporal`: Temporal connection/task queue config
- **Flow:**
  1. Connect to Temporal server.
  2. Start workflow with unique ID and input.
  3. Return runId, workflowId, and status.
- **Edge Cases:** Handles Temporal connection errors and logs failures.

### 6. API Layer (`server.ts`, `controllers/workflowController.ts`)
**Purpose:** Exposes REST endpoint to start workflows.
- **Key Variables:**
  - `req.body`: Validated workflow input
- **Flow:**
  1. Validate input (Zod schema).
  2. Call service to start workflow.
  3. Return result or error to client.
- **Edge Cases:** Handles validation errors, service errors, and logs all actions.

### 7. Worker (`worker.ts`)
**Purpose:** Runs Temporal worker, registering workflows and activities.
- **Key Variables:**
  - `config.temporal.taskQueue`: Task queue name
- **Flow:**
  1. Register all activities and workflow(s).
  2. Start worker with concurrency controls.
- **Edge Cases:** Ignores disallowed modules in workflow sandbox, logs startup/failures.

### 8. Unit Tests (`test/`)
**Purpose:** Verify edge cases and core logic for each activity.
- **Key Variables:**
  - Test payloads for missing/invalid params, API key absence, etc.
- **Flow:**
  1. Each test file targets one activity.
  2. Covers both success and failure/mocking scenarios.
- **Edge Cases:** Invalid input, missing keys, and fallback logic.

---

## Parameters & Environment Variables
- `GOOGLE_MAPS_API_KEY`, `OPENAI_API_KEY`, `SENDGRID_API_KEY`, `FROM_EMAIL`, `API_KEY`, etc. (see `.env`)
- All parameters are validated and have safe fallbacks for local/dev.

---

## Flow Summary
1. **API call** → Validates input → Starts workflow
2. **Workflow** → Fetches traffic → Computes delay
3. If delay > threshold → Generates AI message → Sends notification
4. **Result** returned to API/service

---

## Error Handling
- All layers log errors and return safe messages.
- Activities and workflow handle missing/invalid params and provider failures.
- Fallbacks ensure local/dev runs without real API keys.

---

## Extensibility
- Add new activities (e.g., SMS, Slack) by extending `activities/` and updating workflow.
- Add new workflow types in `workflows/` and register in worker.
- Add more tests in `test/` for new logic.

---

## Security
- API key validation, rate limiting, and CORS in API layer.
- No secrets in workflow code (sandbox safe).
- Dockerized for consistent deployment.

---

## Deployment
- See `README.md` for Docker, Compose, and deployment instructions.
