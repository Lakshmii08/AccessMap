# AccessMap – Smart Accessibility Mapping Platform

> **Making public spaces accessible to everyone.**

## 1. Project Description

AccessMap is a community-driven MERN stack web application designed to help wheelchair users, elderly individuals, and people with mobility difficulties discover accessible public places.

The application allows users to explore accessible locations across different countries, view accessibility facilities, submit reports, share reviews, and bookmark their favorite places through an interactive map.

AccessMap aims to promote inclusivity, independent mobility, and equal access to public infrastructure through technology and community participation.

### Problem Statement

Individuals with mobility difficulties often struggle to find reliable accessibility information about restaurants, hospitals, shopping malls, parks, and other public spaces.

AccessMap addresses this problem by providing a centralized platform where users can discover and contribute accessibility information before visiting a location.

### Project Objectives

- Improve accessibility awareness.
- Help individuals make informed travel decisions.
- Provide accessibility information across multiple countries.
- Encourage community participation.
- Implement a weighted accessibility scoring system.
- Promote inclusive and accessible public infrastructure.

---

## 2. Features and Functionality

### 🔐 User Authentication

- User registration and login.
- JWT-based authentication.
- Secure password hashing using bcrypt.
- Role-based authorization.
- User profile management.

### 🗺️ Interactive Accessibility Map

- Interactive map with geographic location markers.
- Color-coded accessibility indicators.
- Zoom and navigation controls.
- Current location detection.
- Nearby accessible place discovery.

### 🌍 Multi-Country Support

- Explore accessible places across different countries.
- Discover locations beyond the default geographic region.
- View accessibility information for international destinations.
- Support an expanded geographic coverage area.

### 🔍 Search and Filtering

- Search by place name and address.
- Filter locations by category.
- Filter places based on accessibility levels.
- Filter by specific accessibility facilities.
- Sort locations based on accessibility scores.

### 📍 Report a Place

- Add new public locations.
- Select geographic coordinates.
- Provide accessibility information.
- Upload photographs.
- Automatically calculate accessibility scores.

### ⭐ Community Reviews

- Submit ratings and reviews.
- Share personal accessibility experiences.
- View feedback from other users.

### 🔖 Saved Places

- Bookmark favorite locations.
- Access previously saved places.
- Remove unwanted bookmarks.

### 🛡️ Admin Dashboard

- Manage community-submitted reports.
- Verify accessibility information.
- Remove misleading or inappropriate reports.
- Maintain data quality.

### 📱 Responsive Design

- Mobile-friendly interface.
- Desktop-compatible layouts.
- Interactive navigation.
- User-friendly forms and controls.
- Accessibility-focused visual indicators.

---

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS | Responsive UI design |
| JavaScript | Application logic |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database management |
| Mongoose | Database modelling |
| Leaflet.js | Interactive map integration |
| OpenStreetMap | Geographic map data |
| GeoJSON | Geographic coordinate storage |
| JWT | User authentication |
| bcryptjs | Password hashing |
| Axios | Frontend and backend communication |
| Cloudinary | Optional cloud image storage |
| Lucide React | User interface icons |
| Visual Studio Code | Development environment |
| Code0 | AI-assisted development and debugging |
| Git | Version control |
| GitHub | Source code hosting |

---

## 4. Application Architecture

AccessMap follows a three-tier MERN stack architecture consisting of the presentation layer, application layer, and database layer.

```text
                 USER
                   |
                   ▼
       ┌──────────────────────┐
       │    Frontend Layer    │
       │ React.js + Vite      │
       │ Tailwind CSS         │
       │ Leaflet.js           │
       └──────────┬───────────┘
                  │
           Axios / REST API
                  │
                  ▼
       ┌──────────────────────┐
       │    Backend Layer     │
       │ Node.js + Express.js │
       │ JWT Authentication   │
       │ Accessibility Logic  │
       └──────────┬───────────┘
                  │
               Mongoose
                  │
                  ▼
       ┌──────────────────────┐
       │    Database Layer    │
       │       MongoDB        │
       │ Users                │
       │ Places               │
       │ Reviews              │
       │ Bookmarks            │
       └──────────────────────┘
```

### Frontend Layer

The frontend is developed using React.js and Tailwind CSS. It handles user interactions, accessibility reports, search functionality, map visualization, and responsive layouts.

### Backend Layer

The backend is developed using Node.js and Express.js. It handles authentication, API requests, input validation, accessibility scoring, and database operations.

### Database Layer

