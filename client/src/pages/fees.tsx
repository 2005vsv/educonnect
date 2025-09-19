import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Fee } from "@shared/schema";
import { 
  CreditCard, 
  DollarSign, 
  Calendar, 
  Search, 
  Filter,
  Download,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export default function Fees() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");

  const { data: fees = [], isLoading } = useQuery<Fee[]>({
    queryKey: ["/api/fees"],
  });

  const payFeeMutation = useMutation({
    mutationFn: async (feeId: string) => {
      const res = await apiRequest("POST", `/api/fees/${feeId}/pay`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees"] });
      toast({
        title: "Payment Successful",
        description: "Your fee payment has been processed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Filter fees based on search and filters
  const filteredFees = fees.filter((fee) => {
    const matchesSearch = fee.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         fee.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === "all" || 
                         (filterStatus === "paid" && fee.isPaid) ||
                         (filterStatus === "pending" && !fee.isPaid) ||
                         (filterStatus === "overdue" && !fee.isPaid && new Date(fee.dueDate) < new Date());
    
    const matchesType = filterType === "all" || fee.type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Calculate totals
  const totalAmount = fees.reduce((sum, fee) => sum + fee.amount, 0);
  const paidAmount = fees.filter(f => f.isPaid).reduce((sum, fee) => sum + fee.amount, 0);
  const pendingAmount = fees.filter(f => !f.isPaid).reduce((sum, fee) => sum + fee.amount, 0);
  const overdueAmount = fees.filter(f => !f.isPaid && new Date(f.dueDate) < new Date()).reduce((sum, fee) => sum + fee.amount, 0);

  const handlePayment = (feeId: string) => {
    payFeeMutation.mutate(feeId);
  };

  const getStatusBadge = (fee: Fee) => {
    if (fee.isPaid) {
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
        <CheckCircle className="w-3 h-3 mr-1" />
        Paid
      </Badge>;
    }
    
    const isOverdue = new Date(fee.dueDate) < new Date();
    if (isOverdue) {
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
        <AlertCircle className="w-3 h-3 mr-1" />
        Overdue
      </Badge>;
    }
    
    return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
      <Clock className="w-3 h-3 mr-1" />
      Pending
    </Badge>;
  };

  const getTypeColor = (type: string) => {
    const colors = {
      TUITION: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      HOSTEL: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
      LIBRARY: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
      EXAM: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
      MISCELLANEOUS: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400"
    };
    return colors[type as keyof typeof colors] || colors.MISCELLANEOUS;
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
            <h1 className="text-3xl font-bold mb-2" data-testid="text-fees-title">Fee Management</h1>
            <p className="text-muted-foreground">Manage your fees and payments</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Fees</p>
                    <p className="text-2xl font-bold" data-testid="text-total-fees">₹{totalAmount.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Paid Amount</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-paid-amount">₹{paidAmount.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending Amount</p>
                    <p className="text-2xl font-bold text-yellow-600" data-testid="text-pending-amount">₹{pendingAmount.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-yellow-500/10 rounded-lg">
                    <Clock className="h-6 w-6 text-yellow-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Overdue Amount</p>
                    <p className="text-2xl font-bold text-red-600" data-testid="text-overdue-amount">₹{overdueAmount.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-lg">
                    <AlertCircle className="h-6 w-6 text-red-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters and Search */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search fees by description or type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-fees"
                  />
                </div>
                
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full md:w-40" data-testid="select-filter-status">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full md:w-40" data-testid="select-filter-type">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="TUITION">Tuition</SelectItem>
                    <SelectItem value="HOSTEL">Hostel</SelectItem>
                    <SelectItem value="LIBRARY">Library</SelectItem>
                    <SelectItem value="EXAM">Exam</SelectItem>
                    <SelectItem value="MISCELLANEOUS">Miscellaneous</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Fees List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Fee Details ({filteredFees.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredFees.length === 0 ? (
                <div className="text-center py-8">
                  <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium">No fees found</h3>
                  <p className="text-muted-foreground">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredFees.map((fee) => (
                    <div
                      key={fee.id}
                      className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                      data-testid={`fee-item-${fee.id}`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-medium">{fee.description}</h3>
                            <Badge className={getTypeColor(fee.type)}>{fee.type}</Badge>
                            {getStatusBadge(fee)}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                            <div>
                              <span className="font-medium">Amount:</span> ₹{fee.amount.toLocaleString()}
                            </div>
                            <div>
                              <span className="font-medium">Due Date:</span> {new Date(fee.dueDate).toLocaleDateString()}
                            </div>
                            <div>
                              <span className="font-medium">Semester:</span> {fee.semester}
                            </div>
                            <div>
                              <span className="font-medium">Academic Year:</span> {fee.academicYear}
                            </div>
                          </div>
                          
                          {fee.isPaid && fee.paidAt && (
                            <p className="text-sm text-green-600 mt-2">
                              Paid on {new Date(fee.paidAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>

                        <div className="flex gap-2">
                          {!fee.isPaid && (
                            <Button
                              onClick={() => handlePayment(fee.id)}
                              disabled={payFeeMutation.isPending}
                              className="w-full md:w-auto"
                              data-testid={`button-pay-${fee.id}`}
                            >
                              {payFeeMutation.isPending ? "Processing..." : "Pay Now"}
                            </Button>
                          )}
                          
                          <Button variant="outline" size="sm" data-testid={`button-download-${fee.id}`}>
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
