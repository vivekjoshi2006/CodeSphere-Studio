# ⚙️ CodeSphere Studio – Web-Based Multi-Language IDE

CodeSphere Studio is a modern, browser-based Integrated Development Environment (IDE) inspired by Visual Studio Code. Built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, it enables developers to write, edit, execute, and manage **Python, Java, C++, and C** programs directly from the browser without installing compilers or maintaining backend servers.

Python programs execute entirely client-side using **Pyodide (WebAssembly)**, while Java, C++, and C leverage remote compilation APIs to provide fast and reliable code execution. The application features a virtual file system, split editor, integrated terminal, timeline history, and a responsive developer experience.

---

## ✨ Features

### 💻 Multi-Language Code Execution

- 🐍 Execute Python locally using **Pyodide (WebAssembly)**
- ☕ Compile and run Java programs
- ⚙️ Compile and execute C++ programs
- 🖥️ Compile and execute C programs
- Automatic stdout and stderr output handling

---

### 📝 Modern Code Editor

- Monaco Editor (VS Code editor)
- Syntax highlighting
- Auto-indentation
- Multiple language support
- Split editor with independent workspaces
- File-specific editor state

---

### 📂 Virtual Workspace

- Create files and folders
- Nested directory support
- Rename files and folders
- Delete files and folders
- Drag & Drop file import
- Download source files
- In-memory virtual file system

---

### 💻 Integrated Terminal

- OUTPUT panel
- PROBLEMS panel
- DEBUG CONSOLE
- TERMINAL
- PORTS panel
- Multiple terminal instances
- Rename terminal tabs
- Real-time execution logs

---

### 🐞 Error Detection

- Python traceback parsing
- Automatic error highlighting
- Line number detection
- Problems panel integration

---

### 📜 Timeline History

- Automatic code snapshots
- Debounced auto-save
- Version history
- Restore previous edits

---

### 🌳 Code Outline

- Python AST parsing
- Function detection
- Class detection
- Method outline
- Quick navigation

---

### 📐 Resizable Workspace

- Adjustable sidebar
- Resizable editor panes
- Adjustable terminal
- Split-view editing

---

### 🎨 Modern Interface

- VS Code-inspired layout
- Dark theme
- Responsive design
- Smooth animations
- Clean developer experience

---

## 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | User Interface |
| TypeScript | Type Safety |
| Vite | Build Tool |
| Tailwind CSS | Styling |
| Monaco Editor | Code Editor |
| Zustand | State Management |
| Pyodide (WebAssembly) | Python Runtime |
| Godbolt API | Java/C++ Compilation |
| Wandbox API | Remote Compilation |
| Vercel | Deployment |

---

# 📂 Project Structure

```text
code-sphere-studio/
│
├── src/
│   ├── components/
│   │   ├── Panel/
│   │   │   └── Terminal.tsx
│   │   │
│   │   ├── Sidebar/
│   │   │   └── FileExplorer.tsx
│   │   │
│   │   ├── Editor/
│   │   └── StatusBar/
│   │
│   ├── store/
│   │   └── editorStore.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── public/
├── index.html
├── package.json
├── vite.config.ts
├── vercel.json
└── README.md
```

---

# 🚀 Getting Started

## Prerequisites

Before running the project, ensure you have:

- Node.js 18+
- npm

---

## 1. Clone the Repository

```bash
git clone https://github.com/vivekjoshi2006/CodeSphere-Studio.git
```

---

## 2. Navigate to the Project

```bash
cd code-sphere-studio
```

---

## 3. Install Dependencies

```bash
npm install
```

---

## 4. Start the Development Server

```bash
npm run dev
```

---

## 5. Open in Browser

```
http://localhost:5173
```

---

# 🎯 Supported Languages

| Language | Execution Method |
|----------|------------------|
| Python | Pyodide (WebAssembly) |
| Java | Remote Compiler API |
| C++ | Remote Compiler API |
| C | Remote Compiler API |

---

# 📦 Available Scripts

| Command | Description |
|----------|-------------|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the application |
| `npm run preview` | Runs the production build locally |
| `npm run lint` | Runs ESLint |

---

# 🖥 Core Functionalities

- Multi-language execution
- Monaco code editor
- Virtual file explorer
- Split editor
- Integrated terminal
- Problems panel
- Debug console
- Drag & Drop support
- File download
- Timeline history
- Python outline parser
- Error detection
- Responsive workspace

---

# 📱 Responsive Design

Optimized for:

- 💻 Desktop
- 💼 Laptop
- 📟 Tablet

---

# ☁️ Deployment

The application is optimized for deployment on **Vercel**.

### Deploy Steps

1. Push the repository to GitHub.
2. Import the repository into Vercel.
3. Vercel automatically detects the Vite configuration.
4. Deploy.

No additional configuration is required.

---

# 🚀 Future Enhancements

- Git integration
- GitHub authentication
- Live collaboration
- AI code assistant
- Package manager
- Theme customization
- Docker execution sandbox
- Keyboard shortcuts
- Code formatting
- Extension support

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository.

2. Create a feature branch.

```bash
git checkout -b feature/new-feature
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push your branch.

```bash
git push origin feature/new-feature
```

5. Open a Pull Request.

---

# 📄 License

This project is licensed under the **MIT License**.

---

# 🙏 Acknowledgements

This project is inspired by:

- Visual Studio Code
- Monaco Editor
- Pyodide
- Godbolt Compiler Explorer
- Wandbox

---

# 👨‍💻 Author

Developed with ❤️ using **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Monaco Editor**, and **WebAssembly**.

If you found this project useful, consider giving it a ⭐ on GitHub!
