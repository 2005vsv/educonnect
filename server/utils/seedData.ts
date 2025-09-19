import { storage } from '../storage';
import { log } from './logger';

export async function seedDatabase() {
  try {
    log('Starting database seeding...', 'seed');

    // The MemStorage constructor already seeds initial data
    // This function can be used to seed additional data if needed

    // Add additional books
    const additionalBooks = [
      {
        title: "Introduction to Machine Learning",
        author: "Ethem Alpaydin",
        isbn: "978-0262028189",
        category: "Computer Science",
        totalCopies: 6,
        availableCopies: 6,
        description: "Comprehensive introduction to machine learning concepts",
        publishedYear: 2020,
      },
      {
        title: "Software Engineering: A Practitioner's Approach",
        author: "Roger Pressman",
        isbn: "978-0078022128",
        category: "Software Engineering",
        totalCopies: 15,
        availableCopies: 12,
        description: "Complete guide to software engineering practices",
        publishedYear: 2014,
      },
      {
        title: "Computer Networks",
        author: "Andrew Tanenbaum",
        isbn: "978-0132126953",
        category: "Computer Science",
        totalCopies: 10,
        availableCopies: 8,
        description: "Comprehensive networking concepts and protocols",
        publishedYear: 2010,
      }
    ];

    for (const bookData of additionalBooks) {
      await storage.createBook(bookData);
    }

    // Add additional achievements
    const additionalAchievements = [
      {
        name: "Library Champion",
        description: "Borrow 10 books in a semester",
        type: "BADGE" as const,
        points: 150,
        icon: "fa-book-reader",
        requirements: { booksRead: 10 }
      },
      {
        name: "Academic Excellence",
        description: "Maintain GPA above 9.0 for two consecutive semesters",
        type: "TROPHY" as const,
        points: 500,
        icon: "fa-medal",
        requirements: { gpa: 9.0, semesters: 2 }
      },
      {
        name: "Placement Success",
        description: "Get placed in a top company",
        type: "TROPHY" as const,
        points: 1000,
        icon: "fa-briefcase",
        requirements: { placed: true }
      },
      {
        name: "Community Helper",
        description: "Help 5 students with their queries",
        type: "BADGE" as const,
        points: 200,
        icon: "fa-helping-hand",
        requirements: { helpCount: 5 }
      }
    ];

    // Note: These would need to be added if storage had a createAchievement method
    log('Additional achievements defined (would be created if storage supported it)', 'seed');

    log('Database seeding completed successfully', 'seed');
  } catch (error) {
    log(`Database seeding failed: ${error}`, 'seed');
    throw error;
  }
}

export async function createSampleData() {
  try {
    log('Creating sample data for development...', 'seed');

    // Create additional users for testing
    const testUsers = [
      {
        username: "jane.student",
        email: "jane.smith@student.edu",
        password: "password123",
        firstName: "Jane",
        lastName: "Smith",
        role: "STUDENT" as const,
        phone: "+1234567891",
        gpa: 7.8,
        attendance: 88,
        points: 850,
        level: 3
      },
      {
        username: "bob.wilson",
        email: "bob.wilson@student.edu", 
        password: "password123",
        firstName: "Bob",
        lastName: "Wilson",
        role: "STUDENT" as const,
        phone: "+1234567892",
        gpa: 6.5,
        attendance: 72,
        points: 420,
        level: 2
      }
    ];

    for (const userData of testUsers) {
      try {
        await storage.createUser(userData);
        log(`Created test user: ${userData.email}`, 'seed');
      } catch (error) {
        log(`User ${userData.email} might already exist`, 'seed');
      }
    }

    log('Sample data creation completed', 'seed');
  } catch (error) {
    log(`Sample data creation failed: ${error}`, 'seed');
  }
}
