import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  BookOpen, 
  Briefcase, 
  Award,
  Plus,
  Settings,
  BarChart3,
  UserCheck,
  Building,
  Calendar,
  FileText,
  Shield,
  Edit,
  Trash2,
  Eye
} from "lucide-react";

export default function Admin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("overview");

  // Redirect if not admin
  if (user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <Card>
              <CardContent className="p-12 text-center">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">Access Denied</h3>
                <p className="text-muted-foreground">You don't have permission to access this page</p>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  const { data: systemStats, isLoading } = useQuery({
    queryKey: ["/api/analytics/system"],
    enabled: user?.role === 'ADMIN'
  });

  // Form states for creating new entities
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    totalCopies: 1,
    description: "",
    publishedYear: new Date().getFullYear()
  });

  const [newJob, setNewJob] = useState({
    title: "",
    company: "",
    description: "",
    requirements: "",
    salary: "",
    location: "",
    type: "FULL_TIME",
    applicationDeadline: ""
  });

  const [newFee, setNewFee] = useState({
    userId: "",
    type: "TUITION",
    amount: 0,
    dueDate: "",
    description: "",
    semester: "",
    academicYear: ""
  });

  const [newCertificate, setCertificate] = useState({
    userId: "",
    title: "",
    description: "",
    issueDate: ""
  });

  // Mutations
  const createBookMutation = useMutation({
    mutationFn: async (bookData: typeof newBook) => {
      const res = await apiRequest("POST", "/api/books", bookData);
      return await res.json();
    },
    onSuccess: () => {
      toast({ title: "Book created successfully" });
      setNewBook({
        title: "", author: "", isbn: "", category: "", 
        totalCopies: 1, description: "", publishedYear: new Date().getFullYear()
      });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create book", description: error.message, variant: "destructive" });
    }
  });

  const createJobMutation = useMutation({
    mutationFn: async (jobData: typeof newJob) => {
      const res = await apiRequest("POST", "/api/jobs", {
        ...jobData,
        requirements: jobData.requirements.split(',').map(req => req.trim())
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({ title: "Job posting created successfully" });
      setNewJob({
        title: "", company: "", description: "", requirements: "",
        salary: "", location: "", type: "FULL_TIME", applicationDeadline: ""
      });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create job", description: error.message, variant: "destructive" });
    }
  });

  const createFeeMutation = useMutation({
    mutationFn: async (feeData: typeof newFee) => {
      const res = await apiRequest("POST", "/api/fees", feeData);
      return await res.json();
    },
    onSuccess: () => {
      toast({ title: "Fee created successfully" });
      setNewFee({
        userId: "", type: "TUITION", amount: 0, dueDate: "",
        description: "", semester: "", academicYear: ""
      });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create fee", description: error.message, variant: "destructive" });
    }
  });

  const issueCertificateMutation = useMutation({
    mutationFn: async (certData: typeof newCertificate) => {
      const res = await apiRequest("POST", "/api/certificates/issue", certData);
      return await res.json();
    },
    onSuccess: () => {
      toast({ title: "Certificate issued successfully" });
      setCertificate({ userId: "", title: "", description: "", issueDate: "" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to issue certificate", description: error.message, variant: "destructive" });
    }
  });

  if (isLoading) {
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
            <h1 className="text-3xl font-bold mb-2" data-testid="text-admin-title">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage the student portal system and content</p>
          </div>

          {/* System Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                    <p className="text-2xl font-bold" data-testid="text-total-students">1,247</p>
                  </div>
                  <Users className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Library Books</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-library-books">5,432</p>
                  </div>
                  <BookOpen className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Job Postings</p>
                    <p className="text-2xl font-bold text-blue-600" data-testid="text-job-postings">89</p>
                  </div>
                  <Briefcase className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Certificates</p>
                    <p className="text-2xl font-bold text-chart-4" data-testid="text-certificates">342</p>
                  </div>
                  <Shield className="h-8 w-8 text-chart-4" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="books" data-testid="tab-books">Books</TabsTrigger>
              <TabsTrigger value="jobs" data-testid="tab-jobs">Jobs</TabsTrigger>
              <TabsTrigger value="fees" data-testid="tab-fees">Fees</TabsTrigger>
              <TabsTrigger value="certificates" data-testid="tab-certificates">Certificates</TabsTrigger>
              <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      System Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <UserCheck className="h-5 w-5 text-green-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">New student registration</p>
                          <p className="text-xs text-muted-foreground">2 minutes ago</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <BookOpen className="h-5 w-5 text-blue-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Book borrowed: "Data Structures"</p>
                          <p className="text-xs text-muted-foreground">5 minutes ago</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <Shield className="h-5 w-5 text-purple-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Certificate issued</p>
                          <p className="text-xs text-muted-foreground">15 minutes ago</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle>System Health</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Database Status</span>
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                          Healthy
                        </Badge>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">API Response Time</span>
                        <span className="text-sm font-medium">127ms</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Active Sessions</span>
                        <span className="text-sm font-medium">89</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Storage Used</span>
                        <span className="text-sm font-medium">2.1 GB / 10 GB</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="books">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5" />
                        Library Management
                      </CardTitle>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button data-testid="button-add-book">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Book
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Add New Book</DialogTitle>
                          </DialogHeader>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="title">Title</Label>
                              <Input
                                id="title"
                                value={newBook.title}
                                onChange={(e) => setNewBook(prev => ({ ...prev, title: e.target.value }))}
                                data-testid="input-book-title"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="author">Author</Label>
                              <Input
                                id="author"
                                value={newBook.author}
                                onChange={(e) => setNewBook(prev => ({ ...prev, author: e.target.value }))}
                                data-testid="input-book-author"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="isbn">ISBN</Label>
                              <Input
                                id="isbn"
                                value={newBook.isbn}
                                onChange={(e) => setNewBook(prev => ({ ...prev, isbn: e.target.value }))}
                                data-testid="input-book-isbn"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="category">Category</Label>
                              <Input
                                id="category"
                                value={newBook.category}
                                onChange={(e) => setNewBook(prev => ({ ...prev, category: e.target.value }))}
                                data-testid="input-book-category"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="totalCopies">Total Copies</Label>
                              <Input
                                id="totalCopies"
                                type="number"
                                value={newBook.totalCopies}
                                onChange={(e) => setNewBook(prev => ({ ...prev, totalCopies: parseInt(e.target.value) }))}
                                data-testid="input-book-copies"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="publishedYear">Published Year</Label>
                              <Input
                                id="publishedYear"
                                type="number"
                                value={newBook.publishedYear}
                                onChange={(e) => setNewBook(prev => ({ ...prev, publishedYear: parseInt(e.target.value) }))}
                                data-testid="input-book-year"
                              />
                            </div>
                            
                            <div className="col-span-2 space-y-2">
                              <Label htmlFor="description">Description</Label>
                              <Textarea
                                id="description"
                                value={newBook.description}
                                onChange={(e) => setNewBook(prev => ({ ...prev, description: e.target.value }))}
                                data-testid="textarea-book-description"
                              />
                            </div>
                          </div>
                          
                          <Button
                            onClick={() => createBookMutation.mutate(newBook)}
                            disabled={createBookMutation.isPending}
                            className="w-full"
                            data-testid="button-save-book"
                          >
                            {createBookMutation.isPending ? "Creating..." : "Create Book"}
                          </Button>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Book management interface would be displayed here</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="jobs">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Briefcase className="h-5 w-5" />
                      Job Postings
                    </CardTitle>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button data-testid="button-add-job">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Job
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Create Job Posting</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="jobTitle">Job Title</Label>
                              <Input
                                id="jobTitle"
                                value={newJob.title}
                                onChange={(e) => setNewJob(prev => ({ ...prev, title: e.target.value }))}
                                data-testid="input-job-title"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="company">Company</Label>
                              <Input
                                id="company"
                                value={newJob.company}
                                onChange={(e) => setNewJob(prev => ({ ...prev, company: e.target.value }))}
                                data-testid="input-job-company"
                              />
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="jobDescription">Description</Label>
                            <Textarea
                              id="jobDescription"
                              value={newJob.description}
                              onChange={(e) => setNewJob(prev => ({ ...prev, description: e.target.value }))}
                              data-testid="textarea-job-description"
                            />
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="salary">Salary</Label>
                              <Input
                                id="salary"
                                value={newJob.salary}
                                onChange={(e) => setNewJob(prev => ({ ...prev, salary: e.target.value }))}
                                placeholder="$50,000 - $70,000"
                                data-testid="input-job-salary"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="location">Location</Label>
                              <Input
                                id="location"
                                value={newJob.location}
                                onChange={(e) => setNewJob(prev => ({ ...prev, location: e.target.value }))}
                                data-testid="input-job-location"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="jobType">Job Type</Label>
                              <Select
                                value={newJob.type}
                                onValueChange={(value) => setNewJob(prev => ({ ...prev, type: value }))}
                              >
                                <SelectTrigger data-testid="select-job-type">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="FULL_TIME">Full Time</SelectItem>
                                  <SelectItem value="PART_TIME">Part Time</SelectItem>
                                  <SelectItem value="INTERNSHIP">Internship</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="requirements">Requirements (comma-separated)</Label>
                              <Textarea
                                id="requirements"
                                value={newJob.requirements}
                                onChange={(e) => setNewJob(prev => ({ ...prev, requirements: e.target.value }))}
                                placeholder="JavaScript, React, Node.js"
                                data-testid="textarea-job-requirements"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="deadline">Application Deadline</Label>
                              <Input
                                id="deadline"
                                type="datetime-local"
                                value={newJob.applicationDeadline}
                                onChange={(e) => setNewJob(prev => ({ ...prev, applicationDeadline: e.target.value }))}
                                data-testid="input-job-deadline"
                              />
                            </div>
                          </div>
                        </div>
                        
                        <Button
                          onClick={() => createJobMutation.mutate(newJob)}
                          disabled={createJobMutation.isPending}
                          className="w-full"
                          data-testid="button-save-job"
                        >
                          {createJobMutation.isPending ? "Creating..." : "Create Job Posting"}
                        </Button>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Job management interface would be displayed here</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="fees">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Fee Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Fee management interface would be displayed here</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="certificates">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Certificate Management
                    </CardTitle>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button data-testid="button-issue-certificate">
                          <Plus className="h-4 w-4 mr-2" />
                          Issue Certificate
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Issue New Certificate</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="certUserId">Student ID</Label>
                            <Input
                              id="certUserId"
                              value={newCertificate.userId}
                              onChange={(e) => setCertificate(prev => ({ ...prev, userId: e.target.value }))}
                              placeholder="Enter student ID"
                              data-testid="input-cert-user-id"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="certTitle">Certificate Title</Label>
                            <Input
                              id="certTitle"
                              value={newCertificate.title}
                              onChange={(e) => setCertificate(prev => ({ ...prev, title: e.target.value }))}
                              placeholder="e.g., Bachelor of Computer Science"
                              data-testid="input-cert-title"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="certDescription">Description</Label>
                            <Textarea
                              id="certDescription"
                              value={newCertificate.description}
                              onChange={(e) => setCertificate(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Certificate description"
                              data-testid="textarea-cert-description"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="certIssueDate">Issue Date</Label>
                            <Input
                              id="certIssueDate"
                              type="date"
                              value={newCertificate.issueDate}
                              onChange={(e) => setCertificate(prev => ({ ...prev, issueDate: e.target.value }))}
                              data-testid="input-cert-issue-date"
                            />
                          </div>
                        </div>
                        
                        <Button
                          onClick={() => issueCertificateMutation.mutate(newCertificate)}
                          disabled={issueCertificateMutation.isPending}
                          className="w-full"
                          data-testid="button-save-certificate"
                        >
                          {issueCertificateMutation.isPending ? "Issuing..." : "Issue Certificate"}
                        </Button>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Certificate management interface would be displayed here</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    System Settings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">General Settings</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Maintenance Mode</span>
                            <Button variant="outline" size="sm">Toggle</Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Auto Backup</span>
                            <Button variant="outline" size="sm">Configure</Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Email Notifications</span>
                            <Button variant="outline" size="sm">Settings</Button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Security Settings</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">2FA Requirement</span>
                            <Button variant="outline" size="sm">Configure</Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Session Timeout</span>
                            <Button variant="outline" size="sm">Edit</Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">API Rate Limiting</span>
                            <Button variant="outline" size="sm">Configure</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
