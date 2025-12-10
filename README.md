# List Intersection Tool

A full-stack web application that finds intersections between two lists of text items. Compare lists to find common items, unique items, and get detailed statistical analysis.

## What Does It Do?

This tool allows you to:
- Input two lists (comma-separated or newline-separated)
- Configure comparison options (case sensitivity and whitespace trimming)
- View common items found in both lists
- See unique items in each list
- Get statistical information about the intersection

## Prerequisites

Before you can use this application, make sure you have:

- **Node.js** (version 18 or higher)
- **npm** (comes with Node.js)
- **PostgreSQL database** (or a Neon Database account)

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd ListIntersection/ListIntersection
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up your database:**

   Create a `.env` file in the `ListIntersection/ListIntersection` directory with your database connection:
   ```
   DATABASE_URL=your_postgresql_connection_string
   ```

4. **Push database schema:**
   ```bash
   npm run db:push
   ```

## Running the Application

### Development Mode

Start the development server with hot reloading:

```bash
npm run dev
```

The application will be available at `http://localhost:5000` (or the port shown in your terminal).

### Production Mode

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Start the production server:**
   ```bash
   npm start
   ```

## How to Use

1. **Open the application** in your web browser
2. **Enter your first list** in the "List 1" input field
   - Use commas to separate items (e.g., `apple, banana, orange`)
   - Or use newlines (one item per line)
3. **Enter your second list** in the "List 2" input field
4. **Configure options** (optional):
   - Toggle **Case Sensitive** if you want "Apple" and "apple" to be treated as different items
   - Toggle **Trim Whitespace** to remove extra spaces from items
5. **Click the compare button** to see results
6. **View the results:**
   - **Common Items**: Items found in both lists
   - **Unique to List 1**: Items only in the first list
   - **Unique to List 2**: Items only in the second list
   - **Statistics**: Count of items and intersection percentage

## Available Scripts

- `npm run dev` - Run development server with hot reloading
- `npm run build` - Build the application for production
- `npm start` - Run the production server
- `npm run check` - Type-check the TypeScript code
- `npm run db:push` - Push database schema changes

## Technology Stack

- **Frontend**: React 18 with TypeScript, Vite, shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS
- **Form Handling**: React Hook Form with Zod validation

## Project Structure

```
ListIntersection/ListIntersection/
├── client/          # Frontend React application
├── server/          # Backend Express API
├── shared/          # Shared types and schemas
├── package.json     # Dependencies and scripts
└── vite.config.ts   # Build configuration
```

## Troubleshooting

**Port already in use:**
- The default port might be occupied. Check the terminal output for the actual port being used.

**Database connection error:**
- Verify your `DATABASE_URL` in the `.env` file is correct
- Ensure your PostgreSQL database is running

**Build errors:**
- Try deleting `node_modules` and running `npm install` again
- Run `npm run check` to see TypeScript errors

## Support

For issues or questions, please check the project repository or create an issue.
