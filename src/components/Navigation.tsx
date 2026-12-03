import React from 'react';
import { Home, BookOpen, Users, Trophy, User } from 'lucide-react';

export type ActiveTab = 'dashboard' | 'library' | 'community' | 'readathons' | 'account';

interface NavigationProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  unreadReadathonsCount?: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onChangeTab,
  unreadReadathonsCount = 0,
}) => {
  const tabs = [
    {
      id: 'dashboard',
      label: 'Home',
      icon: Home,
    },
    {
      id: 'library',
      label: 'Library',
      icon: BookOpen,
    },
    {
      id: 'community',
      label: 'Community',
      icon: Users,
    },
    {
      id: 'readathons',
      label: 'Readathons',
      icon: Trophy,
      badge: unreadReadathonsCount > 0 ? unreadReadathonsCount : null,
    },
    {
      id: 'account',
      label: 'Account',
      icon: User,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-stone-900/95 backdrop-blur-md border-t border-stone-800 shadow-xl">
      <div className="max-w-md mx-auto grid grid-cols-5 items-center h-16 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id as ActiveTab)}
              className="relative flex flex-col items-center justify-center min-h-[44px] py-1 transition-transform active:scale-95"
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-stone-400 hover:text-stone-200'
                  }`}
                />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-medium tracking-tight mt-1 transition-colors ${
                  isActive ? 'text-cyan-300 font-bold' : 'text-stone-400'
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-cyan-400" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
