# Freelance Marketplace (Fiverr/Upwork style)

A beginner-friendly full-stack freelance marketplace with:
- **Frontend:** React + Axios
- **Backend:** Node.js + Express + JWT + Role-based auth
- **Database:** MongoDB + Mongoose

## Project Structure

```text
freelance-marketplace/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      app.js
      server.js
    .env.example
    package.json
  frontend/
    public/
    src/
      api/
      components/
      context/
      pages/
      App.js
      index.js
    .env.example
    package.json
```

## Features

1. **Authentication**
   - Signup/Login
   - JWT auth
   - Password hashing with bcrypt

2. **Roles**
   - `client`: post/manage jobs, review bids
   - `freelancer`: view jobs and apply
   - `admin`: manage users and monitor jobs

3. **Jobs**
   - Create, update, delete jobs (client)
   - View jobs (all authenticated users)
   - Job status: `open`, `in-progress`, `completed`

4. **Applications (Bids)**
   - Freelancers submit proposals
   - Clients accept/reject proposals

5. **Admin Panel**
   - View all users
   - Delete users
   - View all jobs

---

## Quick Start (Local)

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

By default:
- Backend runs at `http://localhost:5000`
- Frontend runs at `http://localhost:3000`

---

## Example API Endpoints

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me` (JWT required)

### Jobs
- `GET /api/jobs` (all roles)
- `POST /api/jobs` (client)
- `GET /api/jobs/:id` (all roles)
- `PUT /api/jobs/:id` (client owner)
- `DELETE /api/jobs/:id` (client owner or admin)
- `PATCH /api/jobs/:id/status` (client owner)
- `GET /api/jobs/:id/applications` (client owner/admin)

### Applications
- `POST /api/jobs/:jobId/applications` (freelancer)
- `GET /api/applications/me` (freelancer)
- `PATCH /api/applications/:id/status` (client owner)

### Freelancer Profile + Ratings
- `GET /api/freelancers/:id/profile` (authenticated)
- `PUT /api/freelancers/me/profile` (freelancer)
- `GET /api/freelancers/:id/reviews` (authenticated)
- `POST /api/jobs/:id/reviews` (client owner after completion)
- `GET /api/jobs/:id/reviews` (authenticated)

### Project Chat
- `GET /api/jobs/:id/messages` (client owner, selected freelancer, admin)
- `POST /api/jobs/:id/messages` (client owner, selected freelancer, admin)

### Admin
- `GET /api/admin/users` (admin)
- `DELETE /api/admin/users/:id` (admin)
- `GET /api/admin/jobs` (admin)

---

## Sample MongoDB Schemas (Simplified)

### User
```js
{
  name: String,
  email: String, // unique
  password: String, // hashed
  role: 'client' | 'freelancer' | 'admin'
}
```

### Job
```js
{
  title: String,
  description: String,
  budget: Number,
  skills: [String],
  status: 'open' | 'in-progress' | 'completed',
  client: ObjectId(User),
  selectedFreelancer: ObjectId(User)
}
```

### Application
```js
{
  job: ObjectId(Job),
  freelancer: ObjectId(User),
  coverLetter: String,
  proposedAmount: Number,
  status: 'pending' | 'accepted' | 'rejected'
}
```

---

## Deployment

### Backend on AWS EC2 (Ubuntu)

1. Launch Ubuntu EC2 and SSH in.
2. Install Node.js (LTS):
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
   sudo apt-get install -y nodejs git
   ```
3. Clone project:
   ```bash
   git clone <your-repo-url>
   cd <repo>/backend
   ```
4. Configure env:
   ```bash
   cp .env.example .env
   # edit .env (MONGO_URI, JWT_SECRET, etc.)
   ```
5. Install dependencies:
   ```bash
   npm install
   ```
6. Install PM2 and run:
   ```bash
   sudo npm install -g pm2
   pm2 start src/server.js --name freelance-backend
   pm2 save
   pm2 startup
   ```
7. Open EC2 security group for backend port (default `5000`) or use Nginx reverse proxy.

### Frontend on AWS S3 (Static Hosting)

1. Build frontend:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
2. Create S3 bucket and enable static website hosting.
3. Upload `frontend/build` contents to bucket.
4. Set bucket policy/public access as needed.
5. (Optional) Add CloudFront for HTTPS + CDN.
6. Set `REACT_APP_API_URL` to your backend public API URL before build.

---

## Notes

- Keep at least one `admin` user in DB.
- For production, rotate strong `JWT_SECRET` and use HTTPS.
- Validate and sanitize request data further as needed.
