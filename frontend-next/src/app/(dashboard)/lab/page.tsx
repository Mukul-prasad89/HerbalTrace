"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TestTube, FileCheck, AlertCircle, Clock, CheckCircle, Search, Upload, Microscope, Leaf } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { OfflineBanner } from "@/components/ui/offline-banner";
import { toast } from "@/components/ui/use-toast";
import { getBatch, getBatchesByStatus, updateBatchStatus, addEvent, getEventsByBatch } from "@/lib/db";
import { computeFileHash } from "@/lib/utils/exif-parser";

export default function LabDashboard() {
  const [samples, setSamples] = useState([
    { id: "SMP-001", batchId: "BTC-001", date: "2023-10-16", status: "Verified", herb: "Ashwagandha", tests: "Complete" },
    { id: "SMP-002", batchId: "BTC-002", date: "2023-11-03", status: "In Progress", herb: "Brahmi", tests: "Pending" },
    { id: "SMP-003", batchId: "BTC-003", date: "2023-12-11", status: "Received", herb: "Tulsi", tests: "Not Started" },
  ]);
  
  const [pendingBatches, setPendingBatches] = useState<any[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [testFile, setTestFile] = useState<File | null>(null);
  const [testFileHash, setTestFileHash] = useState<string>("");
  const [testMethod, setTestMethod] = useState<string>("");
  const [percentIdentity, setPercentIdentity] = useState<string>("");
  const [testResult, setTestResult] = useState<string>("");
  const [testNotes, setTestNotes] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [batchEvents, setBatchEvents] = useState<any[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setTestFile(file);
    if (file) {
      try {
        const hash = await computeFileHash(file);
        setTestFileHash(hash);
      } catch (error) {
        console.error("Error computing file hash:", error);
        toast({
          title: "File Error",
          description: "Could not compute hash for the selected file.",
          variant: "destructive",
        });
      }
    } else {
      setTestFileHash("");
    }
  };

  // Load pending batches from IndexedDB on component mount
  useEffect(() => {
    const loadPendingBatches = async () => {
      try {
        const batches = await getBatchesByStatus("pending");
        setPendingBatches(batches);
      } catch (error) {
        console.error("Error loading pending batches:", error);
      }
    };

    loadPendingBatches();
  }, []);

  const handleBatchSelect = async (batchId: string) => {
    try {
      const batch = await getBatch(batchId);
      if (batch) {
        setSelectedBatch(batch);
        
        // Load events for this batch
    const events = await getEventsByBatch(batchId);
        setBatchEvents(events);
        
        setActiveTab("testing");
      }
    } catch (error) {
      console.error("Error loading batch:", error);
      toast({
        title: "Error",
        description: "Could not load batch details.",
        variant: "destructive",
      });
    }
  };

  

  const handleTestSubmit = async () => {
    if (!selectedBatch || !testMethod || !testResult || !percentIdentity) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required test information.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Create test event aligned with DB event types
      const testEvent: Parameters<typeof addEvent>[0] = {
        id: crypto.randomUUID(),
        batchId: selectedBatch.id,
        type: "test",
        timestamp: Date.now(),
        actor: "lab",
        data: {
          method: testMethod,
          percentIdentity: parseFloat(percentIdentity),
          result: testResult,
          notes: testNotes,
          fileHash: testFileHash || undefined,
        },
      };

      // Add event to IndexedDB
      await addEvent(testEvent);

      // Update batch status
      await updateBatchStatus(selectedBatch.id, "testing");

      toast({
        title: "Test Recorded",
        description: "Quality test has been recorded and is awaiting endorsements.",
        variant: "success",
      });

      // Reset form and go back to dashboard
      setTestFile(null);
      setTestFileHash("");
      setTestMethod("");
      setPercentIdentity("");
      setTestResult("");
      setTestNotes("");
      setSelectedBatch(null);
      setActiveTab("dashboard");
      setIsDialogOpen(false);

      // Refresh pending batches
      const batches = await getBatchesByStatus("pending");
      setPendingBatches(batches);
    } catch (error) {
      console.error("Error submitting test:", error);
      toast({
        title: "Submission Failed",
        description: "Could not record test results. Data saved offline.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderDashboard = () => (
    <>
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Laboratory Dashboard</h1>
        <p className="text-muted-foreground">
          Manage sample testing and quality verification
        </p>
      </div>

      {/* Hero section with lab imagery */}
      <div className="relative h-64 w-full overflow-hidden rounded-lg bg-lab">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1582719471384-894fbb16e074?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80')",
            backgroundPosition: "center 40%",
            filter: "brightness(0.85)"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-lab/80 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-white">
          <h2 className="text-2xl font-bold">Welcome, Lab Technician</h2>
          <p className="max-w-md">Verify herb quality, conduct tests, and ensure compliance with Ayurvedic standards.</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Record Test Results</CardTitle>
            <TestTube className="h-4 w-4 text-lab" />
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full bg-lab hover:bg-lab/90"
              onClick={() => setActiveTab("pending-batches")}
            >
              New Test
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verify Batch</CardTitle>
            <FileCheck className="h-4 w-4 text-lab" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-lab text-lab hover:bg-lab/10">Verify</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Report Issue</CardTitle>
            <AlertCircle className="h-4 w-4 text-lab" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-lab text-lab hover:bg-lab/10">Report</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Search Samples</CardTitle>
            <Search className="h-4 w-4 text-lab" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-lab text-lab hover:bg-lab/10">Search</Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent samples */}
      <div>
        <h2 className="mb-4 text-xl font-semibold">Recent Samples</h2>
        <div className="rounded-md border">
          <div className="grid grid-cols-6 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
            <div>Sample ID</div>
            <div>Batch ID</div>
            <div>Date</div>
            <div>Herb</div>
            <div>Tests</div>
            <div>Status</div>
          </div>
          {samples.map((sample) => (
            <div key={sample.id} className="grid grid-cols-6 items-center px-4 py-3 text-sm">
              <div className="font-medium">{sample.id}</div>
              <div>{sample.batchId}</div>
              <div>{sample.date}</div>
              <div>{sample.herb}</div>
              <div>{sample.tests}</div>
              <div className="flex items-center gap-2">
                {sample.status === "Verified" && (
                  <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                    <CheckCircle className="h-3 w-3" />
                    {sample.status}
                  </span>
                )}
                {sample.status === "In Progress" && (
                  <span className="flex items-center gap-1 rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                    <Clock className="h-3 w-3" />
                    {sample.status}
                  </span>
                )}
                {sample.status === "Received" && (
                  <span className="flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
                    <AlertCircle className="h-3 w-3" />
                    {sample.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  const renderPendingBatches = () => (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pending Batches</h1>
          <p className="text-muted-foreground">
            Select a batch to perform quality testing
          </p>
        </div>
        <Button variant="outline" onClick={() => setActiveTab("dashboard")}>
          Back to Dashboard
        </Button>
      </div>

      {pendingBatches.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <div className="rounded-full bg-muted p-3 mb-4">
              <TestTube className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No Pending Batches</h3>
            <p className="text-center text-muted-foreground">
              There are no batches waiting for quality testing at the moment.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border">
          <div className="grid grid-cols-5 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
            <div>Batch ID</div>
            <div>Created Date</div>
            <div>Herb Type</div>
            <div>Status</div>
            <div>Action</div>
          </div>
          {pendingBatches.map((batch) => (
            <div key={batch.id} className="grid grid-cols-5 items-center px-4 py-3 text-sm">
              <div className="font-medium">{batch.id.substring(0, 8)}</div>
              <div>{new Date(batch.createdAt).toLocaleDateString()}</div>
              <div>{batch.name?.split(" - ")[0] || "Unknown"}</div>
              <div>
                <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
                  Pending Test
                </span>
              </div>
              <div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleBatchSelect(batch.id)}
                >
                  Test Sample
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const renderTestingView = () => (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quality Testing</h1>
          <p className="text-muted-foreground">
            Batch ID: {selectedBatch?.id.substring(0, 8)}
          </p>
        </div>
        <Button variant="outline" onClick={() => setActiveTab("pending-batches")}>
          Back to Batches
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Batch Information</CardTitle>
            <CardDescription>Details of the selected batch</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium">Herb Type</p>
                <p className="text-sm text-muted-foreground capitalize">
                  {selectedBatch?.name?.split(" - ")[0] || "Unknown"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Location</p>
                <p className="text-sm text-muted-foreground">
                  {selectedBatch?.name?.split(" - ")[1] || "Unknown"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Created Date</p>
                <p className="text-sm text-muted-foreground">
                  {selectedBatch ? new Date(selectedBatch.createdAt).toLocaleDateString() : "Unknown"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-sm text-muted-foreground">
                  {selectedBatch?.status || "Unknown"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Test Results</CardTitle>
            <CardDescription>Record quality test results</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="test-method">Test Method</Label>
                <Select value={testMethod} onValueChange={setTestMethod}>
                  <SelectTrigger id="test-method">
                    <SelectValue placeholder="Select test method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dna-barcoding">DNA Barcoding</SelectItem>
                    <SelectItem value="hplc">HPLC Analysis</SelectItem>
                    <SelectItem value="microscopy">Microscopy</SelectItem>
                    <SelectItem value="chemical-analysis">Chemical Analysis</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="percent-identity">Percent Identity (%)</Label>
                <Input
                  id="percent-identity"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="e.g., 98.5"
                  value={percentIdentity}
                  onChange={(e) => setPercentIdentity(e.target.value)}
                />
              </div>
              
              <div className="grid gap-2">
                <Label>Test Result</Label>
                <RadioGroup value={testResult} onValueChange={setTestResult}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pass" id="pass" />
                    <Label htmlFor="pass">Pass</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="fail" id="fail" />
                    <Label htmlFor="fail">Fail</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="test-file">Upload Test File</Label>
                <Input
                  id="test-file"
                  type="file"
                  onChange={handleFileChange}
                />
                {testFileHash && (
                  <p className="text-xs text-muted-foreground">
                    File Hash: {testFileHash}
                  </p>
                )}
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Enter any additional notes about the test"
                  value={testNotes}
                  onChange={(e) => setTestNotes(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full bg-lab hover:bg-lab/90"
              onClick={handleTestSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Test Results"}
            </Button>
          </CardFooter>
        </Card>
      </div>

      {batchEvents.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Batch Timeline</CardTitle>
            <CardDescription>History of events for this batch</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {batchEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-4">
                  <div className="rounded-full bg-primary/10 p-2">
                    {event.type === "collection" && <Leaf className="h-4 w-4 text-primary" />}
                    {event.type === "test" && <TestTube className="h-4 w-4 text-primary" />}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{event.type}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(event.timestamp).toLocaleString()}
                    </p>
                    {event.data && (
                      <p className="text-xs">
                        {JSON.stringify(event.data)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );

  return (
    <div className="space-y-6 p-6 pb-16">
      <OfflineBanner />
      
      {activeTab === "dashboard" && renderDashboard()}
      {activeTab === "pending-batches" && renderPendingBatches()}
      {activeTab === "testing" && renderTestingView()}
    </div>
  );
}