import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, FileText, Settings, LogOut } from 'lucide-react';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
            <aside className="hidden w-64 flex-col border-r-2 border-border/50 bg-gradient-to-b from-background to-muted/30 md:flex shadow-xl">
                <div className="flex h-16 items-center border-b-2 border-border/50 px-6 bg-gradient-to-r from-primary/10 to-purple-500/10">
                    <div className="flex items-center gap-2">
                        <div className="bg-gradient-to-br from-primary to-purple-600 p-2 rounded-lg">
                            <LayoutDashboard className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-bold text-lg bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                            LoanAdmin
                        </span>
                    </div>
                </div>
                <nav className="flex-1 space-y-1 p-4">
                    <Link href="/admin/products">
                        <Button variant="ghost" className="w-full justify-start gap-3 h-11 hover:bg-primary/10 hover:text-primary transition-all font-semibold">
                            <LayoutDashboard className="h-5 w-5" />
                            Products
                        </Button>
                    </Link>
                    <Link href="/admin/users">
                        <Button variant="ghost" className="w-full justify-start gap-3 h-11 hover:bg-primary/10 hover:text-primary transition-all font-semibold">
                            <FileText className="h-5 w-5" />
                            Users
                        </Button>
                    </Link>
                    <Link href="/admin/settings">
                        <Button variant="ghost" className="w-full justify-start gap-3 h-11 hover:bg-primary/10 hover:text-primary transition-all font-semibold">
                            <Settings className="h-5 w-5" />
                            Settings
                        </Button>
                    </Link>
                </nav>
                <div className="border-t-2 border-border/50 p-4 bg-muted/30">
                    <form action="/api/auth/logout" method="POST">
                        <Button variant="outline" className="w-full gap-2 h-11 border-2 hover:border-destructive hover:bg-destructive/10 hover:text-destructive transition-all font-semibold">
                            <LogOut className="h-5 w-5" /> Logout
                        </Button>
                    </form>
                </div>
            </aside>
            <main className="flex-1 p-8 animate-fade-in">
                {children}
            </main>
        </div>
    );
}
