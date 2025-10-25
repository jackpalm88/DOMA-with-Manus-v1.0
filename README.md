# D.O.M.A Image Studio

**Progressive AI Image Generation & Editing Platform**

D.O.M.A Image Studio is a web application that transforms chaotic AI art experimentation into a systematic, repeatable process with structured 6-field prompting, template management, and dynamic remix functionality.

## 🎯 Key Features

### 1. **Scene Composer** - Structured 6-Field Prompting
Break down your image prompts into six semantic categories:
- **Subject** - What or who is in the image
- **Action** - What the subject is doing
- **Environment** - Where the scene takes place
- **Style** - Artistic or visual style
- **Lighting** - Light quality and direction
- **Camera** - Angle, focus, and perspective

### 2. **AI-Assisted Prompting**
- **Inspire Me** - Generate complete scene ideas from scratch
- **Remix Scene** - Create variations while locking specific fields
- **Field Suggestions** - Get contextual AI suggestions for each field
- **Quick Presets** - Apply professional style presets instantly

### 3. **Multimodal References**
- Upload **Subject Images** to include specific subjects in your scene
- Upload **Environment References** to inspire style, lighting, and atmosphere
- Combine text prompts with visual references for precise control

### 4. **Template Library**
- Save successful prompts as reusable templates
- Search, filter, and organize templates by category
- Track usage statistics and success rates
- Export/import templates for backup or sharing
- Quality scoring system to identify best-performing templates

### 5. **Multiple Generation Modes**
- **Generate** - Create images from structured prompts
- **Edit** - Modify existing images with AI
- **Compose** - Merge multiple images into one composition
- **History** - Browse and reuse previous generations

### 6. **Smart History Management**
- Automatic logging of all generations
- Mark successful results with "Good Result" badge
- Reuse prompts from history
- Download and manage past creations

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- Google Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))

### Installation

1. **Clone or download the project**
   ```bash
   cd doma-image-studio
   ```

2. **Install dependencies**
   ```bash
   cd client
   pnpm install
   ```

3. **Set up environment variables**
   
   Add your Gemini API key through the Secrets interface in the management UI, or create a `.env.local` file:
   ```
   VITE_GEMINI_API_KEY=your_api_key_here
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Open in browser**
   Navigate to `http://localhost:3000`

## 🎨 Usage Guide

### Creating Your First Image

1. **Choose a Quick Preset** (optional)
   - Click on presets like "Cinematic", "Anime", or "Photorealistic"
   - This pre-fills Style, Lighting, and Camera fields

2. **Fill in the 6 Fields**
   - Start with Subject and Action
   - Add Environment details
   - Customize Style, Lighting, and Camera
   - Or click **"Inspire Me"** for AI-generated ideas

3. **Add Reference Images** (optional)
   - Upload a Subject Image to include specific subjects
   - Upload an Environment Reference for style inspiration

4. **Generate**
   - Click **"Generate Image"** button
   - Wait for AI to create your image
   - Download or save as template

### Using Remix Feature

1. **Fill in fields** with your initial scene
2. **Lock fields** you want to keep unchanged (click lock icon)
3. **Add remix hint** (optional): "make it darker", "change time of day"
4. **Click "Remix Scene"** to generate variations

### Managing Templates

1. **Save Template**
   - After generating a good image, click "Save Template"
   - Enter a name and it's saved to your library

2. **Browse Templates**
   - Click "Prompts" button in header
   - Search, filter by category, or sort by usage/score
   - Click "Apply" to load a template

3. **Export/Import**
   - Export templates as JSON for backup
   - Import templates from other users or backups

## 🛠 Technology Stack

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **AI Engine**: Google Gemini API
  - `imagen-3.0-generate-001` for image generation
  - `gemini-2.0-flash-exp` for editing and AI assistance
- **Storage**: localStorage (client-side)
- **State Management**: React hooks

## 📁 Project Structure

```
doma-image-studio/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── GenerateView.tsx    # Main generation interface
│   │   │   ├── EditView.tsx        # Image editing
│   │   │   ├── ComposeView.tsx     # Image composition
│   │   │   ├── HistoryView.tsx     # Generation history
│   │   │   ├── PromptsManager.tsx  # Template management
│   │   │   ├── Logo.tsx            # DOMA logo
│   │   │   ├── icons.tsx           # Icon components
│   │   │   └── Spinner.tsx         # Loading indicators
│   │   ├── services/
│   │   │   ├── gemini.ts           # Gemini API integration
│   │   │   └── storage.ts          # localStorage operations
│   │   ├── types.ts                # TypeScript definitions
│   │   ├── constants.ts            # App constants
│   │   ├── App.tsx                 # Main app component
│   │   └── main.tsx                # Entry point
│   ├── public/                     # Static assets
│   └── package.json
└── README.md
```

## 🎨 Design System

### Color Palette
- **Primary Green**: `#2D5F3F` - Main brand color
- **Secondary Yellow**: `#F4C430` - Accent color
- **Background Cream**: `#FFF8E7` - Warm background
- **Dark Gray**: `#2C2C2C` - Text color
- **Accent Red**: `#C84B31` - Error/delete actions

### Typography
- Font Family: Inter (Google Fonts)
- Responsive sizing with Tailwind utilities

## 🔒 Privacy & Data

- All templates and history are stored **locally** in your browser
- No data is sent to external servers except API calls to Google Gemini
- Your API key is stored securely in environment variables
- Export your data anytime with the Export feature

## 📝 API Usage

The application uses Google Gemini API for:
- **Image Generation**: Creates images from text prompts
- **Image Editing**: Modifies existing images
- **AI Assistance**: Generates ideas and suggestions
- **Image Composition**: Merges multiple images

**API Costs**: Check [Google AI Pricing](https://ai.google.dev/pricing) for current rates.

## 🐛 Known Limitations

- Maximum image upload size: 10MB
- Maximum 3 images for composition
- History limited to 100 items (configurable in constants.ts)
- Templates limited to 500 (configurable in constants.ts)
- Requires active internet connection for AI features

## 🚀 Future Enhancements

- [ ] Cloud sync for templates and history
- [ ] Community template marketplace
- [ ] Batch generation from multiple templates
- [ ] Advanced editing tools (inpainting, outpainting)
- [ ] Template variants generator
- [ ] Bulk import with AI parsing
- [ ] User authentication
- [ ] Mobile app version

## 📄 License

This project is created for educational and personal use.

## 🙏 Acknowledgments

- Built with [Google Gemini AI](https://ai.google.dev/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

## 💬 Support

For issues, questions, or feature requests, please open an issue on the project repository.

---

**Made with ❤️ by the DOMA team**

