# 🚀 BarberConnect Deployment Guide

## 📋 Prerequisites

- Docker Desktop (for local development)
- Docker Compose
- Git

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Nginx Proxy   │    │  BarberConnect  │    │   PostgreSQL    │
│   (Optional)    │◄──►│      API        │◄──►│   Database      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │     Redis       │
                       │   (Optional)    │
                       └─────────────────┘
```

## 🚀 Quick Start

### 1. Environment Setup

```bash
# Copy and configure environment file
cp .env.example .env.production
# Edit .env.production with your settings
```

### 2. Deploy with Docker Compose

```bash
# Start all services
docker-compose up -d

# Or use the deployment script (Linux/Mac)
# ./deploy.sh production
```

### 3. Database Setup

```bash
# Run database migrations
docker-compose exec api npx prisma migrate deploy

# Generate Prisma client
docker-compose exec api npx prisma generate

# (Optional) Seed the database
docker-compose exec api npm run prisma:seed
```

### 4. Verify Deployment

```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs -f api

# Health check
curl http://localhost:3001/health

# API Documentation
open http://localhost:3001/api-docs
```

## 🌐 Production Deployment

### Railway

1. **Create Railway Project**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli

   # Login to Railway
   railway login

   # Create new project
   railway init
   ```

2. **Deploy Database**
   ```bash
   # Add PostgreSQL
   railway add postgresql

   # Link environment variables
   railway link
   ```

3. **Deploy Application**
   ```bash
   # Deploy the application
   railway up
   ```

### Vercel (Alternative)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

## 🔧 Configuration

### Environment Variables

#### Required
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secure random string (min 32 characters)
- `NODE_ENV` - Set to `production`

#### Email Configuration
- `SMTP_HOST` - SMTP server (e.g., smtp.gmail.com)
- `SMTP_USER` - Email username
- `SMTP_PASS` - Email password/app password
- `EMAIL_FROM_EMAIL` - From email address

#### Optional
- `REDIS_URL` - Redis connection string (for caching)
- `CORS_ORIGIN` - Allowed origins (comma-separated)
- `LOG_LEVEL` - Logging level (error, warn, info, debug)

### SSL/HTTPS

#### Using Nginx (Recommended)

1. **Generate SSL Certificates**
   ```bash
   # Using Let's Encrypt (certbot)
   sudo certbot certonly --standalone -d yourdomain.com

   # Copy certificates to nginx/ssl/
   sudo cp /etc/letsencrypt/live/yourdomain.com/* ./ssl/
   ```

2. **Configure Nginx**
   - Edit `nginx.conf`
   - Uncomment HTTPS server block
   - Update domain name and certificate paths

#### Using Railway/Vercel

SSL is handled automatically by the platform.

## 🔍 Monitoring

### Health Checks

```bash
# API Health
curl https://yourdomain.com/health

# Database Health
docker-compose exec postgres pg_isready -U barberapp
```

### Logs

```bash
# Application logs
docker-compose logs -f api

# Nginx logs
docker-compose logs -f nginx

# Database logs
docker-compose logs -f postgres
```

### Metrics

- **API Response Times**: Check Nginx access logs
- **Database Performance**: Use `pg_stat_statements`
- **Error Rates**: Monitor application logs

## 🛠️ Troubleshooting

### Common Issues

#### 1. Database Connection Failed
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Test connection
docker-compose exec api npx prisma studio
```

#### 2. Email Not Sending
```bash
# Check email configuration
docker-compose exec api node -e "console.log(process.env.SMTP_HOST)"

# Test email service
docker-compose exec api node -e "
const { emailConfig } = require('./dist/config/email.config');
emailConfig.getInstance().verifyConnection().then(console.log);
"
```

#### 3. High Memory Usage
```bash
# Check container resource usage
docker stats

# Clean up unused images
docker system prune -a
```

### Debug Mode

```bash
# Enable debug logging
export LOG_LEVEL=debug

# Run in development mode
NODE_ENV=development npm run dev
```

## 🔒 Security Checklist

- [ ] Change default JWT secret
- [ ] Configure strong database passwords
- [ ] Set up SSL/TLS certificates
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerts
- [ ] Regular backup strategy
- [ ] Update dependencies regularly

## 📞 Support

For deployment issues or questions:
- Check the logs: `docker-compose logs -f`
- Review the configuration files
- Test locally before deploying to production

## 🔄 Updates

```bash
# Update application
git pull origin main
docker-compose build --no-cache
docker-compose up -d

# Run migrations if needed
docker-compose exec api npx prisma migrate deploy
```

---

**Happy Deploying! 🎉**