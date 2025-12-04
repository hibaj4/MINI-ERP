# Mini-ERP + Client Portal

A comprehensive Mini-ERP system with a Client Portal, featuring role-based access control for Admin, Supervisor, Operator, and Client users. The system manages Leads, Clients, Products/Services, and Claims with full CRUD operations, file uploads, comments, and activity tracking.

## 🚀 Tech Stack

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

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database (Neon or local)
- npm or yarn

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd MINI-ERP
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Database Configuration

1. Create a PostgreSQL database (use Neon or local PostgreSQL)
2. Copy `.env.example` to `.env` in the `backend` directory (create if it doesn't exist)
3. Update the `.env` file with your database URL:

```env
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require"
JWT_SECRET="your-secret-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
UPLOAD_DIR="./uploads/claims"
```

### 4. Run Database Migrations

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

### 5. Seed the Database (Optional)

```bash
npm run prisma:seed
```

This will create:
- Admin user: `admin@erp.com` / `admin123`
- Supervisor user: `supervisor@erp.com` / `supervisor123`
- Operator users: `operator1@erp.com` / `operator123`
- Client users: `client1@example.com` / `client123`
- Sample leads, clients, products, and claims

### 6. Start Backend Server

```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### 7. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

### 8. Configure Frontend Environment

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 9. Start Frontend Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 👤 User Roles & Permissions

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

## 📦 Core Modules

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

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Admin-only user registration
- `GET /api/auth/me` - Get current user

### Users (Admin only)
- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Deactivate user
- `POST /api/users/:supervisorId/operators/:operatorId` - Assign operator to supervisor

### Leads
- `GET /api/leads` - List leads (role-based filtering)
- `POST /api/leads` - Create lead
- `GET /api/leads/:id` - Get lead details
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead
- `POST /api/leads/:id/assign` - Assign lead to operator
- `POST /api/leads/:id/convert` - Convert lead to client
- `GET /api/leads/:id/comments` - Get lead comments
- `POST /api/leads/:id/comments` - Add comment to lead

### Clients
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

### Products
- `GET /api/products` - List products
- `POST /api/products` - Create product
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Claims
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
- `GET /api/claims/:id/files/:fileId/download` - Download claim file
- `DELETE /api/claims/:id/files/:fileId` - Delete claim file

## 📁 Project Structure

```
MINI-ERP/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts
│   │   │   └── env.ts
│   │   ├── middlewares/
│   │   │   ├── auth.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── upload.ts
│   │   │   └── validation.ts
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── leads/
│   │   │   ├── clients/
│   │   │   ├── products/
│   │   │   └── claims/
│   │   ├── utils/
│   │   │   ├── activityLog.ts
│   │   │   ├── errors.ts
│   │   │   └── logger.ts
│   │   └── server.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── Admin/
│   │   │   ├── Supervisor/
│   │   │   ├── Operator/
│   │   │   └── Client/
│   │   ├── store/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
└── README.md
```

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt (salt rounds: 10)
- Role-based access control at API and UI level
- File upload validation (type and size)
- Input validation with Zod schemas
- CORS configuration
- Environment variable management

## 📤 File Upload Configuration

- Supported formats: PDF, JPG, PNG
- Max file size: 10MB per file
- Storage: Local filesystem (`uploads/claims/`)
- File naming: UUID-based to prevent conflicts

## 🧪 Development

### Backend Commands

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run start        # Start production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate    # Run database migrations
npm run prisma:studio     # Open Prisma Studio
npm run prisma:seed       # Seed database
```

### Frontend Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🚢 Deployment

### Backend Deployment

1. Set environment variables in your hosting platform
2. Run database migrations: `npm run prisma:migrate`
3. Build the project: `npm run build`
4. Start the server: `npm start`

### Frontend Deployment

1. Update `VITE_API_URL` in `.env` to point to your backend API
2. Build the project: `npm run build`
3. Deploy the `dist` folder to your hosting platform (Vercel, Netlify, etc.)

## 📝 Notes

- Ensure the `uploads/claims` directory exists and has write permissions
- For production, use a proper file storage service (AWS S3, Cloudinary, etc.)
- Update JWT_SECRET to a strong random string in production
- Configure CORS properly for production domains
- Use environment variables for all sensitive configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

ISC

## 🆘 Support

For issues and questions, please open an issue on the repository.