MongoDB stores user information, accessibility reports, geographic coordinates, reviews, and bookmarks. Mongoose manages database schemas and interactions.

### Database Collections

| Collection | Description |
|---|---|
| Users | Stores registered user information and credentials |
| Places | Stores location details and accessibility facilities |
| Reviews | Stores user ratings and feedback |
| Bookmarks | Stores users' saved locations |

### Geospatial Database

MongoDB's `2dsphere` index is used to perform location-based searches and retrieve nearby accessible places efficiently.

---

## 5. Accessibility Scoring Algorithm

AccessMap implements a weighted accessibility scoring algorithm to calculate the accessibility level of each location based on available facilities.

| Accessibility Facility | Weight |
|---|---:|
| Wheelchair ramp | 25 points |
| Wheelchair-accessible entrance | 25 points |
| Accessible washroom | 20 points |
| Step-free access between floors | 15 points |
| Accessible parking | 10 points |
| Accessible signage | 5 points |
| **Total** | **100 points** |

### Accessibility Classification

| Accessibility Score | Classification | Map Indicator |
|---|---|---|
| 80–100% | Accessible | 🟢 Green |
| 40–79% | Partially Accessible | 🟠 Orange |
| 0–39% | Inaccessible | 🔴 Red |

### Example Calculation

If a location provides a wheelchair ramp, an accessible entrance, and an accessible washroom, its accessibility score is calculated as follows.

```text
Wheelchair Ramp          = 25
Accessible Entrance      = 25
Accessible Washroom      = 20
--------------------------------
Total Score              = 70%
```

**Result — Partially Accessible**

The scoring system is designed for this academic prototype and does not represent official accessibility certification standards.

---

## 6. Setup and Installation Instructions

### Prerequisites

Ensure the following software is installed on your system.

- Node.js 24
- npm
- Git
- Visual Studio Code
- MongoDB Community Server or MongoDB Atlas (optional with automatic local setup)

### Step 1 — Clone the Repository

```bash
git clone https://github.com/your-username/AccessMap.git
```

Replace `your-username` with the actual GitHub username.

### Step 2 — Navigate to the Project Directory

```bash
cd AccessMap
```

### Step 3 — Install Dependencies

```bash
npm install
```

This command installs all the required frontend and backend dependencies.

### Step 4 — Configure Environment Variables

For an external MongoDB connection, create a `.env` file in the project root directory.

```env
PORT=3000

MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@HOST/accessmap

JWT_SECRET=your_secure_jwt_secret

ADMIN_EMAIL=admin@example.com

ADMIN_PASSWORD=your_secure_admin_password

SEED=true
```

Replace the placeholder values with your own credentials.

### Optional Cloudinary Configuration

```env
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
```

The application also supports automatic local MongoDB setup when an external database connection is not provided.

**Note:** Never upload your `.env` file, database passwords, or API credentials to GitHub.

---

## 7. Instructions to Run the Application

### Run Using the Default Local Database

Execute the following command in the project terminal.

```bash
npm start
```

The application builds the frontend, starts the backend server, and connects to the local MongoDB database.

### Run Using MongoDB Atlas

Build the frontend.

```bash
npx vite build
```

Start the backend with the configured environment variables.

```bash
node --env-file=.env server.mjs
```

### Open the Application

Open the following address in your browser.

```text
http://localhost:3000
```

### Run Automated Tests

```bash
npm test
```

The automated tests verify authentication, database operations, accessibility scoring, bookmarks, reviews, and authorization.

---

## 8. Application Demonstration

### Application Workflow

```text
Open AccessMap
       |
       ▼
Explore Interactive Map
       |
       ▼
Select Country / Search Location
       |
       ▼
Apply Accessibility Filters
       |
       ▼
View Place Details
       |
       ▼
Register or Login
       |
       ▼
 ┌──────────┬───────────┬──────────────┐
 │          │           │              │
Save      Submit      Report        View
Place     Review      New Place     Profile
                        |
                        ▼
               Calculate Score
                        |
                        ▼
                Store in MongoDB
                        |
                        ▼
                Admin Verification
```

### Short Demonstration
<img width="959" height="511" alt="image" src="https://github.com/user-attachments/assets/24af044d-7e27-4298-9825-c0482d46e105" />

#### Step 1 — Explore Accessible Places

Open the application to view the interactive map displaying public locations with color-coded accessibility markers.

#### Step 2 — Explore Different Countries

Select a supported country and explore the available accessible locations within that region.
<img width="959" height="512" alt="image" src="https://github.com/user-attachments/assets/59867093-9f99-42ea-b4b5-ab05e76254b3" />


