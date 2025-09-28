"use client";

import { useState, useRef, useEffect } from "react";
import type React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, Printer, Check, Loader2 } from "lucide-react";
import { BatchTimeline } from "@/components/batch/batch-timeline";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { getAllBatches, getBatch, getEventsByBatch, addEvent } from "@/lib/db";
import { OfflineBanner } from "@/components/ui/offline-banner";

export default function FinalizePage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  const [batchData, setBatchData] = useState<any>(null);
  const [productName, setProductName] = useState("Ashwagandha Extract");
  const [quantity, setQuantity] = useState("25kg");
  const [origin, setOrigin] = useState("Himalayan Foothills, Uttarakhand");
  const [isPrinting, setIsPrinting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [proofHash, setProofHash] = useState("");
  const [shortProof, setShortProof] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [finalizeNotes, setFinalizeNotes] = useState("");
  const printRef = useRef<HTMLDivElement>(null);
  
  // Load available batches that have completed lab testing and processing
  useEffect(() => {
    const loadBatches = async () => {
      setIsLoading(true);
      try {
        // Get batches from IndexedDB
        const allBatches = await getAllBatches();

        // Filter batches that have lab test results and processing steps
        const eligibleChecks = await Promise.all(
          allBatches.map(async (batch) => {
            const batchEvents = await getEventsByBatch(batch.id);
            const hasLabTest = batchEvents.some((e: any) => e.type === "test" || e.type === "QualityTestAdded");
            const hasProcessing = batchEvents.some((e: any) => e.type === "processing" || e.type === "ProcessingStepAdded");
            return hasLabTest && hasProcessing ? batch : null;
          })
        );
        const eligibleBatches = eligibleChecks.filter((b): b is typeof allBatches[number] => !!b);
        
        setBatches(eligibleBatches);
      } catch (error) {
        console.error("Failed to load batches:", error);
        toast({ title: "Failed to load eligible batches", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };
    
    loadBatches();
  }, []);

  // Load batch data when a batch is selected
  useEffect(() => {
    const loadBatchData = async () => {
      if (!selectedBatchId) return;
      
      try {
        // Get batch details
        const batch = await getBatch(selectedBatchId);
        if (!batch) {
          toast({ title: "Batch not found", variant: "destructive" });
          return;
        }
        
        // Get all events for this batch
        const events = await getEventsByBatch(selectedBatchId);
        
        // Set batch data with events
        setBatchData({
          ...batch,
          events
        });
        
        // Set product info based on batch data
        setProductName(batch.name || "Ayurvedic Herb");
        // Derive origin from latest collection event location if available
        const latestCollection = events
          .filter((e: any) => e.type === "collection" || e.type === "CollectionEvent")
          .slice(-1)[0];
        let originText = "Unknown";
        const loc = (latestCollection as any)?.location;
        if (loc && typeof loc === "object") {
          const lat = (loc as any).lat ?? (loc as any).latitude;
          const lon = (loc as any).lon ?? (loc as any).longitude;
          if (lat != null && lon != null) {
            originText = `Lat ${lat}, Lon ${lon}`;
          }
        }
        setOrigin(originText);
        
        // Reset proof hash
        setProofHash("");
        setShortProof("");
        setQrCodeUrl("");
      } catch (error) {
        console.error("Failed to load batch data:", error);
        toast({ title: "Failed to load batch data", variant: "destructive" });
      }
    };
    
    loadBatchData();
  }, [selectedBatchId]);
  
  // Generate proof hash for the batch
  const generateProofHash = async () => {
    if (!batchData) return;
    
    setIsGenerating(true);
    try {
      // Create a canonical product bundle from all events
        const productBundle = {
          batchId: batchData.id,
          name: batchData.name,
          createdAt: batchData.createdAt,
          events: batchData.events.map((event: any) => ({
            type: event.type,
            timestamp: event.timestamp,
            data: event.data
          })),
          finalizedAt: new Date().toISOString(),
          notes: finalizeNotes
        };
      
      // Compute SHA-256 hash of the product bundle
      const bundleString = JSON.stringify(productBundle);
      const encoder = new TextEncoder();
      const data = encoder.encode(bundleString);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      
      // Convert hash to hex string
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      
      // Create short proof (first 8 characters)
      const shortProofStr = hashHex.substring(0, 8);
      
      // Generate QR code URL
      const qrUrl = `https://herbaltrace.com/trace/${batchData.id}?p=${shortProofStr}`;
      
      // Update state
      setProofHash(hashHex);
      setShortProof(shortProofStr);
      setQrCodeUrl(qrUrl);
      
      // Save finalization event to IndexedDB
      await addEvent({
        id: crypto.randomUUID(),
        type: "finalization",
        batchId: batchData.id,
        timestamp: Date.now(),
        data: {
          proofHash: hashHex,
          shortProof: shortProofStr,
          qrUrl,
          notes: finalizeNotes
        },
        actor: "Quality Manager"
      });
      
      toast({ title: "Product finalized successfully" });
    } catch (error) {
      console.error("Failed to generate proof hash:", error);
      toast({ title: "Failed to generate proof hash", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handlePrint = () => {
    if (!batchData || !proofHash) {
      toast({ title: "Please generate proof hash first", variant: "destructive" });
      return;
    }
    
    setIsPrinting(true);
    setTimeout(() => {
      if (printRef.current) {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(`
            <html>
              <head>
                <title>HerbalTrace QR Code - ${batchData.id}</title>
                <style>
                  @page {
                    size: A4;
                    margin: 0;
                  }
                  body {
                    margin: 0;
                    padding: 0;
                    font-family: system-ui, -apple-system, sans-serif;
                  }
                  .print-container {
                    width: 210mm;
                    height: 297mm;
                    padding: 20mm;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                  }
                  .qr-container {
                    border: 1px solid #ccc;
                    padding: 10mm;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                  }
                  .qr-image {
                    width: 100mm;
                    height: 100mm;
                    background-color: #f9f9f9;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 10mm;
                  }
                  .product-info {
                    width: 100%;
                    text-align: left;
                  }
                  .product-info h2 {
                    margin: 0 0 5mm 0;
                  }
                  .product-info p {
                    margin: 2mm 0;
                  }
                  .footer {
                    margin-top: 10mm;
                    font-size: 12px;
                    color: #666;
                  }
                </style>
              </head>
              <body>
                <div class="print-container">
                  <div class="qr-container">
                    <div class="qr-image">
                      <!-- QR code SVG representation -->
                      <img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrCodeUrl)}" width="100%" height="100%" />
                    </div>
                    <div class="product-info">
                      <h2>Product Information</h2>
                      <p><strong>Batch ID:</strong> ${batchData.id}</p>
                      <p><strong>Product:</strong> ${productName}</p>
                      <p><strong>Quantity:</strong> ${quantity}</p>
                      <p><strong>Origin:</strong> ${origin}</p>
                      <p><strong>Verification URL:</strong> ${qrCodeUrl}</p>
                      <p><strong>Proof:</strong> ${shortProof}</p>
                    </div>
                    <div class="footer">
                      <p>Scan this QR code to verify authenticity and trace the complete journey of this product.</p>
                      <p>Powered by HerbalTrace Blockchain Traceability Platform</p>
                    </div>
                  </div>
                </div>
              </body>
            </html>
          `);
          printWindow.document.close();
          printWindow.focus();
          printWindow.print();
          printWindow.close();
        }
      }
      setIsPrinting(false);
    }, 500);
  };

  return (
    <div className="space-y-6 p-6 pb-16">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Finalize & Generate QR</h1>
        <p className="text-muted-foreground">
          Generate verifiable QR codes for product traceability
        </p>
      </div>
      
      <OfflineBanner />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Batch Selection and Finalization */}
        <Card>
          <CardHeader>
            <CardTitle>Product Finalization</CardTitle>
            <CardDescription>
              Select a batch and generate a proof hash for finalization
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center p-6">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2">Loading batches...</span>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="batchSelect">Select Batch</Label>
                  <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
                    <SelectTrigger id="batchSelect">
                      <SelectValue placeholder="Select a batch to finalize" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">No eligible batches found</div>
                      ) : (
                        batches.map(batch => (
                          <SelectItem key={batch.id} value={batch.id}>
                            {batch.id} - {batch.name || "Unknown"}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                
                {batchData && (
                  <>
                    <div className="rounded-md bg-muted p-4">
                      <h3 className="font-medium mb-2">Batch Information</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Product Name:</span>
                          <p>{batchData.name || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Origin:</span>
                          <p>{origin}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Created:</span>
                          <p>{new Date(batchData.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Events:</span>
                          <p>{batchData.events?.length || 0} recorded</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Product Quantity</Label>
                      <input
                        id="quantity"
                        type="text"
                        value={quantity}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuantity(e.target.value)}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="finalizeNotes">Finalization Notes</Label>
                      <Textarea
                        id="finalizeNotes"
                        placeholder="Add any notes about this product finalization"
                        value={finalizeNotes}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFinalizeNotes(e.target.value)}
                      />
                    </div>
                    
                    <Button 
                      onClick={generateProofHash} 
                      disabled={isGenerating || !selectedBatchId}
                      className="w-full"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating Proof...
                        </>
                      ) : (
                        <>
                          <QrCode className="mr-2 h-4 w-4" />
                          Generate Proof Hash
                        </>
                      )}
                    </Button>
                    
                    {proofHash && (
                      <div className="rounded-md bg-muted p-4 mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">Proof Hash Generated</h3>
                          <Check className="h-5 w-5 text-green-500" />
                        </div>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Short Proof:</span>
                            <p className="font-mono bg-background p-1 rounded">{shortProof}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Full Hash:</span>
                            <p className="font-mono bg-background p-1 rounded text-xs overflow-x-auto whitespace-nowrap">{proofHash}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">QR URL:</span>
                            <p className="font-mono bg-background p-1 rounded text-xs overflow-x-auto whitespace-nowrap">{qrCodeUrl}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* QR Code Preview */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>QR Code Preview</CardTitle>
              <CardDescription>
                Preview and print the QR code for this product
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center p-6">
              {!proofHash ? (
                <div className="text-center p-8 border-2 border-dashed border-muted-foreground/25 rounded-lg w-full">
                  <QrCode className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">
                    Generate a proof hash to preview the QR code
                  </p>
                </div>
              ) : (
                <div ref={printRef} className="flex flex-col items-center space-y-4">
                  <div className="border p-4 rounded-lg">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeUrl)}`}
                      alt="Product QR Code"
                      width={200}
                      height={200}
                    />
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{productName}</p>
                    <p className="text-sm text-muted-foreground">Batch: {batchData?.id}</p>
                    <p className="text-sm text-muted-foreground">Proof: {shortProof}</p>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col space-y-2">
              <Button 
                onClick={handlePrint} 
                disabled={isPrinting || !proofHash} 
                className="w-full"
              >
                {isPrinting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Print View...
                  </>
                ) : (
                  <>
                    <Printer className="mr-2 h-4 w-4" />
                    Print QR Code
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
          
          {batchData && (
            <Card>
              <CardHeader>
                <CardTitle>Batch Timeline</CardTitle>
                <CardDescription>
                  View the complete history of this batch
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BatchTimeline batchId={batchData.id} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}