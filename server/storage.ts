import session from "express-session";
import createMemoryStore from "memorystore";
import { User, InsertUser, users } from "@shared/schema";

const MemoryStore = createMemoryStore(session);

// Interface for storage operations
export interface IStorage {
  sessionStore: any; // Using 'any' to avoid type issues with SessionStore
  
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPreferences(userId: number, preferences: any): Promise<User>;
  
  // Meal operations
  getUserMeals(userId: number): Promise<any[]>;
  
  // Goal operations
  getUserGoals(userId: number): Promise<any[]>;
  
  // Challenge operations
  getUserChallenges(userId: number): Promise<any[]>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  sessionStore: any; // Using 'any' to avoid type issues with SessionStore
  private users: Map<number, User>;
  private meals: Map<number, any[]>;
  private goals: Map<number, any[]>;
  private challenges: Map<number, any[]>;
  private currentId: number;
  
  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
    
    this.users = new Map();
    this.meals = new Map();
    this.goals = new Map();
    this.challenges = new Map();
    this.currentId = 1;
    
    // Add some default data for the dashboard
    this.initializeDefaultData();
  }
  
  private initializeDefaultData() {
    this.goals.set(1, [
      { id: 1, name: "Drink water (2L)", current: 3, target: 8, unit: "glasses", color: "bg-blue-500" },
      { id: 2, name: "Eat vegetables (300g)", current: 150, target: 300, unit: "g", color: "bg-green-500" },
      { id: 3, name: "Limit sugar (25g)", current: 18, target: 25, unit: "g", color: "bg-red-500" },
      { id: 4, name: "No junk food", current: 1, target: 1, unit: "", color: "bg-green-500", completed: true }
    ]);
    
    this.challenges.set(1, [
      {
        id: 1,
        title: "7 Day Protein Challenge",
        description: "Reach your daily protein goals for 7 consecutive days",
        current: 3,
        target: 7,
        bgColor: "from-blue-500 to-indigo-600",
      },
      {
        id: 2,
        title: "Sugar Detox Week",
        description: "Stay under 25g of added sugar each day for a week",
        current: 4,
        target: 7,
        bgColor: "from-green-500 to-teal-600",
      },
      {
        id: 3,
        title: "Hydration Quest",
        description: "Drink 2L of water daily for 10 consecutive days",
        current: 6,
        target: 10,
        bgColor: "from-purple-500 to-pink-600",
      }
    ]);
    
    this.meals.set(1, [
      {
        id: 1,
        time: "8:30 AM",
        name: "Breakfast",
        calories: 320,
        items: [
          { name: "Oatmeal with banana", quantity: "250g" },
          { name: "Black coffee", quantity: "240ml" }
        ]
      },
      {
        id: 2,
        time: "12:45 PM",
        name: "Lunch",
        calories: 520,
        items: [
          { name: "Grilled chicken salad", quantity: "350g" },
          { name: "Whole grain bread", quantity: "1 slice" }
        ]
      },
      {
        id: 3,
        time: "7:30 PM",
        name: "Dinner",
        calories: 425,
        items: [
          { name: "Salmon with vegetables", quantity: "300g" },
          { name: "Brown rice", quantity: "150g" }
        ]
      }
    ]);
  }
  
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }
  
  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const createdAt = new Date();
    
    // Create user object with schema that matches the database
    const user: User = {
      id,
      username: insertUser.username,
      email: insertUser.email,
      password: insertUser.password,
      dietaryPreferences: insertUser.dietaryPreferences || {},
      createdAt
    };
    
    this.users.set(id, user);
    
    // Initialize empty data for the new user
    this.meals.set(id, []);
    this.goals.set(id, []);
    this.challenges.set(id, []);
    
    // Copy default data for demo purposes
    if (this.meals.has(1)) {
      this.meals.set(id, [...(this.meals.get(1) || [])]);
    }
    
    if (this.goals.has(1)) {
      this.goals.set(id, [...(this.goals.get(1) || [])]);
    }
    
    if (this.challenges.has(1)) {
      this.challenges.set(id, [...(this.challenges.get(1) || [])]);
    }
    
    return user;
  }
  
  async updateUserPreferences(userId: number, preferences: any): Promise<User> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }
    
    const updatedUser = {
      ...user,
      dietaryPreferences: {
        ...user.dietaryPreferences,
        ...preferences
      }
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async getUserMeals(userId: number): Promise<any[]> {
    return this.meals.get(userId) || [];
  }
  
  async getUserGoals(userId: number): Promise<any[]> {
    return this.goals.get(userId) || [];
  }
  
  async getUserChallenges(userId: number): Promise<any[]> {
    return this.challenges.get(userId) || [];
  }
}

// Export a single instance to be used throughout the app
export const storage = new MemStorage();
