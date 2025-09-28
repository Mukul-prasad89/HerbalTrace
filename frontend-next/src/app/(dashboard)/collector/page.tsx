"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CameraCapture } from "@/components/collector/camera-capture";
import { OfflineBanner } from "@/components/ui/offline-banner";
import { MapPin, Calendar, Leaf, Package, AlertTriangle, BarChart3, Upload, QrCode, Clock, Camera } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { createBatch, getBatch, getSetting, setSetting } from "@/lib/db";
import { toast } from "@/components/ui/use-toast";

export default function CollectorDashboard() {
  const [batches, setBatches] = useState([
    { id: "BTC-001", date: "2023-10-15", status: "Verified", herbs: "Ashwagandha", quantity: "50kg" },
    { id: "BTC-002", date: "2023-11-02", status: "Pending", herbs: "Brahmi", quantity: "30kg" },
    { id: "BTC-003", date: "2023-12-10", status: "Processing", herbs: "Tulsi", quantity: "45kg" },
  ]);
  
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [batchDetails, setBatchDetails] = useState<any>(null);
  const [capturedImages, setCapturedImages] = useState<any[]>([]);
  const [herbType, setHerbType] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [isCreatingBatch, setIsCreatingBatch] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [autoStartCamera, setAutoStartCamera] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState<string>("");
  const router = useRouter();

  // Load active batch ID from IndexedDB on component mount
  useEffect(() => {
    const loadActiveBatch = async () => {
      try {
        const storedBatchId = await getSetting("activeBatchId");
        if (storedBatchId) {
          setActiveBatchId(storedBatchId);
          const batchData = await getBatch(storedBatchId);
          if (batchData) {
            setBatchDetails(batchData);
          }
        }
      } catch (error) {
        console.error("Error loading active batch:", error);
      }
    };

    loadActiveBatch();
  }, []);

  const createNewBatch = async () => {
    if (!herbType || !location) {
      toast({
        title: "Missing Information",
        description: "Please provide herb type and location.",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingBatch(true);

    try {
      const newBatchId = crypto.randomUUID();
      const batch: Parameters<typeof createBatch>[0] = {
        id: newBatchId,
        name: `${herbType} - ${location}`,
        createdAt: Date.now(),
        status: "pending",
        createdBy: "current-user", // In a real app, this would be the actual user ID
      };

      await createBatch(batch);
      await setSetting("activeBatchId", newBatchId);

      setActiveBatchId(newBatchId);
      setBatchDetails(batch);
      setCapturedImages([]);
      setActiveTab("collection");

      toast({
        title: "Batch Created",
        description: `New batch ${newBatchId.substring(0, 8)} created successfully.`,
        variant: "success",
      });
    } catch (error) {
      console.error("Error creating batch:", error);
      toast({
        title: "Creation Failed",
        description: "Could not create a new batch. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingBatch(false);
    }
  };

  const handleCapture = (imageData: any) => {
    setCapturedImages((prev) => [imageData, ...prev]);
  };

  // Original dashboard view
  const renderDashboard = () => (
    <>
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Collector Dashboard</h1>
        <p className="text-muted-foreground">
          Track and manage your herb collection batches
        </p>
      </div>

      {/* Hero section with farm imagery */}
      <div className="relative h-64 w-full overflow-hidden rounded-lg bg-collector">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80')",
            backgroundPosition: "center 30%",
            filter: "brightness(0.85)"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-collector/80 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-white">
          <h2 className="text-2xl font-bold">Welcome, Farmer</h2>
          <p className="max-w-md">Track your herb collections, manage batches, and ensure quality traceability for your Ayurvedic herbs.</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Collection</CardTitle>
            <Upload className="h-4 w-4 text-collector" />
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-collector hover:bg-collector/90" onClick={() => setActiveTab("new-batch")}>Record Batch</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Capture Photo</CardTitle>
            <Camera className="h-4 w-4 text-collector" />
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full border-collector text-collector hover:bg-collector/10"
              onClick={() => {
                if (!activeBatchId) {
                  toast({
                    title: "No Active Batch",
                    description: "Create a batch first to start capturing.",
                    variant: "destructive",
                  });
                  setActiveTab("new-batch");
                  return;
                }
                setActiveTab("collection");
                setAutoStartCamera(true);
              }}
            >
              Capture Now
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scan QR</CardTitle>
            <QrCode className="h-4 w-4 text-collector" />
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full border-collector text-collector hover:bg-collector/10"
              onClick={() => {
                if (!activeBatchId) {
                  toast({
                    title: "No Active Batch",
                    description: "Create a batch first to start capturing.",
                    variant: "destructive",
                  });
                  setActiveTab("new-batch");
                  return;
                }
                setActiveTab("collection");
                setAutoStartCamera(true);
              }}
            >
              Scan Code
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Schedule Pickup</CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full border-collector text-collector hover:bg-collector/10"
              onClick={() => setIsScheduleOpen(true)}
            >
              Schedule
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">View Reports</CardTitle>
            <BarChart3 className="h-4 w-4 text-collector" />
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full border-collector text-collector hover:bg-collector/10"
              onClick={() => {
                if (activeBatchId) {
                  router.push(`/trace?batchId=${activeBatchId}`);
                } else {
                  router.push("/trace");
                }
              }}
            >
              Reports
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent batches */}
      <div>
        <h2 className="mb-4 text-xl font-semibold">Recent Batches</h2>
        <div className="rounded-md border">
          <div className="grid grid-cols-5 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
            <div>Batch ID</div>
            <div>Date</div>
            <div>Herbs</div>
            <div>Quantity</div>
            <div>Status</div>
          </div>
          {batches.map((batch) => (
            <div key={batch.id} className="grid grid-cols-5 items-center px-4 py-3 text-sm">
              <div className="font-medium">{batch.id}</div>
              <div>{batch.date}</div>
              <div>{batch.herbs}</div>
              <div>{batch.quantity}</div>
              <div>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  batch.status === "Verified" 
                    ? "bg-success/10 text-success" 
                    : batch.status === "Pending" 
                    ? "bg-warning/10 text-warning" 
                    : "bg-primary/10 text-primary"
                }`}>
                  {batch.status === "Verified" && <Leaf className="mr-1 h-3 w-3" />}
                  {batch.status === "Pending" && <Clock className="mr-1 h-3 w-3" />}
                  {batch.status === "Processing" && <BarChart3 className="mr-1 h-3 w-3" />}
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
            <CardTitle>Total Collections</CardTitle>
            <CardDescription>This month</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">125 kg</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            +15% from last month
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Verified Batches</CardTitle>
            <CardDescription>This month</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">8</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            100% verification rate
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Pickups</CardTitle>
            <CardDescription>Next 7 days</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">2</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            Next: Tomorrow, 10:00 AM
          </CardFooter>
        </Card>
      </div>
    </>
  );

  // New batch creation view
  const renderNewBatchForm = () => (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Create New Collection Batch</CardTitle>
        <CardDescription>
          Start a new batch to collect herbs. This will generate a unique batch ID.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="herb-type">Herb Type</Label>
            <Select value={herbType} onValueChange={setHerbType}>
              <SelectTrigger id="herb-type">
                <SelectValue placeholder="Select herb type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ashwagandha">Ashwagandha</SelectItem>
                <SelectItem value="tulsi">Tulsi (Holy Basil)</SelectItem>
                <SelectItem value="brahmi">Brahmi</SelectItem>
                <SelectItem value="shatavari">Shatavari</SelectItem>
                <SelectItem value="turmeric">Turmeric</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="location">Collection Location</Label>
            <Input
              id="location"
              placeholder="e.g., Uttarakhand, India"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => setActiveTab("dashboard")}>Cancel</Button>
        <Button onClick={createNewBatch} disabled={isCreatingBatch}>
          {isCreatingBatch ? "Creating..." : "Create Batch"}
        </Button>
      </CardFooter>
    </Card>
  );

  // Collection view
  const renderCollectionView = () => (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Active Collection</h1>
          <p className="text-muted-foreground">
            Batch ID: {activeBatchId?.substring(0, 8)}
          </p>
        </div>
        <Button variant="outline" onClick={() => setActiveTab("dashboard")}>Back to Dashboard</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Herb Type</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {batchDetails?.name?.split(" - ")[0] || "Unknown"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Location</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {batchDetails?.name?.split(" - ")[1] || "Unknown"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Captured Images</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{capturedImages.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="capture" className="mb-8">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="capture">Capture Photos</TabsTrigger>
          <TabsTrigger value="collected">Collected Items ({capturedImages.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="capture" className="mt-4">
          {activeBatchId ? (
            <CameraCapture batchId={activeBatchId} onCapture={handleCapture} autoStart={autoStartCamera} />
          ) : (
            <Card>
              <CardContent className="p-6 text-sm text-muted-foreground">
                No active batch. Create a new batch to start capturing.
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="collected" className="mt-4">
          {capturedImages.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center p-6">
                <AlertTriangle className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-center text-muted-foreground">
                  No images captured yet. Switch to the Capture tab to add photos.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {capturedImages.map((image, index) => (
                <Card key={index}>
                  <CardContent className="p-0">
                    <img
                      src={image.previewUrl || "#"}
                      alt="Captured herb"
                      className="w-full h-48 object-cover"
                    />
                  </CardContent>
                  <CardFooter className="p-2 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-medium">Image {index + 1}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(image.timestamp).toLocaleString()}
                      </p>
                      {image.location && (
                        <p className="text-[10px] text-muted-foreground">
                          Lat {Number(image.location.lat).toFixed(5)}, Lon {Number(image.location.lon).toFixed(5)}
                        </p>
                      )}
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Batch Actions</CardTitle>
          <CardDescription>
            Complete your collection or create a new batch.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => {
              setActiveBatchId(null);
              setBatchDetails(null);
              setCapturedImages([]);
              setSetting("activeBatchId", null);
              setActiveTab("dashboard");
            }}
          >
            Cancel Collection
          </Button>
          <Button
            disabled={capturedImages.length === 0}
            onClick={() => {
              toast({
                title: "Batch Completed",
                description: "Your collection has been submitted for lab testing.",
                variant: "success",
              });
              setActiveBatchId(null);
              setBatchDetails(null);
              setCapturedImages([]);
              setSetting("activeBatchId", null);
              setActiveTab("dashboard");
            }}
          >
            Complete Collection
          </Button>
        </CardFooter>
      </Card>
    </>
  );

  return (
    <div className="space-y-6 p-6 pb-16">
      <OfflineBanner />
      {/* Schedule Pickup Dialog (mounted only when open) */}
      {isScheduleOpen && (
        <Dialog open onOpenChange={(open) => !open && setIsScheduleOpen(false)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Pickup</DialogTitle>
              <DialogDescription>Select a date for pickup</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <Label htmlFor="pickup-date">Pickup Date</Label>
              <Input
                id="pickup-date"
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsScheduleOpen(false)}>Cancel</Button>
              <Button
                onClick={() => {
                  if (!pickupDate) {
                    toast({
                      title: "Missing Date",
                      description: "Please select a pickup date.",
                      variant: "destructive",
                    });
                    return;
                  }
                  toast({
                    title: "Pickup Scheduled",
                    description: `Pickup scheduled for ${pickupDate}.`,
                    variant: "success",
                  });
                  setIsScheduleOpen(false);
                  setPickupDate("");
                }}
              >
                Schedule
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      
      {activeTab === "dashboard" && renderDashboard()}
      {activeTab === "new-batch" && renderNewBatchForm()}
      {activeTab === "collection" && renderCollectionView()}
    </div>
  );
}