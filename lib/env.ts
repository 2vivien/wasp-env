import 'server-only'
import { z } from 'zod'

const serverEnvironment = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.string().url().optional(),
  VERCEL_URL: z.string().optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),
  V0_RUNTIME_URL: z.string().url().optional(),
  V0_DEV_APP_URL: z.string().url().optional(),
  V0_BUILD_URL: z.string().url().optional(),
  V0_SANDBOX_URL: z.string().url().optional(),
  KV_REST_API_URL: z.string().url().optional(),
  KV_REST_API_TOKEN: z.string().min(1).optional(),
  BREVO_API_KEY: z.string().min(1).optional(),
  BREVO_FROM_EMAIL: z.string().email().optional(),
  BREVO_FROM_NAME: z.string().min(1).optional(),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

const parsed = serverEnvironment.safeParse(process.env)
if (!parsed.success) {
  const missing = parsed.error.issues
    .map((issue) => issue.path.join('.'))
    .filter(Boolean)
    .join(', ')
  throw new Error(
    `Configuration incomplète : ${missing}. Copiez .env.example vers .env puis renseignez ces variables.`,
  )
}

export const env = parsed.data
