#!/bin/bash

set -e

# Config
DOCKER_USERNAME="sid0014"
REPO_NAME="freight-delay-notification"
TAG=$(date +'%Y%m%d%H%M%S')

# Step 0: Run tests first
echo "Running tests..."
npm install
npm run test
echo "All tests passed ✅"


# Step 0.1: Ensure Temporal stack is running
echo "Checking if Temporal stack is running..."
if [ -z "$(docker ps -q -f name=temporal)" ]; then
    echo "Temporal not running. Starting Temporal stack..."
    cd docker-compose
    docker compose up -d
    cd ..
else
    echo "Temporal stack is already running ✅"
fi


# Step 1: Cleanup
echo "Stopping containers..."
docker compose down --remove-orphans || true

# Step 2: Remove old images
docker rmi ${DOCKER_USERNAME}/${REPO_NAME}:api-latest || true
docker rmi ${DOCKER_USERNAME}/${REPO_NAME}:worker-latest || true

echo "Building images..."
# Step 3: Build images with appropriate tags
docker build -t ${DOCKER_USERNAME}/${REPO_NAME}:api-latest -f Dockerfile.api .
docker tag ${DOCKER_USERNAME}/${REPO_NAME}:api-latest ${DOCKER_USERNAME}/${REPO_NAME}:api-${TAG}

docker build -t ${DOCKER_USERNAME}/${REPO_NAME}:worker-latest -f Dockerfile.worker .
docker tag ${DOCKER_USERNAME}/${REPO_NAME}:worker-latest ${DOCKER_USERNAME}/${REPO_NAME}:worker-${TAG}

# Step 4: Push images to Docker Hub
echo "Pushing to Docker Hub..."
docker push ${DOCKER_USERNAME}/${REPO_NAME}:api-latest
docker push ${DOCKER_USERNAME}/${REPO_NAME}:worker-latest

# Step 5: Deploy using local images
echo "Deploying locally using Docker Compose..."
docker compose up -d --build

echo ""
echo "Deployment complete. Service status:"
docker compose ps
echo ""
echo "API: http://localhost:4000"
echo "Temporal Web UI: http://localhost:8080"
echo "To stop the application, run: docker compose down"
echo "To view logs, run: docker compose logs -f"