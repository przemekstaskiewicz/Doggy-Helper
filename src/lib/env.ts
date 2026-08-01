import { z } from 'zod';

/**
 * Konfiguracja pochodząca ze zmiennych środowiskowych.
 *
 * Metro podstawia zmienne z prefiksem `EXPO_PUBLIC_` w czasie budowania, więc
 * odwołania muszą być zapisane dosłownie — `process.env[nazwa]` nie zadziała.
 *
 * Klucz `anon` jest publiczny z założenia: trafia do bundla i każdy może go odczytać.
 * Bezpieczeństwo zapewnia RLS w bazie, nie tajność klucza. Klucz `service_role`
 * nigdy nie może się tu znaleźć — omijałby wszystkie polityki.
 */
const envSchema = z.object({
  supabaseUrl: z.string().url('EXPO_PUBLIC_SUPABASE_URL musi być poprawnym adresem URL'),
  supabaseAnonKey: z.string().min(1, 'Brak EXPO_PUBLIC_SUPABASE_ANON_KEY'),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse({
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
});

if (!parsed.success) {
  // Celowo przerywamy start zamiast pozwolić aplikacji działać z `undefined`
  // i wywrócić się w losowym miejscu przy pierwszym zapytaniu.
  const details = parsed.error.issues.map((issue) => `- ${issue.message}`).join('\n');
  throw new Error(
    `Nieprawidłowa konfiguracja środowiska:\n${details}\n\n` +
      'Skopiuj .env.example do .env i uzupełnij wartości (docs/runbooks/local-setup.md).',
  );
}

export const env: Env = parsed.data;
