import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Edit,
  Camera,
  Save,
  X,
  Shield,
  Key,
  Bell,
  Globe,
  Download,
  Upload,
  School,
  Award,
  BookOpen,
  TrendingUp
} from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phone: user?.phone || "",
    email: user?.email || "",
    bio: "",
    location: "",
    website: ""
  });

  const handleSave = () => {
    // In a real implementation, this would update the user profile
    console.log("Saving profile:", editForm);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditForm({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      phone: user?.phone || "",
      email: user?.email || "",
      bio: "",
      location: "",
      website: ""
    });
    setIsEditing(false);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-profile-title">Profile Settings</h1>
            <p className="text-muted-foreground">Manage your account settings and preferences</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="relative mb-4">
                      <Avatar className="w-24 h-24 mx-auto">
                        <AvatarImage src={user.profilePicture} />
                        <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <Button
                        variant="outline"
                        size="sm"
                        className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                        data-testid="button-upload-photo"
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <h2 className="text-xl font-semibold mb-1" data-testid="text-profile-name">
                      {user.firstName} {user.lastName}
                    </h2>
                    <p className="text-muted-foreground mb-2">{user.email}</p>
                    
                    <div className="flex justify-center gap-2 mb-4">
                      <Badge variant="outline">{user.role}</Badge>
                      {user.studentId && (
                        <Badge variant="outline">ID: {user.studentId}</Badge>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-lg font-semibold text-primary">{user.gpa || 0}</p>
                        <p className="text-xs text-muted-foreground">GPA</p>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-lg font-semibold text-chart-2">{user.attendance || 0}%</p>
                        <p className="text-xs text-muted-foreground">Attendance</p>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-lg font-semibold text-chart-4">{user.points || 0}</p>
                        <p className="text-xs text-muted-foreground">Points</p>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-lg font-semibold text-chart-1">{user.level || 1}</p>
                        <p className="text-xs text-muted-foreground">Level</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Profile Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="personal" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="personal" data-testid="tab-personal">Personal</TabsTrigger>
                  <TabsTrigger value="academic" data-testid="tab-academic">Academic</TabsTrigger>
                  <TabsTrigger value="security" data-testid="tab-security">Security</TabsTrigger>
                  <TabsTrigger value="preferences" data-testid="tab-preferences">Preferences</TabsTrigger>
                </TabsList>

                <TabsContent value="personal">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <User className="h-5 w-5" />
                          Personal Information
                        </CardTitle>
                        {!isEditing ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsEditing(true)}
                            data-testid="button-edit-profile"
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                        ) : (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleCancel}
                              data-testid="button-cancel-edit"
                            >
                              <X className="h-4 w-4 mr-2" />
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={handleSave}
                              data-testid="button-save-profile"
                            >
                              <Save className="h-4 w-4 mr-2" />
                              Save
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            value={editForm.firstName}
                            onChange={(e) => setEditForm(prev => ({ ...prev, firstName: e.target.value }))}
                            disabled={!isEditing}
                            data-testid="input-first-name"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            value={editForm.lastName}
                            onChange={(e) => setEditForm(prev => ({ ...prev, lastName: e.target.value }))}
                            disabled={!isEditing}
                            data-testid="input-last-name"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="email"
                            type="email"
                            value={editForm.email}
                            onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                            disabled={!isEditing}
                            className="pl-10"
                            data-testid="input-email"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="phone"
                            type="tel"
                            value={editForm.phone}
                            onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                            disabled={!isEditing}
                            className="pl-10"
                            data-testid="input-phone"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="location"
                            value={editForm.location}
                            onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                            disabled={!isEditing}
                            className="pl-10"
                            placeholder="City, Country"
                            data-testid="input-location"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="website">Website</Label>
                        <div className="relative">
                          <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="website"
                            value={editForm.website}
                            onChange={(e) => setEditForm(prev => ({ ...prev, website: e.target.value }))}
                            disabled={!isEditing}
                            className="pl-10"
                            placeholder="https://your-website.com"
                            data-testid="input-website"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea
                          id="bio"
                          value={editForm.bio}
                          onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                          disabled={!isEditing}
                          placeholder="Tell us about yourself..."
                          rows={4}
                          data-testid="textarea-bio"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="academic">
                  <div className="space-y-6">
                    {/* Academic Performance */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <School className="h-5 w-5" />
                          Academic Performance
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="text-center p-4 bg-muted/50 rounded-lg">
                            <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
                            <p className="text-2xl font-bold">{user.gpa || 0}</p>
                            <p className="text-sm text-muted-foreground">Current GPA</p>
                          </div>
                          
                          <div className="text-center p-4 bg-muted/50 rounded-lg">
                            <Calendar className="h-8 w-8 text-chart-2 mx-auto mb-2" />
                            <p className="text-2xl font-bold">{user.attendance || 0}%</p>
                            <p className="text-sm text-muted-foreground">Attendance Rate</p>
                          </div>
                          
                          <div className="text-center p-4 bg-muted/50 rounded-lg">
                            <BookOpen className="h-8 w-8 text-chart-3 mx-auto mb-2" />
                            <p className="text-2xl font-bold">8</p>
                            <p className="text-sm text-muted-foreground">Subjects Enrolled</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Academic Records */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Award className="h-5 w-5" />
                          Academic Records
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div>
                              <h4 className="font-medium">Semester 1 Results</h4>
                              <p className="text-sm text-muted-foreground">Fall 2023</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">GPA: 8.2</p>
                              <Button variant="outline" size="sm">
                                <Download className="h-4 w-4 mr-1" />
                                Download
                              </Button>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div>
                              <h4 className="font-medium">Semester 2 Results</h4>
                              <p className="text-sm text-muted-foreground">Spring 2024</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">GPA: 8.7</p>
                              <Button variant="outline" size="sm">
                                <Download className="h-4 w-4 mr-1" />
                                Download
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="security">
                  <div className="space-y-6">
                    {/* Password Settings */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Key className="h-5 w-5" />
                          Password & Security
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Current Password</Label>
                          <Input
                            id="currentPassword"
                            type="password"
                            placeholder="Enter current password"
                            data-testid="input-current-password"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="newPassword">New Password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            placeholder="Enter new password"
                            data-testid="input-new-password"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Confirm New Password</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            placeholder="Confirm new password"
                            data-testid="input-confirm-password"
                          />
                        </div>
                        
                        <Button data-testid="button-update-password">
                          Update Password
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Two-Factor Authentication */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Shield className="h-5 w-5" />
                          Two-Factor Authentication
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Authenticator App</h4>
                            <p className="text-sm text-muted-foreground">
                              Use an authenticator app to generate secure codes
                            </p>
                          </div>
                          <Button variant="outline" data-testid="button-setup-2fa">
                            Setup
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Session Management */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Active Sessions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div>
                              <h4 className="font-medium">Current Session</h4>
                              <p className="text-sm text-muted-foreground">Chrome on Windows • Active now</p>
                            </div>
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                              Current
                            </Badge>
                          </div>
                          
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div>
                              <h4 className="font-medium">Mobile App</h4>
                              <p className="text-sm text-muted-foreground">Android • Last seen 2 hours ago</p>
                            </div>
                            <Button variant="outline" size="sm" data-testid="button-revoke-session">
                              Revoke
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="preferences">
                  <div className="space-y-6">
                    {/* Notification Settings */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Bell className="h-5 w-5" />
                          Notification Preferences
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Email Notifications</h4>
                            <p className="text-sm text-muted-foreground">Receive updates via email</p>
                          </div>
                          <Button variant="outline" size="sm">Toggle</Button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Push Notifications</h4>
                            <p className="text-sm text-muted-foreground">Browser push notifications</p>
                          </div>
                          <Button variant="outline" size="sm">Toggle</Button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">SMS Notifications</h4>
                            <p className="text-sm text-muted-foreground">Important updates via SMS</p>
                          </div>
                          <Button variant="outline" size="sm">Toggle</Button>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Data Export */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Data & Privacy</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Export Data</h4>
                            <p className="text-sm text-muted-foreground">Download your account data</p>
                          </div>
                          <Button variant="outline" data-testid="button-export-data">
                            <Download className="h-4 w-4 mr-2" />
                            Export
                          </Button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">Delete Account</h4>
                            <p className="text-sm text-muted-foreground">Permanently delete your account</p>
                          </div>
                          <Button variant="destructive" data-testid="button-delete-account">
                            Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
