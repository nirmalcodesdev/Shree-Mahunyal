# 🚀 Quick Start Guide

Get the School Management System backend running in **5 minutes**!

## Option 1: Local Development (Without Docker)

### Prerequisites
- Node.js 18+ installed
- MongoDB running locally

### Steps

```bash
# 1. Navigate to backend directory
cd backend

# 2. Install dependencies (takes 1-2 minutes)
npm install

# 3. Create environment file
cp .env.example .env

# 4. Start MongoDB (if not already running)
mongod

# 5. Seed the database with mock data
npm run seed

# 6. Start the development server
npm run dev
```

✅ **Done!** API is now running at `http://localhost:5000/api`

### Test It

```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sms.edu.np","password":"admin123"}'
```

---

## Option 2: Docker (Recommended)

### Prerequisites
- Docker installed
- Docker Compose installed

### Steps

```bash
# 1. Navigate to backend directory
cd backend

# 2. Start all services (MongoDB + Backend)
docker-compose up -d

# 3. Wait for services to be healthy (30 seconds)
docker-compose ps

# 4. Seed the database
docker exec -it school-management-backend npm run seed

# 5. Check logs
docker-compose logs -f backend
```

✅ **Done!** API is running at `http://localhost:5000/api`

### Test It

```bash
# Health check
curl http://localhost:5000/api/health

# Get all notices (public endpoint)
curl http://localhost:5000/api/notices
```

---

## 🔑 Test Credentials

After seeding, use these credentials to test:

**Admin:**
- Email: `admin@sms.edu.np`
- Password: `admin123`

**Student:**
- Email: `aarav.sharma@student.sms.edu.np`
- Password: `student123`

---

## 📝 Common Commands

### Development
```bash
npm run dev          # Start with hot reload
npm run build        # Build for production
npm start            # Start production server
npm test             # Run tests
npm run lint         # Check code quality
```

### Database
```bash
npm run seed         # Seed with mock data
npm run seed:clean   # Clean and reseed
```

### Docker
```bash
docker-compose up -d              # Start services
docker-compose down               # Stop services
docker-compose logs -f backend    # View logs
docker-compose ps                 # Check status
```

---

## 🔗 Important URLs

- **API Base**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/api/health`
- **Login**: `POST http://localhost:5000/api/auth/login`

---

## 📚 Next Steps

1. **Test the API**: Import `docs/postman_collection.json` into Postman
2. **Read Documentation**: Check `README.md` for full documentation
3. **Integrate Frontend**: Follow `docs/INTEGRATION.md`
4. **Deploy**: Review `docs/PRODUCTION_CHECKLIST.md`

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Change port in .env
PORT=5001

# Or stop conflicting service
lsof -ti:5000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :5000   # Windows
```

### MongoDB Connection Error
```bash
# Check MongoDB is running
mongo --eval "db.adminCommand('ping')"

# Or use Docker MongoDB
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## ✅ Verify Installation

Run this checklist:

```bash
# 1. Check Node version
node --version  # Should be 18+

# 2. Check MongoDB
mongo --eval "db.version()"  # Or mongosh --eval "db.version()"

# 3. Check API health
curl http://localhost:5000/api/health

# 4. Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sms.edu.np","password":"admin123"}'

# 5. Check database has data
# Login to get token, then:
curl http://localhost:5000/api/students \
  -H "Authorization: Bearer YOUR_TOKEN"
```

If all return successful responses, you're good to go! 🎉

---

## 📖 Documentation

- **README.md** - Complete documentation
- **docs/INTEGRATION.md** - Frontend integration
- **docs/MAPPING_TABLE.md** - API endpoint mapping
- **docs/API_EXAMPLES.md** - Usage examples
- **docs/PRODUCTION_CHECKLIST.md** - Deployment guide

---

**Need help?** Check the documentation or review the code - it's well-commented!

**Ready to integrate?** Follow `docs/INTEGRATION.md` for frontend setup.
