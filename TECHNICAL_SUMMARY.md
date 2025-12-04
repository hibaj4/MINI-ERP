# Mini-ERP + Client Portal - Technical Summary

## Project Overview
A comprehensive Mini-ERP system with a Client Portal, featuring role-based access control for Admin, Supervisor, Operator, and Client users. The system manages Leads, Clients, Products/Services, and Claims with full CRUD operations, file uploads, comments, and activity tracking.

## Tech Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Authentication**: JWT with bcrypt password hashing
- **File Uploads**: Multer
- **Validation**: Zod
- **Architecture**: Clean architecture with modular structure

### Frontend
- **Framework**: React 18+ with Vite
- **Styling**: TailwindCSS
- **Routing**: React Router v6
- **State Management**: Zustand
- **HTTP Client**: Axios
- **UI Components**: Custom components with TailwindCSS

## User Roles & Permissions

### Admin
- Full system access
- User management (create, assign roles, activate/deactivate)
- View all leads, clients, products, claims
- Assign supervisors to operators
- System configuration

### Supervisor
- View assigned operators and their leads/clients
- Manage leads and clients assigned to their operators
- Review and resolve claims
- View analytics for assigned team

### Operator
- Manage assigned leads (CRUD, convert to client)
- Manage assigned clients
- View assigned products/services
- Handle claims assigned to them
- Add comments to leads/clients/claims

### Client
- Access Client Portal
- View assigned products/services
- Create claims
- Upload files for claims
- View claim status and history
- View comments on their claims

## Core Modules

### 1. Authentication & User Management
- JWT-based authentication
- Role-based authorization middleware
- Admin-only user creation
- Password hashing with bcrypt
- User activation/deactivation
- Supervisor-Operator linking

### 2. Leads Module
- CRUD operations
- Lead assignment to operators
- Status workflow (new, contacted, qualified, converted, lost)
- Comments system
- Convert lead to client
- Attach products/services

### 3. Clients Module
- Client profile management
- View assigned products/services
- Income calculation
- Comments system
- Activity history tracking
- View claims created by client

### 4. Products/Services Module
- Generic product/service schema
- CRUD operations
- Assignment to clients
- Product-client relationship management

### 5. Claims Module
- Client-initiated claims
- File uploads (PDF, JPG, PNG)
- Status workflow: submitted → in_review → resolved
- Assignment to operators/supervisors
- Comments system
- Role-based visibility

### 6. Client Portal
- Client-only login
- Claim creation and management
- File upload interface
- Claim status tracking
- Product/service viewing

## Database Schema Overview

### Core Entities
- **User**: Authentication and role management
- **Lead**: Potential client information
- **Client**: Converted leads with full profile
- **Product**: Products/services catalog
- **Claim**: Client claims with status tracking
- **LeadComment**: Comments on leads
- **ClientComment**: Comments on clients
- **ClaimComment**: Comments on claims
- **ClaimFile**: Uploaded files for claims
- **ClientProduct**: Many-to-many relationship between clients and products
- **SupervisorOperator**: Supervisor-Operator assignment
- **ActivityLog**: System activity tracking

## API Structure

### Authentication Routes
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Admin-only user registration
- `GET /api/auth/me` - Get current user

### User Routes (Admin only)
- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Deactivate user
- `POST /api/users/:supervisorId/operators/:operatorId` - Assign operator to supervisor

### Lead Routes
- `GET /api/leads` - List leads (role-based filtering)
- `POST /api/leads` - Create lead
- `GET /api/leads/:id` - Get lead details
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead
- `POST /api/leads/:id/assign` - Assign lead to operator
- `POST /api/leads/:id/convert` - Convert lead to client
- `GET /api/leads/:id/comments` - Get lead comments
- `POST /api/leads/:id/comments` - Add comment to lead

### Client Routes
- `GET /api/clients` - List clients (role-based filtering)
- `POST /api/clients` - Create client
- `GET /api/clients/:id` - Get client details
- `PUT /api/clients/:id` - Update client
- `GET /api/clients/:id/products` - Get client products
- `POST /api/clients/:id/products` - Assign product to client
- `DELETE /api/clients/:id/products/:productId` - Remove product from client
- `GET /api/clients/:id/income` - Calculate client income
- `GET /api/clients/:id/comments` - Get client comments
- `POST /api/clients/:id/comments` - Add comment to client
- `GET /api/clients/:id/activity` - Get client activity history

### Product Routes
- `GET /api/products` - List products
- `POST /api/products` - Create product
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Claim Routes
- `GET /api/claims` - List claims (role-based filtering)
- `POST /api/claims` - Create claim (client only)
- `GET /api/claims/:id` - Get claim details
- `PUT /api/claims/:id` - Update claim
- `POST /api/claims/:id/assign` - Assign claim to operator/supervisor
- `PUT /api/claims/:id/status` - Update claim status
- `GET /api/claims/:id/comments` - Get claim comments
- `POST /api/claims/:id/comments` - Add comment to claim
- `POST /api/claims/:id/files` - Upload file to claim
- `GET /api/claims/:id/files` - Get claim files
- `DELETE /api/claims/:id/files/:fileId` - Delete claim file

## Frontend Structure

### Pages
- **Admin**: Dashboard, User Management, Leads, Clients, Products, Claims
- **Supervisor**: Dashboard, Team Leads, Team Clients, Claims Review
- **Operator**: Dashboard, My Leads, My Clients, Assigned Claims
- **Client**: Dashboard, My Products, Create Claim, My Claims

### Components
- Layout components (Sidebar, Header, ProtectedRoute)
- Form components (LeadForm, ClientForm, ProductForm, ClaimForm)
- Table components (DataTable, Filters)
- File upload component
- Comment components
- Status badges

## Security Features
- JWT token-based authentication
- Password hashing with bcrypt (salt rounds: 10)
- Role-based access control at API and UI level
- File upload validation (type and size)
- Input validation with Zod schemas
- CORS configuration
- Environment variable management

## File Upload Configuration
- Supported formats: PDF, JPG, PNG
- Max file size: 10MB per file
- Storage: Local filesystem (uploads/claims/)
- File naming: UUID-based to prevent conflicts

## Development Setup
1. Clone repository
2. Install dependencies (backend and frontend)
3. Set up PostgreSQL database (Neon)
4. Configure environment variables
5. Run Prisma migrations
6. Seed database with initial data
7. Start backend server (port 5000)
8. Start frontend dev server (port 5173)

## Environment Variables

### Backend (.env)
```
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

