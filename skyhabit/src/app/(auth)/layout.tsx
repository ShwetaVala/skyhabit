export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-primary-light/20 blur-3xl"
        aria-hidden
      />
      <div className="relative mb-8 flex items-center gap-2.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl sky-gradient-bg shadow-md">
          <span className="text-lg text-white">☁</span>
        </div>
        <span className="text-xl font-bold sky-gradient-text">SkyHabit</span>
      </div>
      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}
