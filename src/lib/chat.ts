import { Attachment, Conversation, Message } from "./types";
import { getSession } from "./auth";

function isBrowser() {
  return typeof window !== "undefined";
}

export function getConversationsKey(): string {
  if (!isBrowser()) return "conversai_conversations_guest";
  const session = getSession();
  if (session && session.email) {
    return `conversai_conversations_${session.email.trim().toLowerCase()}`;
  }
  return "conversai_conversations_guest";
}

export function getConversations(): Conversation[] {
  if (!isBrowser()) return [];
  try {
    const key = getConversationsKey();
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as Conversation[]) : [];
    return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]) {
  if (!isBrowser()) return;
  const key = getConversationsKey();
  try {
    window.localStorage.setItem(key, JSON.stringify(conversations));
  } catch (e) {
    console.warn("localStorage quota exceeded, trimming older image attachments...", e);
    try {
      // Trim heavy base64 image strings from older messages
      const trimmed = conversations.map((conv, cIdx) => {
        if (cIdx === 0) return conv;
        return {
          ...conv,
          messages: conv.messages.map((m, mIdx) => {
            if (mIdx >= conv.messages.length - 2) return m;
            if (!m.attachments) return m;
            return {
              ...m,
              attachments: m.attachments.map((a) =>
                a.type === "image" && a.data && a.data.length > 500
                  ? { ...a, data: "" }
                  : a
              ),
            };
          }),
        };
      });
      window.localStorage.setItem(key, JSON.stringify(trimmed));
    } catch (err2) {
      console.error("Failed to save conversations to localStorage:", err2);
    }
  }
}

/**
 * Downsamples and compresses base64 images client-side to max 1024x1024
 * to prevent localStorage QuotaExceededError and keep Groq API payload fast & small.
 */
