
# Online Learning Mobile App - Documentation

LearnHub is a mobile learning app that connects students with courses and uses AI to provide personalized course recommendations. Instructors can create and manage courses, while students can browse, enroll, and get AI-powered suggestions based on their learning goals


## 1. Project Setup Instruction

### Prerequisites
Node.js (v18 or higher) - Download

MongoDB (local installation or MongoDB Atlas account)

Expo CLI - npm install -g expo-cli

Git - Download

OpenAI API account

### Local Development Setup

#### Backend Setup
1. Navigate to backend directory
```bash
  cd backend
```
2. Install dependencies
```bash
    npm install
```
3. Environment Configuration
Create .env file in /backend:
```bash
    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/online_learning_db
    JWT_SECRET=your_super_secret_jwt_key_make_it_very_long_and_random
    OPENAI_API_KEY=sk-your_openai_api_key_here
```
4. Start MongoDB
```bash
    # Windows - Ensure MongoDB service is running
    net start MongoDB

    # Or run manually
    mongod
```

5. Run backend server
```bash
    npm run dev
    #Server will start on http://localhost:5000
```

#### Frontend Setup
1. Navigate to frontend directory
```bash
    cd frontend
```
2. Install dependencies
```bash
    npm install
```
3. Update API configuration
Edit src/services/api.js:
```bash
    baseURL: 'http://192.168.1.X:5000/api'  // Replace with your local IP
```
4. Find your local IP
```bash
    # Windows
    ipconfig

    # Mac/Linux
    ifconfig
```
5. Start development server
```bash
    npx expo start
```
6. Run on device

- Android Emulator: Press 'a' in terminal
- iOS Simulator: Press 'i' in terminal (macOS only)
- Physical Device: Scan QR code with Expo Go app

#### Testing Instructions

1. Test Backend API
```bash
    # Check if server is running
    curl http://localhost:5000/
    # Should return: "Hello World from Online Learning App Backend!"
```
2. Test Database Connection

- Open MongoDB Compass
- Connect to mongodb://localhost:27017
- Verify online_learning_db database is created

3. Test User Registration
Use Postman :
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
"username": "teststudent",
"email": "student@test.com",
"password": "password123",
"role": "student"
}
```

## 2. API Documentation

### Authentication Endpoints

POST /api/auth/register
Register a new user

- URL: http://localhost:5000/api/auth/register
- Method: POST
- Auth: Not required

Request Body:
```bash
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

Success Response:
```bash
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f7a1b2c8d9e0a1b2c3d4e5",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

POST /api/auth/login
Login user

- URL: http://localhost:5000/api/auth/login
- Method: POST
- Auth: Not required

Request Body:
```bash
{
  "email": "john@example.com",
  "password": "password123"
}
```
Success Response:
```bash
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f7a1b2c8d9e0a1b2c3d4e5",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

### Course Endpoints
GET /api/courses
Get all courses

- URL: http://localhost:5000/api/courses
- Method: GET
- Auth: Not required

Success Response:
```bash
{
  "success": true,
  "count": 3,
  "courses": [
    {
      "_id": "64f7a1b2c8d9e0a1b2c3d4e6",
      "title": "React Native Fundamentals",
      "description": "Learn mobile app development",
      "category": "Mobile Development",
      "instructor": {
        "_id": "64f7a1b2c8d9e0a1b2c3d4e7",
        "username": "profinstructor",
        "email": "instructor@test.com"
      },
      "enrollmentCount": 15,
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

POST /api/courses

Create new course

- URL: http://localhost:5000/api/courses
- Method: POST
- Auth: Required (Instructor only)
- Headers: x-auth-token: <jwt_token>
Request Body:

```bash
{
  "title": "Web Development",
  "description": "Learn full-stack web development",
  "category": "Web Development"
}
```
Success Response:
```bash
{
  "success": true,
  "message": "Course created successfully",
  "course": {
    "_id": "64f7a1b2c8d9e0a1b2c3d4e8",
    "title": "Web Development",
    "description": "Learn full-stack web development",
    "category": "Web Development",
    "instructor": "64f7a1b2c8d9e0a1b2c3d4e7",
    "enrollmentCount": 0,
    "createdAt": "2024-01-15T10:35:00.000Z"
  }
}
```

### Enrollment Endpoints
POST /api/enroll/:courseId
Enroll in course
- URL: http://localhost:5000/api/enroll/64f7a1b2c8d9e0a1b2c3d4e6
- Method: POST
- Auth: Required (Student only)
- Headers: x-auth-token: <jwt_token>

Success Response:
```bash
{
  "success": true,
  "message": "Successfully enrolled in the course",
  "enrollment": {
    "_id": "64f7a1b2c8d9e0a1b2c3d4e9",
    "student": "64f7a1b2c8d9e0a1b2c3d4e5",
    "course": "64f7a1b2c8d9e0a1b2c3d4e6",
    "enrolledAt": "2024-01-15T10:40:00.000Z"
  }
}
```

### Recommendation Endpoints

POST /api/recommendations
Get AI course recommendations

- URL: http://localhost:5000/api/recommendations
- Method: POST
- Auth: Required (Student only)
- Headers: x-auth-token: <jwt_token>

Request Body:
```bash
{
  "prompt": "I want to become a software engineer"
}
```
Success Response:
```bash
{
  "success": true,
  "message": "Recommendations generated successfully",
  "originalPrompt": "I want to become a software engineer",
  "recommendedCourses": [
    {
      "_id": "64f7a1b2c8d9e0a1b2c3d4e6",
      "title": "React Native Fundamentals",
      "description": "Learn mobile app development",
      "category": "Mobile Development",
      "instructor": {
        "_id": "64f7a1b2c8d9e0a1b2c3d4e7",
        "username": "profinstructor",
        "email": "instructor@test.com"
      },
      "enrollmentCount": 15
    }
  ],
  "count": 1
}
```

## 3. System Design

### Database Structure
Users Collection
```bash
{
  _id: ObjectId("64f7a1b2c8d9e0a1b2c3d4e5"),
  username: "johndoe",
  email: "john@example.com",
  password: "$2a$12$hashed_password",
  role: "student",
  createdAt: ISODate("2024-01-15T10:25:00Z"),
  updatedAt: ISODate("2024-01-15T10:25:00Z")
}
```

Courses Collection
```bash
{
  _id: ObjectId("64f7a1b2c8d9e0a1b2c3d4e6"),
  title: "React Native Fundamentals",
  description: "Learn mobile app development with React Native",
  instructor: ObjectId("64f7a1b2c8d9e0a1b2c3d4e7"),
  category: "Mobile Development",
  enrollmentCount: 15,
  createdAt: ISODate("2024-01-15T10:30:00Z"),
  updatedAt: ISODate("2024-01-15T10:30:00Z")
}
```

Enrollments Collection
```bash
{
  _id: ObjectId("64f7a1b2c8d9e0a1b2c3d4e9"),
  student: ObjectId("64f7a1b2c8d9e0a1b2c3d4e5"),
  course: ObjectId("64f7a1b2c8d9e0a1b2c3d4e6"),
  enrolledAt: ISODate("2024-01-15T10:40:00Z")
}
```

Architecture Diagram
```bash
┌─────────────────┐    HTTP Requests    ┌─────────────────┐
│                 │───────────────────>│                 │
│  React Native   │                     │  Express.js     │
│    Frontend     │<───────────────────│    Backend      │
│  (Expo Router)  │    HTTP Responses   │  (Node.js)      │
└─────────────────┘                     └─────────────────┘
         │                                      │
         │                                      │
         │ API Calls                            │ Database Operations
         │                                      │
         ▼                                      ▼
