    import "./globals.css";
    import { Providers } from "./providers";

    export const metadata = {
      title: "RemixFlow",
      description: "Automagically remix and monetize your content with ease.",
    };

    export default function RootLayout({ children }) {
      return (
        <html lang="en">
          <body>
            <Providers>{children}</Providers>
          </body>
        </html>
      );
    }
  