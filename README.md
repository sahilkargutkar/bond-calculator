# Bond Yield Calculator

This repository contains an implementation of a full-stack Bond Yield Calculator, requested as an interview task.

## Tech Stack
- **Frontend**: React (Vite, TypeScript, Vanilla CSS)
- **Backend**: NestJS (TypeScript)
- **Styling**: Beautiful, modern Glassmorphism-inspired UI with smooth animations. No CSS frameworks were used (per the instructions not to default to Tailwind).

## Features
- **Inputs**: Face value, Annual coupon rate (%), Market price, Years to maturity, Coupon frequency (annual / semi-annual)
- **Outputs**:
  - Current yield
  - Yield to Maturity (YTM) - Calculated using the Bisection numerical method for high accuracy.
  - Total interest earned over the life of the bond
  - Premium, Discount, or Par indicator
- **Cash Flow Schedule**: Generates a complete amortization schedule of coupon payments, showing payment date, period, cumulative interest, and remaining principal.

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Running the Backend (NestJS)
```bash
cd backend
npm install
npm run start:dev
```
The backend will run on `http://localhost:3000`.

### Running the Frontend (Vite/React)
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`.

## AI Prompting Approach / Design Decisions

For the interview, here is my reasoning and prompting approach when generating this project:

1. **System Architecture**: 
   - Initialized standard templates (`npx @nestjs/cli new` and `create-vite`) because standard boilerplates ensure the app runs immediately and follows known conventions.
2. **Backend Logic (NestJS)**:
   - Centralized the math logic inside a single injectable Service (`BondCalculatorService`). 
   - Chosen Algorithm for YTM: Since YTM isn't strictly an algebraic formula when $N > 2$, I prompted the agent to write a **Numerical Bisection Method** to solve for the exact Yield to Maturity, rather than approximating it.
   - Cash flows automatically adjust to "semi-annual" or "annual" compounding frequencies accurately reflecting the reality of fixed-income instruments.
3. **Frontend Implementation (React + Vite)**:
   - Built a sleek responsive UI using strictly **Vanilla CSS** .
   - Structured the layout using simple CSS Grid (`1fr 2fr` split on desktop, stacked on mobile).
   - Employed `axios` for fetching from the backend and standard React `useState` hooks for input control. Wait states and error boundaries are cleanly handled.
4. **Code Quality**:
   - Both backend and frontend use strong TypeScript typing. Interfaces mirror each other to guarantee type safety between the client requests and API responses.
   
## Live Editing Note (For the Interviewer)
The code is explicitly designed to be modular. We can easily extract new components out of `App.tsx` or incorporate an entirely new Yield to Call equation in `bond-calculator.service.ts` during the live session.

