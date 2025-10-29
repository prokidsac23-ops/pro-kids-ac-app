
import React, { useState, useRef, useEffect } from 'react';
import { 
    UsersIcon, 
    ListIcon, 
    CalendarIcon, 
    GalleryIcon, 
    HomeIcon, 
    NewsIcon,
    PencilIcon,
    FeedbackIcon,
    InformationCircleIcon,
    SaveIcon,
    UndoIcon,
    RedoIcon
} from './components/Icons';
import NavigationCard from './components/NavigationCard';
import StatItem from './components/StatItem';
import BottomNav from './components/BottomNav';
import PlayerDetails from './components/PlayerDetails';
import PlayerList from './components/PlayerList';
import { players, Player } from './data/players';
import { coaches, Coach } from './data/coaches';
import { defaultSchedule, ScheduleItem } from './data/schedule';
import PasswordModal from './components/PasswordModal';
import EditableText from './components/EditableText';
import Categories, { Category } from './components/Categories';
import Schedule from './components/Schedule';
import NewsGallery, { NewsItem } from './components/NewsGallery';
import CoachList from './components/CoachList';
import Feedback from './components/Feedback';
import AboutAcademy from './components/AboutAcademy';
import { saveState, loadState } from './utils/db';
import CategoryDetails from './components/CategoryDetails';
import { useEditHistory } from './utils/useEditHistory';

type View = 'home' | 'playerList' | 'playerDetails' | 'categories' | 'schedule' | 'news' | 'coaches' | 'feedback' | 'about' | 'categoryDetails';
type Language = 'en' | 'ar';

