import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { ink: "#20231F", muted: "#777D75", brand: "#244A3A", brandlight: "#E8EFE9", line: "#E6E8E2", paper: "#F6F6F2" },
    fontFamily: { sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"] },
    boxShadow: { card: "0 1px 2px rgba(32,35,31,.05)" }
  }},
  plugins: []
};
export default config;
