import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Exam } from "@shared/schema";
import { 
  FileText, 
  Calendar, 
  Clock, 
  MapPin, 
  Search,
  Filter,
  BookOpen,
  Award,
  TrendingUp,
  AlertCircle
} from "lucide-react";

export default function Exams() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSemester, setFilterSemester] = useState("all");
  const [filterType, setFilterType] = useState("all");

  const { data: exams = [], isLoading } = useQuery<Exam[]>({
    queryKey: ["/api/exams"],
  });

  // Filter exams based on search and filters
  const filteredExams = exams.filter((exam) => {
    const matchesSearch = exam.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exam.venue.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSemester = filterSemester === "all" || exam.semester === filterSemester;
    const matchesType = filterType === "all" || exam.type === filterType;
    
    return matchesSearch && matchesSemester && matchesType;
  });

  // Separate upcoming and past exams
  const now = new Date();
  const upcomingExams = filteredExams.filter(exam => new Date(exam.date) > now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const pastExams = filteredExams.filter(exam => new Date(exam.date) <= now)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getTypeColor = (type: string) => {
    const colors = {
      MIDTERM: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      FINAL: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
      QUIZ: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
      PRACTICAL: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
    };
    return colors[type as keyof typeof colors] || colors.QUIZ;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const isExamSoon = (examDate: Date) => {
    const diffHours = (new Date(examDate).getTime() - now.getTime()) / (1000 * 60 * 60);
    return diffHours <= 24;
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
            <h1 className="text-3xl font-bold mb-2" data-testid="text-exams-title">Examinations</h1>
            <p className="text-muted-foreground">View exam schedules, results, and manage your academic calendar</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Exams</p>
                    <p className="text-2xl font-bold" data-testid="text-total-exams">{exams.length}</p>
                  </div>
                  <FileText className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Upcoming</p>
                    <p className="text-2xl font-bold text-blue-600" data-testid="text-upcoming-exams">{upcomingExams.length}</p>
                  </div>
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-completed-exams">{pastExams.length}</p>
                  </div>
                  <Award className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Average Score</p>
                    <p className="text-2xl font-bold text-chart-4" data-testid="text-avg-score">85%</p>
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
                    placeholder="Search exams by subject or venue..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-exams"
                  />
                </div>
                
                <Select value={filterSemester} onValueChange={setFilterSemester}>
                  <SelectTrigger className="w-full md:w-40" data-testid="select-filter-semester">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Semester" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Semesters</SelectItem>
                    <SelectItem value="Spring 2024">Spring 2024</SelectItem>
                    <SelectItem value="Fall 2023">Fall 2023</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full md:w-40" data-testid="select-filter-type">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="MIDTERM">Midterm</SelectItem>
                    <SelectItem value="FINAL">Final</SelectItem>
                    <SelectItem value="QUIZ">Quiz</SelectItem>
                    <SelectItem value="PRACTICAL">Practical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="upcoming" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">Upcoming Exams</TabsTrigger>
              <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
              <TabsTrigger value="timetable" data-testid="tab-timetable">Full Timetable</TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming">
              {upcomingExams.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No upcoming exams</h3>
                    <p className="text-muted-foreground">You're all caught up with your exam schedule!</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {upcomingExams.map((exam) => (
                    <Card key={exam.id} className="hover-lift" data-testid={`exam-card-${exam.id}`}>
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-xl font-semibold">{exam.subject}</h3>
                              <Badge className={getTypeColor(exam.type)}>{exam.type}</Badge>
                              {isExamSoon(exam.date) && (
                                <Badge className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
                                  <AlertCircle className="h-3 w-3 mr-1" />
                                  Soon
                                </Badge>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span>{new Date(exam.date).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span>{new Date(exam.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span>{exam.venue}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span>{formatDuration(exam.duration)}</span>
                              </div>
                            </div>
                            
                            <div className="mt-3 text-sm text-muted-foreground">
                              <span className="font-medium">Total Marks:</span> {exam.totalMarks} | 
                              <span className="font-medium"> Passing:</span> {exam.passingMarks} | 
                              <span className="font-medium"> Semester:</span> {exam.semester}
                            </div>
                            
                            {exam.instructions && (
                              <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                                <p className="text-sm"><strong>Instructions:</strong> {exam.instructions}</p>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex flex-col gap-2 lg:items-end">
                            <Button variant="outline" size="sm" data-testid={`button-details-${exam.id}`}>
                              View Details
                            </Button>
                            <Button variant="outline" size="sm" data-testid={`button-calendar-${exam.id}`}>
                              Add to Calendar
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="completed">
              {pastExams.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No completed exams</h3>
                    <p className="text-muted-foreground">Your completed exams will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pastExams.map((exam) => (
                    <Card key={exam.id} className="hover-lift opacity-75" data-testid={`completed-exam-${exam.id}`}>
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-xl font-semibold">{exam.subject}</h3>
                              <Badge className={getTypeColor(exam.type)}>{exam.type}</Badge>
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                Completed
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                <span>{new Date(exam.date).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                <span>{exam.venue}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                <span>{formatDuration(exam.duration)}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Award className="h-4 w-4" />
                                <span>Result: Pending</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2 lg:items-end">
                            <Button variant="outline" size="sm" data-testid={`button-result-${exam.id}`}>
                              View Result
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="timetable">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Complete Exam Timetable
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {filteredExams.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium">No exams found</h3>
                      <p className="text-muted-foreground">Try adjusting your search or filters</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left p-3 font-medium">Subject</th>
                            <th className="text-left p-3 font-medium">Type</th>
                            <th className="text-left p-3 font-medium">Date & Time</th>
                            <th className="text-left p-3 font-medium">Venue</th>
                            <th className="text-left p-3 font-medium">Duration</th>
                            <th className="text-left p-3 font-medium">Marks</th>
                            <th className="text-left p-3 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredExams.map((exam) => (
                            <tr key={exam.id} className="border-b border-border hover:bg-accent/50">
                              <td className="p-3 font-medium">{exam.subject}</td>
                              <td className="p-3">
                                <Badge className={getTypeColor(exam.type)} variant="outline">
                                  {exam.type}
                                </Badge>
                              </td>
                              <td className="p-3">
                                <div>
                                  <div>{new Date(exam.date).toLocaleDateString()}</div>
                                  <div className="text-sm text-muted-foreground">
                                    {new Date(exam.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">{exam.venue}</td>
                              <td className="p-3">{formatDuration(exam.duration)}</td>
                              <td className="p-3">{exam.totalMarks}</td>
                              <td className="p-3">
                                {new Date(exam.date) > now ? (
                                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                    Upcoming
                                  </Badge>
                                ) : (
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                    Completed
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
