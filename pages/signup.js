import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4">
      <AuthForm mode="signup" />
      <p className="mt-6 text-center text-base">
        Already have an account? <a className="text-brand-600 hover:underline font-medium" href="/login">Login</a>
      </p>
    </div>
  );
}
