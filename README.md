# Student Planner 🎓

A modern, comprehensive academic planner designed for both High School and University students. Built with **Next.js**, **Supabase**, and **Tailwind CSS**.

![Student Planner](https://placehold.co/1200x600/4f46e5/ffffff?text=Student+Planner+Dashboard)

## 🚀 Features

### for Everyone
-   **Smart Study Timer**: Distraction-free stopwatch to log your study sessions automatically.
-   **Goal Tracking**: Set daily and weekly study targets and visualize your progress.
-   **Interactive Dashboard**: A clean, "HealthTrack"-inspired interface to manage your academic life.
-   **Customizable Profile**: Dynamic onboarding flow tailored to your education level.

### for University Students
-   **Academic Profile**: Set your specific Degree (Bachelor's, Associate, Master's), Department, and Year.
-   **Course Management**: (Coming Soon) Track specific university courses and assignments.

### for High School Students
-   **Trial Analysis (Deneme Takibi)**: Log your **TYT** and **AYT** exam scores.
-   **Progress Charts**: Visualize your net scores and improvement over time.
-   **Grade Tracking**: Keep track of your high school grade level.

## 🛠️ Tech Stack

-   **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Shadcn/ui](https://ui.shadcn.com/)
-   **Backend**: [Supabase](https://supabase.com/) (Auth, Database, Realtime)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **Charts**: [Recharts](https://recharts.org/)

## ⚡ Getting Started

### Prerequisites
-   Node.js 18+ installed
-   A Supabase project created

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/Erto58/student-planner.git
    cd student-planner
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    Create a `.env.local` file in the root directory:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Run the application**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

## 🌍 Deployment

The easiest way to deploy this app is using **Vercel** (the creators of Next.js).

1.  Push your code to GitHub.
2.  Go to [Vercel](https://vercel.com) and sign up/login.
3.  Click **"Add New..."** -> **"Project"** and import your repository.
4.  **Important**: In the Vercel Project Settings, add your Environment Variables:
    -   `NEXT_PUBLIC_SUPABASE_URL`
    -   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5.  Click **"Deploy"**.

Your app will be live at `https://your-project-name.vercel.app`!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 👤 Author

**Erdem Canruh**
-   GitHub: [@Erdem0758](https://github.com/Erdem0758)

---
*Built with ❤️ for students, by students.*
