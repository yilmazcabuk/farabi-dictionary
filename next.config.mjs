export default {
  ...(process.env.FARABI_BROWSER_TEST === "1" && { distDir: ".next-browser" }),
  ...(process.env.VERCEL_ENV
    ? {
        outputFileTracingIncludes: {
          "/kelime/*": ["./public/*-v1.bin"],
          "/entry/*": ["./public/*-v1.bin"],
        },
      }
    : { output: "export" }),
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
};
