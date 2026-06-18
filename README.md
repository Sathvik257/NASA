# NASA Gallery API

Backend-only Express API with MVC structure, JWT authentication, MongoDB, Cloudinary image uploads, and gallery CRUD.

## Setup

```bash
npm install
cp .env.example .env
npm start
```

Fill `.env` with your MongoDB Atlas and Cloudinary credentials before running.

## Auth

Register:

```txt
POST /api/auth/register
```

Login:

```txt
POST /api/auth/login
```

Use the returned token on protected routes:

```txt
Authorization: Bearer <token>
```

## Gallery CRUD

```txt
GET    /api/gallery
POST   /api/gallery
POST   /api/gallery/upload
GET    /api/gallery/:id
PUT    /api/gallery/:id
DELETE /api/gallery/:id
```

For file uploads, use `form-data` with file key `image`. Multiple `image` fields are supported.
