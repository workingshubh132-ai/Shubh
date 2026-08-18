import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { signupAction } from "@/lib/actions/auth";

export default function SignupPage() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <h1 className="mb-6 text-2xl font-semibold">Create your account</h1>
      <AuthForm
        action={signupAction}
        submitLabel="Sign up"
        fields={[
          { name: "name", label: "Name", required: true },
          { name: "email", label: "Email", type: "email", required: true },
          {
            name: "password",
            label: "Password",
            type: "password",
            required: true,
            placeholder: "At least 8 characters",
          },
          {
            name: "industry",
            label: "Industry (optional)",
            placeholder: "e.g. Retail, Healthcare, SaaS",
          },
        ]}
      />
      <p className="mt-6 text-sm text-black/60 dark:text-white/60">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
