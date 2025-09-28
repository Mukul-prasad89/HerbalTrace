"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Leaf, TestTube, Factory, ShieldCheck } from "lucide-react";
import { setSetting } from "@/lib/db";

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
  confirmPassword: z.string(),
  role: z.enum(["collector", "lab", "processor", "admin"]),
  organization: z.string().min(2, { message: "Organization name is required" }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    setError
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      organization: "",
    },
  });

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    
    try {
      // In a real app, this would be an API call
      console.log("Signup data:", data);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Persist basic profile info locally so Profile is visible immediately
      try {
        await setSetting("profile", {
          name: data.name,
          email: data.email,
          role: data.role,
          organization: data.organization,
          location: "",
          joinDate: new Date().toLocaleDateString(),
          avatar: null,
        });
        await setSetting("userRole", data.role);
      } catch (e) {
        console.warn("Failed to persist profile settings:", e);
      }

      // Redirect to profile so the new account is visible
      router.push("/profile");
    } catch (error) {
      setError("root", { 
        message: "An error occurred during signup. Please try again." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectRole = (role: string) => {
    setSelectedRole(role);
    setValue("role", role as "collector" | "lab" | "processor" | "admin");
  };

  const roleOptions = [
    { id: "collector", label: "Collector/Farmer", icon: <Leaf className="h-5 w-5" /> },
    { id: "lab", label: "Laboratory", icon: <TestTube className="h-5 w-5" /> },
    { id: "processor", label: "Processor", icon: <Factory className="h-5 w-5" /> },
    { id: "admin", label: "Administrator", icon: <ShieldCheck className="h-5 w-5" /> }
  ];

  return (
    <div className="space-y-6 bg-card p-6 rounded-lg shadow-md">
      <div>
        <h2 className="text-2xl font-bold">Create Account</h2>
        <p className="text-sm text-muted-foreground">
          Enter your information to create an account
        </p>
      </div>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="John Doe"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...register("name")}
            aria-invalid={errors.name ? "true" : "false"}
          />
          {errors.name && (
            <p className="text-sm text-critical">{errors.name.message}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="name@example.com"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...register("email")}
            aria-invalid={errors.email ? "true" : "false"}
          />
          {errors.email && (
            <p className="text-sm text-critical">{errors.email.message}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <label htmlFor="organization" className="text-sm font-medium">
            Organization
          </label>
          <input
            id="organization"
            type="text"
            placeholder="Your company or farm name"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...register("organization")}
            aria-invalid={errors.organization ? "true" : "false"}
          />
          {errors.organization && (
            <p className="text-sm text-critical">{errors.organization.message}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...register("password")}
            aria-invalid={errors.password ? "true" : "false"}
          />
          {errors.password && (
            <p className="text-sm text-critical">{errors.password.message}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...register("confirmPassword")}
            aria-invalid={errors.confirmPassword ? "true" : "false"}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-critical">{errors.confirmPassword.message}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Role</label>
          <div className="grid grid-cols-2 gap-2">
            {roleOptions.map((role) => (
              <button
                key={role.id}
                type="button"
                className={`flex items-center gap-2 rounded-md border p-2 text-sm transition-colors ${
                  selectedRole === role.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-input hover:bg-accent"
                }`}
                onClick={() => selectRole(role.id)}
              >
                {role.icon}
                {role.label}
              </button>
            ))}
          </div>
          {errors.role && (
            <p className="text-sm text-critical">Please select a role</p>
          )}
        </div>
        
        {errors.root && (
          <div className="rounded-md bg-critical/10 p-3 text-sm text-critical">
            {errors.root.message}
          </div>
        )}
        
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Creating account..." : "Create Account"}
        </Button>
      </form>
      
      <div className="text-center text-sm">
        <p>
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}