import Topbar from './Topbar';
import Sidebar from './Sidebar';

export default function Layout({ title, subtitle, children, dashboardHeader = false }) {
  return (
    <div className="min-h-screen bg-[#f6f8fb] transition-colors dark:bg-slate-950">
      <Sidebar />
      <main className="px-4 py-5 sm:px-6 lg:ml-64 lg:px-8">
        <Topbar title={title} subtitle={subtitle} dashboardHeader={dashboardHeader} />
        {children}
      </main>
    </div>
  );
}
