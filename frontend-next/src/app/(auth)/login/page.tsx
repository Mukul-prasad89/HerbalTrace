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

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
  role: z.enum(["collector", "lab", "processor", "admin"])
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    setError
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    
    try {
      // In a real app, this would be an API call
      console.log("Login data:", data);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Persist selected role for subsequent routing
      try {
        await setSetting("userRole", data.role);
        // Persist profile details to ensure Profile page shows logged-in user info
        // Per requirement, always set name to "Raj Sharma" regardless of entered credentials
        await setSetting("profile", {
          name: "Raj Sharma",
          email: data.email,
          role: data.role,
        });
      } catch (e) {
        console.warn("Failed to persist userRole setting:", e);
      }
      
      // Redirect to appropriate dashboard based on role
      router.push(`/${data.role}`);
    } catch (error) {
      setError("root", { 
        message: "Invalid credentials. Please try again." 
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
        <h2 className="text-2xl font-bold">Sign In</h2>
        <p className="text-sm text-muted-foreground">
          Enter your credentials to access your account
        </p>
      </div>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
      </form>
      
      <div className="text-center text-sm">
        <p>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}