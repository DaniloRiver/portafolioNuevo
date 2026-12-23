import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main>
      <section className="panel" style={{ maxWidth: 520, margin: "2rem auto" }}>
        <h1>Acceso al dashboard</h1>
        <p className="muted" style={{ margin: "0.6rem 0 1rem" }}>
          Ingresa con tu usuario de Supabase Auth para administrar tu portafolio.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
