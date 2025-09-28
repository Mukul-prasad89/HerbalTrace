"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Users, Settings, BarChart3, AlertCircle, CheckCircle, Clock, Factory, Leaf, MapPin, Calendar, Shield, Save, Plus, X, Edit, Trash } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { setSetting, getSetting } from "@/lib/db";

export default function AdminDashboard() {
  const [users, setUsers] = useState([
    { id: "USR-001", name: "Raj Sharma", role: "Collector", status: "Active", lastActive: "Today" },
    { id: "USR-002", name: "Priya Patel", role: "Lab", status: "Active", lastActive: "Yesterday" },
    { id: "USR-003", name: "Vikram Singh", role: "Processor", status: "Inactive", lastActive: "1 week ago" },
  ]);

  const [batches, setBatches] = useState([
    { id: "BTC-001", product: "Ashwagandha", stage: "Completed", verifications: "3/3" },
    { id: "BTC-002", product: "Brahmi", stage: "Processing", verifications: "2/3" },
    { id: "BTC-003", product: "Tulsi", stage: "Collection", verifications: "1/3" },
  ]);
  
  // Governance state
  const [geoFences, setGeoFences] = useState([
    { id: "GEO-001", name: "Himalayan Region", coordinates: "29.3949° N, 79.4861° E", radius: "50km", active: true },
    { id: "GEO-002", name: "Kerala Farms", coordinates: "10.8505° N, 76.2711° E", radius: "25km", active: true },
  ]);
  
  const [seasonalWindows, setSeasonalWindows] = useState([
    { id: "SEA-001", herbType: "Ashwagandha", startDate: "2023-10-01", endDate: "2023-12-31", active: true },
    { id: "SEA-002", herbType: "Brahmi", startDate: "2023-06-01", endDate: "2023-08-31", active: false },
  ]);
  
  const [endorsementPolicies, setEndorsementPolicies] = useState([
    { id: "POL-001", name: "Standard Quality Verification", requiredRoles: ["Collector", "Lab", "Processor"], minEndorsements: 3, active: true },
    { id: "POL-002", name: "Express Processing", requiredRoles: ["Lab", "Processor"], minEndorsements: 2, active: false },
  ]);
  
  // New item state
  const [newGeoFence, setNewGeoFence] = useState({ name: "", coordinates: "", radius: "25km", active: true });
  const [newSeasonalWindow, setNewSeasonalWindow] = useState({ herbType: "", startDate: "", endDate: "", active: true });
  const [newEndorsementPolicy, setNewEndorsementPolicy] = useState({ name: "", requiredRoles: [], minEndorsements: 2, active: true });
  
  // Handler functions
  const handleAddGeoFence = () => {
    if (!newGeoFence.name || !newGeoFence.coordinates) return;
    
    const newId = `GEO-${String(geoFences.length + 1).padStart(3, '0')}`;
    setGeoFences([...geoFences, { ...newGeoFence, id: newId }]);
    setNewGeoFence({ name: "", coordinates: "", radius: "25km", active: true });
    
    // Save to IndexedDB
    saveGovernanceSettings();
    
    toast({
      title: "Region Added",
      description: `${newGeoFence.name} has been added to approved collection regions.`,
      variant: "success"
    });
  };
  
  const handleAddSeasonalWindow = () => {
    if (!newSeasonalWindow.herbType || !newSeasonalWindow.startDate || !newSeasonalWindow.endDate) return;
    
    const newId = `SEA-${String(seasonalWindows.length + 1).padStart(3, '0')}`;
    setSeasonalWindows([...seasonalWindows, { ...newSeasonalWindow, id: newId }]);
    setNewSeasonalWindow({ herbType: "", startDate: "", endDate: "", active: true });
    
    // Save to IndexedDB
    saveGovernanceSettings();
    
    toast({
      title: "Season Added",
      description: `Collection season for ${newSeasonalWindow.herbType} has been added.`,
      variant: "success"
    });
  };
  
  const handleAddEndorsementPolicy = () => {
    if (!newEndorsementPolicy.name || newEndorsementPolicy.requiredRoles.length === 0) return;
    
    const newId = `POL-${String(endorsementPolicies.length + 1).padStart(3, '0')}`;
    setEndorsementPolicies([...endorsementPolicies, { ...newEndorsementPolicy, id: newId }]);
    setNewEndorsementPolicy({ name: "", requiredRoles: [], minEndorsements: 2, active: true });
    
    // Save to IndexedDB
    saveGovernanceSettings();
    
    toast({
      title: "Policy Added",
      description: `${newEndorsementPolicy.name} policy has been added.`,
      variant: "success"
    });
  };
  
  const handleDeleteGeoFence = (id) => {
    setGeoFences(geoFences.filter(fence => fence.id !== id));
    saveGovernanceSettings();
    
    toast({
      title: "Region Removed",
      description: "The collection region has been removed.",
      variant: "info"
    });
  };
  
  const handleDeleteSeasonalWindow = (id) => {
    setSeasonalWindows(seasonalWindows.filter(window => window.id !== id));
    saveGovernanceSettings();
    
    toast({
      title: "Season Removed",
      description: "The collection season has been removed.",
      variant: "info"
    });
  };
  
  const handleDeleteEndorsementPolicy = (id) => {
    setEndorsementPolicies(endorsementPolicies.filter(policy => policy.id !== id));
    saveGovernanceSettings();
    
    toast({
      title: "Policy Removed",
      description: "The endorsement policy has been removed.",
      variant: "info"
    });
  };
  
  // Save governance settings to IndexedDB
  const saveGovernanceSettings = async () => {
    try {
      await setSetting('governance', {
        geoFences,
        seasonalWindows,
        endorsementPolicies,
        updatedAt: new Date().toISOString(),
      });
      console.log('Governance settings saved successfully');
    } catch (error) {
      console.error("Error saving governance settings:", error);
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  // Load governance settings from IndexedDB
  useEffect(() => {
    const loadGovernanceSettings = async () => {
      try {
        const settings = await getSetting('governance');
        if (settings) {
          if (settings.geoFences) setGeoFences(settings.geoFences);
          if (settings.seasonalWindows) setSeasonalWindows(settings.seasonalWindows);
          if (settings.endorsementPolicies) setEndorsementPolicies(settings.endorsementPolicies);
        }
        console.log('Governance settings loaded successfully');
      } catch (error) {
        console.error("Error loading governance settings:", error);
        toast({
          title: "Error",
          description: "Failed to load governance settings.",
          variant: "destructive",
        });
      }
    };

    loadGovernanceSettings();
  }, []);

  return (
    <div className="space-y-6 p-6 pb-16">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Administrator Dashboard</h1>
        <p className="text-muted-foreground">
          Manage users, monitor operations, and ensure platform integrity
        </p>
      </div>

      {/* Hero section with admin imagery */}
      <div className="relative h-64 w-full overflow-hidden rounded-lg bg-admin">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1639322537228-f710d846310a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80')",
            backgroundPosition: "center 30%",
            filter: "brightness(0.85)"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-admin/80 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-white">
          <h2 className="text-2xl font-bold">Welcome, Administrator</h2>
          <p className="max-w-md">Oversee the entire Ayurvedic blockchain traceability platform and ensure compliance and quality.</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Manage Users</CardTitle>
            <Users className="h-4 w-4 text-admin" />
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-admin hover:bg-admin/90">Users</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Settings</CardTitle>
            <Settings className="h-4 w-4 text-admin" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-admin text-admin hover:bg-admin/10">Settings</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Analytics</CardTitle>
            <BarChart3 className="h-4 w-4 text-admin" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-admin text-admin hover:bg-admin/10">View</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alerts</CardTitle>
            <AlertCircle className="h-4 w-4 text-admin" />
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full border-admin text-admin hover:bg-admin/10">
              <span className="mr-2">Alerts</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-critical text-xs text-white">3</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* System overview */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* User management */}
        <div>
          <h2 className="mb-4 text-xl font-semibold">Recent Users</h2>
          <div className="rounded-md border">
            <div className="grid grid-cols-5 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
              <div>User ID</div>
              <div>Name</div>
              <div>Role</div>
              <div>Status</div>
              <div>Last Active</div>
            </div>
            {users.map((user) => (
              <div key={user.id} className="grid grid-cols-5 items-center px-4 py-3 text-sm">
                <div className="font-medium">{user.id}</div>
                <div>{user.name}</div>
                <div>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    user.role === "Collector" 
                      ? "bg-collector/10 text-collector" 
                      : user.role === "Lab" 
                      ? "bg-lab/10 text-lab" 
                      : "bg-processor/10 text-processor"
                  }`}>
                    {user.role}
                  </span>
                </div>
                <div>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    user.status === "Active" 
                      ? "bg-success/10 text-success" 
                      : "bg-critical/10 text-critical"
                  }`}>
                    {user.status === "Active" ? <CheckCircle className="mr-1 h-3 w-3" /> : <AlertCircle className="mr-1 h-3 w-3" />}
                    {user.status}
                  </span>
                </div>
                <div>{user.lastActive}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="outline" size="sm">View All Users</Button>
          </div>
        </div>

        {/* Batch tracking */}
        <div>
          <h2 className="mb-4 text-xl font-semibold">Batch Tracking</h2>
          <div className="rounded-md border">
            <div className="grid grid-cols-4 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
              <div>Batch ID</div>
              <div>Product</div>
              <div>Stage</div>
              <div>Verifications</div>
            </div>
            {batches.map((batch) => (
              <div key={batch.id} className="grid grid-cols-4 items-center px-4 py-3 text-sm">
                <div className="font-medium">{batch.id}</div>
                <div>{batch.product}</div>
                <div>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    batch.stage === "Completed" 
                      ? "bg-success/10 text-success" 
                      : batch.stage === "Processing" 
                      ? "bg-processor/10 text-processor" 
                      : "bg-collector/10 text-collector"
                  }`}>
                    {batch.stage === "Completed" && <CheckCircle className="mr-1 h-3 w-3" />}
                    {batch.stage === "Processing" && <Factory className="mr-1 h-3 w-3" />}
                    {batch.stage === "Collection" && <Leaf className="mr-1 h-3 w-3" />}
                    {batch.stage}
                  </span>
                </div>
                <div>{batch.verifications}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="outline" size="sm">View All Batches</Button>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Users</CardTitle>
            <CardDescription>Platform-wide</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">124</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            +8 new this month
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Active Batches</CardTitle>
            <CardDescription>In process</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">18</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            5 awaiting verification
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>System Uptime</CardTitle>
            <CardDescription>Last 30 days</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">99.9%</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            0 outages this month
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Blockchain Status</CardTitle>
            <CardDescription>Network health</CardDescription>
          </CardHeader>
          <CardContent className="text-4xl font-bold">Healthy</CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            Last block: 2 minutes ago
          </CardFooter>
        </Card>
      </div>

      {/* Governance Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Governance Controls</CardTitle>
          <CardDescription>Manage platform rules and compliance requirements</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="geofencing">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="geofencing">
                <MapPin className="mr-2 h-4 w-4" />
                Geo-Fencing
              </TabsTrigger>
              <TabsTrigger value="seasonal">
                <Calendar className="mr-2 h-4 w-4" />
                Seasonal Windows
              </TabsTrigger>
              <TabsTrigger value="endorsement">
                <Shield className="mr-2 h-4 w-4" />
                Endorsement Policies
              </TabsTrigger>
            </TabsList>
            
            {/* Geo-Fencing Tab */}
             <TabsContent value="geofencing" className="space-y-4">
               <div className="flex justify-between items-center">
                 <h3 className="text-lg font-medium">Approved Collection Regions</h3>
                 <Button 
                   size="sm" 
                   className="bg-admin hover:bg-admin/90"
                   onClick={() => document.getElementById('add-geofence-form').classList.toggle('hidden')}
                 >
                   <Plus className="mr-2 h-4 w-4" />
                   Add Region
                 </Button>
               </div>
               
               {/* Add Geo-fence Form */}
               <div id="add-geofence-form" className="p-4 border rounded-md mb-4 hidden">
                 <h4 className="font-medium mb-3">Add New Collection Region</h4>
                 <div className="grid gap-4 mb-4">
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label htmlFor="region-name">Region Name</Label>
                       <Input 
                         id="region-name" 
                         placeholder="e.g., Himalayan Region" 
                         value={newGeoFence.name}
                         onChange={(e) => setNewGeoFence({...newGeoFence, name: e.target.value})}
                       />
                     </div>
                     <div className="space-y-2">
                       <Label htmlFor="coordinates">Coordinates (Latitude, Longitude)</Label>
                       <Input 
                         id="coordinates" 
                         placeholder="e.g., 29.3949° N, 79.4861° E" 
                         value={newGeoFence.coordinates}
                         onChange={(e) => setNewGeoFence({...newGeoFence, coordinates: e.target.value})}
                       />
                     </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label htmlFor="radius">Collection Radius</Label>
                       <Select 
                         value={newGeoFence.radius}
                         onValueChange={(value) => setNewGeoFence({...newGeoFence, radius: value})}
                       >
                         <SelectTrigger>
                           <SelectValue placeholder="Select radius" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="10km">10 km</SelectItem>
                           <SelectItem value="25km">25 km</SelectItem>
                           <SelectItem value="50km">50 km</SelectItem>
                           <SelectItem value="100km">100 km</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                     <div className="flex items-center space-x-2 pt-8">
                       <Switch 
                         id="active-status"
                         checked={newGeoFence.active}
                         onCheckedChange={(checked) => setNewGeoFence({...newGeoFence, active: checked})}
                       />
                       <Label htmlFor="active-status">Active</Label>
                     </div>
                   </div>
                 </div>
                 <div className="flex justify-end space-x-2">
                   <Button 
                     variant="outline" 
                     onClick={() => document.getElementById('add-geofence-form').classList.add('hidden')}
                   >
                     Cancel
                   </Button>
                   <Button 
                     className="bg-admin hover:bg-admin/90"
                     onClick={() => {
                       handleAddGeoFence();
                       document.getElementById('add-geofence-form').classList.add('hidden');
                     }}
                   >
                     <Save className="mr-2 h-4 w-4" />
                     Save Region
                   </Button>
                 </div>
               </div>
               
               <div className="rounded-md border">
                 <div className="grid grid-cols-5 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
                   <div>Name</div>
                   <div>Coordinates</div>
                   <div>Radius</div>
                   <div>Status</div>
                   <div>Actions</div>
                 </div>
                 
                 {geoFences.map((fence) => (
                   <div key={fence.id} className="grid grid-cols-5 items-center px-4 py-3 text-sm">
                     <div className="font-medium">{fence.name}</div>
                     <div>{fence.coordinates}</div>
                     <div>{fence.radius}</div>
                     <div>
                       <Switch 
                         checked={fence.active} 
                         onCheckedChange={(checked) => {
                           setGeoFences(geoFences.map(f => 
                             f.id === fence.id ? {...f, active: checked} : f
                           ));
                           saveGovernanceSettings();
                         }}
                       />
                     </div>
                     <div className="flex space-x-2">
                       <Button variant="outline" size="icon">
                         <Edit className="h-4 w-4" />
                       </Button>
                       <Button 
                         variant="outline" 
                         size="icon" 
                         className="text-critical"
                         onClick={() => handleDeleteGeoFence(fence.id)}
                       >
                         <Trash className="h-4 w-4" />
                       </Button>
                     </div>
                   </div>
                 ))}
               </div>
               
               <div className="bg-muted/30 p-4 rounded-md">
                 <p className="text-sm text-muted-foreground mb-2">
                   Geo-fencing ensures that herbs are only collected from approved regions, 
                   maintaining quality standards and preventing unauthorized collection.
                 </p>
                 <p className="text-sm text-muted-foreground">
                   When enabled, the mobile app will validate collection location against these regions.
                 </p>
               </div>
             </TabsContent>
            
            {/* Seasonal Windows Tab */}
            <TabsContent value="seasonal" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Seasonal Collection Windows</h3>
                <Button 
                  size="sm" 
                  className="bg-admin hover:bg-admin/90"
                  onClick={() => document.getElementById('add-season-form').classList.toggle('hidden')}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Season
                </Button>
              </div>
              
              {/* Add Season Form */}
              <div id="add-season-form" className="p-4 border rounded-md mb-4 hidden">
                <h4 className="font-medium mb-3">Add New Collection Season</h4>
                <div className="grid gap-4 mb-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="herb-type">Herb Type</Label>
                      <Select 
                        value={newSeasonalWindow.herbType}
                        onValueChange={(value) => setNewSeasonalWindow({...newSeasonalWindow, herbType: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select herb type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ashwagandha">Ashwagandha</SelectItem>
                          <SelectItem value="Turmeric">Turmeric</SelectItem>
                          <SelectItem value="Tulsi">Tulsi</SelectItem>
                          <SelectItem value="Brahmi">Brahmi</SelectItem>
                          <SelectItem value="Shatavari">Shatavari</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="start-date">Start Date</Label>
                      <Input 
                        id="start-date" 
                        type="date" 
                        value={newSeasonalWindow.startDate}
                        onChange={(e) => setNewSeasonalWindow({...newSeasonalWindow, startDate: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end-date">End Date</Label>
                      <Input 
                        id="end-date" 
                        type="date" 
                        value={newSeasonalWindow.endDate}
                        onChange={(e) => setNewSeasonalWindow({...newSeasonalWindow, endDate: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="season-active-status"
                      checked={newSeasonalWindow.active}
                      onCheckedChange={(checked) => setNewSeasonalWindow({...newSeasonalWindow, active: checked})}
                    />
                    <Label htmlFor="season-active-status">Active</Label>
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => document.getElementById('add-season-form').classList.add('hidden')}
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="bg-admin hover:bg-admin/90"
                    onClick={() => {
                      handleAddSeasonalWindow();
                      document.getElementById('add-season-form').classList.add('hidden');
                    }}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Save Season
                  </Button>
                </div>
              </div>
              
              <div className="rounded-md border">
                <div className="grid grid-cols-5 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
                  <div>Herb Type</div>
                  <div>Start Date</div>
                  <div>End Date</div>
                  <div>Status</div>
                  <div>Actions</div>
                </div>
                
                {seasonalWindows.map((window) => (
                  <div key={window.id} className="grid grid-cols-5 items-center px-4 py-3 text-sm">
                    <div className="font-medium">{window.herbType}</div>
                    <div>{window.startDate}</div>
                    <div>{window.endDate}</div>
                    <div>
                      <Switch 
                        checked={window.active} 
                        onCheckedChange={(checked) => {
                          setSeasonalWindows(seasonalWindows.map(w => 
                            w.id === window.id ? {...w, active: checked} : w
                          ));
                          saveGovernanceSettings();
                        }}
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="text-critical"
                        onClick={() => handleDeleteSeasonalWindow(window.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="bg-muted/30 p-4 rounded-md">
                <p className="text-sm text-muted-foreground mb-2">
                  Seasonal windows ensure herbs are only collected during optimal growing periods,
                  ensuring maximum potency and sustainable harvesting practices.
                </p>
                <p className="text-sm text-muted-foreground">
                  When enabled, the collection app will only allow batch creation during these periods.
                </p>
              </div>
            </TabsContent>
            
            {/* Endorsement Policies Tab */}
            <TabsContent value="endorsement" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Endorsement Policies</h3>
                <Button 
                  size="sm" 
                  className="bg-admin hover:bg-admin/90"
                  onClick={() => document.getElementById('add-policy-form').classList.toggle('hidden')}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Policy
                </Button>
              </div>
              
              {/* Add Policy Form */}
              <div id="add-policy-form" className="p-4 border rounded-md mb-4 hidden">
                <h4 className="font-medium mb-3">Add New Endorsement Policy</h4>
                <div className="grid gap-4 mb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="policy-name">Policy Name</Label>
                      <Input 
                        id="policy-name" 
                        placeholder="e.g., Standard Quality Verification" 
                        value={newEndorsementPolicy.name}
                        onChange={(e) => setNewEndorsementPolicy({...newEndorsementPolicy, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="min-endorsements">Minimum Endorsements</Label>
                      <Select 
                        value={newEndorsementPolicy.minEndorsements.toString()}
                        onValueChange={(value) => setNewEndorsementPolicy({...newEndorsementPolicy, minEndorsements: parseInt(value)})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select number" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Endorsement</SelectItem>
                          <SelectItem value="2">2 Endorsements</SelectItem>
                          <SelectItem value="3">3 Endorsements</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="required-roles">Required Roles</Label>
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        type="button" 
                        variant={newEndorsementPolicy.requiredRoles.includes("Collector") ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const roles = [...newEndorsementPolicy.requiredRoles];
                          if (roles.includes("Collector")) {
                            setNewEndorsementPolicy({...newEndorsementPolicy, requiredRoles: roles.filter(r => r !== "Collector")});
                          } else {
                            setNewEndorsementPolicy({...newEndorsementPolicy, requiredRoles: [...roles, "Collector"]});
                          }
                        }}
                      >
                        Collector
                      </Button>
                      <Button 
                        type="button" 
                        variant={newEndorsementPolicy.requiredRoles.includes("Lab") ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const roles = [...newEndorsementPolicy.requiredRoles];
                          if (roles.includes("Lab")) {
                            setNewEndorsementPolicy({...newEndorsementPolicy, requiredRoles: roles.filter(r => r !== "Lab")});
                          } else {
                            setNewEndorsementPolicy({...newEndorsementPolicy, requiredRoles: [...roles, "Lab"]});
                          }
                        }}
                      >
                        Lab
                      </Button>
                      <Button 
                        type="button" 
                        variant={newEndorsementPolicy.requiredRoles.includes("Processor") ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const roles = [...newEndorsementPolicy.requiredRoles];
                          if (roles.includes("Processor")) {
                            setNewEndorsementPolicy({...newEndorsementPolicy, requiredRoles: roles.filter(r => r !== "Processor")});
                          } else {
                            setNewEndorsementPolicy({...newEndorsementPolicy, requiredRoles: [...roles, "Processor"]});
                          }
                        }}
                      >
                        Processor
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="policy-active-status"
                      checked={newEndorsementPolicy.active}
                      onCheckedChange={(checked) => setNewEndorsementPolicy({...newEndorsementPolicy, active: checked})}
                    />
                    <Label htmlFor="policy-active-status">Active</Label>
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => document.getElementById('add-policy-form').classList.add('hidden')}
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="bg-admin hover:bg-admin/90"
                    onClick={() => {
                      handleAddEndorsementPolicy();
                      document.getElementById('add-policy-form').classList.add('hidden');
                    }}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Save Policy
                  </Button>
                </div>
              </div>
              
              <div className="rounded-md border">
                <div className="grid grid-cols-5 border-b bg-muted/50 px-4 py-3 text-sm font-medium">
                  <div>Policy Name</div>
                  <div>Required Roles</div>
                  <div>Min. Endorsements</div>
                  <div>Status</div>
                  <div>Actions</div>
                </div>
                
                {endorsementPolicies.map((policy) => (
                  <div key={policy.id} className="grid grid-cols-5 items-center px-4 py-3 text-sm">
                    <div className="font-medium">{policy.name}</div>
                    <div>{policy.requiredRoles.join(", ")}</div>
                    <div>{policy.minEndorsements}</div>
                    <div>
                      <Switch 
                        checked={policy.active} 
                        onCheckedChange={(checked) => {
                          setEndorsementPolicies(endorsementPolicies.map(p => 
                            p.id === policy.id ? {...p, active: checked} : p
                          ));
                          saveGovernanceSettings();
                        }}
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="text-critical"
                        onClick={() => handleDeleteEndorsementPolicy(policy.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="bg-muted/30 p-4 rounded-md">
                <p className="text-sm text-muted-foreground mb-2">
                  Endorsement policies define the required approvals before a batch can be finalized,
                  ensuring proper quality control and chain of custody.
                </p>
                <p className="text-sm text-muted-foreground">
                  When enabled, product finalization will require the specified number of endorsements.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Blockchain activity */}
      <Card>
        <CardHeader>
          <CardTitle>Blockchain Activity</CardTitle>
          <CardDescription>Recent transactions and network status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full rounded-md bg-muted p-6">
            <div className="flex h-full items-center justify-center">
              <p className="text-muted-foreground">Blockchain activity visualization will appear here</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}