# SportLink

A fullstack sports networking platform connecting athletes, coaches, scouts, and clubs. Built for the Sri Lankan sports community and beyond.

---

## What it does

SportLink is a LinkedIn-style platform purpose-built for sports. Users can:

- Share posts, images, and updates with their network
- Build a profile with a career timeline (experiences) and achievements
- Connect with athletes, coaches, scouts, and clubs
- Discover pathway opportunities — trials, training camps, and development programmes
- Search across people, posts, and opportunities in real time
- Follow other users and grow a professional sports network

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router v7, Tailwind CSS, Framer Motion, Axios |
| Backend | Spring Boot 3.5.4, Java 21, Spring Security, JWT (jjwt 0.12.x) |
| Database | MySQL 8 (persistent, schema managed by Hibernate) |
| Auth | Stateless JWT — HS384 signed, BCrypt password hashing |
| File storage | Local filesystem (`/uploads` directory, served as static resource) |

---

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| Java | 21+ | `java -version` |
| Maven | 3.8+ | `mvn -version` |
| Node.js | 18+ | `node -version` |
| npm | 9+ | `npm -version` |
| MySQL | 8.0+ | `mysql --version` |

---

## Local setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd SportLink
```

### 2. Create the MySQL database

Start MySQL, then run the following once as root:

```sql
CREATE DATABASE IF NOT EXISTS sportlink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'sportlink'@'localhost' IDENTIFIED BY 'sportlink123';
GRANT ALL PRIVILEGES ON sportlink.* TO 'sportlink'@'localhost';
FLUSH PRIVILEGES;
```

> If you are using XAMPP or WAMP, start the MySQL module from the control panel first, then run the SQL above in phpMyAdmin or the MySQL shell.

### 3. Start the backend

```bash
cd Backend
mvn spring-boot:run
```

The backend starts on **http://localhost:8080**.

On first startup Hibernate creates all tables automatically and the seeder runs once, creating two demo accounts:

| Name | Email | Password | Role |
|---|---|---|---|
| Kasun Rajapaksa | kasun.rajapaksa@sportlink.lk | Password@123 | Athlete — Rugby |
| Nimasha Jayawardena | nimasha.jayawardena@sportlink.lk | Password@123 | Coach — Athletics |

Each account comes pre-loaded with 3 posts, 3 experiences, 3 achievements, and 2 pathway opportunities. They are already connected to each other so the network and feed pages are populated from the first login.

> **Data persistence:** MySQL schema and data survive restarts. The seeder skips automatically if any users already exist (`userRepository.count() > 0` guard).

### 4. Start the frontend

Open a new terminal:

```bash
cd Frontend
npm install
npm start
```

The app opens at **http://localhost:3000**.

### 5. Environment variables

Create `Frontend/.env`:

```
REACT_APP_API_BASE=http://localhost:8080
```

This is the default already set in `setupAxios.js`. Only needed if you change the backend port.

---


## Project structure

```
SportLink/
├── Backend/
│   └── src/main/java/com/sportlink/backend/
│       ├── config/          # SecurityConfig, WebConfig, DataSeeder
│       ├── controller/      # REST controllers + GlobalExceptionHandler
│       │   ├── UserController.java
│       │   ├── PostController.java
│       │   ├── NetworkController.java
│       │   ├── PathwayController.java
│       │   ├── SettingsController.java
│       │   ├── ExperienceController.java
│       │   ├── AchievementController.java
│       │   ├── FileUploadController.java
│       │   ├── SearchController.java
│       │   └── GlobalExceptionHandler.java
│       ├── dto/             # Request + response DTOs, SearchResponse
│       ├── model/           # JPA entities
│       │   ├── User.java
│       │   ├── Post.java
│       │   ├── Comment.java
│       │   ├── PostLike.java
│       │   ├── Experience.java
│       │   ├── Achievement.java
│       │   ├── Connection.java
│       │   └── PathwayOpportunity.java
│       ├── repository/      # Spring Data JPA repositories
│       ├── security/        # JwtTokenProvider, JwtAuthenticationFilter
│       └── service/         # Business logic services
│
└── Frontend/
    └── src/
        ├── Components/      # Login, Register, TaskBar, Avatar,
        │                    #   ProtectedRoute, Settings
        ├── Pages/           # HomePage, ProfilePage, NetworkPage,
        │                    #   PathwaysPage, SearchPage
        └── utils/           # token.js, setupAxios.js, media.js
