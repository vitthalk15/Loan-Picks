
import { Product } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ChatSheet } from './chat-sheet';
import { Button } from './ui/button';
import { Banknote, FileText, Zap, ShieldCheck, Clock, CheckCircle2, Sparkles, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

const BANK_URLS: Record<string, string> = {
    'HDFC Bank': 'https://www.hdfcbank.com',
    'SBI': 'https://www.sbi.co.in',
    'Axis Bank': 'https://www.axisbank.com',
    'ICICI Bank': 'https://www.icicibank.com',
    'Kotak': 'https://www.kotak.com',
    'Punjab National Bank': 'https://www.pnbindia.in',
    'Yes Bank': 'https://www.yesbank.in',
    'Federal Bank': 'https://www.federalbank.co.in',
    'IDFC First Bank': 'https://www.idfcfirstbank.com',
    'Canara Bank': 'https://www.canarabank.com',
    'Bajaj Finserv': 'https://www.bajajfinserv.in',
    'Union Bank': 'https://www.unionbankofindia.co.in',
    'Standard Chartered': 'https://www.sc.com',
    'Bank of Baroda': 'https://www.bankofbaroda.in',
};

interface ProductCardProps {
    product: Product;
    bestMatch?: boolean;
}

export function ProductCard({ product, bestMatch }: ProductCardProps) {
    const badges = [];

    if (Number(product.rate_apr) < 11) {
        badges.push({ text: "Low APR", variant: "default", icon: <CheckCircle2 className="w-3 h-3 mr-1" /> });
    }

    if (Number(product.processing_fee_pct) === 0) {
        badges.push({ text: "Zero Fee", variant: "secondary", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" });
    }

    if (product.prepayment_allowed) {
        badges.push({ text: "No Prepayment Charges", variant: "outline", icon: <ShieldCheck className="w-3 h-3 mr-1" /> });
    }

    if (product.tenure_max_months >= 60) {
        badges.push({ text: "Flexible Tenure", variant: "outline", icon: <Clock className="w-3 h-3 mr-1" /> });
    }

    if (product.disbursal_speed.toLowerCase().includes('hour') || product.disbursal_speed.toLowerCase().includes('instant')) {
        badges.push({ text: "Fast Disbursal", variant: "secondary", icon: <Zap className="w-3 h-3 mr-1" />, className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500" });
    }

    if (product.docs_level.toLowerCase() === 'low' || product.docs_level.toLowerCase() === 'none') {
        badges.push({ text: "Low Docs", variant: "secondary", icon: <FileText className="w-3 h-3 mr-1" /> });
    }

    return (
        <Card className={cn(
            "flex flex-col h-full transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-2",
            bestMatch 
                ? "border-primary/50 shadow-xl relative overflow-hidden bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 pulse-glow" 
                : "border-border/50 hover:border-primary/30 bg-gradient-to-br from-background to-muted/20"
        )}>
            {bestMatch && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-primary to-purple-600 text-white text-[10px] px-4 py-1.5 font-bold rounded-bl-2xl z-20 shadow-lg flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    BEST MATCH
                </div>
            )}
            <CardHeader className="pb-4 space-y-3">
                <div className="flex justify-between items-start mb-2">
                    <div className="space-y-1">
                        <p className="text-xs uppercase tracking-wider font-bold text-primary/80 mb-1">
                            {product.bank}
                        </p>
                        <CardTitle className="text-xl leading-tight line-clamp-2 font-bold text-foreground">
                            {product.name}
                        </CardTitle>
                    </div>
                </div>

                <div className="flex items-baseline gap-2 p-4 rounded-xl bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/20">
                    <span className="text-4xl font-bold tracking-tight bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                        {String(product.rate_apr)}%
                    </span>
                    <span className="text-sm text-muted-foreground font-semibold">APR</span>
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                    {badges.map((b, i) => (
                        <Badge
                            key={i}
                            variant={b.variant as "default" | "secondary" | "destructive" | "outline"}
                            className={cn(
                                "text-xs font-semibold flex items-center gap-1 px-2.5 py-1 rounded-full",
                                b.className
                            )}
                        >
                            {b.icon}
                            {b.text}
                        </Badge>
                    ))}
                    <Badge variant="outline" className="text-xs font-semibold border-primary/30 text-primary">
                        Score &ge; {product.min_credit_score}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="flex-1 text-sm space-y-4 pt-0">
                <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 p-3 bg-gradient-to-br from-muted/60 to-muted/40 rounded-lg border border-border/50">
                        <Banknote className="h-4 w-4 text-primary" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">Min Salary</span>
                            <span className="text-xs font-semibold text-foreground">&#8377;{(product.min_income / 1000)}k</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-gradient-to-br from-muted/60 to-muted/40 rounded-lg border border-border/50">
                        <FileText className="h-4 w-4 text-primary" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">Documents</span>
                            <span className="text-xs font-semibold text-foreground">{product.docs_level}</span>
                        </div>
                    </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {product.summary}
                </p>
            </CardContent>
            <CardFooter className="pt-4 pb-4 flex flex-col gap-2">
                {BANK_URLS[product.bank] && (
                    <a 
                        href={BANK_URLS[product.bank]} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-full"
                    >
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full gap-2 h-10 font-semibold border-2 hover:border-primary hover:bg-primary/10 transition-all"
                        >
                            <ExternalLink className="h-4 w-4" />
                            Visit {product.bank}
                        </Button>
                    </a>
                )}
                <ChatSheet product={product} />
            </CardFooter>
        </Card>
    );
}
