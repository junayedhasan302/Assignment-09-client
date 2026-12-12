"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Store, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter."),
  image: z
    .string()
    .trim()
    .url("Please enter a valid image URL.")
    .optional()
    .or(z.literal("")),
  role: z.enum(["customer", "vendor"]),
  businessName: z.string().trim().max(120).optional(),
});

function getRoleRedirect(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export default function SignUpPage() {
  const router = useRouter();
  const { user, refreshAuth } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      image: "",
      role: "customer",
      businessName: "",
    },
  });

  const selectedRole = watch("role");

  useEffect(() => {
    if (user) {
      router.replace(getRoleRedirect(user.role));
    }
  }, [user, router]);

  async function onSubmit(values) {
    setSubmitting(true);
    try {
      sessionStorage.setItem(
        "pfp_pending_signup",
        JSON.stringify({
          role: values.role,
          businessName: values.role === "vendor" ? values.businessName || "" : "",
          image: values.image || "",
        })
      );

      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        image: values.image || undefined,
      });

      if (error) {
        sessionStorage.removeItem("pfp_pending_signup");
        console.error("[PFP SignUp Error]", error);
        toast.error(
          error?.message || error?.statusText || "Registration failed."
        );
        return;
      }

      const syncedUser = await refreshAuth();
      toast.success("Welcome to P For Pizza! Your account is ready.");
      router.push(getRoleRedirect(syncedUser?.role || values.role));
    } catch (err) {
      toast.error(err.message || "Something went wrong during registration.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    try {
      sessionStorage.setItem(
        "pfp_pending_signup",
        JSON.stringify({
          role: selectedRole,
          businessName: selectedRole === "vendor" ? getValues("businessName") || "" : "",
        })
      );
      await authClient.signIn.social({
        provider: "google",
        callbackURL: getRoleRedirect(selectedRole),
      });
    } catch (err) {
      toast.error(err.message || "Google sign-up failed.");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F47B20] to-[#C94B16] font-display text-sm font-bold text-white shadow-sm">
            PFP
          </div>
          <CardTitle className="font-display text-2xl">
            Create your P For Pizza account
          </CardTitle>
          <CardDescription>
            Join as a customer to order fresh pizza or as a vendor to list your menu.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue("role", "customer")}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-semibold transition-all cursor-pointer ${
                selectedRole === "customer"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              <User className="h-5 w-5" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => setValue("role", "vendor")}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-semibold transition-all cursor-pointer ${
                selectedRole === "vendor"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              <Store className="h-5 w-5" />
              Vendor
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            {selectedRole === "vendor" && (
              <div className="space-y-1.5">
                <Label htmlFor="businessName">Restaurant / Pizzeria Name</Label>
                <Input
                  id="businessName"
                  placeholder="Napoli Wood-Fired Kitchen"
                  {...register("businessName")}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="image">Profile Image URL (Optional)</Label>
              <Input
                id="image"
                type="url"
                placeholder="https://i.ibb.co/..."
                {...register("image")}
              />
              {errors.image && (
                <p className="text-xs text-red-600">{errors.image.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Account
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignUp}
          >
            Continue with Google
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/sign-in" className="font-semibold text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
