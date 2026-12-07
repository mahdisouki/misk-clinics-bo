# Misk Clinics Back Office

Admin app for consultation requests, blog posts, doctors, FAQs, reviews, results, case studies, packages, and site settings.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

The API at `C:\Dev\miskClinics-back` must be running on port 4000.

Default login (from API seed):

- Email: `admin@miskhairclinic.com`
- Password: `Admin123!`

## Dokploy

Create an **Application** with build type Dockerfile.

- Dockerfile path: `Dockerfile`
- Context: `.`
- Container port: `80`

Build-time argument (required):

```
VITE_API_URL=https://your-api-domain
```