#### Step 3 — Search and Filter Locations

Search for hospitals, cafés, parks, shopping malls, libraries, or other public places. Apply accessibility filters based on individual requirements.
<img width="959" height="510" alt="image" src="https://github.com/user-attachments/assets/7cf134f9-f5cd-418e-837c-7f0d1339cbfd" />


#### Step 4 — View Accessibility Information

Select a location to view its accessibility score, available facilities, address, photographs, and community reviews.
<img width="959" height="509" alt="image" src="https://github.com/user-attachments/assets/ed1f98c7-95cd-4ef7-bdf9-eab75f158608" />


#### Step 5 — Register or Login

Create a new account or log in using existing credentials to access personalized features.
<img width="959" height="485" alt="image" src="https://github.com/user-attachments/assets/a9182dd2-e4c8-4439-9d6a-260ae17e53e4" />


#### Step 6 — Report a New Place

Enter the location details, select the geographic coordinates, choose the available accessibility facilities, and submit the report.

The application automatically calculates the accessibility score and stores the information in MongoDB.
<img width="959" height="514" alt="image" src="https://github.com/user-attachments/assets/b8b9b2c5-edeb-4f0d-848f-bde97b7877e9" />


#### Step 7 — Save and Review Places

Bookmark preferred locations and submit ratings or reviews based on personal experiences.

#### Step 8 — Admin Verification

An authorized administrator can review submitted locations, verify accessibility information, and remove misleading reports.

---

## 9. AI Development Experience – Code0

### Introduction

During the development of AccessMap, I used the Code0 extension to assist with feature enhancement, debugging, problem-solving, and GitHub-related development activities.

The initial application was developed with Codex assistance, and I subsequently used Code0 to extend the application's functionality and resolve development issues.

Code0 helped me understand existing code, explore possible solutions, and make improvements to the application.

Using an AI-assisted development tool allowed me to spend more time understanding application functionality, implementing additional features, and resolving technical challenges.

### How I Used Code0

My development workflow involved the following steps.

1. Identifying a feature requirement or technical issue.
2. Providing the relevant application context to Code0.
3. Describing the desired functionality or problem.
4. Reviewing the AI-generated suggestions.
5. Applying relevant changes to the project.
6. Checking the application behavior.
7. Updating the project repository through Git and GitHub.

### Benefits of Using Code0

- Reduced time spent identifying possible solutions.
- Helped me understand existing application logic.
- Assisted in implementing additional features.
- Simplified debugging and troubleshooting.
- Improved my understanding of Git and GitHub workflows.
- Supported an iterative development process.
- Helped me explore different approaches to solving technical problems.

---

## 10. Specific Tasks Performed Using Code0

### Task 1 — Implementing Multi-Country Support

**Objective**

Expand the geographic coverage of the application so users can explore accessible places across multiple countries.

**Problem**

The initial version of AccessMap primarily focused on a single geographic region, limiting its usefulness for users from other countries.

**How I Used Code0**

I used Code0 to assist with modifying the existing application and adding support for more countries. It helped me understand how geographic locations were handled and how the application could be extended to display accessible places across different regions.

**Implementation**

- Added support for additional countries.
- Extended the geographic coverage of the application.
- Updated location-related functionality.
- Improved access to region-specific accessibility information.

**Outcome**

Users can explore accessible places across a wider geographic area, making the application more useful for people from different countries.

---

### Task 2 — Debugging and Error Resolution

**Objective**

Identify and resolve technical issues encountered during application development.

**Problem**

While modifying the application and introducing additional functionality, development errors and unexpected application behavior required troubleshooting.

**How I Used Code0**

I used Code0 to analyze development errors, understand their possible causes, and obtain suggestions for resolving them.

The extension assisted me in examining existing code and identifying areas that required modification.

**Development Activities**

- Analyzed error messages.
- Identified potential causes of application errors.
- Reviewed suggested code corrections.
- Modified relevant sections of the application.
- Checked application behavior after making changes.

**Outcome**

Code0 helped simplify the debugging process and improved my understanding of troubleshooting techniques.

---

### Task 3 — GitHub Integration and Version Control

**Objective**

Manage project changes and maintain the source code in a GitHub repository.

**Problem**

After implementing new features and resolving development issues, the updated project needed to be synchronized with GitHub.

**How I Used Code0**

I used Code0 to assist with Git commands, understand the version control workflow, and push updated project files to the GitHub repository.

