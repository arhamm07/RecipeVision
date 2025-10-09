import { SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarContent, SidebarMenuSkeleton } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Trash2, 
  Clock, 
  ChefHat, 
  User, 
  LogOut, 
  Settings, 
  History, 
  Sparkles,
  Calendar,
  TrendingUp,
  MessageSquare
} from 'lucide-react';
import type { Chat } from '@/lib/types';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, logout } from '@/lib/api';
import { jwtDecode } from 'jwt-decode';

type RecipeHistoryProps = {
  chats: Chat[];
  onSelectChat: (chat: Chat) => void;
  onDeleteChat: (id: string) => void;
  activeChatId?: string | null;
  isLoaded: boolean;
};

function useUser() {
  const [user, setUser] = useState<{ email?: string } | null>(null);
  useEffect(() => {
    const token = getToken();
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        setUser({ email: decoded.email });
      } catch {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  }, []);
  return user;
}

export function RecipeHistory({ chats, onSelectChat, onDeleteChat, activeChatId, isLoaded }: RecipeHistoryProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const user = useUser();

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onDeleteChat(id);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    // Simulate logout process
    setTimeout(() => {
      router.push('/login');
    }, 1000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getChatStats = () => {
    const totalChats = chats.length;
    const totalRecipes = chats.reduce((sum, chat) => sum + chat.recipes.length, 0);
    const thisWeek = chats.filter(chat => {
      const chatDate = new Date(chat.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return chatDate > weekAgo;
    }).length;
    
    return { totalChats, totalRecipes, thisWeek };
  };

  const stats = getChatStats();

  return (
    <>
      <SidebarHeader className="border-b border-border/50 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-sm" />
            <div className="relative flex items-center justify-center w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full">
              <History className="h-4 w-4 text-primary" />
            </div>
          </div>
          <div>
            <h2 className="text-lg font-semibold">Recipe History</h2>
            <p className="text-xs text-muted-foreground">Your culinary conversations</p>
          </div>
        </div>
        
        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-muted/30 rounded-lg p-3 border border-border/50">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-3 w-3 text-primary" />
              <span className="text-xs text-muted-foreground">Chats</span>
            </div>
            <p className="text-lg font-bold">{stats.totalChats}</p>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 border border-border/50">
            <div className="flex items-center gap-2">
              <ChefHat className="h-3 w-3 text-green-500" />
              <span className="text-xs text-muted-foreground">Recipes</span>
            </div>
            <p className="text-lg font-bold text-green-600">{stats.totalRecipes}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex-1">
        <SidebarMenu>
          {!isLoaded ? (
            <div className="p-2 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <SidebarMenuSkeleton showIcon={false} />
                  <div className="flex items-center gap-2 px-2">
                    <div className="h-2 w-2 bg-muted rounded-full" />
                    <div className="h-3 w-16 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : chats.length > 0 ? (
            <div className="space-y-1">
              {chats.map((chat) => (
                <SidebarMenuItem key={chat.id} className="group/item">
                  <SidebarMenuButton
                    onClick={() => onSelectChat(chat)}
                    isActive={activeChatId === chat.id}
                    className="w-full justify-start pr-12 relative overflow-hidden py-2 px-2 rounded-lg recipe-item-hover min-h-[56px]"
                  >
                    <div className="flex items-center gap-3 w-full min-w-0">
                      <div className="relative flex-shrink-0">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                          <MessageSquare className="h-4 w-4 text-primary" />
                        </div>
                        {activeChatId === chat.id && (
                          <div className="absolute -inset-1 bg-primary/20 rounded-lg blur-sm" />
                        )}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
                        <p className="truncate font-medium text-sm leading-tight" title={chat.title}>{chat.title}</p>
                        <div className="flex items-center gap-2 mt-0.5 min-w-0">
                          <Clock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                          <span className="text-xs text-muted-foreground truncate">
                            {formatDate(chat.createdAt)}
                          </span>
                          <Badge variant="secondary" className="text-xs px-1.5 py-0.5 flex-shrink-0">
                            {chat.recipes.length} recipes
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </SidebarMenuButton>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover/item:opacity-100 transition-opacity duration-200 hover:bg-destructive/10 hover:text-destructive"
                    onClick={(e) => handleDelete(e, chat.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </SidebarMenuItem>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="relative mb-4">
                <div className="absolute -inset-2 bg-gradient-to-r from-primary/20 to-primary/10 rounded-full blur-lg" />
                <div className="relative w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center">
                  <MessageSquare className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-2">No conversations yet</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Start by uploading a food image to generate your first recipe conversation
              </p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Sparkles className="h-3 w-3" />
                <span>Your culinary journey begins here</span>
              </div>
            </div>
          )}
        </SidebarMenu>
      </SidebarContent>

      {/* User Profile Section */}
      <div className="border-t border-border/50 p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 h-auto p-3 hover:bg-muted/50 transition-colors duration-200"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src="/api/placeholder/32/32" alt="User" />
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary text-sm font-semibold">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium">{user?.email || 'User'}</p>
                <p className="text-xs text-muted-foreground">{user?.email || ''}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.email || 'User'}</p>
                <p className="text-xs leading-none text-muted-foreground">{user?.email || ''}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="cursor-pointer text-destructive focus:text-destructive"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}
