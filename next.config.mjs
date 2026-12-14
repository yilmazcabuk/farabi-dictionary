export default {
  ...(process.env.VERCEL_ENV
    ? {
        outputFileTracingIncludes: { "/kelime/*": ["./public/entries-v1.bin"] },
      }
    : { output: "export" }),
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
};