**Git Workflow**

The following commands illustrate the version control workflow.

```bash
git status
```

```bash
git add .
```

```bash
git commit -m "Added multi-country support and resolved application issues"
```

```bash
git push origin main
```

**Outcome**

The updated application changes were pushed to GitHub, allowing the project source code and development progress to be maintained through version control.

---

### Code0 Development Summary

| Task | Code0 Assistance | Outcome |
|---|---|---|
| Multi-country support | Assisted with extending geographic functionality | Expanded application coverage |
| Debugging and error resolution | Helped analyze errors and suggested corrections | Simplified troubleshooting |
| GitHub integration | Assisted with Git commands and repository updates | Updated source code on GitHub |

### Challenges While Using Code0

- Providing sufficient application context to generate relevant suggestions.
- Understanding AI-generated code before implementing changes.
- Ensuring new features remained compatible with existing functionality.
- Reviewing suggested solutions for correctness.
- Managing changes across multiple project files.

### Learning Outcomes

Through this project, I developed a better understanding of:

- AI-assisted software development.
- Full-stack application development.
- Geographic data management.
- Interactive map functionality.
- Debugging and error resolution.
- Git and GitHub version control.
- Writing effective AI prompts.
- Reviewing and validating AI-generated solutions.

### Personal Experience

Working with Code0 helped me understand how artificial intelligence can support different stages of software development.

One of the most useful experiences was extending AccessMap to support additional countries. This required understanding the existing geographic functionality and modifying it according to new requirements.

Code0 also assisted me during debugging and while pushing changes to GitHub. These activities helped me become more familiar with practical development workflows.

I learned that AI development tools are most effective when combined with independent problem-solving, code review, and testing.

---

## 11. Project Folder Structure

```text
AccessMap/
│
├── public/
│   ├── map/
│   └── Image Assets
│
├── main.jsx
├── map.js
├── server.mjs
├── shared.mjs
├── seed.mjs
├── test.mjs
├── style.css
├── index.html
├── vite.config.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

| File | Description |
|---|---|
| `main.jsx` | Frontend components and user interactions |
| `map.js` | Interactive map functionality |
| `server.mjs` | Backend server, authentication and APIs |
| `shared.mjs` | Accessibility scoring and shared application logic |
| `seed.mjs` | Sample location data |
| `test.mjs` | Automated testing |
| `style.css` | Application styling |
| `index.html` | Application entry page |
| `package.json` | Project dependencies and scripts |
| `README.md` | Project documentation |

---

## 12. Future Enhancements

- Wheelchair-friendly route recommendations.
- AI-based ramp and staircase detection.
- Voice-assisted navigation.
- Multilingual support.
- Real-time accessibility updates.
- Personalized accessibility recommendations.
- Expanded international location coverage.
- Google authentication.
- Email verification and password recovery.
- Mobile application development.
- Collaboration with NGOs and municipal corporations.
- Community contribution reward system.

---

## 13. Social Impact

AccessMap aims to create a more inclusive society by improving access to accessibility-related information.

The application can benefit:

- Wheelchair users.
- Senior citizens.
- Individuals with mobility difficulties.
- People recovering from injuries.
- Caregivers.
- Accessibility organizations.
- Public infrastructure planners.

The project aligns with the following United Nations Sustainable Development Goals.

- **SDG 10 — Reduced Inequalities**
- **SDG 11 — Sustainable Cities and Communities**

---

## 14. Conclusion

AccessMap demonstrates the practical application of MERN stack development to address a real-world social problem.

The project combines interactive mapping, database management, user authentication, accessibility scoring, and community participation to help individuals discover accessible public spaces.

The use of Code0 during feature enhancement, debugging, and GitHub integration provided practical experience in AI-assisted software development and version control.

Through this project, I gained valuable experience in full-stack development, problem-solving, geographic data management, and the responsible use of AI development tools.

---

## 15. Author

**Name:** Lakshmipriya Vellerikkottu

**Register Number:** 16010123183

**Department:** Computer

**College:** KJ Somaiya College Of Engineering

**Project Title:** AccessMap – Smart Accessibility Mapping Platform

**Project Type:** Full-Stack MERN Application

**AI Development Tools:** Code0 and Codex

**GitHub Repository:** [AccessMap](https://github.com/your-username/AccessMap)


---

<div align="center">

### 🌍 AccessMap – Explore Without Barriers

**Making public spaces accessible to everyone.**

Built with ❤️ for accessibility, inclusion, and independent mobility.

</div>
