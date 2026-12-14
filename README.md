# Foodie — Smart Food Ordering & Recommendation

A local full-stack FoodTech learning project built with React, Vite, Java 21, Spring Boot 3.5, Spring Data JPA and MySQL.

## Features
- Responsive restaurant menu with search and categories
- Cart, quantity changes, delivery fee calculation and demo checkout
- Orders persisted in MySQL with order history
- Admin dashboard with order/revenue counters and order status management
- Admin menu CRUD (add, edit, delete dishes)
- Rule-based vegetarian/budget recommendations
- Optional Groq chat completion for natural-language recommendation explanations; built-in recommendation fallback remains available
- REST API health endpoint

## Requirements
- Java 21 or newer (project compiles for Java 21)
- Maven 3.9+
- Node.js 20+ and npm
- MySQL 8+

## Database and backend setup (Mac)
1. Start MySQL: `brew services start mysql` (if installed with Homebrew).
2. Create the database if needed: `mysql -u root -p`, then `CREATE DATABASE foodtech_db;` and `exit;`.
3. Open `backend/src/main/resources/application.properties`. Set `spring.datasource.password` to your local MySQL root password, or set `DB_PASSWORD` in the shell before running Spring Boot.
4. In Terminal 1:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
5. Verify `http://localhost:8080/api/health`.

## Frontend setup
In Terminal 2:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Optional Groq
Set `GROQ_API_KEY` in the same terminal before starting backend, then restart it. The app calls the Groq chat-completions endpoint when a key is configured; if the remote request fails, local rule-based recommendations are used. Never commit an API key.

## Main API routes
- `GET /api/health`
- `GET /api/foods`, `GET /api/foods/{id}`
- `POST /api/foods`, `PUT /api/foods/{id}`, `DELETE /api/foods/{id}`
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`
- `PUT /api/orders/{id}/status` with `{ "status": "PREPARING" }`
- `GET /api/admin/dashboard`
- `POST /api/ai/recommend`

## Demo order statuses
`CONFIRMED`, `PREPARING`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`.

## Important security limitation
This is a local demo/academic project, not a production-ready food delivery service. Admin menu and order-management endpoints currently have no authentication/authorization. Add Spring Security with role-based access before any public deployment. Checkout is a demo and does not process payments. There is no real-time rider GPS tracking. Do not enter real payment details or expose this backend publicly.
