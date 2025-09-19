import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Hostel, HostelAllocation } from "@shared/schema";
import { 
  Bed, 
  Users, 
  MapPin, 
  Phone,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  BookOpen as Study,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export default function HostelPage() {
  const { data: hostels = [], isLoading: loadingHostels } = useQuery<Hostel[]>({
    queryKey: ["/api/hostels"],
  });

  const { data: allocation, isLoading: loadingAllocation } = useQuery<HostelAllocation>({
    queryKey: ["/api/hostel/my-allocation"],
  });

  const getFacilityIcon = (facility: string) => {
    const facilityIcons: Record<string, React.ElementType> = {
      "Wi-Fi": Wifi,
      "Laundry": Users,
      "Cafeteria": Coffee,
      "Gym": Dumbbell,
      "Study Hall": Study,
      "Parking": Car,
      "Security": Shield
    };
    return facilityIcons[facility] || Shield;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      ACTIVE: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
      REQUESTED: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
      REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
    };
    return colors[status as keyof typeof colors] || colors.PENDING;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE': return CheckCircle;
      case 'REJECTED': return AlertCircle;
      default: return Clock;
    }
  };

  if (loadingHostels || loadingAllocation) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-hostel-title">Hostel Management</h1>
            <p className="text-muted-foreground">View your hostel allocation and request changes</p>
          </div>

          {/* Current Allocation */}
          {allocation ? (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bed className="h-5 w-5" />
                  Current Allocation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-medium mb-1">Room Number</h3>
                    <p className="text-2xl font-bold text-primary" data-testid="text-room-number">{allocation.roomNumber}</p>
                  </div>
                  
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-medium mb-1">Hostel</h3>
                    <p className="text-lg font-medium">
                      {hostels.find(h => h.id === allocation.hostelId)?.name || "Unknown"}
                    </p>
                  </div>
                  
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-medium mb-1">Status</h3>
                    <div className="flex items-center gap-2">
                      {(() => {
                        const StatusIcon = getStatusIcon(allocation.status);
                        return <StatusIcon className="h-4 w-4" />;
                      })()}
                      <Badge className={getStatusColor(allocation.status)}>
                        {allocation.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-medium mb-1">Academic Year</h3>
                    <p className="text-lg font-medium">{allocation.academicYear}</p>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="text-sm text-muted-foreground">
                      <strong>Allocated on:</strong> {new Date(allocation.allocatedAt).toLocaleDateString()}
                    </div>
                    {allocation.status === 'ACTIVE' && (
                      <Button variant="outline" data-testid="button-request-change">
                        Request Room Change
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="mb-8">
              <CardContent className="p-12 text-center">
                <Bed className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No Hostel Allocation</h3>
                <p className="text-muted-foreground mb-4">You don't have a hostel room allocated yet</p>
                <Button data-testid="button-request-allocation">Request Hostel Allocation</Button>
              </CardContent>
            </Card>
          )}

          {/* Hostel Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {hostels.map((hostel) => (
              <Card key={hostel.id} className="hover-lift" data-testid={`hostel-card-${hostel.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bed className="h-5 w-5 text-primary" />
                    {hostel.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Occupancy Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-2xl font-bold text-primary">{hostel.totalRooms}</p>
                      <p className="text-sm text-muted-foreground">Total Rooms</p>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-2xl font-bold text-chart-1">{hostel.occupiedRooms}</p>
                      <p className="text-sm text-muted-foreground">Occupied</p>
                    </div>
                  </div>

                  {/* Occupancy Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Occupancy Rate</span>
                      <span>{Math.round((hostel.occupiedRooms / hostel.totalRooms) * 100)}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(hostel.occupiedRooms / hostel.totalRooms) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Warden Info */}
                  <div className="mb-6 p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Users className="h-4 w-4" />
                      <span className="font-medium">Warden</span>
                    </div>
                    <p className="text-sm">{hostel.warden}</p>
                  </div>

                  {/* Facilities */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Facilities
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {hostel.facilities.map((facility, index) => {
                        const FacilityIcon = getFacilityIcon(facility);
                        return (
                          <div 
                            key={index}
                            className="flex items-center gap-2 p-2 bg-muted/30 rounded text-sm"
                          >
                            <FacilityIcon className="h-3 w-3 text-muted-foreground" />
                            <span>{facility}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-6 pt-6 border-t border-border">
                    {allocation?.hostelId === hostel.id ? (
                      <Badge className="w-full justify-center bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Your Current Hostel
                      </Badge>
                    ) : (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        disabled={hostel.occupiedRooms >= hostel.totalRooms}
                        data-testid={`button-select-hostel-${hostel.id}`}
                      >
                        {hostel.occupiedRooms >= hostel.totalRooms ? "Full" : "Request Transfer"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Emergency Contacts */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Emergency Contacts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-medium mb-2">Hostel Office</h3>
                  <p className="text-sm text-muted-foreground mb-2">For general inquiries and room issues</p>
                  <p className="font-mono text-sm">+91-XXX-XXX-XXXX</p>
                </div>
                
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-medium mb-2">Security</h3>
                  <p className="text-sm text-muted-foreground mb-2">24/7 security assistance</p>
                  <p className="font-mono text-sm">+91-XXX-XXX-XXXX</p>
                </div>
                
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-medium mb-2">Maintenance</h3>
                  <p className="text-sm text-muted-foreground mb-2">For repairs and maintenance requests</p>
                  <p className="font-mono text-sm">+91-XXX-XXX-XXXX</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
