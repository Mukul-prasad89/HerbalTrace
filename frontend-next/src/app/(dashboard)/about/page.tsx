"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Leaf, MapPin, QrCode, TestTube, ShieldCheck, Package } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-8 p-6 pb-16">
      {/* Hero */}
      <div className="relative h-56 w-full overflow-hidden rounded-lg bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-400">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle at 25% 25%, white 0, transparent 40%), radial-gradient(circle at 75% 75%, white 0, transparent 40%)"
        }} />
        <div className="absolute bottom-0 left-0 p-6 text-white">
          <h1 className="text-3xl font-bold tracking-tight">About TraceHerbs</h1>
          <p className="max-w-xl text-sm md:text-base">Blockchain-powered transparency for Ayurvedic herbs—from field to final pack.</p>
        </div>
      </div>

      {/* Mission */}
      <Card>
        <CardHeader>
          <CardTitle>Our Vision</CardTitle>
          <CardDescription>Transparency, trust, and sustainability for Ayurvedic herbs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-base leading-relaxed">
            We are building a blockchain-powered traceability system for Ayurvedic herbs to bring transparency, trust, and sustainability to the herbal supply chain. Our platform records every step of an herb’s journey—from geo-tagged harvesting and lab testing to processing and final packaging—on a secure, tamper-proof ledger. Each product is linked to a unique QR code, allowing consumers to instantly verify its origin, quality, and authenticity.
          </p>
          <p className="text-base leading-relaxed">
            By combining modern technology with traditional practices, we ensure ethical sourcing, support small farmers and collectors, and promote sustainable use of medicinal plants.
          </p>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Geo‑tagged Harvest</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Location and time captured at source for authenticity.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lab Verification</CardTitle>
            <TestTube className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Quality tests recorded to ensure purity and compliance.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blockchain Ledger</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Tamper‑proof records across the supply chain.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">QR Product Proof</CardTitle>
            <QrCode className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Scan to view origin, testing, and processing history.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Role‑based Workflows</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Dedicated dashboards for collectors, labs, processors, and admins.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Packaging Trace</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Link finished goods to source batches for full traceability.</p>
          </CardContent>
        </Card>
      </div>

      {/* CTA */}
      <Card>
        <CardContent className="flex flex-col md:flex-row items-center justify-between gap-4 p-6">
          <div>
            <p className="font-medium">Explore real examples of traceability</p>
            <p className="text-sm text-muted-foreground">View batch timelines and events recorded on the ledger.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <a href="/trace">View Trace Reports</a>
            </Button>
            <Button asChild>
              <a href="/collector">Get Started</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}