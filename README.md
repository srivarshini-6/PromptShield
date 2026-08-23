# 🛡️ PromptShield

**AI-Powered Real-Time Sensitive Data Leakage Prevention**

PromptShield is a browser-based Data Loss Prevention (DLP) solution that protects users when interacting with AI platforms such as ChatGPT, Google Gemini, Claude, and Microsoft Copilot.

Instead of allowing sensitive information to leave the browser unchecked, PromptShield acts as a security checkpoint that analyzes prompts locally and automatically applies the appropriate security action.

## 🚀 Key Features

- 🔍 Real-time sensitive data detection
- 🔐 API key and credential pattern detection
- 🛡️ Password and secret detection
- 🚫 Automatic blocking of critical data
- 🎭 Automatic masking of sensitive values
- ⚠️ Risk-based warnings
- ✅ Safe prompt allowance
- 📊 Privacy-safe security reports
- 💾 Client-side storage of security metadata
- 🌐 Support for multiple AI platforms
- 📈 Angular security dashboard
- ⚡ FastAPI backend for privacy-safe event metadata

## 🧠 Supported Detection Types

PromptShield can detect patterns such as:

- OpenAI-style API keys
- Google API keys
- AWS access keys
- GitHub tokens
- Stripe keys
- Anthropic-style keys
- Bearer tokens
- JWT tokens
- Passwords and credentials
- Email addresses
- Credit card numbers
- Other secret-like patterns

## 🔄 How It Works

```text
User Prompt
    ↓
PromptShield Browser Extension
    ↓
Local Sensitive Data Detection
    ↓
Risk Analysis
    ↓
┌───────────────┐
│ SAFE          │ → ALLOW
│ MEDIUM        │ → WARN
│ HIGH          │ → MASK
│ CRITICAL      │ → BLOCK
└───────────────┘
    ↓
Privacy-Safe Metadata
    ↓
Extension Service Worker
    ↓
FastAPI Backend
    ↓
Angular Security Dashboard
