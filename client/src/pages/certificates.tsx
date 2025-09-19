import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Certificate } from "@shared/schema";
import { 
  Shield, 
  Search, 
  Download,
  Eye,
  Share,
  QrCode,
  CheckCircle,
  ExternalLink,
  Calendar,
  Award,
  FileText,
  Hash
} from "lucide-react";

export default function Certificates() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);

  const { data: certificates = [], isLoading } = useQuery<Certificate[]>({
    queryKey: ["/api/certificates"],
  });

  // Filter certificates
  const filteredCertificates = certificates.filter((cert) =>
    cert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleVerify = (hash: string) => {
    window.open(`/verify/${hash}`, '_blank');
  };

  const handleDownload = (certificateId: string) => {
    // In a real implementation, this would download the certificate
    console.log(`Downloading certificate ${certificateId}`);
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
            <h1 className="text-3xl font-bold mb-2" data-testid="text-certificates-title">Digital Certificates</h1>
            <p className="text-muted-foreground">Blockchain-verified academic credentials with QR verification</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Certificates</p>
                    <p className="text-2xl font-bold" data-testid="text-total-certificates">{certificates.length}</p>
                  </div>
                  <Shield className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Verified</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-verified-certificates">
                      {certificates.filter(cert => cert.isVerified).length}
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Recent</p>
                    <p className="text-2xl font-bold text-blue-600" data-testid="text-recent-certificates">
                      {certificates.filter(cert => {
                        const monthAgo = new Date();
                        monthAgo.setMonth(monthAgo.getMonth() - 1);
                        return new Date(cert.issueDate) > monthAgo;
                      }).length}
                    </p>
                  </div>
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Blockchain Secured</p>
                    <p className="text-2xl font-bold text-chart-4" data-testid="text-blockchain-certificates">
                      {certificates.length}
                    </p>
                  </div>
                  <Hash className="h-8 w-8 text-chart-4" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search certificates by title or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-certificates"
                />
              </div>
            </CardContent>
          </Card>

          {/* Certificates Grid */}
          {filteredCertificates.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No certificates found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? "Try adjusting your search terms" : "Your digital certificates will appear here"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCertificates.map((certificate) => (
                <Card key={certificate.id} className="hover-lift" data-testid={`certificate-card-${certificate.id}`}>
                  <CardContent className="p-6">
                    {/* Certificate Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Award className="h-6 w-6 text-primary" />
                        {certificate.isVerified && (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="p-2 bg-muted/50 rounded-lg">
                        <QrCode className="h-4 w-4" />
                      </div>
                    </div>

                    {/* Certificate Content */}
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold mb-2">{certificate.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                        {certificate.description}
                      </p>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Issued: {new Date(certificate.issueDate).toLocaleDateString()}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Hash className="h-4 w-4 text-muted-foreground" />
                          <span className="font-mono text-xs truncate">
                            {certificate.blockchainHash.substring(0, 16)}...
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Certificate Actions */}
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1"
                              onClick={() => setSelectedCertificate(certificate)}
                              data-testid={`button-view-${certificate.id}`}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <Award className="h-5 w-5 text-primary" />
                                {selectedCertificate?.title}
                              </DialogTitle>
                            </DialogHeader>
                            
                            {selectedCertificate && (
                              <div className="space-y-6">
                                {/* Certificate Preview */}
                                <div className="border-2 border-primary/20 rounded-lg p-8 bg-gradient-to-br from-primary/5 to-primary/10 text-center">
                                  <div className="mb-4">
                                    <Shield className="h-16 w-16 text-primary mx-auto mb-4" />
                                    <h2 className="text-2xl font-bold text-primary mb-2">
                                      {selectedCertificate.title}
                                    </h2>
                                    <p className="text-muted-foreground mb-4">
                                      {selectedCertificate.description}
                                    </p>
                                  </div>
                                  
                                  <div className="border-t border-primary/20 pt-4">
                                    <p className="text-sm text-muted-foreground">
                                      Issued on {new Date(selectedCertificate.issueDate).toLocaleDateString()}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Blockchain Hash: {selectedCertificate.blockchainHash}
                                    </p>
                                  </div>
                                </div>

                                {/* QR Code */}
                                <div className="text-center">
                                  <h4 className="font-medium mb-2">QR Code for Verification</h4>
                                  <div className="inline-block p-4 bg-white rounded-lg border">
                                    <img 
                                      src={selectedCertificate.qrCode} 
                                      alt="Certificate QR Code"
                                      className="w-32 h-32"
                                    />
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Scan to verify certificate authenticity
                                  </p>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => handleDownload(selectedCertificate.id)}
                                    className="flex-1"
                                    data-testid="button-download-certificate"
                                  >
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                  </Button>
                                  <Button
                                    variant="outline"
                                    onClick={() => handleVerify(selectedCertificate.blockchainHash)}
                                    data-testid="button-verify-certificate"
                                  >
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    Verify
                                  </Button>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>

                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDownload(certificate.id)}
                          data-testid={`button-download-${certificate.id}`}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleVerify(certificate.blockchainHash)}
                          data-testid={`button-verify-${certificate.id}`}
                        >
                          <Shield className="h-4 w-4 mr-1" />
                          Verify
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          data-testid={`button-share-${certificate.id}`}
                        >
                          <Share className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Verification Info */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Blockchain Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="p-3 bg-primary/10 rounded-lg inline-block mb-3">
                    <Hash className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-medium mb-2">SHA256 Hashing</h3>
                  <p className="text-sm text-muted-foreground">
                    Each certificate is secured with cryptographic hashing for tamper-proof verification
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="p-3 bg-green-500/10 rounded-lg inline-block mb-3">
                    <QrCode className="h-6 w-6 text-green-500" />
                  </div>
                  <h3 className="font-medium mb-2">QR Code Verification</h3>
                  <p className="text-sm text-muted-foreground">
                    Instant verification through QR codes that link to blockchain records
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="p-3 bg-blue-500/10 rounded-lg inline-block mb-3">
                    <CheckCircle className="h-6 w-6 text-blue-500" />
                  </div>
                  <h3 className="font-medium mb-2">Instant Validation</h3>
                  <p className="text-sm text-muted-foreground">
                    Employers can verify credentials instantly without contacting institutions
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
