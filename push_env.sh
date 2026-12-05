#!/bin/bash
export VERCEL_PROJECT_ID=$(cat .vercel/project.json | grep '"projectId"' | cut -d'"' -f4)
export VERCEL_ORG_ID=$(cat .vercel/project.json | grep '"orgId"' | cut -d'"' -f4)

while IFS='=' read -r key value; do
  # Skip comments and empty lines
  [[ "$key" =~ ^#.*$ ]] && continue
  [[ -z "$key" ]] && continue
  
  # Remove quotes from value if present
  value=$(echo "$value" | sed -e 's/^"//' -e 's/"$//')
  
  echo "Adding $key to Vercel (production)..."
  echo -n "$value" | npx vercel env add "$key" production
  echo "Adding $key to Vercel (preview)..."
  echo -n "$value" | npx vercel env add "$key" preview
  echo "Adding $key to Vercel (development)..."
  echo -n "$value" | npx vercel env add "$key" development
done < .env
