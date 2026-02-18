import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "E-Sarif App - Sign In",
  description: "Sign in to E-Sarif App",
};

export default function SignIn() {
  return (
    <Suspense fallback={<div className="flex flex-1 items-center justify-center"><span className="text-gray-500">Loading...</span></div>}>
      <SignInForm />
    </Suspense>
  );
}
