import { AppSidebar } from "@/components/app-sidebar";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="grid min-h-svh grid-cols-1 bg-background text-foreground md:grid-cols-[80px_minmax(0,1fr)]">
      <AppSidebar />
      <div className="flex min-h-0 min-w-0 flex-col">{children}</div>
    </div>
  );
};

export default Layout;
