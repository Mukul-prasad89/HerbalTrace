import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Authentication - HerbalTrace",
  description: "Login or sign up to the HerbalTrace platform",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-3xl font-bold">HerbalTrace</h1>
          <p className="text-muted-foreground">
            Ayurvedic Blockchain Traceability Platform
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}