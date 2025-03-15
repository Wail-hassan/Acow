import {EventData} from "@/logic/event.ts";

export const mockEvents: EventData[] = [
  {
    id: "evt_1",
    startDate: new Date(2025, 0, 13, 15, 30, 0).toString(),
    lastUpdate: new Date(2024, 11, 20, 10, 0, 0).toString(),
    name: "React 19 Release Discussion",
    creator: "TechTalks",
    description: "Join us for an in-depth discussion about the new features and improvements in React 19",
    questions: [
      {
        id: "q_1_1",
        author: "Sarah Chen",
        createdAt: new Date("2025-01-10T14:30:00Z").toString(),
        content: "What are the major performance improvements in React 19 compared to React 18?",
        isAnonymous: true,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_1_2",
        author: "Mike Johnson",
        createdAt: new Date("2025-01-10T14:35:00Z").toString(),
        content: "How does the new concurrent rendering feature work in practice?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_1_3",
        author: "Alex Thompson",
        createdAt: new Date("2025-01-10T14:40:00Z").toString(),
        content: "Will existing React 18 applications need significant modifications to upgrade?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      }
    ]
  },
  {
    id: "evt_2",
    startDate: new Date(2026, 0, 13, 15, 30, 0).toString(),
    lastUpdate: new Date(2024, 11, 25, 14, 0, 0).toString(),
    name: "AI Ethics Workshop",
    creator: "Future Tech Institute",
    description: "A workshop exploring ethical considerations in AI development and deployment",
    questions: [
      {
        id: "q_2_1",
        author: "Dr. Maria Rodriguez",
        createdAt: new Date("2025-01-12T09:15:00Z").toString(),
        content: "How can we ensure AI systems remain transparent while maintaining intellectual property rights?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_2_2",
        author: "James Wilson",
        createdAt: new Date("2025-01-12T09:20:00Z").toString(),
        content: "What frameworks exist for testing AI systems for potential bias?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      }
    ]
  },
  {
    id: "evt_3",
    startDate: new Date(2026, 0, 15, 15, 30, 0).toString(),
    lastUpdate: new Date(2025, 1, 10, 9, 0, 0).toString(),
    name: "Web Performance Optimization",
    creator: "WebDevPro",
    description: "Learn advanced techniques for optimizing web application performance",
    questions: [
      {
        id: "q_3_1",
        author: "Lisa Kumar",
        createdAt: new Date("2025-01-13T11:00:00Z").toString(),
        content: "What are the best practices for implementing lazy loading in a React application?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_3_2",
        author: "David Brown",
        createdAt: new Date("2025-01-13T11:05:00Z").toString(),
        content: "How can we effectively measure and monitor Core Web Vitals in production?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_3_3",
        author: "Emma Davis",
        createdAt: new Date("2025-01-13T11:10:00Z").toString(),
        content: "What are the trade-offs between different image optimization techniques?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_3_4",
        author: "Chris Martinez",
        createdAt: new Date("2025-01-13T11:15:00Z").toString(),
        content: "Can you explain the impact of third-party scripts on performance and how to mitigate it?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      }
    ]
  },
  {
    id: "evt_4",
    startDate: new Date(2027, 0, 15, 15, 30, 0).toString(),
    lastUpdate: new Date(2024, 9, 15, 12, 0, 0).toString(),
    name: "TypeScript Best Practices",
    creator: "TSCommunity",
    description: "Deep dive into TypeScript patterns and practices for large-scale applications",
    questions: [
      {
        id: "q_4_1",
        author: "Ryan Lee",
        createdAt: new Date("2025-01-14T13:00:00Z").toString(),
        content: "What are the best practices for handling API response types in TypeScript?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_4_2",
        author: "Sophie Wilson",
        createdAt: new Date("2025-01-14T13:05:00Z").toString(),
        content: "How do you effectively use generic constraints in complex type systems?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      }
    ]
  },
  {
    id: "evt_5",
    startDate: new Date(2028, 0, 15, 15, 30, 0).toString(),
    lastUpdate: new Date(2024, 8, 1, 16, 0, 0).toString(),
    name: "State Management Evolution",
    creator: "Frontend Masters",
    description: "Exploring modern state management solutions and patterns",
    questions: [
      {
        id: "q_5_1",
        author: "Tom Anderson",
        createdAt: new Date("2025-01-15T15:30:00Z").toString(),
        content: "How does React Query compare to traditional Redux for API state management?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_5_2",
        author: "Priya Patel",
        createdAt: new Date("2025-01-15T15:35:00Z").toString(),
        content: "What are the benefits of using Zustand over other state management solutions?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      },
      {
        id: "q_5_3",
        author: "Kevin Zhang",
        createdAt: new Date("2025-01-15T15:40:00Z").toString(),
        content: "Can you discuss strategies for managing local vs global state in large applications?",
        isAnonymous: false,
        upvotes: 5,
        downvotes: 2,
      }
    ]
  }
];