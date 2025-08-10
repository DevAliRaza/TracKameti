import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4">
      <AuthForm mode="signin" />
      <p className="mt-6 text-center text-base">
        Don't have an account? <a className="text-brand-600 hover:underline font-medium" href="/signup">Sign up</a>
      </p>
    </div>
  );
}
