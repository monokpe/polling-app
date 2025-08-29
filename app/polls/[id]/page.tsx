type PageProps = {
  params: { id: string };
};

export default function PollDetailPage({ params }: PageProps) {
  const { id } = params;
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-2">Poll #{id}</h1>
      <p className="text-foreground/70">
        Placeholder for poll details and voting UI.
      </p>
    </div>
  );
}
