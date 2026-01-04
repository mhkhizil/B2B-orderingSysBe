# Ordering App Backend

A NestJS backend application for connecting suppliers with small to medium shops. Built with Clean Architecture principles.

## 🏗️ Architecture

This project follows **Clean Architecture** with the following layers:

```
src/
├── domain/                 # Enterprise Business Rules
│   ├── entities/          # Business entities
│   ├── enums/             # Domain enumerations
│   └── repositories/      # Repository interfaces (ports)
│
├── application/           # Application Business Rules
│   ├── dtos/              # Data Transfer Objects
│   └── use-cases/         # Application use cases
│
├── infrastructure/        # Frameworks & Drivers
│   ├── database/          # Database configuration (Prisma)
│   └── repositories/      # Repository implementations
│
├── presentation/          # Interface Adapters
│   └── modules/           # NestJS modules (controllers, services)
│       ├── auth/
│       ├── user/
│       ├── supplier/
│       ├── shop/
│       ├── product/
│       ├── category/
│       └── order/
│
├── common/                # Shared utilities
│   ├── decorators/        # Custom decorators
│   ├── filters/           # Exception filters
│   ├── guards/            # Auth guards
│   ├── health/            # Health check module
│   └── utils/             # Utility functions
│
├── app.module.ts          # Root module
└── main.ts                # Application entry point
```

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin, Supplier, Shop Owner)
  - User registration with role-specific profiles

- **User Management**
  - User CRUD operations
  - Profile management
  - Password change functionality

- **Supplier Management**
  - Supplier registration and profiles
  - Business verification
  - Address management

- **Shop Management**
  - Shop registration and profiles
  - Verification system
  - Multiple delivery addresses

- **Product Management**
  - Product CRUD for suppliers
  - Category organization
  - Stock management
  - Featured products

- **Order Management**
  - Order creation by shops
  - Order status workflow
  - Order history

## 📦 Tech Stack

- **Framework**: NestJS 10
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Passport.js with JWT
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, CORS

## 🛠️ Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your database credentials
# DATABASE_URL="postgresql://user:password@localhost:5432/ordering_app?schema=public"

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed the database (optional)
npm run prisma:seed
```

## 🏃 Running the App

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

## 📚 API Documentation

Once the app is running, access the Swagger documentation at:
- http://localhost:3000/api/docs

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🗄️ Database Commands

```bash
# Generate Prisma client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Deploy migrations (production)
npm run prisma:migrate:prod

# Open Prisma Studio
npm run prisma:studio

# Seed database
npm run prisma:seed
```

## 📁 Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| NODE_ENV | Environment mode | development | No |
| PORT | Server port | 3000 | No |
| DATABASE_URL | PostgreSQL connection string (Supabase compatible) | - | **Yes** |
| DATABASE_PROVIDER | Database provider (optional, auto-detected) | postgresql | No |
| JWT_SECRET | JWT signing secret | - | **Yes** |
| JWT_EXPIRES_IN | JWT expiration time | 7d | No |
| CORS_ORIGIN | Allowed CORS origin | * | No |

### Example for Supabase:
```env
DATABASE_URL="postgresql://postgres.xxxxx:password@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
DATABASE_PROVIDER="postgresql"
JWT_SECRET="your-secret-key"
```

## 🔒 API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/register/supplier` - Register as supplier
- `POST /api/auth/register/shop` - Register as shop owner
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user

### Users (Admin)
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Suppliers
- `GET /api/suppliers` - List suppliers (public)
- `GET /api/suppliers/:id` - Get supplier (public)
- `GET /api/suppliers/profile/me` - Get own profile
- `PUT /api/suppliers/profile/me` - Update own profile

### Shops
- `GET /api/shops` - List shops (Admin/Supplier)
- `GET /api/shops/:id` - Get shop (Admin/Supplier)
- `GET /api/shops/profile/me` - Get own profile
- `PUT /api/shops/profile/me` - Update own profile

### Products
- `GET /api/products` - List products (public)
- `GET /api/products/:id` - Get product (public)
- `GET /api/products/supplier/me` - Get own products
- `POST /api/products` - Create product (Supplier)
- `PUT /api/products/:id` - Update product (Supplier)
- `DELETE /api/products/:id` - Delete product (Supplier)

### Categories
- `GET /api/categories` - List categories (public)
- `GET /api/categories/root` - Get root categories (public)
- `GET /api/categories/:id` - Get category (public)
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Orders
- `GET /api/orders` - List orders (filtered by role)
- `GET /api/orders/:id` - Get order
- `POST /api/orders` - Create order (Shop)
- `PUT /api/orders/:id/status` - Update status (Supplier/Admin)
- `PUT /api/orders/:id/cancel` - Cancel order

### Health
- `GET /api/health` - Health check

## 📄 License

MIT License

# B2B-orderingSysBe
