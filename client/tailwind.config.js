/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                store: {
                    primary: '#0F172A',
                    secondary: '#334155',
                    accent: '#3B82F6',
                    bg: '#F8FAFC',
                    card: '#FFFFFF'
                }
            }
        },
    },
    plugins: [],
}
