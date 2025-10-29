import React from 'react';

interface BottomNavItem {
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    label: string;
}

interface BottomNavProps {
    items: BottomNavItem[];
    activeIndex: number;
    onItemClick: (index: number) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ items, activeIndex, onItemClick }) => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-[#1A1A2E] border-t border-t-white/10 shadow-lg z-40">
            <div className="flex justify-around items-center max-w-2xl mx-auto">
                {items.map((item, index) => {
                    const isActive = index === activeIndex;
                    const colorClass = isActive ? 'text-orange-500' : 'text-white/70';

                    return (
                        <button
                            key={index}
                            onClick={() => onItemClick(index)}
                            className={`flex flex-col items-center justify-center p-2 pt-3 w-full text-center transition-colors duration-200 hover:text-orange-400 focus:outline-none ${colorClass}`}
                        >
                            <item.icon className="h-6 w-6 mb-1" />
                            <span className="text-xs">{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};

export default BottomNav;