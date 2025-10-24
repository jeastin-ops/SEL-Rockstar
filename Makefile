# SEL Rockstar - Makefile
# Convenient commands for common tasks

.PHONY: help install dev build test deploy clean

# Default target
.DEFAULT_GOAL := help

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[1;33m
NC := \033[0m # No Color

## help: Show this help message
help:
	@echo "$(BLUE)SEL Rockstar - Available Commands$(NC)"
	@echo ""
	@grep -E '^## ' $(MAKEFILE_LIST) | sed 's/^## //' | column -t -s ':' | sed 's/^/  /'
	@echo ""

## install: Install all dependencies
install:
	@echo "$(GREEN)Installing dependencies...$(NC)"
	npm install
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

## dev: Start development server
dev:
	@echo "$(GREEN)Starting development server...$(NC)"
	npm run dev

## build: Build production bundle
build:
	@echo "$(GREEN)Building production bundle...$(NC)"
	npm run build:prod
	@echo "$(GREEN)✓ Build complete$(NC)"

## test: Run all tests
test:
	@echo "$(GREEN)Running tests...$(NC)"
	npm test

## test-unit: Run unit tests only
test-unit:
	@echo "$(GREEN)Running unit tests...$(NC)"
	npm run test:unit

## test-e2e: Run E2E tests
test-e2e:
	@echo "$(GREEN)Running E2E tests...$(NC)"
	npm run test:e2e

## test-a11y: Run accessibility tests
test-a11y:
	@echo "$(GREEN)Running accessibility tests...$(NC)"
	npm run test:a11y

## lint: Run linter
lint:
	@echo "$(GREEN)Running linter...$(NC)"
	npm run lint

## lint-fix: Run linter and auto-fix issues
lint-fix:
	@echo "$(GREEN)Running linter with auto-fix...$(NC)"
	npm run lint:fix

## format: Format code with Prettier
format:
	@echo "$(GREEN)Formatting code...$(NC)"
	npm run format

## validate: Validate HTML and JSON
validate:
	@echo "$(GREEN)Validating files...$(NC)"
	npm run validate

## security: Run security audit
security:
	@echo "$(GREEN)Running security audit...$(NC)"
	npm run security

## lighthouse: Run Lighthouse performance test
lighthouse:
	@echo "$(GREEN)Running Lighthouse...$(NC)"
	npm run lighthouse

## analyze: Run full analysis (lint, test, lighthouse)
analyze:
	@echo "$(GREEN)Running full analysis...$(NC)"
	npm run analyze

## deploy-netlify: Deploy to Netlify
deploy-netlify: build
	@echo "$(GREEN)Deploying to Netlify...$(NC)"
	npm run deploy:netlify

## deploy-vercel: Deploy to Vercel
deploy-vercel: build
	@echo "$(GREEN)Deploying to Vercel...$(NC)"
	npm run deploy:vercel

## deploy-gh-pages: Deploy to GitHub Pages
deploy-gh-pages: build
	@echo "$(GREEN)Deploying to GitHub Pages...$(NC)"
	npm run deploy:gh-pages

## docker-build: Build Docker image
docker-build:
	@echo "$(GREEN)Building Docker image...$(NC)"
	npm run docker:build

## docker-run: Run Docker container
docker-run:
	@echo "$(GREEN)Running Docker container...$(NC)"
	npm run docker:run

## docker-stop: Stop Docker containers
docker-stop:
	@echo "$(GREEN)Stopping Docker containers...$(NC)"
	npm run docker:stop

## backup-list: List all backups
backup-list:
	@echo "$(GREEN)Listing backups...$(NC)"
	npm run backup:list

## backup-clean: Clean old backups (keep last 10)
backup-clean:
	@echo "$(GREEN)Cleaning old backups...$(NC)"
	npm run backup:clean

## sri: Generate SRI hashes for CDN resources
sri:
	@echo "$(GREEN)Generating SRI hashes...$(NC)"
	npm run sri

## health: Check application health
health:
	@echo "$(GREEN)Checking application health...$(NC)"
	npm run health
	@echo "$(GREEN)✓ Health check passed$(NC)"

## clean: Clean build artifacts
clean:
	@echo "$(YELLOW)Cleaning build artifacts...$(NC)"
	npm run clean
	@echo "$(GREEN)✓ Cleaned$(NC)"

## clean-all: Clean everything including node_modules
clean-all:
	@echo "$(YELLOW)Cleaning everything...$(NC)"
	npm run clean:all
	@echo "$(GREEN)✓ Deep clean complete$(NC)"

## setup: Initial project setup
setup: install
	@echo "$(GREEN)Setting up project...$(NC)"
	cp .env.example .env || echo ".env already exists"
	@echo "$(YELLOW)⚠ Please edit .env with your configuration$(NC)"
	@echo "$(GREEN)✓ Setup complete$(NC)"

## ci: Run CI checks (lint, test, build)
ci:
	@echo "$(GREEN)Running CI checks...$(NC)"
	npm run lint
	npm test
	npm run build:prod
	@echo "$(GREEN)✓ CI checks passed$(NC)"

## pre-deploy: Pre-deployment checks
pre-deploy:
	@echo "$(GREEN)Running pre-deployment checks...$(NC)"
	npm run lint
	npm run test
	npm run security
	npm run lighthouse
	@echo "$(GREEN)✓ Pre-deployment checks passed$(NC)"

## version: Show current version
version:
	@echo "$(BLUE)SEL Rockstar v$$(node -p "require('./package.json').version")$(NC)"
