import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  TrendingUp, 
  Calculator, 
  Printer, 
  BookOpen,
  Menu,
  X,
  Sparkles
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../utils/cn';
import { loadSafes, loadShareholders } from '../utils/storage';
import OnboardingWizard from './OnboardingWizard';

interface LayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'SAFEs', href: '/safes', icon: FileText },
  { name: 'Cap Table', href: '/cap-table', icon: Users },
  { name: 'Funding Rounds', href: '/funding-rounds', icon: TrendingUp },
  { name: 'Calculators', href: '/calculators', icon: Calculator },
  { name: 'Templates', href: '/templates', icon: Printer },
  { name: 'Guides', href: '/guides', icon: BookOpen },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  // No changes needed here, just removing the unused state

  // Check if user needs onboarding (only show in sidebar, not auto-open)
  useEffect(() => {
    // We could use this to set a local badge in the future, 
    // but for now we're just loading the data to ensure it's available.
    loadSafes();
    loadShareholders();
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gray-50">
      <OnboardingWizard 
        isOpen={showOnboarding} 
        onComplete={() => {
          setShowOnboarding(false);
          window.location.reload(); // Reload to refresh data
        }} 
      />
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 lg:block hidden">
        <div className="flex flex-col h-full">
          <div className="flex items-center h-16 px-6 border-b border-gray-200">
            <h1 className="text-xl font-bold text-gray-900">SAFE Dashboard</h1>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
            <button
              onClick={() => setShowOnboarding(true)}
              className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-colors mt-4"
            >
              <Sparkles className="mr-3 h-5 w-5" />
              Setup Wizard
            </button>
          </nav>
        </div>
      </div>

      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between h-16 px-4">
          <h1 className="text-xl font-bold text-gray-900">SAFE Dashboard</h1>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-white">
          <nav className="px-4 py-6 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        <main className="py-8 px-4 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
