import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Book, BorrowRecord } from "@shared/schema";
import { 
  Book as BookIcon, 
  Search, 
  BookOpen, 
  Calendar, 
  User,
  QrCode,
  ArrowLeft,
  Clock,
  CheckCircle
} from "lucide-react";

interface BookWithRecord extends BorrowRecord {
  book?: Book;
}

export default function Library() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const { data: books = [], isLoading: loadingBooks } = useQuery<Book[]>({
    queryKey: ["/api/books"],
  });

  const { data: myBooks = [], isLoading: loadingMyBooks } = useQuery<BookWithRecord[]>({
    queryKey: ["/api/library/my-books"],
  });

  const borrowMutation = useMutation({
    mutationFn: async (bookId: string) => {
      const res = await apiRequest("POST", `/api/books/${bookId}/borrow`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/library/my-books"] });
      toast({
        title: "Book Borrowed",
        description: "The book has been borrowed successfully.",
      });
      setSelectedBook(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Borrow Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const returnMutation = useMutation({
    mutationFn: async (bookId: string) => {
      const res = await apiRequest("POST", `/api/books/${bookId}/return`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/library/my-books"] });
      toast({
        title: "Book Returned",
        description: "The book has been returned successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Return Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Filter books based on search
  const filteredBooks = books.filter((book) =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentlyBorrowed = myBooks.filter(record => !record.isReturned);
  const returnedBooks = myBooks.filter(record => record.isReturned);

  const handleBorrow = (bookId: string) => {
    borrowMutation.mutate(bookId);
  };

  const handleReturn = (bookId: string) => {
    returnMutation.mutate(bookId);
  };

  const isOverdue = (dueDate: Date) => {
    return new Date(dueDate) < new Date();
  };

  if (selectedBook) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={() => setSelectedBook(null)}
                className="mb-4"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Library
              </Button>
            </div>

            <Card className="max-w-4xl mx-auto">
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Book Cover Placeholder */}
                  <div className="md:col-span-1">
                    <div className="aspect-[3/4] bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center border">
                      <BookIcon className="h-16 w-16 text-primary" />
                    </div>
                    <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <QrCode className="h-4 w-4" />
                        <span className="text-sm font-medium">QR Code</span>
                      </div>
                      <div className="bg-white p-2 rounded border inline-block">
                        <div className="w-20 h-20 bg-black/10 flex items-center justify-center text-xs">
                          QR: {selectedBook.qrCode}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Book Details */}
                  <div className="md:col-span-2">
                    <div className="mb-6">
                      <h1 className="text-3xl font-bold mb-2" data-testid="text-book-title">{selectedBook.title}</h1>
                      <p className="text-xl text-muted-foreground mb-4">by {selectedBook.author}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Badge variant="outline">{selectedBook.category}</Badge>
                        <Badge variant="outline">ISBN: {selectedBook.isbn}</Badge>
                        {selectedBook.publishedYear && (
                          <Badge variant="outline">{selectedBook.publishedYear}</Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h3 className="font-medium mb-1">Total Copies</h3>
                        <p className="text-2xl font-bold">{selectedBook.totalCopies}</p>
                      </div>
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <h3 className="font-medium mb-1">Available</h3>
                        <p className={`text-2xl font-bold ${selectedBook.availableCopies > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedBook.availableCopies}
                        </p>
                      </div>
                    </div>

                    {selectedBook.description && (
                      <div className="mb-6">
                        <h3 className="font-medium mb-2">Description</h3>
                        <p className="text-muted-foreground">{selectedBook.description}</p>
                      </div>
                    )}

                    <div className="flex gap-4">
                      <Button
                        onClick={() => handleBorrow(selectedBook.id)}
                        disabled={selectedBook.availableCopies === 0 || borrowMutation.isPending}
                        className="flex-1"
                        data-testid="button-borrow-book"
                      >
                        {borrowMutation.isPending ? "Borrowing..." : "Borrow Book"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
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
            <h1 className="text-3xl font-bold mb-2" data-testid="text-library-title">Library</h1>
            <p className="text-muted-foreground">Browse books, manage borrowings, and scan QR codes</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Books</p>
                    <p className="text-2xl font-bold" data-testid="text-total-books">{books.length}</p>
                  </div>
                  <BookIcon className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Currently Borrowed</p>
                    <p className="text-2xl font-bold text-blue-600" data-testid="text-borrowed-books">{currentlyBorrowed.length}</p>
                  </div>
                  <BookOpen className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Returned</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-returned-books">{returnedBooks.length}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                    <p className="text-2xl font-bold text-red-600" data-testid="text-overdue-books">
                      {currentlyBorrowed.filter(book => isOverdue(book.dueDate)).length}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="browse" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="browse" data-testid="tab-browse">Browse Books</TabsTrigger>
              <TabsTrigger value="my-books" data-testid="tab-my-books">My Books</TabsTrigger>
            </TabsList>

            <TabsContent value="browse">
              {/* Search */}
              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search books by title, author, or category..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-books"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Books Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {loadingBooks ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-4">
                        <div className="h-40 bg-muted rounded mb-4"></div>
                        <div className="h-4 bg-muted rounded mb-2"></div>
                        <div className="h-3 bg-muted rounded"></div>
                      </CardContent>
                    </Card>
                  ))
                ) : filteredBooks.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <BookIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No books found</h3>
                    <p className="text-muted-foreground">Try adjusting your search terms</p>
                  </div>
                ) : (
                  filteredBooks.map((book) => (
                    <Card
                      key={book.id}
                      className="hover-lift cursor-pointer transition-all"
                      onClick={() => setSelectedBook(book)}
                      data-testid={`book-card-${book.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="aspect-[3/4] bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center mb-4">
                          <BookIcon className="h-8 w-8 text-primary" />
                        </div>
                        
                        <h3 className="font-medium mb-1 line-clamp-2">{book.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">by {book.author}</p>
                        
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="text-xs">{book.category}</Badge>
                          <span className={`text-xs ${book.availableCopies > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {book.availableCopies}/{book.totalCopies} available
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="my-books">
              {loadingMyBooks ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : myBooks.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No books borrowed</h3>
                    <p className="text-muted-foreground">Start borrowing books from the Browse tab</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* Currently Borrowed */}
                  {currentlyBorrowed.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          Currently Borrowed ({currentlyBorrowed.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {currentlyBorrowed.map((record) => (
                            <div
                              key={record.id}
                              className="border border-border rounded-lg p-4"
                              data-testid={`borrowed-book-${record.id}`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <h3 className="font-medium">{record.book?.title || "Unknown Title"}</h3>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    by {record.book?.author || "Unknown Author"}
                                  </p>
                                  
                                  <div className="flex items-center gap-4 text-sm">
                                    <div className="flex items-center gap-1">
                                      <Calendar className="h-4 w-4" />
                                      <span>Borrowed: {new Date(record.borrowDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Clock className="h-4 w-4" />
                                      <span className={isOverdue(record.dueDate) ? "text-red-600" : ""}>
                                        Due: {new Date(record.dueDate).toLocaleDateString()}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  {isOverdue(record.dueDate) && (
                                    <Badge className="mt-2 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
                                      Overdue
                                    </Badge>
                                  )}
                                </div>
                                
                                <Button
                                  onClick={() => handleReturn(record.bookId)}
                                  disabled={returnMutation.isPending}
                                  variant="outline"
                                  data-testid={`button-return-${record.id}`}
                                >
                                  {returnMutation.isPending ? "Returning..." : "Return"}
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Reading History */}
                  {returnedBooks.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5" />
                          Reading History ({returnedBooks.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {returnedBooks.map((record) => (
                            <div
                              key={record.id}
                              className="border border-border rounded-lg p-4 opacity-75"
                              data-testid={`returned-book-${record.id}`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <h3 className="font-medium">{record.book?.title || "Unknown Title"}</h3>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    by {record.book?.author || "Unknown Author"}
                                  </p>
                                  
                                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <span>Borrowed: {new Date(record.borrowDate).toLocaleDateString()}</span>
                                    <span>Returned: {record.returnDate ? new Date(record.returnDate).toLocaleDateString() : "N/A"}</span>
                                  </div>
                                </div>
                                
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                  Returned
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
