#!/bin/bash

# =====================================
# BARBERCONNECT DEPLOYMENT SCRIPT
# =====================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="barberconnect"
ENVIRONMENT=${1:-production}
DOCKER_COMPOSE_FILE="docker-compose.yml"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed and running
check_docker() {
    log_info "Checking Docker installation..."

    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi

    if ! docker info &> /dev/null; then
        log_error "Docker is not running. Please start Docker first."
        exit 1
    fi

    log_success "Docker is ready"
}

# Check if required files exist
check_files() {
    log_info "Checking required files..."

    local required_files=(
        "Dockerfile"
        "docker-compose.yml"
        ".env.${ENVIRONMENT}"
        "package.json"
        "prisma/schema.prisma"
    )

    for file in "${required_files[@]}"; do
        if [[ ! -f "$file" ]]; then
            log_error "Required file $file not found"
            exit 1
        fi
    done

    log_success "All required files are present"
}

# Create environment file if it doesn't exist
setup_environment() {
    log_info "Setting up environment configuration..."

    if [[ ! -f ".env.${ENVIRONMENT}" ]]; then
        log_error "Environment file .env.${ENVIRONMENT} not found"
        exit 1
    fi

    # Copy environment file to .env for Docker Compose
    cp ".env.${ENVIRONMENT}" .env

    log_success "Environment configuration ready"
}

# Build and deploy application
deploy() {
    log_info "Starting deployment for ${ENVIRONMENT} environment..."

    # Stop existing containers
    log_info "Stopping existing containers..."
    docker-compose -f $DOCKER_COMPOSE_FILE down || true

    # Remove old images (optional, for clean deployment)
    if [[ "$2" == "--clean" ]]; then
        log_warning "Cleaning up old Docker images..."
        docker-compose -f $DOCKER_COMPOSE_FILE down --rmi all || true
    fi

    # Pull latest images
    log_info "Pulling latest images..."
    docker-compose -f $DOCKER_COMPOSE_FILE pull

    # Build application image
    log_info "Building application image..."
    docker-compose -f $DOCKER_COMPOSE_FILE build --no-cache

    # Start services
    log_info "Starting services..."
    docker-compose -f $DOCKER_COMPOSE_FILE up -d

    # Wait for services to be healthy
    log_info "Waiting for services to be ready..."
    sleep 30

    # Run database migrations
    log_info "Running database migrations..."
    docker-compose -f $DOCKER_COMPOSE_FILE exec -T api npx prisma migrate deploy

    # Generate Prisma client
    log_info "Generating Prisma client..."
    docker-compose -f $DOCKER_COMPOSE_FILE exec -T api npx prisma generate

    log_success "Deployment completed successfully!"
}

# Health check
health_check() {
    log_info "Performing health checks..."

    # Check if API is responding
    local max_attempts=10
    local attempt=1

    while [[ $attempt -le $max_attempts ]]; do
        log_info "Health check attempt $attempt/$max_attempts..."

        if curl -f http://localhost:3001/health &> /dev/null; then
            log_success "API is healthy"
            return 0
        fi

        sleep 10
        ((attempt++))
    done

    log_error "API health check failed after $max_attempts attempts"
    exit 1
}

# Show status
show_status() {
    log_info "Deployment status:"
    echo
    docker-compose -f $DOCKER_COMPOSE_FILE ps
    echo
    log_info "API Health Check:"
    curl -s http://localhost:3001/health | jq . 2>/dev/null || curl -s http://localhost:3001/health
    echo
    log_info "API Documentation available at: http://localhost:3001/api-docs"
}

# Main deployment flow
main() {
    log_info "🚀 Starting BarberConnect deployment..."
    echo

    check_docker
    check_files
    setup_environment
    deploy
    health_check
    show_status

    echo
    log_success "🎉 Deployment completed successfully!"
    log_info "Application is running at: http://localhost:3001"
    log_info "API Documentation: http://localhost:3001/api-docs"
    log_info "Health Check: http://localhost:3001/health"
}

# Handle script arguments
case "${1:-}" in
    "production"|"staging"|"development")
        ENVIRONMENT="$1"
        main
        ;;
    "stop")
        log_info "Stopping all services..."
        docker-compose -f $DOCKER_COMPOSE_FILE down
        log_success "All services stopped"
        ;;
    "logs")
        log_info "Showing application logs..."
        docker-compose -f $DOCKER_COMPOSE_FILE logs -f api
        ;;
    "status")
        show_status
        ;;
    "clean")
        log_warning "Performing clean deployment..."
        main "$2" "--clean"
        ;;
    *)
        echo "Usage: $0 {production|staging|development} [options]"
        echo "       $0 stop"
        echo "       $0 logs"
        echo "       $0 status"
        echo "       $0 clean {environment}"
        echo
        echo "Options:"
        echo "  --clean    Remove old images before deployment"
        echo
        echo "Examples:"
        echo "  $0 production"
        echo "  $0 staging --clean"
        echo "  $0 development"
        exit 1
        ;;
esac