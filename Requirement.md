Requirements: HealthBuddy
Project Concept
HealthBuddy is a personal, user-centric health companion. It allows individuals to take ownership of their medical history and daily medication adherence through a clean, easy-to-use interface.

Tech Stack
Frontend: React (Vite), TypeScript, Tailwind CSS

Backend/Database: MongoDB, Node.js, Express (MERN Stack)

Design: Mobile-first, responsive, and calming (Soft blues/teals).

1. Core Features
Authentication
Private Login and Registration for the individual user.

Secure session management to keep medical data private.

The Health Dashboard
Next Appointment: A primary card showing the upcoming doctor visit (Who, When, Where).

Recent History: A list of the last few consultations for quick review.

Daily Check: A simple overview of medications due today.

Medication Tracker (Tabulated View)
A dedicated section to manage prescriptions with a clear table layout:

Medicine Name: (e.g., Vitamin C)

Frequency: How often (e.g., Twice daily, Every 8 hours)

Time: Specific timing (e.g., 8:00 AM & 8:00 PM)

Period/Duration: How long the course lasts (e.g., 10 Days, 3 Months, or Ongoing)

2. Data Structure (MongoDB Schemas)
Users: name, email, passwordHash

Appointments: doctorName, date, time, reason, notes

Medications: medName, frequency, specificTime, duration, startDate, isActive

3. UI/UX Guidelines
Non-Clinical Vibe: Avoid looking like a hospital portal. Use rounded corners, friendly icons (Lucide-React), and plenty of white space.

Accessibility: Large, readable fonts and clear "Add New" buttons for easy data entry.