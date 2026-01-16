
# CallCompliance Pro - Installation & Execution

This is a modern React + TypeScript application that uses the Google Gemini API to audit call recordings.

## Prerequisites

- **Node.js**: Ensure you have Node.js (v18 or higher) installed.
- **Gemini API Key**: You need a valid API key from [Google AI Studio](https://aistudio.google.com/).

## Getting Started

1. **Install Dependencies**:
   Open your terminal in the project folder and run:
   ```bash
   npm install
   ```

2. **Set Your API Key**:
   Set your API key as an environment variable in your terminal:
   
   **macOS / Linux**:
   ```bash
   export API_KEY=your_actual_key_here
   ```
   
   **Windows (Command Prompt)**:
   ```cmd
   set API_KEY=your_actual_key_here
   ```
   
   **Windows (PowerShell)**:
   ```powershell
   $env:API_KEY="your_actual_key_here"
   ```

3. **Run the Development Server**:
   ```bash
   npm run dev
   ```

4. **Access the App**:
   The application will automatically open in your browser at `http://localhost:3000`.

## Features
- **Dashboard**: High-level overview of compliance metrics.
- **Rule Management**: Add/Edit/Remove audit questions or import them from `.txt`.
- **Batch Processing**: Upload multiple call recordings simultaneously.
- **Detailed Audits**: View justifications for every "Yes/No" result.
- **CSV Export**: Download individual or batch audit reports.
