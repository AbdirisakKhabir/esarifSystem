import SignUpForm from "@/components/auth/SignUpForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "E-Sarif App - Sign Up",
  description: "Sign up for E-Sarif App",
};

export default function SignUp() {
  return <SignUpForm />;
}