┌─────────────────┐                     ┌─────────────────┐
│   OpenAI GPT    │                     │    MongoDB      │
│      API        │                     │   Database      │
└─────────────────┘                     └─────────────────┘
```

File Structure
```bash
online-learning-app/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Course.js
│   │   └── Enrollment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── courses.js
│   │   ├── enrollments.js
│   │   └── recommendations.js
│   ├── middleware/
│   │   └── auth.js
│   ├── utils/
│   │   └── openaiRecommendation.js
│   ├── server.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── app/
    │   ├── (tabs)/
    │   │   ├── index.tsx
    │   │   ├── courses.tsx
    │   │   ├── my-courses.tsx
    │   │   └── profile.tsx
    │   ├── login.tsx
    │   ├── register.tsx
    │   ├── create-course.tsx
    │   ├── recommendations.tsx
    │   ├── my-enrollments.tsx
    │   └── _layout.tsx
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── services/
    │   │   └── api.js
    │   └── screens/
    │       └── LoadingScreen.js
    ├── package.json
    └── app.json
```

## 4. Usage Instructions

### For Students
1. Registration & Login

- Open the mobile app
- Tap "Register" to create a new account
- Select role as "Student"
- Fill in details and submit
- Use credentials to login

2. Browse Courses

- Go to "Browse Courses" tab
- View all available courses
- See course details, instructor, and enrollment count

3. Enroll in Courses

- Tap "Enroll Now" on any course
- Receive confirmation message
- Course appears in your enrollments

4. Get Recommendations

- Go to "Get Recommendations" from home screen
- Enter your learning goals (e.g., "I want to be a web developer")
- View AI-recommended courses
- Enroll directly from recommendations

5. View Enrollments

- Go to "My Enrollments" from home screen
- See all courses you're enrolled in
- Track enrollment dates

### For Instructors
1. Registration & Login

- Register with role "Instructor"
- Login with credentials

2. Create Courses

- Go to "Create Course" from home screen
- Fill in course details (title, description, category)
- Submit to create new course
 
3. Manage Courses

- Go to "My Courses" tab
- View all created courses
- See enrollment counts for each course
- Delete courses if needed

4. View Student Enrollments

- In "My Courses" tab, tap "View Students"
- See list of enrolled students
- View student usernames and emails

### Testing the Application

1. Test Student Flow

- Register as student → Browse courses → Enroll → Get recommendations

2. Test Instructor Flow

- Register as instructor → Create courses → View enrollments

3. Test API Endpoints

- Use Postman to test all API routes
- Verify authentication works correctly
- Test error handling scenarios

4. Test AI Integration

- Use different prompts for recommendations
- Verify relevant courses are suggested
- Test edge cases and error handling

### Common Operations

#### To reset the database:

1. Stop the backend server
2. Delete the MongoDB database:
```bash
mongosh
use online_learning_db
db.dropDatabase()
```
3. Restart the server

#### To check logs:

- Backend logs appear in the terminal running npm run dev
- Frontend logs can be viewed in browser developer tools or terminal


## Features
- User Authentication (JWT)
- Role-based Access (Student/Instructor)
- Course Management CRUD
- Student Enrollment System
- AI-Powered Course Recommendations
- Mobile Responsive Design

## Tech Stack
- Frontend: React Native, Expo Router
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- AI: OpenAI GPT-3.5 API
- Authentication: JWT, bcryptjs