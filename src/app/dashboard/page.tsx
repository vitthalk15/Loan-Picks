
"use client"

import { useEffect, useState } from 'react';
import { Product } from '@/types';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function Dashboard() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/products/top-matches')
            .then(res => res.json())
            .then(data => {
                setProducts(data);
                setLoading(false);
            })
            .catch(err => setLoading(false));
    }, []);

    return (
        <div className="space-y-8 animate-fade-in">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 p-8 border border-primary/20">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-purple-600/80 to-pink-600/60 bg-clip-text text-transparent">
                            Welcome back!
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Here are your top personalized loan matches, handpicked for you.
                        </p>
                    </div>
                    <Link href="/products">
                        <Button 
                            variant="outline" 
                            className="hidden sm:flex gap-2 border-2 hover:border-primary hover:bg-primary/10 transition-all shadow-md hover:shadow-lg"
                        >
                            View All Products 
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </section>

            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="h-1 w-12 bg-gradient-to-r from-primary to-purple-600 rounded-full"></div>
                    <h2 className="text-2xl font-bold text-foreground">Top Loan Matches</h2>
                </div>

                {loading ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-[350px] rounded-2xl bg-gradient-to-br from-muted to-muted/50 animate-pulse border border-border/50" />
                        ))}
                    </div>
                ) : products.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in">
                        {products.map((p, i) => (
                            <div 
                                key={p.id} 
                                className="animate-slide-up" 
                                style={{ animationDelay: `${i * 0.1}s` }}
                            >
                                <ProductCard product={p} bestMatch={i === 0} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 rounded-2xl bg-muted/30 border border-dashed">
                        <p className="text-muted-foreground text-lg">No products available at the moment.</p>
                    </div>
                )}
            </section>
        </div>
    );
}
