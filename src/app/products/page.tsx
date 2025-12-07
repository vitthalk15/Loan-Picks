"use client"

import { useState, useEffect } from 'react';
import { Product } from '@/types';
import { ProductCard } from '@/components/product-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [maxApr, setMaxApr] = useState(20);
    const [minIncome, setMinIncome] = useState(0);
    const [minScore, setMinScore] = useState(0);

    const fetchProducts = async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (maxApr < 20) params.append('max_apr', maxApr.toString());
        if (minIncome > 0) params.append('min_income', minIncome.toString());
        if (minScore > 0) params.append('min_credit_score', minScore.toString());

        try {
            const res = await fetch(`/api/products?${params.toString()}`);
            const data = await res.json();
            setProducts(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProducts();
        }, 500);
        return () => clearTimeout(timer);
    }, [search, maxApr, minScore, minIncome]);

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 p-8 border border-primary/20">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                <div className="relative z-10 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                    <div className="space-y-2">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                            All Products
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Explore our complete range of loan products and find the perfect match.
                        </p>
                    </div>

                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline" className="md:hidden">
                                <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left">
                            <SheetHeader>
                                <SheetTitle>Filters</SheetTitle>
                            </SheetHeader>
                            <div className="space-y-6 py-6">
                                <div className="space-y-2">
                                    <Label>Max APR: {maxApr}%</Label>
                                    <Slider
                                        value={[maxApr]}
                                        max={30}
                                        step={0.5}
                                        onValueChange={(v) => setMaxApr(v[0])}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Min Income: &#8377;{minIncome / 1000}k</Label>
                                    <Slider
                                        value={[minIncome]}
                                        max={100000}
                                        step={5000}
                                        onValueChange={(v) => setMinIncome(v[0])}
                                    />
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="hidden md:block space-y-6 border-r border-border/50 pr-6 h-fit sticky top-24">
                    <div className="space-y-4 p-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 border border-border/50">
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                            <SlidersHorizontal className="h-5 w-5 text-primary" />
                            Filters
                        </h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search bank or loan..."
                                className="pl-9 h-10 border-2 focus:border-primary transition-colors"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="space-y-5 pt-2">
                            <div className="space-y-3">
                                <Label className="text-sm font-semibold flex items-center justify-between">
                                    <span>Max APR</span>
                                    <span className="text-primary font-bold">{maxApr}%</span>
                                </Label>
                                <Slider
                                    value={[maxApr]}
                                    max={30}
                                    step={0.5}
                                    onValueChange={(v) => setMaxApr(v[0])}
                                    className="[&_[role=slider]]:bg-primary"
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-semibold flex items-center justify-between">
                                    <span>Min Income</span>
                                    <span className="text-primary font-bold">&#8377;{minIncome / 1000}k</span>
                                </Label>
                                <Slider
                                    value={[minIncome]}
                                    max={100000}
                                    step={5000}
                                    onValueChange={(v) => setMinIncome(v[0])}
                                    className="[&_[role=slider]]:bg-primary"
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-semibold flex items-center justify-between">
                                    <span>Min Credit Score</span>
                                    <span className="text-primary font-bold">{minScore}</span>
                                </Label>
                                <Slider
                                    value={[minScore]}
                                    max={900}
                                    min={600}
                                    step={10}
                                    onValueChange={(v) => setMinScore(v[0])}
                                    className="[&_[role=slider]]:bg-primary"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="md:col-span-3">
                    {loading ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="h-[350px] rounded-2xl bg-gradient-to-br from-muted to-muted/50 animate-pulse border border-border/50" />
                            ))}
                        </div>
                    ) : products.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in">
                            {products.map((p, i) => (
                                <div 
                                    key={p.id} 
                                    className="animate-slide-up" 
                                    style={{ animationDelay: `${i * 0.05}s` }}
                                >
                                    <ProductCard product={p} />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 rounded-2xl bg-muted/30 border border-dashed">
                            <div className="flex flex-col items-center gap-4">
                                <div className="p-4 rounded-full bg-muted">
                                    <Search className="h-8 w-8 text-muted-foreground" />
                                </div>
                                <p className="text-lg font-semibold text-foreground">No products found</p>
                                <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
