    import type { Config } from "tailwindcss";

    const config = {
      darkMode: ["class"],
      content: [
        "./pages/**/*.{ts,tsx}",
        "./components/**/*.{ts,tsx}",
        "./app/**/*.{ts,tsx}",
        "./src/**/*.{ts,tsx}",
      ],
      prefix: "",
      theme: {
        container: {
          center: true,
          padding: "2rem",
          screens: {
            "2xl": "1400px",
          },
        },
        extend: {
          colors: {
            bg: "hsl(240 5% 95%)",
            accent: "hsl(30 90% 55%)",
            primary: "hsl(240 80% 50%)",
            surface: "hsl(0 0% 100%)",
          },
          borderRadius: {
            lg: "12px",
            md: "8px",
            sm: "4px",
          },
          boxShadow: {
            card: "0 1px 3px 0px hsla(0, 0%, 0%, 0.06), 0 1px 2px -1px hsla(0, 0%, 0%, 0.06)",
            modal: "0 20px 25px -5px hsla(0, 0%, 0%, 0.1), 0 8px 10px -6px hsla(0, 0%, 0%, 0.1)",
          },
          spacing: {
            lg: "24px",
            md: "16px",
            sm: "8px",
            xl: "32px",
            xs: "4px",
          },
          fontSize: {
            body: ["1rem", { lineHeight: "1.5rem", fontWeight: "400" }],
            display: ["3rem", { fontWeight: "700" }],
            heading: ["1.5rem", { fontWeight: "600" }],
          },
          keyframes: {
            "accordion-down": {
              from: { height: "0" },
              to: { height: "var(--radix-accordion-content-height)" },
            },
            "accordion-up": {
              from: { height: "var(--radix-accordion-content-height)" },
              to: { height: "0" },
            },
          },
          animation: {
            "accordion-down": "accordion-down 0.2s ease-out",
            "accordion-up": "accordion-up 0.2s ease-out",
          },
          transitionTimingFunction: {
            "ease-out": "ease-out",
          },
          transitionDuration: {
            base: "200ms",
            fast: "100ms",
            slow: "400ms",
          },
        },
      },
      plugins: [require("tailwindcss-animate")],
    } satisfies Config;

    export default config;
  