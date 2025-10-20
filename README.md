# Certificate Verification and Generation WebApp

This is a web application for certificate verification, generation, and management.

## Features

- **User Portal:** Upload and verify certificates using AI-powered data extraction.
- **Issuer Portal:** Generate new certificates for students based on predefined templates.
- **Admin Portal:** Manage and upload certificate templates.

## Tech Stack

- **Framework:** Next.js
- **Database:** MongoDB
- **Authentication:** JWT
- **AI:** Google Gemini
- **Certificate Generation:** PPTXGenJS

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- MongoDB instance

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository_url>
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env.local` file in the root of the project and add the following environment variables:
    ```
    MONGODB_URI=<your_mongodb_connection_string>
    JWT_SECRET=<your_jwt_secret>
    GEMINI_API_KEY=<your_gemini_api_key>
    ```
4.  Run the development server:
    ```bash
    npm run dev
    ```

### Usage

1.  **Admin:**
    - Register a new admin user by sending a POST request to `/api/auth/register` with `role: 'admin'`.
    - Log in at `/admin/login`.
    - Upload a `.pptx` certificate template on the dashboard. The template should contain placeholders like `{NAME}`, `{DATE_OF_BIRTH}`, and `{COURSE}`.

2.  **Issuer:**
    - Register a new issuer user by sending a POST request to `/api/auth/register` with `role: 'issuer'`.
    - Log in at `/issuer/login`.
    - Fill in the student details on the dashboard to generate and download a new certificate.

3.  **User:**
    - Go to the home page.
    - Upload a certificate image to verify its authenticity.

## Deployment

This application is configured for deployment on Vercel.