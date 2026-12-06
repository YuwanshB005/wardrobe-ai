# Wardrobe AI

A wardrobe management and outfit planning app maintained by [YuwanshB005](https://github.com/YuwanshB005).

## Run locally

Install Docker and Node.js 20 or newer. On macOS, the scripts also use the built-in `screen` command. From this directory, run:

```bash
./start.sh
```

The first start installs dependencies, creates a local PostgreSQL container, generates `DATABASE_URL` and `JWT_SECRET` in `.env.local`, and prepares the database. The script prints the local URL. If port 3000 is occupied, it selects the next available port.

To stop the app and its local database:

```bash
./kill.sh
```

The database container retains its data between runs. Local credentials, logs, and runtime files are ignored by Git.

## API credentials

The homepage and account features run with the generated local database and JWT secret. To use clothing uploads and AI features, add these values to `.env.local` after running `./start.sh` once:

```dotenv
GEMINI_API_KEY="your_google_ai_studio_key"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
```

Get the Gemini key from [Google AI Studio](https://aistudio.google.com/apikey). Get the Cloudinary cloud name and API key/secret from [Cloudinary Console Settings → API Keys](https://cloudinary.com/documentation/developer_onboarding_faq_find_credentials). Restart the app with `./kill.sh` followed by `./start.sh` after adding credentials. Keep `.env.local` private.