const defaultAppText = {
    headerTitle: { en: "PRO KIDS Academy", ar: "أكاديمية برو كيدز" },
    headerSubtitle: { en: "Association Afak Hammamet", ar: "جمعية آفاق الحمامات" },
    quickNavTitle: { en: "Quick Navigation", ar: "التنقل السريع" },
    navItems: [
        { id: 'players', icon: UsersIcon, label: { en: 'Players', ar: 'اللاعبون' }, target: 'playerList' as View, backgroundImage: 'https://i.postimg.cc/JhJWR7Tb/All-day-every-day.jpg' },
        { id: 'categories', icon: ListIcon, label: { en: 'Categories', ar: 'الفئات' }, target: 'categories' as View, backgroundImage: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=600&q=80' },
        { id: 'schedule', icon: CalendarIcon, label: { en: 'Schedule', ar: 'الجدول الزمني' }, target: 'schedule' as View, backgroundImage: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80' },
        { id: 'news', icon: GalleryIcon, label: { en: 'News & Gallery', ar: 'الأخبار والمعرض' }, target: 'news' as View, backgroundImage: 'https://i.postimg.cc/fRtGvTQx/Fotos-de-Torneio-Baixe-fotos-gr-tis-de-alta-qualidade-Freepik.jpg' },
        { id: 'about', icon: InformationCircleIcon, label: { en: 'About', ar: 'حول الأكاديمية' }, target: 'about' as View, backgroundImage: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=600&q=80' },
        { id: 'feedback', icon: FeedbackIcon, label: { en: 'Feedback', ar: 'شاركنا رأيك' }, target: 'feedback' as View, backgroundImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80' },
    ],
    stats: [
        { id: 'playersStat', count: '150+', label: { en: 'Players', ar: 'لاعب' }, target: 'playerList' as View },
        { id: 'teamsStat', count: '2', label: { en: 'Teams', ar: 'فرق' } },
        { id: 'coachesStat', count: '4', label: { en: 'Coaches', ar: 'مدربون' }, target: 'coaches' as View },
    ],
    bottomNavItems: [
        { id: 'home', icon: HomeIcon, label: { en: 'Home', ar: 'الرئيسية' }, target: 'home' as View },
        { id: 'players', icon: UsersIcon, label: { en: 'Players', ar: 'اللاعبون' }, target: 'playerList' as View },
        { id: 'categories', icon: ListIcon, label: { en: 'Categories', ar: 'الفئات' }, target: 'categories' as View },
        { id: 'schedule', icon: CalendarIcon, label: { en: 'Schedule', ar: 'الجدول' }, target: 'schedule' as View },
        { id: 'news', icon: NewsIcon, label: { en: 'News', ar: 'الأخبار' }, target: 'news' as View },
    ],
    playerListTitle: { en: 'Players', ar: 'اللاعبون' },
    categoriesTitle: { en: 'Categories', ar: 'الفئات' },
    scheduleTitle: { en: 'Schedule', ar: 'الجدول الزمني' },
    scheduleSortOldest: { en: 'Oldest First', ar: 'الأقدم أولاً' }, // Kept for translation demonstration, not used in new Schedule
    scheduleSortNewest: { en: 'Newest First', ar: 'الأحدث أولاً' }, // Kept for translation demonstration, not used in new Schedule
    newsTitle: { en: 'News & Gallery', ar: 'الأخبار والمعرض' },
    newsSortNewest: { en: 'Newest First', ar: 'الأحدث أولاً' },
    newsSortOldest: { en: 'Oldest First', ar: 'الأقدم أولاً' },
    coachesTitle: { en: 'Coaches', ar: 'المدربون' },
    aboutTitle: { en: 'About The Academy', ar: 'حول الأكاديمية' },
    aboutContent: {
        en: `Welcome to PRO KIDS Academy, founded in 2023 under the association of AFAK HAMMAMET (established 2015), with a mission to develop young football talent in Hammamet.\n\nOur philosophy is built on discipline, teamwork, and a passion for the beautiful game. We provide a professional and supportive environment where players can hone their skills, build character, and pursue their dreams.\n\nJoin us to be part of a community dedicated to excellence on and off the field, This app builded by coach MEZHOUDI Issam.`,
        ar: `مرحبًا بكم في أكاديمية برو كيدز، التي تأسست عام 2023 تحت إشراف جمعية آفاق الحمامات (التي تأسست عام 2015)، بهدف تطوير مواهب كرة القدم الشابة في الحمامات.\n\nتقوم فلسفتنا على الانضباط والعمل الجماعي وشغف اللعبة الجميلة. نحن نوفر بيئة احترافية وداعمة حيث يمكن للاعبين صقل مهاراتهم وبناء شخصياتهم وتحقيق أحلامهم.\n\nانضم إلينا لتكون جزءًا من مجتمع مكرس للتميز داخل الملعب وخارجه, صمم التطبيق المدرب مزهودي عصام.`}
};

const defaultCategories: Category[] = [
    { id: 1, name: 'Under 15s', description: 'Players aged 13-15 years old. Focus on advanced tactics.', image: 'https://images.unsplash.com/photo-1575361204480-aadea25a6e68?auto=format&fit=crop&w=800&q=80' },
    { id: 2, name: 'Under 12s', description: 'Players aged 10-12 years old. Developing core skills.', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80' },
    { id: 3, name: 'Under 10s', description: 'Players aged 8-10 years old. Introduction to team play.', image: 'https://images.unsplash.com/photo-1628891890377-57378351586a?auto=format&fit=crop&w=800&q=80' },
];

const defaultNews: NewsItem[] = [
    { id: 1, image: 'https://i.imgur.com/g055k4a.jpeg', title: 'Victory in the Summer Cup!', date: '2024-08-05' },
    { id: 2, image: 'https://i.imgur.com/kFLm85d.jpeg', title: 'New Training Facilities Unveiled', date: '2024-07-28' },
];

const fileToBase64 = (file: File): Promise<string> => 
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });

interface AppState {
    teamLogo: string;
    playerData: Player[];
    appText: typeof defaultAppText;
    categories: Category[];
    scheduleData: ScheduleItem[];
    news: NewsItem[];
    coachData: Coach[];
}

const initialAppState: AppState = {
    teamLogo: 'https://i.postimg.cc/m2YGjnDD/logo.png',
    playerData: players,
    appText: defaultAppText,
    categories: defaultCategories,
    scheduleData: defaultSchedule,
    news: defaultNews,
    coachData: coaches,
};

const App: React.FC = () => {
    const [view, setView] = useState<View>('home');
    const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
    const [language, setLanguage] = useState<Language>('en');
    const [isLoading, setIsLoading] = useState(true);

    // State management for Admin Mode
    const [isAdminMode, setIsAdminMode] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);
    
    const { state, setState, undo, redo, canUndo, canRedo, resetHistory } = useEditHistory<AppState>(initialAppState);
    const { teamLogo, playerData, appText, categories, scheduleData, news, coachData } = state;

    const teamLogoInputRef = useRef<HTMLInputElement>(null);
    
    // Load local state from IndexedDB on component mount
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const savedState = await loadState();
                if (savedState) {
                    const loadedAppText = savedState.appText ?? defaultAppText;
                    const restoredAppText = {
                        ...defaultAppText,
                        ...loadedAppText,
                        navItems: defaultAppText.navItems.map(defaultItem => {
                            const savedItem = (loadedAppText.navItems || []).find((item: any) => item.id === defaultItem.id);
                            return savedItem ? { ...defaultItem, ...savedItem } : defaultItem;
                        }),
                        bottomNavItems: defaultAppText.bottomNavItems.map(defaultItem => {
                            const savedItem = (loadedAppText.bottomNavItems || []).find((item: any) => item.id === defaultItem.id);
                            return savedItem ? { ...defaultItem, ...savedItem } : defaultItem;
                        }),
                    };
                    const restoredState: AppState = {
                        teamLogo: savedState.teamLogo ?? initialAppState.teamLogo,
                        playerData: savedState.playerData ?? initialAppState.playerData,
                        appText: restoredAppText,
                        categories: savedState.categories ?? initialAppState.categories,
                        scheduleData: (savedState.scheduleData ?? initialAppState.scheduleData).map((item: any) => ({ ...item, time: item.time || '12:00' })),
                        news: savedState.news ?? initialAppState.news,
                        coachData: savedState.coachData ?? initialAppState.coachData,
                    };
                    resetHistory(restoredState);
                }
            } catch (error) {
                console.error("Failed to load state from DB", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadInitialData();
    }, [resetHistory]);
    
    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }, [language]);

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'ar' : 'en');
    };

    
    // Save local state to IndexedDB
    const handleSaveChanges = async () => {
        try {
            const serializableAppText = {
                ...appText,
                navItems: appText.navItems.map(({ icon, ...rest }) => rest),
                bottomNavItems: appText.bottomNavItems.map(({ icon, ...rest }) => rest),
            };

            const stateToSave = { ...state, appText: serializableAppText };
            await saveState(stateToSave);
            
            setShowSaveConfirmation(true);
            setTimeout(() => setShowSaveConfirmation(false), 3000);

        } catch (err) {
            console.error("Could not save state to IndexedDB", err);
            alert("Error: Could not save changes. Your browser's storage might be full or unsupported.");
        }
    };

    // --- Schedule Handlers ---
    const handleAddScheduleItem = async (event: { team: string; date: string; time: string; imageFile: File; }): Promise<void> => {
        const { team, date, time, imageFile } = event;
        try {
            const imageUrl = await fileToBase64(imageFile);
            const newItem: ScheduleItem = {
                id: Date.now(),
                team,
                date,
                time,
                imageUrl
            };
            setState(prev => ({ ...prev, scheduleData: [newItem, ...prev.scheduleData]}));
        } catch (error) {
            console.error("Error creating schedule item:", error);
            throw new Error("Failed to add schedule event. Could not process image.");
        }
    };

    const handleUpdateScheduleItem = (updatedItem: ScheduleItem) => {
        setState(prev => ({
            ...prev,
            scheduleData: prev.scheduleData.map(item => item.id === updatedItem.id ? updatedItem : item)
        }));
    };

    const handleDeleteScheduleItem = (id: number) => {
        if (window.confirm("Are you sure you want to delete this event?")) {
            setState(prev => ({ ...prev, scheduleData: prev.scheduleData.filter(item => item.id !== id) }));
        }
    };
    // --- End Schedule Handlers ---

    const handleAppTextUpdate = (field: keyof Omit<typeof appText, 'navItems' | 'stats' | 'bottomNavItems'>) => (newValue: string) => {
        setState(prev => ({ ...prev, appText: { ...prev.appText, [field]: { ...prev.appText[field], [language]: newValue } } }));
    };

    const handleNavItemsUpdate = (itemId: string) => (newLabel: string) => {
        setState(prev => {
            const newNavItems = prev.appText.navItems.map(item => 
                item.id === itemId ? { ...item, label: { ...item.label, [language]: newLabel } } : item
            );
            const newBottomNavItems = prev.appText.bottomNavItems.map(item => 
                item.id === itemId ? { ...item, label: { ...item.label, [language]: newLabel } } : item
            );
            return { ...prev, appText: { ...prev.appText, navItems: newNavItems, bottomNavItems: newBottomNavItems } };
        });
    };

    const handleStatsUpdate = (index: number, field: 'count' | 'label') => (newValue: string) => {
        setState(prev => {
            const newStats: any = [...prev.appText.stats];
            const currentStat = newStats[index];
            if (field === 'label') {
                newStats[index] = { ...currentStat, label: { ...currentStat.label, [language]: newValue }};
            } else {
                newStats[index] = { ...currentStat, [field]: newValue };
            }
            return { ...prev, appText: { ...prev.appText, stats: newStats } };
        });
    };

    const handleNavItemBackgroundImageChange = (itemId: string) => (newImageUrl: string) => {
        setState(prev => {
            const newNavItems = prev.appText.navItems.map(item =>
                item.id === itemId ? { ...item, backgroundImage: newImageUrl } : item
            );
            return { ...prev, appText: { ...prev.appText, navItems: newNavItems } };
        });
    };

    const handlePlayerUpdate = (updatedPlayer: Player) => {
        setState(prev => ({ ...prev, playerData: prev.playerData.map(p => p.id === updatedPlayer.id ? updatedPlayer : p) }));
    };

    const handleCategoryUpdate = (updatedCategory: Category) => {
        setState(prev => ({ ...prev, categories: prev.categories.map(c => c.id === updatedCategory.id ? updatedCategory : c) }));
    };
    const handleAddCategory = () => {
        const newCategory: Category = { id: Date.now(), name: 'New Category', description: 'Category description', image: 'https://images.unsplash.com/photo-1543351347-1a2f4cf302d6?auto=format&fit=crop&w=800&q=80' };
        setState(prev => ({ ...prev, categories: [...prev.categories, newCategory]}));
    };
    const handleCategoryDelete = (id: number) => setState(prev => ({ ...prev, categories: prev.categories.filter(c => c.id !== id) }));

    const handleNewsUpdate = (updatedNews: NewsItem) => {
        setState(prev => ({ ...prev, news: prev.news.map(n => n.id === updatedNews.id ? updatedNews : n)}));
    };
    const handleAddNewsItem = (imageUrl: string) => {
        const newItem: NewsItem = { id: Date.now(), image: imageUrl, title: 'New Post Title', date: new Date().toISOString().split('T')[0] };
        setState(prev => ({...prev, news: [newItem, ...prev.news]}));
    };
    const handleNewsDelete = (id: number) => setState(prev => ({...prev, news: prev.news.filter(n => n.id !== id)}));

    const handleCoachUpdate = (updatedCoach: Coach) => {
        setState(prev => ({...prev, coachData: prev.coachData.map(c => c.id === updatedCoach.id ? updatedCoach : c)}));
    };
    const handleAddCoach = () => {
        const newCoach: Coach = { id: Date.now(), name: 'New Coach', photo: 'https://i.imgur.com/8z2Q5K7.png', role: 'Team Role' };
        setState(prev => ({ ...prev, coachData: [...prev.coachData, newCoach]}));
    };
    const handleCoachDelete = (id: number) => setState(prev => ({...prev, coachData: prev.coachData.filter(c => c.id !== id)}));
    
    const handleCoachPhotoChange = (coachId: number, newPhotoUrl: string) => {
        setState(prev => ({...prev, coachData: prev.coachData.map(c => c.id === coachId ? { ...c, photo: newPhotoUrl } : c)}));
    };

    const handleNavClick = (targetView: View) => setView(targetView);
    const handleBottomNavClick = (index: number) => {
        const targetView = appText.bottomNavItems[index]?.target;
        if (targetView) setView(targetView);
    };
    const handleSelectPlayer = (player: Player) => {
        setSelectedPlayerId(player.id);
        setView('playerDetails');
    };
    const handleSelectCategory = (categoryId: number) => {
        setSelectedCategoryId(categoryId);
        setView('categoryDetails');
    };

    const handleTeamLogoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            try {
                const base64Logo = await fileToBase64(event.target.files[0]);
                setState(prev => ({ ...prev, teamLogo: base64Logo }));
            } catch (error) {
                console.error("Error converting file to base64", error);
            }
        }
    };

    const triggerTeamLogoSelect = () => teamLogoInputRef.current?.click();

    const handlePlayerPhotoChange = (playerId: number, newPhotoUrl: string) => {
        setState(prev => ({...prev, playerData: prev.playerData.map(p => p.id === playerId ? { ...p, photo: newPhotoUrl } : p)}));
    };

    const toggleAdminMode = () => {
        if (isAdminMode) {
            setIsAdminMode(false);
        } else {
            setPasswordError('');
            setIsPasswordModalOpen(true);
        }
    };

    const handlePasswordSubmit = (password: string) => {
        if (password === 'prokidsusa123') {
            setIsAdminMode(true);
            setIsPasswordModalOpen(false);
            setPasswordError('');
        } else {
            setPasswordError('Incorrect password. Please try again.');
        }
    };
    
    const getActiveView = () => {
        if (view === 'playerDetails') return 'playerList';
        if (view === 'categoryDetails') return 'categories';
        if (view === 'feedback' || view === 'about') return 'home';
        return view;
    };
    const activeNavIndex = appText.bottomNavItems.findIndex(item => item.target === getActiveView());
    
    const canEdit = isAdminMode && language === 'en';

    const renderContent = () => {
        switch (view) {
            case 'playerList':
                return <PlayerList players={playerData} onSelectPlayer={handleSelectPlayer} onBack={() => setView('home')} isAdminMode={canEdit} title={appText.playerListTitle[language]} onTitleChange={handleAppTextUpdate('playerListTitle')} />;
            case 'playerDetails':
                const player = playerData.find(p => p.id === selectedPlayerId);
                return player ? <PlayerDetails player={player} onBack={() => setView('playerList')} isAdminMode={canEdit} onPhotoChange={handlePlayerPhotoChange} onPlayerUpdate={handlePlayerUpdate} /> : null;
            case 'categories':
                return <Categories onBack={() => setView('home')} isAdminMode={canEdit} title={appText.categoriesTitle[language]} onTitleChange={handleAppTextUpdate('categoriesTitle')} categories={categories} onAddCategory={handleAddCategory} onUpdateCategory={handleCategoryUpdate} onDeleteCategory={handleCategoryDelete} onSelectCategory={handleSelectCategory} />;
            case 'categoryDetails':
                const category = categories.find(c => c.id === selectedCategoryId);
                return category ? <CategoryDetails category={category} onBack={() => setView('categories')} isAdminMode={canEdit} onUpdateCategory={handleCategoryUpdate} /> : null;
            case 'schedule':
                return <Schedule 
                            onBack={() => setView('home')} 
                            isAdminMode={canEdit} 
                            title={appText.scheduleTitle[language]} 
                            onTitleChange={handleAppTextUpdate('scheduleTitle')} 
                            events={scheduleData}
                            onAddEvent={handleAddScheduleItem}
                            onUpdateEvent={handleUpdateScheduleItem}
                            onDeleteEvent={handleDeleteScheduleItem}
                        />;
            case 'news':
                return <NewsGallery onBack={() => setView('home')} isAdminMode={canEdit} title={appText.newsTitle[language]} onTitleChange={handleAppTextUpdate('newsTitle')} items={news} onAddItem={handleAddNewsItem} onUpdateItem={handleNewsUpdate} onDeleteItem={handleNewsDelete} sortNewestLabel={appText.newsSortNewest[language]} sortOldestLabel={appText.newsSortOldest[language]} />;
            case 'coaches':
                 {/* FIX: Corrected typo from handleUpdateCoach to handleCoachUpdate */}
                 return <CoachList onBack={() => setView('home')} isAdminMode={canEdit} title={appText.coachesTitle[language]} onTitleChange={handleAppTextUpdate('coachesTitle')} coaches={coachData} onAddCoach={handleAddCoach} onUpdateCoach={handleCoachUpdate} onDeleteCoach={handleCoachDelete} onPhotoChange={handleCoachPhotoChange} />;
            case 'feedback':
                return <Feedback onBack={() => setView('home')} />;
             case 'about':
                return <AboutAcademy onBack={() => setView('home')} isAdminMode={canEdit} title={appText.aboutTitle[language]} onTitleChange={handleAppTextUpdate('aboutTitle')} content={appText.aboutContent[language]} onContentChange={handleAppTextUpdate('aboutContent')} />;
            case 'home':
            default:
                return (
                    <>
                        <header className="flex flex-col items-center text-center mb-8 relative">
                            <div className="relative group">
                                <img src={teamLogo} alt="PRO KIDS Academy Logo" className="h-40 w-40 rounded-full object-cover mb-3" />
                                {canEdit && ( <button onClick={triggerTeamLogoSelect} className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Change team logo"><PencilIcon className="h-8 w-8 text-white" /></button> )}
                            </div>
                            <input type="file" accept="image/*" ref={teamLogoInputRef} onChange={handleTeamLogoChange} className="hidden" />
                             <EditableText as="h1" className="text-2xl font-bold" isAdminMode={canEdit} initialText={appText.headerTitle[language]} onSave={handleAppTextUpdate('headerTitle')} />
                            <EditableText as="p" className="text-base text-white/70" isAdminMode={canEdit} initialText={appText.headerSubtitle[language]} onSave={handleAppTextUpdate('headerSubtitle')} />
                        </header>
                        <div className="mb-8">
                            <EditableText as="h2" className="text-right text-lg font-semibold mb-5 rtl:text-left" isAdminMode={canEdit} initialText={appText.quickNavTitle[language]} onSave={handleAppTextUpdate('quickNavTitle')} />
                            <div className="grid grid-cols-2 gap-4">
                                {appText.navItems.map((item) => (
                                    <NavigationCard key={item.id} icon={<item.icon className="h-10 w-10 text-orange-500" />} label={item.label[language]} onClick={() => handleNavClick(item.target)} isAdminMode={canEdit} onLabelChange={handleNavItemsUpdate(item.id)} backgroundImage={item.backgroundImage} onBackgroundImageChange={handleNavItemBackgroundImageChange(item.id)} />
                                ))}
                            </div>
                        </div>
                        <section className="bg-orange-500 rounded-2xl p-5">
                            <div className="flex justify-around items-stretch">
                                {appText.stats.map((stat, index) => (
                                    <StatItem key={stat.id} count={stat.count} label={stat.label[language]} isAdminMode={canEdit} onCountChange={handleStatsUpdate(index, 'count')} onLabelChange={handleStatsUpdate(index, 'label')} onClick={stat.target ? () => handleNavClick(stat.target as View) : undefined} />
                                ))}
                            </div>
                        </section>
                    </>
                );
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-white text-xl animate-pulse">Loading Academy Data...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen text-white flex flex-col">
            <button onClick={toggleLanguage} className="fixed top-4 left-4 text-xs font-semibold px-4 py-1.5 rounded-full transition-colors z-50 bg-gray-600 text-gray-200" aria-label={`Switch to ${language === 'en' ? 'Arabic' : 'English'}`}>
                {language === 'en' ? 'AR' : 'EN'}
            </button>
             <button onClick={toggleAdminMode} className={`fixed top-4 right-4 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors z-50 ${isAdminMode ? 'bg-green-500 text-white' : 'bg-gray-600 text-gray-200'}`} aria-pressed={isAdminMode}>
                Admin Mode: {isAdminMode ? 'ON' : 'OFF'}
            </button>
            <main className="flex-grow p-5 pb-24 pt-16">
                {renderContent()}
            </main>

            {isAdminMode && (
                <>
                    <div className="fixed bottom-24 right-5 flex items-center gap-4 z-50">
                        <button
                            onClick={undo}
                            disabled={!canUndo}
                            className="bg-gray-700 text-white p-3 rounded-full shadow-lg hover:bg-gray-600 transition-colors disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed"
                            aria-label="Undo"
                        >
                            <UndoIcon className="h-5 w-5" />
                        </button>
                        <button
                            onClick={redo}
                            disabled={!canRedo}
                            className="bg-gray-700 text-white p-3 rounded-full shadow-lg hover:bg-gray-600 transition-colors disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed"
                            aria-label="Redo"
                        >
                            <RedoIcon className="h-5 w-5" />
                        </button>
                        <button 
                            onClick={handleSaveChanges}
                            className="bg-green-500 text-white p-4 rounded-full shadow-lg hover:bg-green-600 transition-transform hover:scale-110"
                            aria-label="Save changes"
                        >
                            <SaveIcon className="h-6 w-6" />
                        </button>
                    </div>

                    {showSaveConfirmation && (
                        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 transform bg-green-600/90 text-white px-4 py-2 rounded-lg shadow-lg animate-fade-in-out">
                            Changes Saved!
                        </div>
                    )}
                </>
            )}
            
            <PasswordModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                onSubmit={handlePasswordSubmit}
                error={passwordError}
            />

            <BottomNav
                items={appText.bottomNavItems.map(item => ({
                    icon: item.icon,
                    label: item.label[language],
                }))}
                activeIndex={activeNavIndex}
                onItemClick={handleBottomNavClick}
            />
        </div>
    );
};

export default App;
