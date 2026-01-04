export default function StudentPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Student portal has its own layout without public navbar/footer
  return <>{children}</>;
}


