# ⚙️ CodeSphere Studio – Web-Based Multi-Language IDE

CodeSphere Studio is a modern **Web-Based Multi-Language Integrated Development Environment (IDE)** inspired by **Visual Studio Code**. Built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, it enables developers to write, edit, compile, and execute **Python, Java, C++, and C** programs directly in the browser without installing local compilers or maintaining backend servers.

Python programs run entirely inside the browser using **Pyodide (WebAssembly)**, while **Java**, **C++**, and **C** are executed through remote compilation APIs. The application features a Monaco-powered editor, virtual file system, integrated terminal, timeline history, split editor, and an intuitive developer experience.

---

## ✨ Features

### 💻 Multi-Language Execution

- 🐍 Execute Python using **Pyodide (WebAssembly)**
- ☕ Compile and run Java programs
- ⚙️ Compile and run C++ programs
- 🖥️ Compile and run C programs
- Real-time stdout and stderr output

---

### 📝 VS Code-Inspired Editor

- Monaco Editor integration
- Syntax highlighting
- Auto indentation
- Multiple language support
- Split editor
- Multiple open files
- Independent editor panes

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

### 💻 Integrated Developer Panels

- OUTPUT
- PROBLEMS
- DEBUG CONSOLE
- TERMINAL
- PORTS
- Multiple terminal instances
- Rename terminal tabs
- Execution logs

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
- Restore previous versions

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
- Resizable terminal
- Adjustable editor panes
- Split-screen editing

---

### 🎨 Modern Interface

- VS Code-inspired layout
- Dark theme
- Responsive design
- Smooth animations
- Developer-friendly experience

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
| Godbolt API | Java/C++ Compiler |
| Wandbox API | Remote Compilation |
| Vercel | Deployment |

---

## 📂 Project Structure

```text
code-sphere-studio/
│
├── src/
│   ├── components/
│   │   ├── Panel/
│   │   │   └── Terminal.tsx
│   │   ├── Sidebar/
│   │   │   └── FileExplorer.tsx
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

Make sure you have the following installed:

- Node.js (v18 or later)
- npm

---

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/vivekjoshi2006/CodeSphere-Studio.git
```

---

## 2️⃣ Navigate to the Project

```bash
cd code-sphere-studio
```

---

## 3️⃣ Install Dependencies

```bash
npm install
```

---

## 4️⃣ Start the Development Server

```bash
npm run dev
```

---

## 5️⃣ Open the Application

Visit:

```
http://localhost:5173
```

---

# 🌐 Supported Languages

| Language | Execution |
|----------|-----------|
| Python | Pyodide (WebAssembly) |
| Java | Remote Compilation API |
| C++ | Remote Compilation API |
| C | Remote Compilation API |

---

# 📦 Available Scripts

| Command | Description |
|----------|-------------|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Runs the production build locally |
| `npm run lint` | Runs ESLint |

---

# 🎯 Core Functionalities

- Multi-language code execution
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
- Error highlighting
- Responsive workspace

---

# 📱 Responsive Design

Optimized for:

- 💻 Desktop
- 💼 Laptop
- 📟 Tablet

---

# ☁️ Deployment

This project is deployment-ready for **Vercel**.

### Deploy Steps

1. Push the repository to GitHub.
2. Import the repository into Vercel.
3. Vercel automatically detects the Vite configuration.
4. Click **Deploy**.

No additional configuration is required.

---

# 🚀 Future Enhancements

- Git integration
- GitHub authentication
- AI code assistant
- Live collaboration
- Package manager
- Theme customization
- Docker sandbox
- Keyboard shortcuts
- Code formatting
- Extension support

---

# 🙏 Acknowledgements

This project is inspired by:

- Visual Studio Code
- Monaco Editor
- Pyodide
- Godbolt Compiler Explorer
- Wandbox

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

# 👨‍💻 Author

Developed with ❤️ using **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Monaco Editor**, and **WebAssembly**.

If you found this project useful, consider giving it a ⭐ on GitHub!
