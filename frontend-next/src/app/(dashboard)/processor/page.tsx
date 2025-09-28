"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Factory, Package, TruckIcon, BarChart3, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { BatchTimeline } from "@/components/batch/batch-timeline";

export default function ProcessorDashboard() {
  const [batches, setBatches] = useState([
    { id: "PRO-001", sourceBatchId: "BTC-001", date: "2023-10-20", status: "Completed", product: "Ashwagandha Extract", quantity: "25kg" },
    { id: "PRO-002", sourceBatchId: "BTC-002", date: "2023-11-10", status: "In Progress", product: "Brahmi Powder", quantity: "15kg" },
    { id: "PRO-003", sourceBatchId: "BTC-003", date: "2023-12-15", status: "Scheduled", product: "Tulsi Extract", quantity: "20kg" },
  ]);

  return (
    <div className="space-y-6 p-6 pb-16">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Processor Dashboard</h1>
        <p className="text-muted-foreground">
          Manage processing, manufacturing, and distribution
        </p>
      </div>

      {/* Hero section with processing facility imagery */}
      <div className="relative h-64 w-full overflow-hidden rounded-lg bg-processor">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80')",
            backgroundPosition: "center 40%",
            filter: "brightness(0.85)"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-processor/80 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-white">
          <h2 className="text-2xl font-bold">Welcome, Processor</h2>
          <p className="max-w-md">Transform verified herbs into high-quality Ayurvedic products with complete traceability.</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Start Processing</CardTitle>
            <Factory className="h-4 w-4 text-processor" />
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-processor hover:bg-processor/90">New Batch</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Package Products</CardTitle>
            <Package className="h-4 w-4 text-processor" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-processor text-processor hover:bg-processor/10">Package</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Schedule Shipment</CardTitle>
            <TruckIcon className="h-4 w-4 text-processor" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-processor text-processor hover:bg-processor/10">Schedule</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">View Analytics</CardTitle>
            <BarChart3 className="h-4 w-4 text-processor" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-processor text-processor hover:bg-processor/10">Analytics</Button>
          </CardContent>
        </Card>
      </div>

      {/* Processing batches */}
      <div>
        <h2 className="mb-4 text-xl font-semibold">Processing Batches</h2>
        <div className="rounded-md border">
          <div className="grid grid-cols-6 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
            <div>Process ID</div>
            <div>Source Batch</div>
            <div>Date</div>
            <div>Product</div>
            <div>Quantity</div>
            <div>Status</div>
          </div>
          {batches.map((batch) => (
            <div key={batch.id} className="grid grid-cols-6 items-center px-4 py-3 text-sm">
              <div className="font-medium">{batch.id}</div>
              <div>{batch.sourceBatchId}</div>
              <div>{batch.date}</div>
              <div>{batch.product}</div>
              <div>{batch.quantity}</div>
              <div>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  batch.status === "Completed" 
                    ? "bg-success/10 text-success" 
                    : batch.status === "In Progress" 
                    ? "bg-processor/10 text-processor" 
                    : "bg-warning/10 text-warning"
                }`}>
                  {batch.status === "Completed" && <CheckCircle className="mr-1 h-3 w-3" />}
                  {batch.status === "In Progress" && <Factory className="mr-1 h-3 w-3" />}
                  {batch.status === "Scheduled" && <Clock className="mr-1 h-3 w-3" />}
                  {batch.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Production Volume</CardTitle>
            <CardDescription>This month</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">120 kg</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            +12% from last month
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Processing Efficiency</CardTitle>
            <CardDescription>This month</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">94%</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            +3% from last month
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pending Shipments</CardTitle>
            <CardDescription>Current</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">5</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            Next shipment: Tomorrow
          </CardFooter>
        </Card>
      </div>

      {/* Supply chain visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Supply Chain Visualization</CardTitle>
          <CardDescription>Track the journey of your products</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full rounded-md bg-muted p-6">
            <div className="flex h-full items-center justify-center">
              <p className="text-muted-foreground">Interactive supply chain visualization will appear here</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}