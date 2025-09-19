import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Job } from "@shared/schema";
import { 
  Briefcase, 
  Search, 
  Filter,
  MapPin,
  DollarSign,
  Calendar,
  Building,
  Users,
  Send,
  ExternalLink,
  Clock,
  CheckCircle,
  TrendingUp
} from "lucide-react";

export default function Placements() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterLocation, setFilterLocation] = useState("all");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applicationData, setApplicationData] = useState({
    coverLetter: "",
    resumeUrl: ""
  });

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const applyMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const res = await apiRequest("POST", `/api/jobs/${jobId}/apply`, applicationData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      toast({
        title: "Application Submitted",
        description: "Your job application has been submitted successfully.",
      });
      setSelectedJob(null);
      setApplicationData({ coverLetter: "", resumeUrl: "" });
    },
    onError: (error: Error) => {
      toast({
        title: "Application Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === "all" || job.type === filterType;
    const matchesLocation = filterLocation === "all" || job.location.toLowerCase().includes(filterLocation.toLowerCase());
    
    return matchesSearch && matchesType && matchesLocation;
  });

  // Separate active and expired jobs
  const now = new Date();
  const activeJobs = filteredJobs.filter(job => new Date(job.applicationDeadline) > now && job.isActive);
  const expiredJobs = filteredJobs.filter(job => new Date(job.applicationDeadline) <= now || !job.isActive);

  const getTypeColor = (type: string) => {
    const colors = {
      FULL_TIME: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      PART_TIME: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
      INTERNSHIP: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
    };
    return colors[type as keyof typeof colors] || colors.FULL_TIME;
  };

  const isDeadlineSoon = (deadline: Date) => {
    const diffDays = (new Date(deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 7;
  };

  const handleApply = () => {
    if (selectedJob) {
      applyMutation.mutate(selectedJob.id);
    }
  };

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
            <h1 className="text-3xl font-bold mb-2" data-testid="text-placements-title">Placement Portal</h1>
            <p className="text-muted-foreground">Explore job opportunities and manage your career journey</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Jobs</p>
                    <p className="text-2xl font-bold" data-testid="text-active-jobs">{activeJobs.length}</p>
                  </div>
                  <Briefcase className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Companies</p>
                    <p className="text-2xl font-bold text-blue-600" data-testid="text-companies">
                      {new Set(jobs.map(job => job.company)).size}
                    </p>
                  </div>
                  <Building className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Applications</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-applications">12</p>
                  </div>
                  <Send className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Shortlisted</p>
                    <p className="text-2xl font-bold text-chart-4" data-testid="text-shortlisted">3</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-chart-4" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search jobs by title, company, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-jobs"
                  />
                </div>
                
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full md:w-40" data-testid="select-filter-type">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Job Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="FULL_TIME">Full Time</SelectItem>
                    <SelectItem value="PART_TIME">Part Time</SelectItem>
                    <SelectItem value="INTERNSHIP">Internship</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterLocation} onValueChange={setFilterLocation}>
                  <SelectTrigger className="w-full md:w-40" data-testid="select-filter-location">
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="bangalore">Bangalore</SelectItem>
                    <SelectItem value="mumbai">Mumbai</SelectItem>
                    <SelectItem value="delhi">Delhi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="active" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="active" data-testid="tab-active">Active Jobs</TabsTrigger>
              <TabsTrigger value="applications" data-testid="tab-applications">My Applications</TabsTrigger>
              <TabsTrigger value="saved" data-testid="tab-saved">Saved Jobs</TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              {activeJobs.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No active jobs found</h3>
                    <p className="text-muted-foreground">Try adjusting your search or filters</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {activeJobs.map((job) => (
                    <Card key={job.id} className="hover-lift" data-testid={`job-card-${job.id}`}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold mb-1">{job.title}</h3>
                            <p className="text-lg text-primary font-medium">{job.company}</p>
                          </div>
                          <Badge className={getTypeColor(job.type)}>{job.type.replace('_', ' ')}</Badge>
                        </div>

                        <div className="space-y-3 mb-4">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            <span>{job.salary}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>Apply by: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                            {isDeadlineSoon(job.applicationDeadline) && (
                              <Badge className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 ml-2">
                                <Clock className="h-3 w-3 mr-1" />
                                Soon
                              </Badge>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                          {job.description}
                        </p>

                        <div className="mb-4">
                          <h4 className="font-medium mb-2">Requirements:</h4>
                          <div className="flex flex-wrap gap-1">
                            {job.requirements.slice(0, 4).map((req, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {req}
                              </Badge>
                            ))}
                            {job.requirements.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{job.requirements.length - 4} more
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                className="flex-1" 
                                onClick={() => setSelectedJob(job)}
                                data-testid={`button-apply-${job.id}`}
                              >
                                Apply Now
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Apply for {selectedJob?.title}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label htmlFor="resumeUrl">Resume URL</Label>
                                  <Input
                                    id="resumeUrl"
                                    placeholder="https://drive.google.com/..."
                                    value={applicationData.resumeUrl}
                                    onChange={(e) => setApplicationData(prev => ({ ...prev, resumeUrl: e.target.value }))}
                                    data-testid="input-resume-url"
                                  />
                                </div>
                                
                                <div>
                                  <Label htmlFor="coverLetter">Cover Letter</Label>
                                  <Textarea
                                    id="coverLetter"
                                    placeholder="Write a brief cover letter..."
                                    rows={6}
                                    value={applicationData.coverLetter}
                                    onChange={(e) => setApplicationData(prev => ({ ...prev, coverLetter: e.target.value }))}
                                    data-testid="textarea-cover-letter"
                                  />
                                </div>
                                
                                <div className="flex gap-2 pt-4">
                                  <Button
                                    onClick={handleApply}
                                    disabled={applyMutation.isPending}
                                    className="flex-1"
                                    data-testid="button-submit-application"
                                  >
                                    {applyMutation.isPending ? "Submitting..." : "Submit Application"}
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                          
                          <Button variant="outline" size="sm" data-testid={`button-save-${job.id}`}>
                            Save
                          </Button>
                          <Button variant="outline" size="sm" data-testid={`button-details-${job.id}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="applications">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    Application History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Mock application data */}
                    <div className="border border-border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold">Software Engineer</h3>
                          <p className="text-muted-foreground">TechCorp Solutions</p>
                        </div>
                        <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                          Applied
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Applied on: March 15, 2024
                      </div>
                    </div>

                    <div className="border border-border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold">Frontend Developer</h3>
                          <p className="text-muted-foreground">Web Innovations Inc</p>
                        </div>
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                          Shortlisted
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Applied on: March 10, 2024 • Interview scheduled
                      </div>
                    </div>

                    <div className="border border-border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold">Data Analyst Intern</h3>
                          <p className="text-muted-foreground">Analytics Pro</p>
                        </div>
                        <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                          Under Review
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Applied on: March 8, 2024
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="saved">
              <Card>
                <CardContent className="p-12 text-center">
                  <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium">No saved jobs</h3>
                  <p className="text-muted-foreground">Save interesting job postings to apply later</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
