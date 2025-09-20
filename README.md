# Freight Delay Notification System

A resilient, modular, and scalable system that detects freight delivery delays using real-time traffic and AI, and notifies recipients via email. Built on Temporal.io for workflow orchestration, Node.js/TypeScript, and fully Dockerized for production.

---

## Features

- Detects delivery delays using real-time traffic data (Google Maps API or mock)
- Generates friendly delay notifications using OpenAI (or fallback)
- Sends notifications via SendGrid email (or mock)
- Orchestrates logic with Temporal workflows and activities
- REST API for starting workflows, secured with API key, CORS, and rate limiting
- Unit tested with Mocha and Chai
- Fully Dockerized for local and production deployment

---

## File and Folder Structure

```
.
├── app.ts / server.ts / worker.ts     # Entry points (API server & Temporal worker)
├── config.ts / constants.ts           # Configuration and constants
├── package.json / tsconfig.json       # Dependencies & TypeScript config
├── Dockerfile.* / docker-compose/     # Containerization and Temporal stack setup
│
├── activities/                        # Business logic used in workflows
│   ├── ai.ts                          # AI-based message generation
│   ├── notify.ts                      # Email notification (SendGrid)
│   ├── traffic.ts                     # Google Maps traffic delay lookup
│   └── index.ts                       # Activity exports
│
├── controllers/                       # API controllers
│   └── workflowController.ts
│
├── middlewares/                       # Express middlewares
│   ├── auth.ts                        # Authentication handling
│   ├── corsOptions.ts                 # CORS setup
│   ├── errorHandler.ts                # Global error handling
│   └── rateLimiter.ts                 # Rate limiting
│
├── routes/                            # API routes
│   └── workflow.ts
│
├── services/                          # Service layer (business orchestration)
│   └── workflowService.ts
│
├── utils/                             # Utility functions
│   └── logger.ts                      # Centralized structured logger
│
├── validation/                        # Zod schemas for input validation
│   ├── getTrafficRouteSchema.ts
│   ├── sendEmailParamsSchema.ts
│   └── startDelayWorkflowSchema.ts
│
├── workflows/                         # Temporal workflows
│   ├── delayWorkflow.ts
│   └── startWorkflow.ts
│
├── scripts/                           # Helper scripts (bulk, automation)
│   └── bulkStartWorkflows.ts
│
├── test/                              # Unit & integration tests (Mocha + Chai)
│   ├── ai.test.ts
│   ├── notify.test.ts
│   └── traffic.test.ts
│
├── dist/                              # Compiled JavaScript output (tsc)
└── docker-compose/                    # Temporal server, DB, monitoring configs

```

---

## Architecture Overview

- **API Layer:** Express REST API for starting workflows, with validation, auth, and error handling
- **Workflow Layer:** Temporal workflow orchestrates traffic check, AI message, and notification
- **Activities:**
	- `traffic`: Fetches or mocks traffic delay
	- `ai`: Generates or mocks delay message
	- `notify`: Sends or mocks email notification
- **Worker:** Runs all activities and workflows
- **Service Layer:** Starts workflows and handles results
- **Unit Tests:** Cover edge cases for all activities

---

## Environment Variables
set via .env file and dotenv module

---

## Docker & Deployment

- `api` service: REST API
- `worker` service: Temporal worker
- `temporal` service: Temporal server
- `postgres` service: Temporal DB

### Deploy Locally

```bash
./deploy.sh
```

- API: [http://localhost:4000](http://localhost:4000)
- Temporal Web UI: [http://localhost:8080](http://localhost:8080)

---

# Unit Tests

- Run all tests: `npm run test`
- Each test covers minimal edge cases for activities:
  - `traffic.test.ts`
  - `ai.test.ts`
  - `notify.test.ts`

Tests cover:
- Traffic activity (mock, missing params)
- AI activity (fallback, negative/zero delay)
- Notification activity (mock, invalid/missing email)

---

## Design Principles

- Modular, testable, and extensible codebase
- Secure API with key validation, CORS, and rate limiting
- Docker-first for consistent environments

---

## Future Improvements

| Area             | Enhancement                                      |
| ---------------- | ------------------------------------------------ |
| Notification     | Add SMS, Slack, or WhatsApp support              |
| Workflow         | Add more workflow types (e.g., ETA prediction)   |
| Monitoring       | Integrate Prometheus, Grafana, and alerting      |
| CI/CD            | Automate build, test, and deployment             |
| Scaling          | Enable multi-instance scaling and load balancing |

---

## See Also
- [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) for detailed code and flow explanations.