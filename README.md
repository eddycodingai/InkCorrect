# InkCorrect - Handwriting and Text Error Correction

A React application for analyzing and correcting errors in English and Chinese text using OpenRouter (cloud-based LLM API). Provides fast, accurate analysis with cost-effective models.

## Features

- ✅ Advanced text error detection (spelling, grammar, punctuation)
- ✅ Support for English and Chinese text
- ✅ Image OCR for handwriting analysis (with vision models)
- ✅ Fast cloud-based processing via OpenRouter
- ✅ Modern, responsive UI
- ✅ Cost-effective API usage

## Prerequisites

1. **Node.js** (v16 or higher recommended)
2. **OpenRouter Account** - Sign up at [https://openrouter.ai](https://openrouter.ai)

## Setup Instructions

### 1. Get OpenRouter API Key

1. Visit [https://openrouter.ai](https://openrouter.ai) and sign up for a free account
2. Navigate to [API Keys](https://openrouter.ai/keys) section
3. Create a new API key
4. Copy your API key (you'll need it in the next step)

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
OPENROUTER_API_KEY=your_api_key_here
```

**Optional:** Customize models (defaults shown below):
```env
OPENROUTER_API_KEY=your_api_key_here
OPENROUTER_TEXT_MODEL=qwen/qwen-2.5-7b-instruct
OPENROUTER_VISION_MODEL=google/gemini-2.0-flash-exp:free
```

**Note:** Default models are set to free/low-cost options:
- Text: Qwen 2.5 7B (free tier available, excellent Chinese support)
- Vision: Gemini 2.0 Flash (very cheap, $0.075/$0.30 per 1M tokens)

### 3. Install Application Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open Your Browser

The app will be available at `http://localhost:3000`

## Usage

1. **Text Input Mode:**
   - Click on "Text Input" tab
   - Paste or type your English or Chinese text
   - Click "Run Analysis" to detect errors
   - The AI will analyze and provide detailed corrections

2. **Image Upload Mode:**
   - Click on "Upload Image" tab
   - Upload a handwriting image (PNG, JPG)
   - Click "Run Analysis" to transcribe and analyze
   - The AI will transcribe the handwriting and detect errors

## Recommended Models

### 🏆 **Recommended: Qwen 2.5 7B Instruct** (Default - Free Tier Available!)

**Why Qwen 2.5 7B?**
- ✅ **FREE tier available**: No cost for testing and light usage
- ✅ **Excellent Chinese support**: Best-in-class for Chinese text analysis
- ✅ **Good English support**: Handles English well too
- ✅ **Fast**: Low latency
- ✅ **Multilingual**: Excellent for Chinese and English

**Model ID:** `qwen/qwen-2.5-7b-instruct`

**For Vision/Image OCR:** We use `google/gemini-2.0-flash-exp` (very cheap: $0.075/$0.30 per 1M tokens)

### Alternative Models

#### For Text Analysis (Cheaper Options):

| Model | Cost (per 1M tokens) | Speed | Multilingual | Best For |
|-------|---------------------|-------|--------------|----------|
| `qwen/qwen-2.5-7b-instruct` | **Free tier** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | **Default** - Best Chinese, free tier |
| `google/gemini-2.0-flash-exp` | $0.075/$0.30 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Very cheap, good quality |
| `deepseek/deepseek-chat-v3` | Free tier available | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Free alternative |
| `openai/gpt-4o-mini` | $0.15/$0.60 | ⭐⭐⭐ | ⭐⭐⭐⭐ | Balanced option |
| `anthropic/claude-3.5-haiku` | $0.25/$1.25 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Fast, accurate |

#### For Vision/Image OCR:

| Model | Cost | OCR Quality | Multilingual | Best For |
|-------|------|-------------|--------------|----------|
| `google/gemini-2.0-flash-exp` | $0.075/$0.30 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | **Default** - Cheapest, good quality |
| `openai/gpt-4o-mini` | $0.15/$0.60 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Better OCR quality |
| `anthropic/claude-3.5-haiku` | $0.25/$1.25 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Excellent OCR |
| `qwen/qwen-2-vl-7b-instruct` | Free tier | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Free vision option (if available) |

### Cost Comparison Example

For analyzing 1000 words (~1300 tokens):
- **Qwen 2.5 7B**: **FREE** (free tier) 🎉
- **Gemini 2.0 Flash**: ~$0.0001 (cheapest paid option)
- **GPT-4o-mini**: ~$0.0002
- **Claude 3.5 Haiku**: ~$0.0003

## Configuration

You can customize models in your `.env` file:

```env
# Required
OPENROUTER_API_KEY=your_api_key_here

# Optional - Text analysis model (default: qwen/qwen-2.5-7b-instruct - FREE tier)
OPENROUTER_TEXT_MODEL=qwen/qwen-2.5-7b-instruct

# Optional - Vision/OCR model (default: google/gemini-2.0-flash-exp - very cheap)
OPENROUTER_VISION_MODEL=google/gemini-2.0-flash-exp:free

# Examples of alternative models:
# OPENROUTER_TEXT_MODEL=google/gemini-2.0-flash-exp  # Very cheap paid option
# OPENROUTER_TEXT_MODEL=deepseek/deepseek-chat-v3  # Free tier alternative
# OPENROUTER_TEXT_MODEL=anthropic/claude-3.5-haiku  # Better accuracy (more expensive)
# OPENROUTER_VISION_MODEL=openai/gpt-4o-mini  # Better OCR quality
```

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory. You can preview the production build with:

```bash
npm run preview
```

## Troubleshooting

### "OpenRouter API key is not set" Error

1. Ensure you've created a `.env` file in the root directory
2. Add your API key: `OPENROUTER_API_KEY=your_key_here`
3. Restart the development server

### "Invalid OpenRouter API key" Error

1. Verify your API key is correct at [https://openrouter.ai/keys](https://openrouter.ai/keys)
2. Check that the key is active and has credits
3. Ensure there are no extra spaces in your `.env` file

### "Insufficient credits" Error

1. Add credits to your OpenRouter account
2. Visit [https://openrouter.ai/credits](https://openrouter.ai/credits)
3. OpenRouter offers free credits for new users

### "Rate limit exceeded" Error

- You've hit the rate limit for your plan
- Wait a few moments and try again
- Consider upgrading your OpenRouter plan for higher limits

### Slow Analysis

- Check your internet connection
- Try a faster model (e.g., `claude-3.5-haiku`)
- Ensure you're using the recommended models

## Cost Management

OpenRouter provides:
- **Free credits** for new users
- **Pay-as-you-go** pricing (very affordable)
- **Transparent pricing** - see costs before each request
- **Usage dashboard** at [https://openrouter.ai/activity](https://openrouter.ai/activity)

Monitor your usage and costs at: [https://openrouter.ai/activity](https://openrouter.ai/activity)

## Why OpenRouter?

- ✅ **Access to multiple models** - Switch between providers easily
- ✅ **Cost-effective** - Pay only for what you use
- ✅ **No infrastructure** - No need to run servers or manage models
- ✅ **Reliable** - Enterprise-grade uptime
- ✅ **Simple API** - OpenAI-compatible, easy to integrate

## Switching Back to Ollama (Optional)

If you want to use local Ollama instead:
1. Update `App.tsx` to import from `./services/ollamaService` instead of `./services/openRouterService`
2. Install and configure Ollama (see previous README version)
3. Remove the `OPENROUTER_API_KEY` from `.env`

## License

**Important**: This software was generated using Google AI Studio and is subject to Google's Terms of Service. See the [LICENSE](LICENSE) file for complete terms and conditions.

By using this software, you agree to comply with:
- **Google Terms of Service**: https://policies.google.com/terms
- **Google Generative AI Additional Terms**: https://policies.google.com/terms/generative-ai
- **OpenRouter Terms of Service**: https://openrouter.ai/terms
- Terms of service of any other AI model providers used through OpenRouter

**Note**: This is not an open-source MIT-licensed project. The code was generated using Google AI Studio, and usage rights are governed by Google's proprietary terms. Please review the LICENSE file for complete details.
