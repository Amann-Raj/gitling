import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./style.css";
import "./themes.css";

export const metadata: Metadata = {
  title: "Gitling — A little friend that lives on GitHub",
  description:
    "Meet Pip, Byte and Mochi. Try out your pixel companion and join the early access waitlist for Gitling.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={GeistSans.variable + " " + GeistMono.variable}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
          var choice;
          try{ choice=localStorage.getItem("gitling-theme") }catch{}
          document.documentElement.dataset.theme=choice==="dark"||(choice!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"
       })()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