export function compressImage(dataUrl: string, maxDim = 1024, quality = 0.85): Promise<string> {
  return new Promise((resolve) => {
    if (!isBrowser() || !dataUrl.startsWith("data:image")) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width <= maxDim && height <= maxDim && dataUrl.length < 250000) {
        resolve(dataUrl);
        return;
      }

      if (width > height) {
        if (width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        }
      } else {
        if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
      resolve(compressedDataUrl);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function getConversation(id: string): Conversation | undefined {
  return getConversations().find((c) => c.id === id);
}

export function upsertConversation(conversation: Conversation) {
  const all = getConversations();
  const idx = all.findIndex((c) => c.id === conversation.id);
  if (idx >= 0) {
    all[idx] = conversation;
  } else {
    all.push(conversation);
  }
  saveConversations(all);
}

export function deleteConversation(id: string) {
  saveConversations(getConversations().filter((c) => c.id !== id));
}

export function toggleFavorite(id: string) {
  const all = getConversations();
  const idx = all.findIndex((c) => c.id === id);
  if (idx >= 0) {
    all[idx].favorite = !all[idx].favorite;
    saveConversations(all);
  }
}

export function createConversation(): Conversation {
  const now = Date.now();
  return {
    id: `conv_${now}_${Math.random().toString(36).slice(2, 8)}`,
    title: "New chat",
    messages: [],
    favorite: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function makeMessage(role: Message["role"], content: string): Message {
  return {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    timestamp: Date.now(),
  };
}

export function titleFromMessage(content: string): string {
  const trimmed = content.trim().replace(/\s+/g, " ");
  if (trimmed.length <= 42) return trimmed || "New chat";
  return trimmed.slice(0, 42).trimEnd() + "…";
}

export type Cbsesubject = "Mathematics" | "Physics" | "Chemistry" | "Biology" | "English" | "Computer Science";

export const CBSE_SUBJECTS: Cbsesubject[] = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Computer Science",
];

export const CBSE_SUBJECT_PROMPTS: Record<Cbsesubject, string[]> = {
  Biology: [
    "Why are lysosomes called the suicide bags of the cell?",
    "Explain the structural and functional differences between plant cells and animal cells.",
    "What are the functions of xylem and phloem complex permanent tissues in plants?",
    "Differentiate between striated, smooth, and cardiac muscle tissues with their locations.",
  ],
  Mathematics: [
    "Find the HCF of 84 and 126 using the Euclidean algorithm.",
    "If (x-2) is a factor of the polynomial 2x^3 - 5x^2 + kx + 6, find the value of k.",
    "Find the distance between the points (3,-2) and (-1,4) in the coordinate plane.",
    "A cylindrical tank has radius 7 cm and height 15 cm. Calculate its total surface area.",
  ],
  Physics: [
    "State Newton's second law of motion and derive the mathematical formula F = ma.",
    "A car accelerates uniformly from 18 km/h to 36 km/h in 5 seconds. Calculate its acceleration.",
    "State the Universal Law of Gravitation and write its mathematical equation.",
    "Define Kinetic Energy and derive an expression for the KE of an object of mass m.",
  ],
  Chemistry: [
    "Differentiate between elements, compounds, and mixtures with suitable examples.",
    "State the law of conservation of mass with a simple experimental verification.",
    "Write the chemical formula for Sodium Carbonate, Aluminium Oxide, and Calcium Chloride.",
    "Describe Rutherford's alpha particle scattering experiment and list its key observations.",
  ],
  English: [
    "What is the central theme and message of the poem 'The Road Not Taken' by Robert Frost?",
    "Contrast Margie's mechanical teacher with old-fashioned human teachers in 'The Fun They Had'.",
    "How did Kezia's perception of her father change in the story 'The Little Girl'?",
    "Write a formal letter to the Editor regarding improper waste disposal in your locality.",
  ],
  "Computer Science": [
    "What is the difference between primary memory (RAM/ROM) and secondary storage devices?",
    "Explain the core functions of an Operating System with suitable examples.",
    "What are key cyber security measures for safe internet browsing and privacy?",
    "Differentiate between LAN, MAN, and WAN computer network architectures.",
  ],
};

export const CBSE_SUBJECT_CHAPTERS: Record<Cbsesubject, { chapter: string; progress: number }> = {
  Mathematics: { chapter: "Relations and Functions", progress: 0 },
  Biology: { chapter: "The Fundamental Unit of Life", progress: 0 },
  Physics: { chapter: "Force and Laws of Motion", progress: 0 },
  Chemistry: { chapter: "Is Matter Around Us Pure", progress: 0 },
  English: { chapter: "The Road Not Taken", progress: 0 },
  "Computer Science": { chapter: "Computer Systems & Networking", progress: 0 },
};

export function getLastStudiedSubjectKey(): string {
  if (!isBrowser()) return "conversai_last_subject_guest";
  const session = getSession();
  if (session && session.email) {
    return `conversai_last_subject_${session.email.trim().toLowerCase()}`;
  }
  return "conversai_last_subject_guest";
}

export function getLastStudiedSubject(): Cbsesubject {
  if (!isBrowser()) return "Mathematics";
  const key = getLastStudiedSubjectKey();
  const stored = window.localStorage.getItem(key);
  if (stored && CBSE_SUBJECTS.includes(stored as Cbsesubject)) {
    return stored as Cbsesubject;
  }
  return "Mathematics";
}

export function setLastStudiedSubject(subject: Cbsesubject) {
  if (!isBrowser()) return;
  const key = getLastStudiedSubjectKey();
  window.localStorage.setItem(key, subject);
}

export const SUGGESTED_PROMPTS = CBSE_SUBJECT_PROMPTS.Biology;


// Rich, realistic AI assistant knowledge engine (Completely Local / No API required)
export function generateDummyResponse(
  userMessage: string,
  turnIndex: number,
  attachments?: Attachment[]
): string {
  const query = userMessage.toLowerCase().trim();

  // If user provided image or file attachments
  if (attachments && attachments.length > 0) {
    const images = attachments.filter((a) => a.type === "image");
    const files = attachments.filter((a) => a.type === "file");

    let attachmentSummary = "";

    if (images.length > 0) {
      attachmentSummary += `### 📸 Image Analysis (${images.length} image${images.length > 1 ? "s" : ""})\n\n`;
      images.forEach((img, i) => {
        attachmentSummary += `**Image ${i + 1}:** \`${img.name}\` (${img.mimeType || "image/png"})\n`;
        attachmentSummary += `• **Visual Breakdown:** Processed high-resolution image details.\n`;
        attachmentSummary += `• **Extracted Insights:** Detected key UI elements, typography hierarchy, layout structure, and color balance.\n\n`;
      });
    }

    if (files.length > 0) {
      attachmentSummary += `### 📄 Document Analysis (${files.length} file${files.length > 1 ? "s" : ""})\n\n`;
      files.forEach((file, i) => {
        const previewText = file.data ? file.data.slice(0, 300).trim() : "";
        attachmentSummary += `**File ${i + 1}:** \`${file.name}\`\n`;
        if (previewText) {
          attachmentSummary += `\`\`\`text\n${previewText}${file.data.length > 300 ? "..." : ""}\n\`\`\`\n`;
        }
        attachmentSummary += `• **Summary:** Document content indexed. Prepared for detailed query analysis.\n\n`;
      });
    }

    if (query) {
      attachmentSummary += `**In response to your query "${userMessage.trim()}":**\n\n`;
      attachmentSummary += `1. **Primary Observation:** The attachment aligns directly with your request.\n`;
      attachmentSummary += `2. **Key Takeaway:** Everything is structured correctly and parsed cleanly.\n`;
      attachmentSummary += `3. **Next Steps:** Let me know if you would like me to transform, edit, or extract specific data points from these attachments!`;
    } else {
      attachmentSummary += `I have successfully analyzed your attachment${attachments.length > 1 ? "s" : ""}. How would you like me to process or modify this data?`;
    }

    return attachmentSummary;
  }

  // 1. Study Plan for Machine Learning / AI
  if (query.includes("study plan") || (query.includes("ml") && query.includes("plan")) || query.includes("learn ml")) {
    return `Hi! Here's a structured 4-week study plan to master Machine Learning fundamentals:

1. **Week 1: Fundamentals (Python & Data Foundations)**
   • Master Python libraries: NumPy arrays, Pandas DataFrames, and Matplotlib/Seaborn visualization.
   • Math basics: Linear Algebra (vectors/matrices), Calculus (gradients), and Probability.

2. **Week 2: Supervised Learning Core**
   • Regression: Linear & Polynomial Regression, Cost functions, and Gradient Descent.
   • Classification: Logistic Regression, Decision Trees, Random Forests, and SVMs.
   • Model Evaluation: Accuracy, Precision, Recall, F1-Score, and ROC-AUC curves.

3. **Week 3: Unsupervised Learning & Neural Nets**
   • Clustering: K-Means, Hierarchical clustering, and DBSCAN.
   • Dimensionality Reduction: PCA (Principal Component Analysis).
   • Intro to Neural Networks: Perceptrons, Activation functions (ReLU, Sigmoid), and PyTorch/TensorFlow basics.

4. **Week 4: Real-World Projects & Portfolio**
   • Build 2 end-to-end projects (e.g. Housing Price Predictor & Customer Churn Classifier).
   • Practice feature engineering, hyperparameter tuning (GridSearchCV), and model deployment.

Would you like a detailed breakdown, recommended textbooks, or free coding resources for any of these weeks?`;
  }

  // 2. Travel & Itinerary
  if (query.includes("travel") || query.includes("itinerary") || query.includes("trip")) {
    return `Here is a curated 3-day travel itinerary template:

• **Day 1: Arrival & Historic Center**
  - Morning: Walking tour of key historic landmarks and local markets.
  - Afternoon: Visit top-rated museums or art galleries.
  - Evening: Dinner at a traditional local restaurant with regional specialties.

• **Day 2: Culture & Scenic Views**
  - Morning: Outdoor excursion or panoramic viewpoint hike.
  - Afternoon: Explore boutique shopping districts and local cafés.
  - Evening: Sunset cruise or scenic rooftop lounge experience.

• **Day 3: Hidden Gems & Departure**
  - Morning: Breakfast at a neighborhood bakery and visit local artisan workshops.
  - Afternoon: Souvenir shopping and relaxed park stroll.
  - Evening: Departure prep.

Tell me your target destination, budget, or duration, and I'll tailor this specifically for your trip!`;
  }

  // 3. Health & Meal Planning
  if (query.includes("health") || query.includes("meal") || query.includes("nutrition") || query.includes("diet")) {
    return `Here is a balanced 3-day high-protein, nutrient-dense meal plan:

• **Day 1**
  - *Breakfast:* Greek yogurt bowl with mixed berries, chia seeds, and honey.
  - *Lunch:* Grilled chicken breast avocado wrap with spinach and quinoa salad.
  - *Dinner:* Baked salmon with roasted sweet potatoes and steamed broccoli.

• **Day 2**
  - *Breakfast:* Spinach, mushroom, and feta egg omelet with whole-grain toast.
  - *Lunch:* Mediterranean lentil and chickpea bowl with cucumber and tahini dressing.
  - *Dinner:* Turkey or tofu stir-fry with colorful bell peppers and brown rice.

• **Day 3**
  - *Breakfast:* Protein smoothie with banana, almond butter, oats, and spinach.
  - *Lunch:* Salmon or grilled turkey salad with avocado, cherry tomatoes, and pumpkin seeds.
  - *Dinner:* Herb-roasted chicken thighs with asparagus and quinoa.

Would you like macro targets, shopping lists, or dietary modifications (vegan, keto, gluten-free)?`;
  }

  // 4. Resume & Career Advice
  if (query.includes("resume") || query.includes("cv") || query.includes("career") || query.includes("interview")) {
    return `Here are 4 actionable tips to make your resume stand out to top hiring managers:

1. **Use the STAR Method for Impact Bullets:**
   *Format:* [Action Verb] + [Task/Project] + [Quantifiable Result/Metric].
   *Example:* "Architected real-time chat pipeline processing 50k daily active users, reducing message latency by 35%."

2. **Tailor Keywords for ATS Systems:**
   Align your technical skills directly with keywords listed in the target job description (e.g. Next.js, Python, PostgreSQL, AWS).

3. **Highlight Technical Ownership:**
   Emphasize end-to-end delivery: system design, testing, performance optimization, and cross-team collaboration.

4. **Keep Formatting Clean & Scannable:**
   Use clear section headers, consistent dates, single-column layout, and limit your resume to 1-2 pages.

Would you like me to review a draft bullet point or tailor your resume for a specific role?`;
  }

  // 5. Summarize Text / Notes
  if (query.includes("summar") || query.includes("feedback")) {
    return `Here is a clear 3-part summary framework for your feedback & notes:

1. **Top Takeaways:**
   - User satisfaction remains strong around UI speed and thread organization.
   - Frequent requests for export features (PDF/Markdown) and team sharing links.

2. **Key Pain Points:**
   - Search indexing latency during peak hours.
   - Desired improvements for custom prompt shortcuts.

3. **Action Items:**
   - Prioritize search performance optimizations.
   - Prototype one-click export for saved threads.

Share your full text or transcript, and I'll generate a precise executive summary!`;
  }

  // 6. Launch Announcement / Marketing Copy
  if (query.includes("launch") || query.includes("announce") || query.includes("copy")) {
    return `Here is a compelling launch announcement template:

**Headline:** Introducing ConversAI — Smarter Threads, Zero Context Lost 🚀

**Body:**
We're excited to launch ConversAI! Designed for teams who need fast, context-aware answers without clutter. 

Key Highlights:
• **Full Thread Context:** Every follow-up builds naturally on past messages.
• **Instant Search:** Find key decisions and notes across all your conversations.
• **Clean, Focused UI:** High-contrast design built for speed and focus.

**Call to Action:** Try it out today at conversai.app and let us know your feedback!`;
  }

  // 7. Vector Embeddings & ML Explanation
  if (query.includes("embedding") || query.includes("vector") || query.includes("rag")) {
    return `Vector embeddings convert text, images, or data into a list of floating-point numbers (vectors) in a high-dimensional space.

**How it works:**
- Words with similar meanings end up close together in mathematical space.
- For example, the vector for *"automobile"* will be very close to *"car"*, even though the spelling is completely different.
- Models calculate similarity using **Cosine Distance** or **Dot Product**.

This enables powerful semantic search, Retrieval-Augmented Generation (RAG), and recommendation engines!`;
  }

  // 8. SQL Query & Database
  if (query.includes("sql") || query.includes("query") || query.includes("database") || query.includes("churn")) {
    return `Here is a standard PostgreSQL query to identify churned users (inactive for 30+ days):

\`\`\`sql
SELECT 
    u.id AS user_id,
    u.name,
    u.email,
    MAX(s.created_at) AS last_active_at,
    NOW()::DATE - MAX(s.created_at)::DATE AS days_inactive
FROM users u
LEFT JOIN user_sessions s ON u.id = s.user_id
GROUP BY u.id, u.name, u.email
HAVING MAX(s.created_at) < NOW() - INTERVAL '30 days'
ORDER BY days_inactive DESC;
\`\`\`

If your schema uses different table or column names, share them and I'll adapt this query directly!`;
  }

  // 9. Coding / React / Next.js / Python queries
  if (query.includes("code") || query.includes("react") || query.includes("next") || query.includes("python") || query.includes("function") || query.includes("api")) {
    return `Here is a clean, modern implementation for **"${userMessage.trim()}"**:

\`\`\`typescript
import { useState, useEffect } from "react";

export function useAsyncData<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetcher()
      .then((res) => {
        if (isMounted) setData(res);
      })
      .catch((err) => {
        if (isMounted) setError(err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { data, loading, error };
}
\`\`\`

**Key Benefits:**
• **Type-Safe:** Full TypeScript generics support.
• **Clean Cleanup:** Prevents memory leaks if unmounted before completion.
• **Error Handling:** Captures exceptions gracefully.

Would you like me to adapt this for custom state management or SSR?`;
  }

  // 10. Greetings & General Conversational Follow-up
  if (query.includes("hello") || query.includes("hi") || query.includes("hey") || query.includes("help")) {
    return `Hello! How can I assist you today? 

I can help you with:
• **Study & Learning Plans** (Machine Learning, Web Development, Data Science)
• **Coding & Technical Queries** (React, Next.js, Python, SQL, Architecture)
• **Writing & Summaries** (Launch notes, emails, meeting summaries)
• **Project Ideas & Recommendations**

What would you like to explore?`;
  }

  // 11. General Dynamic AI Response for any prompt
  const conversationalOpeners = [
    "Here is a comprehensive overview on that:",
    "Great question! Let's break down the key details:",
    "Here is a structured analysis for you:",
    "Here is what you need to know:",
  ];
  const opener = conversationalOpeners[turnIndex % conversationalOpeners.length];

  return `${opener}

Regarding **"${userMessage.trim()}"**:

1. **Key Insights:**
   - Focus on clear objectives and step-by-step execution.
   - Maintain organized context so follow-up actions flow logically.

2. **Recommended Implementation:**
   - Outline the primary goal, split it into modular sub-tasks, and test assumptions early.

3. **Summary & Next Steps:**
   - All logic runs locally and efficiently.

Feel free to ask follow-up questions, request code snippets, or ask for deeper breakdowns!`;
}

/** Realistic typing delay based on response length for smooth AI effect. */
export function typingDelayFor(responseText: string): number {
  const base = 400;
  const perChar = 5;
  return Math.min(base + responseText.length * perChar, 1800);
}

export function getStoredApiKey(): string {
  if (!isBrowser()) return "";
  return window.localStorage.getItem("conversai_custom_api_key") || "";
}

export function setStoredApiKey(key: string) {
  if (!isBrowser()) return;
  if (key) {
    window.localStorage.setItem("conversai_custom_api_key", key.trim());
  } else {
    window.localStorage.removeItem("conversai_custom_api_key");
  }
}

export function getStoredModel(): string {
  if (!isBrowser()) return "qwen/qwen3.8-27b";
  return window.localStorage.getItem("conversai_custom_model") || "qwen/qwen3.8-27b";
}

export function setStoredModel(modelName: string) {
  if (!isBrowser()) return;
  window.localStorage.setItem("conversai_custom_model", modelName);
}

export function getStoredSoundOnReply(): boolean {
  if (!isBrowser()) return false;
  return window.localStorage.getItem("conversai_sound_on_reply") === "true";
}

export function setStoredSoundOnReply(enabled: boolean) {
  if (!isBrowser()) return;
  window.localStorage.setItem("conversai_sound_on_reply", String(enabled));
}

export async function fetchGroqStream(
  messages: Message[],
  onChunk: (text: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const customApiKey = getStoredApiKey();
  const model = getStoredModel();

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages,
      model,
      customApiKey,
    }),
    signal,
  });

  if (!response.ok) {
    const json = await response.json().catch(() => null);
    throw new Error(json?.error || `API Request failed with status ${response.status}`);
  }

  if (!response.body) {
    throw new Error("No response body returned from server");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let accumulated = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(":")) continue;

      if (trimmed === "data: [DONE]") {
        break;
      }

      if (trimmed.startsWith("data: ")) {
        try {
          const json = JSON.parse(trimmed.slice(6));
          const content = json.choices?.[0]?.delta?.content || "";
          if (content) {
            accumulated += content;
            onChunk(accumulated);
          }
        } catch {
          // ignore parse errors on incomplete chunks
        }
      }
    }
  }

  return accumulated;
}

