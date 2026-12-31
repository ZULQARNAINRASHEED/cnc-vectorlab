import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite ki setting: React plugin lagaya hai taake JSX chal sake.
export default defineConfig({
  plugins: [react()],
})
