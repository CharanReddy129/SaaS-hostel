# Hostel/PG Management SaaS

A comprehensive multi-tenant SaaS platform for managing hostels, PGs, and similar accommodations.

## Features

- 🏢 Multi-tenant architecture with organization-based isolation
- 👥 Role-based access control (Admin, Owner, Tenant)
- 🏠 Hostel and room management
- 🛏️ Bed allocation and occupancy tracking
- 👤 Tenant management with check-in/check-out
- 📢 Notice board for announcements
- 📊 Occupancy and revenue reports
- 🔐 Secure authentication with JWT
- 📱 Responsive mobile-first design
- 🌙 Dark mode support

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- React 18 with TypeScript
- Tailwind CSS + Shadcn/ui
- Zustand for state management
- React Query for data fetching

### Backend
- Node.js with Express.js
- TypeScript
- PostgreSQL with Prisma ORM
- Redis for caching
- JWT authentication
- MinIO for file storage

### Infrastructure
- Docker & Docker Compose
- Nginx reverse proxy
- Self-hosted deployment

## Quick Start

### Prerequisites
- Node.js 20+
- Docker and Docker Compose
- PostgreSQL (or use Docker)
- Redis (or use Docker)

### Development Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd hostel-management-saas
```

2. Run the setup script:
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

3. Start the development environment:
```bash
docker-compose -f docker/docker-compose.dev.yml up
```

4. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs

### Manual Setup

If you prefer manual setup:

1. **Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

2. **Frontend Setup:**
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your configuration
npm run dev
```

## Project Structure

```
hostel-management-saas/
├── frontend/          # Next.js frontend application
├── backend/           # Express.js backend API
├── nginx/            # Nginx configuration
├── docker/           # Docker configurations
├── scripts/          # Utility scripts
└── docs/             # Documentation
```

## Documentation

- [Architecture Overview](./docs/architecture-plan.md)
- [API Documentation](./docs/api-design.md)
- [UI/UX Design Guide](./docs/ui-ux-design-guide.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Development Guide](./docs/DEVELOPMENT.md)

## Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/hostel_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_NAME=Hostel Management System
```

## Available Scripts

### Backend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run test` - Run tests
- `npm run prisma:studio` - Open Prisma Studio

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run tests

## Testing

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
npm run test:e2e
```

## Deployment

### Using Docker Compose

```bash
docker-compose -f docker/docker-compose.yml up -d
```

### Manual Deployment

See [Deployment Guide](./docs/DEPLOYMENT.md) for detailed instructions.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@hostelmanagement.com or create an issue in the repository.

## Acknowledgments

- Built with modern web technologies
- Designed for scalability and maintainability
- Focused on user experience and accessibility