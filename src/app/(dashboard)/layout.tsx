import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { StoreProvider } from "@/lib/store";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 overflow-x-hidden">
          <Header />
          <main className="space-y-6 px-6 pb-10 lg:px-8">{children}</main>
        </div>
      </div>
    </StoreProvider>
  );
}