# VoteCast Pro Authentication API

The authentication system uses JWT and Bcrypt for secure access.

## Endpoints

### 1. Register Voter
**POST** `/api/auth/register`

Body (JSON):
```json
{
  "nationalIdNumber": "NID-9999",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "Password123!"
}
```

### 2. Login Voter
**POST** `/api/auth/login`

Body (JSON):
```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```
*Returns JWT token to be used in Authorization header.*

### 3. Login Admin
**POST** `/api/auth/admin/login`

Body (JSON):
```json
{
  "email": "sarah@votecast.pro",
  "password": "AdminPassword123!"
}
```
*(Note: To test admin login, you must manually insert an admin into the database using bcrypt hash for "AdminPassword123!" or another password in the `seed.sql` script, and then execute it via a DB client).*

### 4. Logout
**POST** `/api/auth/logout`

Headers:
```
Authorization: Bearer <your_jwt_token>
```
*Logs the logout event to the database. Client should discard the token locally.*

## Testing with Postman
1. Start the server (`npm run dev`).
2. Register a new voter using Endpoint 1.
3. Login using Endpoint 2 to receive the `token`.
4. Copy the `token` and use it in the Authorization header as a `Bearer` token for Protected Routes (and Logout).
