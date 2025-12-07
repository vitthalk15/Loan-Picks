# Loan Picks Dashboard

A modern Next.js web application for personalized loan product discovery, featuring an AI-powered chatbot assistant and comprehensive loan product filtering.

## 📋 Table of Contents

- [Architecture Diagram](#architecture-diagram)
- [Setup Instructions](#setup-instructions)
- [Badge Logic](#badge-logic)
- [AI Grounding Strategy](#ai-grounding-strategy)

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Dashboard  │  │   Products   │  │    Admin     │        │
│  │    Page      │  │    Page      │  │    Pages     │        │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘        │
│         │                  │                  │                │
│         └──────────────────┼──────────────────┘                │
│                            │                                    │
│                   ┌────────▼────────┐                          │
│                   │  Product Card   │                          │
│                   │   Component     │                          │
│                   └────────┬────────┘                          │
│                            │                                    │
│         ┌──────────────────┼──────────────────┐                │
│         │                  │                  │                │
│  ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐         │
│  │ Chat Sheet  │   │ Global Chat │   │ Theme Toggle│         │
│  │ (Product)   │   │  (General)  │   │             │         │
│  └──────┬──────┘   └──────┬──────┘   └─────────────┘         │
│         │                  │                                    │
└─────────┼──────────────────┼────────────────────────────────────┘
          │                  │
          │                  │
┌─────────▼──────────────────▼────────────────────────────────────┐
│                      API Routes Layer                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────┐                   │
│  │  /api/products  │  │   /api/ai/ask    │                   │
│  │  - GET (list)   │  │   - POST (chat)  │                   │
│  │  - POST (create)│  │                  │                   │
│  └────────┬────────┘  └────────┬─────────┘                   │
│           │                     │                              │
│  ┌────────▼────────┐   ┌────────▼─────────┐                  │
│  │  /api/products │   │  Gemini API     │                  │
│  │  /top-matches  │   │  Integration    │                  │
│  └────────────────┘   └────────┬─────────┘                  │
│                                │                             │
│                       ┌────────▼─────────┐                  │
│                       │  Fallback Logic  │                  │
│                       │  (Rule-based)    │                  │
│                       └───────────────────┘                  │
│                                                                 │
└─────────────────────────┬───────────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│                      Data Layer                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐         ┌──────────────────┐            │
│  │   PostgreSQL     │         │   Mock Data       │            │
│  │   (Prisma ORM)   │◄────────┤   (Fallback)     │            │
│  │                  │         │                   │            │
│  │  - Users         │         │  - 15 Products   │            │
│  │  - Products      │         │  - Static Data   │            │
│  │  - ChatMessages  │         │                  │            │
│  └──────────────────┘         └───────────────────┘            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    Authentication Layer                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐         ┌──────────────────┐            │
│  │  JWT Middleware  │         │  Auth Routes    │            │
│  │  (Protection)    │         │  - /login        │            │
│  │                  │         │  - /signup       │            │
│  │  - Route Guard   │         │  - /logout      │            │
│  │  - Role Check    │         │  - /me          │            │
│  └──────────────────┘         └──────────────────┘            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Component Hierarchy

```
RootLayout
├── Header (Navigation)
├── ThemeProvider
│   ├── Dashboard Page
│   │   └── ProductCard (Top 5 Matches)
│   ├── Products Page
│   │   ├── Filter Sidebar
│   │   └── ProductCard Grid
│   ├── Admin Pages
│   │   └── Product Management
│   └── Auth Pages
│       ├── Login
│       └── Signup
├── GlobalChat (Fixed Position)
└── Footer
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database (or use mock data)
- Gemini API key (optional, for AI chatbot)

### Step 1: Clone and Install

```bash
# Navigate to project directory
cd "Loan Dashboard"

# Install dependencies
npm install
```

### Step 2: Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database (Optional - app works with mock data if not provided)
DATABASE_URL="postgresql://user:password@localhost:5432/loandb"

# Gemini API (Optional - fallback logic works if not provided)
GEMINI_API_KEY="your_gemini_api_key_here"

# JWT Secret (Required for authentication)
JWT_SECRET="your_random_secret_key_here_min_32_chars"
```

**Note:** The application works with mock data if `DATABASE_URL` is not configured. The AI chatbot uses a rule-based fallback if `GEMINI_API_KEY` is not provided.

### Step 3: Database Setup (Optional)

If using PostgreSQL:

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed database
npx prisma db seed
```

### Step 4: Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Step 5: Build for Production

```bash
npm run build
npm start
```

### Deployment (Vercel)

The project is configured for Vercel deployment:

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

The `vercel.json` file is already configured with build commands.

## 🏷️ Badge Logic

Badges are dynamically generated for each loan product based on specific criteria. The badge system helps users quickly identify key features and benefits.

### Badge Generation Rules

Badges are evaluated in `src/components/product-card.tsx` using the following logic:

#### 1. **Low APR Badge** (Default Variant)
- **Condition:** `rate_apr < 11%`
- **Icon:** CheckCircle2
- **Text:** "Low APR"
- **Purpose:** Highlights competitive interest rates

#### 2. **Zero Fee Badge** (Secondary Variant - Emerald)
- **Condition:** `processing_fee_pct === 0`
- **Icon:** None
- **Text:** "Zero Fee"
- **Styling:** Emerald green background (light/dark mode aware)
- **Purpose:** Indicates no processing fees

#### 3. **No Prepayment Charges Badge** (Outline Variant)
- **Condition:** `prepayment_allowed === true`
- **Icon:** ShieldCheck
- **Text:** "No Prepayment Charges"
- **Purpose:** Shows flexibility in early loan closure

#### 4. **Flexible Tenure Badge** (Outline Variant)
- **Condition:** `tenure_max_months >= 60`
- **Icon:** Clock
- **Text:** "Flexible Tenure"
- **Purpose:** Indicates extended repayment options

#### 5. **Fast Disbursal Badge** (Secondary Variant - Yellow)
- **Condition:** Disbursal speed contains "hour" or "instant"
- **Icon:** Zap
- **Text:** "Fast Disbursal"
- **Styling:** Yellow background (light/dark mode aware)
- **Purpose:** Highlights quick loan processing

#### 6. **Low Docs Badge** (Secondary Variant)
- **Condition:** `docs_level === 'low'` or `docs_level === 'none'`
- **Icon:** FileText
- **Text:** "Low Docs"
- **Purpose:** Indicates minimal documentation requirements

#### 7. **Credit Score Badge** (Always Displayed)
- **Condition:** Always shown
- **Icon:** None
- **Text:** "Score ≥ {min_credit_score}"
- **Variant:** Outline with primary border
- **Purpose:** Displays minimum credit score requirement

### Badge Implementation

```typescript
// Badge evaluation happens in ProductCard component
const badges = [];

if (Number(product.rate_apr) < 11) {
    badges.push({ text: "Low APR", variant: "default", icon: <CheckCircle2 /> });
}

if (Number(product.processing_fee_pct) === 0) {
    badges.push({ text: "Zero Fee", variant: "secondary", className: "bg-emerald-100..." });
}

// ... additional badge conditions

// All badges are rendered in a flex-wrap container
<div className="flex flex-wrap gap-2">
    {badges.map((badge, index) => (
        <Badge key={index} variant={badge.variant} className={badge.className}>
            {badge.icon}
            {badge.text}
        </Badge>
    ))}
</div>
```

### Badge Variants

- **Default:** Primary color background, used for high-value features
- **Secondary:** Muted background, used for standard features
- **Outline:** Transparent with border, used for informational badges
- **Custom Styling:** Specific colors (emerald, yellow) for standout features

## 🤖 AI Grounding Strategy

The AI chatbot uses a multi-layered grounding strategy to ensure accurate, context-aware responses based on actual product data.

### Architecture Overview

```
User Query
    │
    ▼
┌─────────────────────────────────────┐
│   Product Context Injection        │
│   - Product details                │
│   - APR, tenure, fees, etc.        │
│   - Summary and features           │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   Gemini API Call                   │
│   (with strict grounding prompt)    │
└──────────────┬───────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
   Success      Failure/Timeout
        │             │
        ▼             ▼
   AI Response   Fallback Logic
   (Validated)   (Rule-based)
```

### 1. Context Grounding

**Product Context Injection:**
Every AI request includes structured product information:

```typescript
const context = `Product: ${product.name} by ${product.bank}
Type: ${product.type}
APR: ${product.rate_apr}%
Min Income: ₹${product.min_income.toLocaleString('en-IN')}
Min Credit Score: ${product.min_credit_score}
Tenure: ${product.tenure_min_months}-${product.tenure_max_months} months
Processing Fee: ${product.processing_fee_pct}%
Prepayment: ${product.prepayment_allowed ? 'Allowed' : 'Not Allowed'}
Disbursal: ${product.disbursal_speed}
Docs: ${product.docs_level}
${product.summary ? `Summary: ${product.summary}` : ''}`;
```

**Prompt Engineering:**
The AI receives explicit instructions to answer ONLY based on provided context:

```
You are a helpful loan assistant. Answer ONLY based on this product info. 
If info is unavailable, say so politely.

[Product Context]

Question: {user_message}

Give a clear, concise answer.
```

### 2. Fallback Grounding Strategy

**Rule-Based Fallback:**
If the Gemini API fails or times out, a rule-based system provides accurate answers:

```typescript
function generateFallbackAnswer(product: Product, message: string): string {
    const lowerMessage = message.toLowerCase();
    
    // Keyword-based routing to specific product fields
    if (lowerMessage.includes('apr') || lowerMessage.includes('rate')) {
        return `The APR for ${product.name} is ${product.rate_apr}%...`;
    }
    
    if (lowerMessage.includes('tenure') || lowerMessage.includes('duration')) {
        return `${product.name} offers tenure from ${product.tenure_min_months} to ${product.tenure_max_months} months...`;
    }
    
    // ... additional keyword handlers
    
    // Default comprehensive answer
    return `Based on the details for ${product.name}...`;
}
```

**Fallback Triggers:**
- API timeout (10 seconds)
- API error/rate limit
- Missing `GEMINI_API_KEY`
- Network failures

### 3. Response Validation

**Cited Fields Tracking:**
The system tracks which product fields are referenced in responses:

```typescript
const citedFields: string[] = [];
const answerLower = answer.toLowerCase();

if (answerLower.includes('apr') || answerLower.includes('rate')) {
    citedFields.push('rate_apr');
}
if (answerLower.includes('tenure') || answerLower.includes('month')) {
    citedFields.push('tenure_max_months', 'tenure_min_months');
}
// ... additional field tracking
```

### 4. History Management

**Conversation Context:**
- Last 5 messages are sent to maintain conversation flow
- History is limited to prevent token overflow
- Role mapping: `user` → `user`, `assistant` → `model`

```typescript
const recentHistory = history?.slice(-5).map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
})) || [];
```

### 5. Performance Optimizations

**Caching:**
- Product data cached for 5 minutes
- Reduces database/API calls
- Improves response time

```typescript
const productCache = new Map<string, { product: Product; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
```

**Timeout Protection:**
- 10-second timeout for API calls
- Prevents hanging requests
- Automatic fallback activation

```typescript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 10000);
```

### 6. Grounding Guarantees

**Data Source Priority:**
1. **Primary:** PostgreSQL database (via Prisma)
2. **Fallback:** Mock data (`MOCK_PRODUCTS` array)
3. **AI Response:** Gemini API with strict context
4. **Final Fallback:** Rule-based answer generator

**Accuracy Measures:**
- ✅ All answers reference actual product data
- ✅ No hallucination of non-existent features
- ✅ Graceful handling of unavailable information
- ✅ Consistent formatting and currency (₹)

### 7. Global Chat vs Product Chat

**Product Chat (`ChatSheet`):**
- Grounded to specific product
- Product ID required
- Context includes full product details

**Global Chat (`GlobalChat`):**
- General loan advice
- No specific product context
- Can discuss multiple products
- Uses general loan knowledge

### Implementation Files

- **AI Route:** `src/app/api/ai/ask/route.ts`
- **Product Chat:** `src/components/chat-sheet.tsx`
- **Global Chat:** `src/components/global-chat.tsx`
- **Product Data:** `src/lib/mock-data.ts`
- **Database:** `src/lib/db.ts`

---

## 📝 Additional Notes

- **TypeScript:** Strict mode enabled, no `any` types
- **Styling:** Tailwind CSS with shadcn/ui components
- **Theme:** Dark/Light mode support via `next-themes`
- **Authentication:** JWT-based with bcrypt password hashing
- **Validation:** Zod schemas for all API inputs

## 📄 License

Private project - All rights reserved.

