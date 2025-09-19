import { Request, Response } from 'express';
import { storage } from '../storage';

interface WhatsAppWebhook {
  message: string;
  from: string;
  timestamp?: string;
}

interface TelegramWebhook {
  message: {
    text: string;
    from: {
      id: number;
      username?: string;
    };
    chat: {
      id: number;
    };
  };
  update_id: number;
}

export const handleWhatsAppWebhook = async (req: Request, res: Response) => {
  try {
    const { message, from }: WhatsAppWebhook = req.body;
    
    let response = "Hi! I'm your Student Portal Assistant. I can help you with:\n\n" +
                  "📚 'my fees' - Check fee status\n" +
                  "📖 'library books' - View borrowed books\n" +
                  "🏠 'hostel details' - Room information\n" +
                  "📝 'exam schedule' - Upcoming exams\n" +
                  "💼 'placement jobs' - Available positions\n" +
                  "🏆 'my achievements' - Points and badges\n\n" +
                  "Just type any of these commands!";
    
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('fees') || lowerMessage.includes('fee')) {
      response = "💰 **Fee Information**\n\n" +
                "To check your detailed fee status, please log into the Student Portal.\n\n" +
                "You can:\n" +
                "• View pending fees\n" +
                "• Make online payments\n" +
                "• Download receipts\n" +
                "• Set payment reminders\n\n" +
                "Need help with payments? Contact the finance office at finance@university.edu";
    } 
    else if (lowerMessage.includes('exam') || lowerMessage.includes('schedule')) {
      response = "📝 **Exam Schedule**\n\n" +
                "Your upcoming exams are available in the portal's Examinations section.\n\n" +
                "Features include:\n" +
                "• Exam timetables\n" +
                "• Venue information\n" +
                "• Results (when available)\n" +
                "• Study reminders\n\n" +
                "Login to view your personalized exam schedule!";
    }
    else if (lowerMessage.includes('hostel') || lowerMessage.includes('room')) {
      response = "🏠 **Hostel Information**\n\n" +
                "Your hostel details are in the Hostel Management section.\n\n" +
                "You can:\n" +
                "• View room allocation\n" +
                "• Request room changes\n" +
                "• See hostel facilities\n" +
                "• Contact wardens\n\n" +
                "For urgent hostel issues, contact your warden directly.";
    }
    else if (lowerMessage.includes('library') || lowerMessage.includes('book')) {
      response = "📚 **Library Services**\n\n" +
                "Access your library account through the portal!\n\n" +
                "Available features:\n" +
                "• Search and browse books\n" +
                "• View borrowed books\n" +
                "• Scan QR codes for quick access\n" +
                "• Renewal requests\n" +
                "• Due date reminders\n\n" +
                "Pro tip: Use the mobile app to scan book QR codes!";
    }
    else if (lowerMessage.includes('placement') || lowerMessage.includes('job')) {
      response = "💼 **Placement Opportunities**\n\n" +
                "Check the Placements section for latest opportunities!\n\n" +
                "Services include:\n" +
                "• Browse job postings\n" +
                "• Apply online\n" +
                "• Track application status\n" +
                "• Upload resumes\n" +
                "• Company information\n\n" +
                "New opportunities are posted regularly!";
    }
    else if (lowerMessage.includes('achievement') || lowerMessage.includes('point') || lowerMessage.includes('badge')) {
      response = "🏆 **Achievements & Gamification**\n\n" +
                "View your progress in the Achievements section!\n\n" +
                "Track:\n" +
                "• Points earned\n" +
                "• Badges unlocked\n" +
                "• Leaderboard rankings\n" +
                "• Achievement history\n" +
                "• Level progression\n\n" +
                "Keep engaging to earn more rewards!";
    }
    else if (lowerMessage.includes('help') || lowerMessage.includes('commands')) {
      response = "🤖 **Available Commands**\n\n" +
                "📚 'my fees' or 'fees'\n" +
                "📖 'library books' or 'library'\n" +
                "🏠 'hostel details' or 'hostel'\n" +
                "📝 'exam schedule' or 'exams'\n" +
                "💼 'placement jobs' or 'jobs'\n" +
                "🏆 'my achievements' or 'points'\n" +
                "❓ 'help' or 'commands'\n\n" +
                "Type any command to get started!";
    }
    
    res.json({ 
      response,
      timestamp: new Date().toISOString(),
      type: 'whatsapp'
    });
  } catch (error) {
    res.status(500).json({ 
      response: "Sorry, I encountered an error. Please try again later or contact support.",
      error: "Internal server error"
    });
  }
};

