import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./contexts/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import { useState, useEffect } from 'react';
import { Tab, Notification } from './types';
import { TABS } from './constants';
import { DomaLogo } from './components/Logo';
import { 
  SparklesIcon, 
  BrushIcon, 
  ComposeIcon, 
  HistoryIcon, 
  PromptsIcon 
} from './components/icons';
import GenerateView from './components/GenerateView';
import EditView from './components/EditView';
import ComposeView from './components/ComposeView';
import HistoryView from './components/HistoryView';
import PromptsManager from './components/PromptsManager';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Generate);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [isPromptsManagerOpen, setIsPromptsManagerOpen] = useState(false);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const getIconForTab = (tabId: Tab) => {
    switch (tabId) {
      case Tab.Generate:
        return <SparklesIcon className="h-5 w-5 mr-2" />;
      case Tab.Edit:
        return <BrushIcon className="h-5 w-5 mr-2" />;
      case Tab.Compose:
        return <ComposeIcon className="h-5 w-5 mr-2" />;
      case Tab.History:
        return <HistoryIcon className="h-5 w-5 mr-2" />;
      default:
        return null;
    }
  };

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          
          <div className="min-h-screen flex flex-col bg-doma-cream text-doma-dark-gray font-sans">
            {/* Header */}
            <header className="sticky top-0 z-20 bg-doma-cream/80 backdrop-blur-sm border-b border-doma-dark-gray/10">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
                <DomaLogo />
                <div className="flex items-center space-x-2">
                  {/* Prompts Manager Button */}
                  <button
                    onClick={() => setIsPromptsManagerOpen(true)}
                    className="flex items-center px-3 py-1.5 md:px-4 md:py-2 rounded-full text-sm font-semibold transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-doma-yellow bg-white/50 text-doma-dark-gray hover:bg-white border border-black/5 shadow-sm"
                  >
                    <PromptsIcon className="h-5 w-5 mr-0 md:mr-2" />
                    <span className="hidden md:inline">Prompts</span>
                  </button>
                  
                  {/* Tab Navigation */}
                  <nav className="flex space-x-1 bg-doma-cream p-1 rounded-full shadow-inner-soft border border-black/5">
                    {TABS.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center px-3 py-1.5 md:px-4 md:py-2 rounded-full text-sm font-semibold transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-doma-yellow ${
                          activeTab === tab.id
                            ? 'bg-doma-green text-white shadow-md'
                            : 'text-doma-dark-gray hover:bg-white/50'
                        }`}
                      >
                        {getIconForTab(tab.id)}
                        <span className="hidden md:inline">{tab.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-grow relative">
              {/* Notification */}
              {notification && (
                <div
                  className={`fixed top-24 right-4 p-4 rounded-xl shadow-lg z-50 max-w-sm text-white animate-fade-in-up ${
                    notification.type === 'error'
                      ? 'bg-gradient-to-br from-doma-red to-red-700'
                      : 'bg-gradient-to-br from-doma-green to-green-900'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold mb-1 capitalize">{notification.type}</h3>
                      <p className="text-sm">{notification.message}</p>
                      {notification.action && (
                        <button
                          onClick={() => {
                            notification.action?.onClick();
                            setNotification(null);
                          }}
                          className="mt-2 text-sm font-bold bg-white/20 hover:bg-white/30 px-3 py-1 rounded-md"
                        >
                          {notification.action.label}
                        </button>
                      )}
                    </div>
                    <button
                      onClick={() => setNotification(null)}
                      className="ml-4 text-xl leading-none flex-shrink-0"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              )}

              {/* Prompts Manager Modal */}
              <PromptsManager
                isOpen={isPromptsManagerOpen}
                onClose={() => setIsPromptsManagerOpen(false)}
                setNotification={setNotification}
              />

              {/* Tab Content */}
              <div className={activeTab === Tab.Generate ? 'block h-full' : 'hidden'}>
                <GenerateView setNotification={setNotification} />
              </div>
              <div className={activeTab === Tab.Edit ? 'block h-full' : 'hidden'}>
                <EditView setNotification={setNotification} />
              </div>
              <div className={activeTab === Tab.Compose ? 'block h-full' : 'hidden'}>
                <ComposeView setNotification={setNotification} />
              </div>
              <div className={activeTab === Tab.History ? 'block h-full' : 'hidden'}>
                <HistoryView setNotification={setNotification} />
              </div>
            </main>
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

