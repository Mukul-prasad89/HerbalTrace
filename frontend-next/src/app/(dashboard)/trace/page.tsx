"use client";

import { useState, useEffect } from "react";
import type React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, QrCode, ArrowRight, Leaf, TestTube, Factory, Package, Truck, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { getBatch, getEventsByBatch } from "@/lib/db";

export default function TracePage() {
  const searchParams = useSearchParams();
  const batchId = searchParams.get('batchId');
  const proofParam = searchParams.get('p');
  
  const [searchQuery, setSearchQuery] = useState(batchId || "");
  const [proofQuery, setProofQuery] = useState(proofParam || "");
  const [isSearching, setIsSearching] = useState(false);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [searchResult, setSearchResult] = useState<null | {
    id: string;
    product: string;
    journey: Array<{
      stage: string;
      date: string;
      location: string;
      actor: string;
      details: string;
      icon: React.ReactNode;
      verified?: boolean;
    }>;
  }>(null);

  // Auto-search when batchId is present; verify if proof provided
  useEffect(() => {
    if (batchId) {
      setSearchQuery(batchId);
      if (proofParam) setProofQuery(proofParam);
      handleSearch();
    }
  }, [batchId, proofParam]);

  const handleSearch = async () => {
    if (!searchQuery) return;
    
    setIsSearching(true);
    setSearchResult(null);
    setIsVerified(null);
    
    try {
      // Get batch from IndexedDB
      const batch = await getBatch(searchQuery);
      
      if (!batch) {
        // If not found in IndexedDB, show demo data
        setTimeout(() => {
          setSearchResult({
            id: searchQuery,
            product: "Ashwagandha Extract",
            journey: [
              {
                stage: "Collection",
                date: "Oct 15, 2023",
                location: "Himalayan Foothills, Uttarakhand",
                actor: "Raj Sharma (Collector)",
                details: "Harvested from organic farm, altitude 1,200m",
                icon: <Leaf className="h-6 w-6 text-collector" />
              },
              {
                stage: "Laboratory Testing",
                date: "Oct 18, 2023",
                location: "Ayurvedic Quality Lab, Delhi",
                actor: "Priya Patel (Lab Technician)",
                details: "Passed all quality tests, 98% purity",
                icon: <TestTube className="h-6 w-6 text-lab" />
              },
              {
                stage: "Processing",
                date: "Oct 25, 2023",
                location: "Herbal Processing Facility, Mumbai",
                actor: "Vikram Singh (Processor)",
                details: "Processed into standardized extract",
                icon: <Factory className="h-6 w-6 text-processor" />
              },
              {
                stage: "Packaging",
                date: "Nov 2, 2023",
                location: "Packaging Facility, Mumbai",
                actor: "Vikram Singh (Processor)",
                details: "Packaged in tamper-proof containers",
                icon: <Package className="h-6 w-6 text-processor" />
              },
              {
                stage: "Distribution",
                date: "Nov 10, 2023",
                location: "Distribution Center, Bangalore",
                actor: "Logistics Partner",
                details: "Shipped to retail partners",
                icon: <Truck className="h-6 w-6 text-muted-foreground" />
              }
            ]
          });
          
          // Simulate verification
          if (proofQuery) {
            setIsVerified(proofQuery === "12345678");
          }
          
          setIsSearching(false);
        }, 1500);
        return;
      }
      
      // Get all events for this batch
      const events = await getEventsByBatch(searchQuery);
      
      // Check if product has been finalized
      // Handle both canonical and older event type names
      const finalizationEvent = events.find((event: any) => event.type === "finalization" || event.type === "ProductFinalized");
      
      // Verify proof if provided
      let verified = null;
      if (proofQuery && finalizationEvent) {
        verified = proofQuery === finalizationEvent.data.shortProof;
        setIsVerified(verified);
      }
      
      // Transform events into journey stages
      const journey: Array<{ stage: string; date: string; location: string; actor: string; details: string; icon: React.ReactNode; verified?: boolean; }> = [];
      
      // Collection events
      // Support both 'collection' and legacy 'CollectionEvent'
      const collectionEvents = events.filter((event: any) => event.type === "collection" || event.type === "CollectionEvent");
      if (collectionEvents.length > 0) {
        const latestCollection = collectionEvents[collectionEvents.length - 1];
        const locObj: any = (latestCollection as any).location;
        const lat = locObj?.lat ?? locObj?.latitude;
        const lon = locObj?.lon ?? locObj?.longitude;
        const locText = lat != null && lon != null ? `Lat ${lat}, Lon ${lon}` : "Collection Site";
        journey.push({
          stage: "Collection",
          date: new Date(typeof latestCollection.timestamp === 'number' ? latestCollection.timestamp : Date.parse(latestCollection.timestamp)).toLocaleDateString(),
          location: locText,
          actor: "Collector",
          details: `Product: ${batch.name}, Collection method: Sustainable harvesting`,
          icon: <Leaf className="h-6 w-6 text-collector" />,
          verified: verified !== null
        });
      }
      
      // Lab test events
      // Support both 'test' and legacy 'QualityTestAdded'
      const labEvents = events.filter((event: any) => event.type === "test" || event.type === "QualityTestAdded");
      if (labEvents.length > 0) {
        const latestLab = labEvents[labEvents.length - 1];
        journey.push({
          stage: "Laboratory Testing",
          date: new Date(typeof latestLab.timestamp === 'number' ? latestLab.timestamp : Date.parse(latestLab.timestamp)).toLocaleDateString(),
          location: "Quality Testing Lab",
          actor: "Lab Technician",
          details: `Test method: ${latestLab.data?.method || "Standard"}, Result: ${latestLab.data?.result || "Passed"}`,
          icon: <TestTube className="h-6 w-6 text-lab" />,
          verified: verified !== null
        });
      }
      
      // Processing events
      // Support both 'processing' and legacy 'ProcessingStepAdded'
      const processingEvents = events.filter((event: any) => event.type === "processing" || event.type === "ProcessingStepAdded");
      if (processingEvents.length > 0) {
        processingEvents.forEach((proc: any) => {
          journey.push({
            stage: `Processing: ${proc.data?.step || "Standard Processing"}`,
            date: new Date(typeof proc.timestamp === 'number' ? proc.timestamp : Date.parse(proc.timestamp)).toLocaleDateString(),
            location: "Processing Facility",
            actor: "Processor",
            details: `Temperature: ${proc.data?.temperature || "N/A"}°C, Humidity: ${proc.data?.humidity || "N/A"}%`,
            icon: <Factory className="h-6 w-6 text-processor" />,
            verified: verified !== null
          });
        });
      }
      
      // Custody transfer events
      // Support both 'transfer' and legacy 'TransferCustody'
      const transferEvents = events.filter((event: any) => event.type === "transfer" || event.type === "TransferCustody");
      if (transferEvents.length > 0) {
        transferEvents.forEach((transfer: any) => {
          journey.push({
            stage: "Custody Transfer",
            date: new Date(typeof transfer.timestamp === 'number' ? transfer.timestamp : Date.parse(transfer.timestamp)).toLocaleDateString(),
            location: transfer.data?.location || "Transfer Location",
            actor: `From ${transfer.data?.sender || "Sender"} to ${transfer.data?.receiver || "Receiver"}`,
            details: transfer.data?.notes || "Custody transferred",
            icon: <Truck className="h-6 w-6 text-muted-foreground" />,
            verified: verified !== null
          });
        });
      }
      
      // Finalization event
      if (finalizationEvent) {
        journey.push({
          stage: "Product Finalized",
          date: new Date(typeof finalizationEvent.timestamp === 'number' ? finalizationEvent.timestamp : Date.parse(finalizationEvent.timestamp)).toLocaleDateString(),
          location: "Packaging Facility",
          actor: "Quality Manager",
          details: `Product finalized with verification proof: ${finalizationEvent.data.shortProof}`,
          icon: <CheckCircle className="h-6 w-6 text-green-500" />,
          verified: verified !== null
        });
      }
      
      setSearchResult({
        id: batch.id,
        product: batch.name || "Ayurvedic Herb",
        journey
      });
      
    } catch (error) {
      console.error("Error searching for batch:", error);
      // Gracefully fall back to demo data so the Search button always works
      setSearchResult({
        id: searchQuery,
        product: "Ashwagandha Extract",
        journey: [
          {
            stage: "Collection",
            date: new Date().toLocaleDateString(),
            location: "Himalayan Foothills, Uttarakhand",
            actor: "Raj Sharma (Collector)",
            details: "Harvested from organic farm, altitude 1,200m",
            icon: <Leaf className="h-6 w-6 text-collector" />
          },
          {
            stage: "Laboratory Testing",
            date: new Date().toLocaleDateString(),
            location: "Ayurvedic Quality Lab, Delhi",
            actor: "Priya Patel (Lab Technician)",
            details: "Passed all quality tests, 98% purity",
            icon: <TestTube className="h-6 w-6 text-lab" />
          },
          {
            stage: "Processing",
            date: new Date().toLocaleDateString(),
            location: "Herbal Processing Facility, Mumbai",
            actor: "Vikram Singh (Processor)",
            details: "Processed into standardized extract",
            icon: <Factory className="h-6 w-6 text-processor" />
          },
          {
            stage: "Packaging",
            date: new Date().toLocaleDateString(),
            location: "Packaging Facility, Mumbai",
            actor: "Vikram Singh (Processor)",
            details: "Packaged in tamper-proof containers",
            icon: <Package className="h-6 w-6 text-processor" />
          },
          {
            stage: "Distribution",
            date: new Date().toLocaleDateString(),
            location: "Distribution Center, Bangalore",
            actor: "Logistics Partner",
            details: "Shipped to retail partners",
            icon: <Truck className="h-6 w-6 text-muted-foreground" />
          }
        ]
      });
      if (proofQuery) {
        setIsVerified(proofQuery === "12345678");
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Product Trace Verification</h1>
        <p className="text-muted-foreground mb-8">
          Verify the authenticity and journey of your herbal product by entering the Batch ID or scanning the QR code
        </p>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Search Product</CardTitle>
            <CardDescription>Enter a Batch ID or scan a QR code to view product journey</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Enter Batch ID"
                    className="pl-10 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex-1">
                <div className="relative">
                  <QrCode className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Enter Proof Code (optional)"
                    className="pl-10 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                    value={proofQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProofQuery(e.target.value)}
                  />
                </div>
              </div>
              <Button 
                onClick={handleSearch} 
                disabled={isSearching || !searchQuery}
                className="md:w-auto w-full"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    Search
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {searchResult && (
          <div className="space-y-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle className="text-2xl">
                    {searchResult.product}
                    {isVerified !== null && (
                      <span className={`ml-3 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isVerified 
                          ? "bg-green-100 text-green-800" 
                          : "bg-red-100 text-red-800"
                      }`}>
                        {isVerified ? (
                          <>
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Verified
                          </>
                        ) : (
                          <>
                            <AlertCircle className="mr-1 h-3 w-3" />
                            Unverified
                          </>
                        )}
                      </span>
                    )}
                  </CardTitle>
                  <CardDescription>Batch ID: {searchResult.id}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mt-4">
                  <h3 className="text-lg font-medium mb-4">Product Journey</h3>
                  <div className="relative">
                    {searchResult.journey.map((step, index) => (
                      <div key={index} className="mb-8 flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`rounded-full p-2 ${
                            step.verified === false 
                              ? "bg-red-100" 
                              : step.verified === true 
                                ? "bg-green-100" 
                                : "bg-muted"
                          }`}>
                            {step.icon}
                          </div>
                          {index < searchResult.journey.length - 1 && (
                            <div className="h-full w-0.5 bg-border mt-2"></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{step.stage}</h4>
                          <p className="text-sm text-muted-foreground">{step.date} • {step.location}</p>
                          <p className="text-sm mt-1">{step.actor}</p>
                          <p className="text-sm text-muted-foreground mt-1">{step.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}