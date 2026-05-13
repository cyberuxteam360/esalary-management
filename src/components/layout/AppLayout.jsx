import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppLayout({ navigation, selectOptions, currentPage, onNavigate, children }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar navigation={navigation} currentPage={currentPage} onNavigate={onNavigate} />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar pages={selectOptions} currentPage={currentPage} onNavigate={onNavigate} />
        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto max-w-[1560px] space-y-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
