# TaxSnap

TaxSnap is a modern tax filing and year round tax hub designed for creators, artists, founders, and W2 filers.

## What is included
1 Landing page
2 Auth flow with Supabase
3 New user onboarding
4 Protected dashboard
5 Tax document upload screen wired for Supabase Storage
6 Subscription and filing tiers screen
7 Returns hub with placeholders for e file and review steps

## Required environment variables
Create a file named `.env.local` in the project root.

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=  Optional for server side admin actions

## Supabase setup
1 Create a Supabase project
2 Enable Email auth
3 Create a Storage bucket named `tax-docs`
4 Create a table named `profiles` with columns
   id uuid primary key references auth.users(id)
   display_name text
   persona text
   created_at timestamptz default now()

## Local run
1 npm install
2 npm run dev
3 Open http://localhost:3000

## Deploy to Vercel
1 Import the repo in Vercel
2 Set environment variables listed above
3 Deploy

## Deploy to AWS Amplify
1 Create a new Amplify app from the GitHub repo
2 Use build settings
   Build command: npm run build
   Start command: npm run start
3 Set the same environment variables
