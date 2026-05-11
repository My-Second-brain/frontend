import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  return (
    <div className="flex h-full bg-bg-primary">
      <Sidebar />
      <div className="flex flex-1 flex-col md:ml-64 min-h-0">
        <div className="flex-1 overflow-hidden pb-16 md:pb-0">
          {children}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