```

---

## API reference

All endpoints return `{ success, message, data }`.
All routes except `/api/users/login`, `/api/users/register`, and `/uploads/**` require `Authorization: Bearer <token>`.

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/users/register` | Register a new account, returns JWT |
| POST | `/api/users/login` | Login, returns JWT |
| GET | `/api/users/me` | Get own profile |
| GET | `/api/users/:id` | Get any user's profile |

### Feed
| Method | Path | Description |
|---|---|---|
| GET | `/api/posts` | Paginated feed, newest first |
| POST | `/api/posts` | Create a post (text or with mediaUrl) |
| GET | `/api/posts/user/:id` | All posts by a specific user |
| PATCH | `/api/posts/:id/like` | Toggle like, returns updated post |
| GET | `/api/posts/:id/comments` | Get comments for a post |
| POST | `/api/posts/:id/comments` | Add a comment |

### Network
| Method | Path | Description |
|---|---|---|
| GET | `/api/network/members` | Current user's accepted connections |
| GET | `/api/network/suggested` | Users not yet connected (max 10) |
| POST | `/api/network/follow` | Follow a user `{ targetUserId }` |

### Profile
| Method | Path | Description |
|---|---|---|
| GET | `/api/experiences/user/:id` | List experiences for a user |
| POST | `/api/experiences` | Create an experience |
| PUT | `/api/experiences/:id` | Update own experience |
| DELETE | `/api/experiences/:id` | Delete own experience |
| GET | `/api/achievements/user/:id` | List achievements for a user |
| POST | `/api/achievements` | Create an achievement |
| PUT | `/api/achievements/:id` | Update own achievement |
| DELETE | `/api/achievements/:id` | Delete own achievement |

### Settings
| Method | Path | Description |
|---|---|---|
| GET | `/api/settings` | Get current user's settings |
| PUT | `/api/settings` | Update profile fields |
| POST | `/api/settings/avatar` | Set avatar URL after upload |

### Pathways
| Method | Path | Description |
|---|---|---|
| GET | `/api/pathways` | List all pathway opportunities |
| POST | `/api/pathways` | Create a pathway opportunity |

### Search
| Method | Path | Description |
|---|---|---|
| GET | `/api/search?q=term` | Search people, posts, and opportunities |

Minimum query length: 2 characters. Case-insensitive. Returns `{ accounts, posts, pathways }`.

### Upload
| Method | Path | Description |
|---|---|---|
| POST | `/api/upload` | Upload image or video file |

Accepted types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `video/mp4`. Max size: 5 MB. Returns the file URL as a string (`/uploads/uuid.ext`).

---

## Deliverables

### Implemented features

**Authentication**
JWT-based stateless auth with BCrypt password hashing. Login, register, protected routes on both frontend and backend. Already-authenticated users are redirected away from the login screen automatically.

**Feed**
Paginated post feed with text and image support. Author details included inline in every post response — no N+1 queries. Optimistic like toggle with rollback on failure. Lazy-loaded comment threads per post.

**User profiles**
Own profile and other users' profiles via `/profile/:userId?`. Post grid, experiences timeline, and achievements section. Profile header shows avatar, bio, sport, location, and user type.

**Experiences**
Full CRUD for career and playing history. Fields: title, organisation, sport, location, description, start date, end date, currently working flag. Ownership enforced server-side — users can only edit or delete their own records.

**Achievements**
Full CRUD for awards, records, certifications, and selections. Categorised as AWARD / CERTIFICATION / RECORD / SELECTION / OTHER. Ownership enforced server-side.

**Network**
Accepted connections list and suggested users panel — excludes already-connected users and self, backed by a JPQL query (not in-memory filtering). Follow with optimistic UI update. Suggested panel appears on both the Network page and the Home page sidebar, both reading live data.

**Search**
Real-time search across people, posts, and pathway opportunities. Dedicated `/search` page with tab filter (All / People / Posts / Pathways). 400ms debounce on input. 2-character minimum. Case-insensitive LIKE queries. Enter key on any page navigates to search results.

**Pathway opportunities**
Sports-specific listing for trials, camps, and development programmes. Fields: title, description, sport, location, deadline, posted by.

**Settings**
Profile editing (name, bio, location, sport, user type) and avatar upload. Changes reflected immediately in the UI and in `localStorage` without a page reload.

**File upload**
Image and video upload with MIME type whitelist, 5 MB size cap, and UUID-based filenames to prevent collisions. Files served as static resources at `/uploads/**` — no auth token required for image display in the browser.

**Global error handling**
Consistent `ApiResponse<T>` envelope (`{ success, message, data }`) on every endpoint. `@RestControllerAdvice` handles validation errors, 404, 403, and 500 uniformly.

**Data persistence**
MySQL 8 with Hibernate schema management (`ddl-auto=update`). Data survives all restarts. Seeder runs exactly once on a fresh database and skips on every subsequent start.

### Known limitations / out of scope for this version

| Feature | Notes |
|---|---|
| Messaging | UI present, backend not implemented — requires WebSocket (STOMP over Spring WebSocket) |
| Notifications | UI present, backend not implemented — requires WebSocket or polling |
| Email verification | Accounts active immediately on registration, no confirmation step |
| File storage | Local filesystem only — switch to S3 or Cloudflare R2 before cloud deployment |
| Pagination | Network and Pathways return unbounded lists — add `Pageable` for large datasets |

---



## Demo accounts

Both accounts have full profile data — posts, experiences, achievements, a mutual connection, and pathway opportunities — ready for demo from first login.

| Name | Email | Password | Sport | Role |
|---|---|---|---|---|
| Kasun Rajapaksa | kasun.rajapaksa@sportlink.lk | Password@123 | Rugby | Athlete |
| Nimasha Jayawardena | nimasha.jayawardena@sportlink.lk | Password@123 | Athletics | Coach |
