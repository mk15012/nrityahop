export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Admin has its own layout without public navbar/footer
  return <>{children}</>;
}