export const handleTelegramWebhook = async (req: Request, res: Response) => {
  try {
    const { message, update_id }: TelegramWebhook = req.body;
    
    let response = "🎓 **Welcome to Student Portal Bot!**\n\n" +
                  "I can help you with various student services:\n\n" +
                  "💰 `/fees` - Check fee status\n" +
                  "📚 `/library` - View library books\n" +
                  "🏠 `/hostel` - Room information\n" +
                  "📝 `/exams` - Exam schedules\n" +
                  "💼 `/jobs` - Placement opportunities\n" +
                  "🏆 `/achievements` - Your progress\n" +
                  "❓ `/help` - Show this menu\n\n" +
                  "Click any command to get started!";
    
    if (message?.text) {
      const text = message.text.toLowerCase();
      
      if (text.startsWith('/fees') || text.includes('fees')) {
        response = "💰 **Fee Management**\n\n" +
                  "Access your fee information through the portal:\n\n" +
                  "✅ View all pending fees\n" +
                  "✅ Online payment options\n" +
                  "✅ Payment history\n" +
                  "✅ Download receipts\n" +
                  "✅ Due date alerts\n\n" +
                  "🔗 [Open Student Portal](http://localhost:5000)\n" +
                  "📧 Questions? finance@university.edu";
      }
      else if (text.startsWith('/library') || text.includes('library')) {
        response = "📚 **Library Services**\n\n" +
                  "Manage your library account:\n\n" +
                  "✅ Search book catalog\n" +
                  "✅ View borrowed books\n" +
                  "✅ QR code scanning\n" +
                  "✅ Renewal requests\n" +
                  "✅ Due date reminders\n\n" +
                  "📱 Use the mobile app for QR scanning!\n" +
                  "🔗 [Library Portal](http://localhost:5000/library)";
      }
      else if (text.startsWith('/hostel') || text.includes('hostel')) {
        response = "🏠 **Hostel Management**\n\n" +
                  "Your accommodation details:\n\n" +
                  "✅ Current room allocation\n" +
                  "✅ Room change requests\n" +
                  "✅ Hostel facilities info\n" +
                  "✅ Warden contact details\n" +
                  "✅ Maintenance requests\n\n" +
                  "🔗 [Hostel Portal](http://localhost:5000/hostel)\n" +
                  "🚨 Emergency? Contact your warden directly";
      }
      else if (text.startsWith('/exams') || text.includes('exam')) {
        response = "📝 **Examination Center**\n\n" +
                  "All your exam information:\n\n" +
                  "✅ Upcoming exam schedule\n" +
                  "✅ Venue and timing details\n" +
                  "✅ Results (when published)\n" +
                  "✅ Grade reports\n" +
                  "✅ Study reminders\n\n" +
                  "🔗 [Exam Portal](http://localhost:5000/exams)\n" +
                  "📚 Good luck with your studies!";
      }
      else if (text.startsWith('/jobs') || text.includes('job') || text.includes('placement')) {
        response = "💼 **Placement Cell**\n\n" +
                  "Career opportunities await:\n\n" +
                  "✅ Latest job postings\n" +
                  "✅ Company profiles\n" +
                  "✅ Online applications\n" +
                  "✅ Application tracking\n" +
                  "✅ Resume management\n\n" +
                  "🔗 [Placement Portal](http://localhost:5000/placements)\n" +
                  "💡 Tip: Keep your profile updated!";
      }
      else if (text.startsWith('/achievements') || text.includes('achievement') || text.includes('point')) {
        response = "🏆 **Achievements Hub**\n\n" +
                  "Track your academic journey:\n\n" +
                  "✅ Points and badges earned\n" +
                  "✅ Leaderboard rankings\n" +
                  "✅ Achievement milestones\n" +
                  "✅ Level progression\n" +
                  "✅ Reward history\n\n" +
                  "🔗 [Achievements Portal](http://localhost:5000/gamification)\n" +
                  "🌟 Keep earning to climb the leaderboard!";
      }
      else if (text.startsWith('/help') || text.includes('help')) {
        response = "🤖 **Bot Commands Help**\n\n" +
                  "Here are all available commands:\n\n" +
                  "💰 `/fees` - Fee management\n" +
                  "📚 `/library` - Library services  \n" +
                  "🏠 `/hostel` - Hostel information\n" +
                  "📝 `/exams` - Examination details\n" +
                  "💼 `/jobs` - Placement opportunities\n" +
                  "🏆 `/achievements` - Progress tracking\n" +
                  "❓ `/help` - Show this help menu\n\n" +
                  "💡 **Quick Access:** [Student Portal](http://localhost:5000)";
      }
      else if (text.startsWith('/start')) {
        response = "🎓 **Welcome to Student Portal!**\n\n" +
                  "Your one-stop solution for all academic needs.\n\n" +
                  "🚀 **Quick Start:**\n" +
                  "• Type `/help` to see all commands\n" +
                  "• Visit the [web portal](http://localhost:5000) for full access\n" +
                  "• Download our mobile app for QR scanning\n\n" +
                  "Need assistance? Just ask! I'm here 24/7 to help with your academic journey. 🌟";
      }
    }
    
    res.json({ 
      response,
      update_id,
      timestamp: new Date().toISOString(),
      type: 'telegram'
    });
  } catch (error) {
    res.status(500).json({ 
      response: "❌ Sorry, I encountered an error. Please try again later or contact support.",
      error: "Internal server error"
    });
  }
};

export const getChatbotAnalytics = async (req: Request, res: Response) => {
  try {
    // In a real implementation, this would track actual usage
    const analytics = {
      totalQueries: 1250,
      topQueries: [
        { query: 'fees', count: 320 },
        { query: 'library', count: 285 },
        { query: 'exams', count: 210 },
        { query: 'hostel', count: 190 },
        { query: 'jobs', count: 145 }
      ],
      platforms: {
        whatsapp: 680,
        telegram: 570
      },
      responseTime: '1.2s',
      satisfactionRate: 92
    };
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch chatbot analytics" });
  }
};
